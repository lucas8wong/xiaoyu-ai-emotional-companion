/// <reference lib="es2022.object" />
import { createHash } from 'node:crypto';
import { dataFile, persistence } from './persistence.js';
import { mergeTranscript } from '../services/transcriptMerge.js';

export interface ArchivedMessage { role: string; content: string; timestamp?: unknown }
export interface ArchiveInfo {
  version: 1; count: number; turns: number; revision: number; allocated: number;
  chunkTurns: number[];
  operations: Array<{ id: string; hash: string }>;
  /** Bounded rewrite provenance; append-only turns do not invalidate summaries. */
  rewrites?:Array<{revision:number;from:number}>;
  rewriteFloor?:number;
}
export const ARCHIVE_CHUNK_SIZE = 64;
const empty = (): ArchiveInfo => ({ version: 1, count: 0, turns: 0, revision: 0, allocated: 0, chunkTurns: [], operations: [] });
const base = (scope: string) => 'conversation-' + createHash('sha256').update(scope).digest('hex');
const file = (scope: string, part: string) => dataFile(base(scope) + '-' + part + '.json');
const stamp = (value: unknown): number | undefined => {
  const n = typeof value === 'number' ? value : typeof value === 'string' || value instanceof Date ? new Date(value).getTime() : NaN;
  return Number.isFinite(n) ? n : undefined;
};
const read = <T>(path: string): T | null => {
  const raw = persistence.read(path);
  return raw === null ? null : JSON.parse(raw) as T; // Corruption is not an empty conversation.
};
function batch(entries: Array<{ file: string; content: string }>): void {
  if (persistence.writeBatch) { persistence.writeBatch(entries); return; }
  // The production provider uses a SQLite transaction. Keep the file provider
  // useful for isolated tests, rolling back synchronous write failures.
  const before = entries.map(e => ({ file: e.file, content: persistence.read(e.file) }));
  try { for (const e of entries) persistence.write(e.file, e.content); }
  catch (error) {
    for (const e of before) {
      try { if (e.content !== null) persistence.write(e.file, e.content); else persistence.remove?.(e.file); } catch { /* preserve the original failure */ }
    }
    throw error;
  }
}

const stop = new Set(['the','and','that','this','with','have','what','when','where','does','from','were','your','about','之前','那个','什么','怎么','记得','我们','你们','他们','自己','然后','就是','已经','还是','一下','时候','可以','现在','今天','不是','没有','一个','这个','我的','你的']);
export function archiveTerms(text: string): string[] {
  const terms = new Set<string>();
  const lower = String(text || '').normalize('NFKC').toLowerCase();
  for (const word of lower.match(/[a-z0-9_]{2,}/g) || []) if (!stop.has(word)) terms.add(word);
  for (const run of lower.match(/[\u3400-\u9fff]+/g) || []) {
    for (let i = 0; i + 1 < run.length; i++) {
      const word = run.slice(i, i + 2); if (!stop.has(word)) terms.add(word);
    }
  }
  return [...terms];
}
type ChunkIndex = Record<string, number>;
function index(messages: ArchivedMessage[]): ChunkIndex {
  const result: ChunkIndex = Object.create(null);
  for (const message of messages) for (const term of archiveTerms(message.content)) result[term] = (result[term] || 0) + 1;
  return result;
}
// Bounded derived cache; never contains another conversation's query results.
const indexes = new Map<string, { value: ChunkIndex; bytes: number }>();
let indexBytes = 0;
function cacheIndex(path: string, value: ChunkIndex, bytes: number): void {
  const old = indexes.get(path); if (old) { indexBytes -= old.bytes; indexes.delete(path); }
  indexes.set(path, { value, bytes }); indexBytes += bytes;
  while (indexBytes > 8 * 1024 * 1024 && indexes.size) {
    const key = indexes.keys().next().value!; indexBytes -= indexes.get(key)!.bytes; indexes.delete(key);
  }
}

export const conversationArchive = {
  info(scope: string): ArchiveInfo {
    return read<ArchiveInfo>(file(scope, 'meta')) || empty();
  },
  /** Copy-on-first-use migration. The legacy value remains an untouched backup. */
  ensure<T extends ArchivedMessage>(scope: string, legacy: () => T[]): ArchiveInfo {
    const info = read<ArchiveInfo>(file(scope, 'meta'));
    if (info) return info;
    const messages = legacy();
    return messages.length ? this.writeSuffix(scope, 0, messages, 0) : empty();
  },
  range<T extends ArchivedMessage>(scope: string, from: number, to: number): T[] {
    const info = this.info(scope);
    const start = Math.max(0, Math.min(info.count, Math.floor(from)));
    const end = Math.max(start, Math.min(info.count, Math.floor(to)));
    const out: T[] = [];
    for (let c = Math.floor(start / ARCHIVE_CHUNK_SIZE); c < Math.ceil(end / ARCHIVE_CHUNK_SIZE); c++) {
      const chunk = read<T[]>(file(scope, 'chunk-' + c));
      if (!chunk) throw new Error('ARCHIVE_CHUNK_MISSING');
      out.push(...chunk.slice(Math.max(0, start - c * ARCHIVE_CHUNK_SIZE), Math.min(chunk.length, end - c * ARCHIVE_CHUNK_SIZE)));
    }
    if (out.length !== end - start) throw new Error('ARCHIVE_CHUNK_INCOMPLETE');
    return out;
  },
  writeSuffix<T extends ArchivedMessage>(scope: string, from: number, messages: T[], expectedRevision?: number, operationId?: string, operationHash?: string): ArchiveInfo {
    const info = this.info(scope);
    const digest = operationId ? operationHash || createHash('sha256').update(JSON.stringify([from, messages])).digest('hex') : '';
    const prior = operationId ? info.operations.find(op => op.id === operationId) : undefined;
    if (prior) { if (prior.hash !== digest) throw new Error('ARCHIVE_OPERATION_CONFLICT'); return info; }
    if (expectedRevision !== undefined && expectedRevision !== info.revision) throw new Error('ARCHIVE_REVISION_CONFLICT');
    if (!Number.isInteger(from) || from < 0 || from > info.count) throw new Error('ARCHIVE_RANGE_INVALID');
    const firstChunk = Math.floor(from / ARCHIVE_CHUNK_SIZE);
    const retained = from % ARCHIVE_CHUNK_SIZE ? this.range<T>(scope, firstChunk * ARCHIVE_CHUNK_SIZE, from) : [];
    const suffix = [...retained, ...messages];
    const count = from + messages.length;
    const chunkCount = Math.ceil(count / ARCHIVE_CHUNK_SIZE);
    const chunkTurns = info.chunkTurns.slice(0, firstChunk);
    const entries: Array<{ file: string; content: string }> = [];
    const cacheUpdates: Array<{ path: string; value: ChunkIndex; bytes: number }> = [];
    for (let at = 0; at < suffix.length; at += ARCHIVE_CHUNK_SIZE) {
      const c = firstChunk + at / ARCHIVE_CHUNK_SIZE;
      const chunk = suffix.slice(at, at + ARCHIVE_CHUNK_SIZE);
      const terms = index(chunk), serialized = JSON.stringify(terms), path = file(scope, 'index-' + c);
      entries.push({ file: file(scope, 'chunk-' + c), content: JSON.stringify(chunk) }, { file: path, content: serialized });
      chunkTurns[c] = chunk.filter(m => m.role === 'user').length;
      cacheUpdates.push({ path, value: terms, bytes: serialized.length * 2 });
    }
    chunkTurns.length = chunkCount;
    const rewrites=[...(info.rewrites||[]),...(from<info.count?[{revision:info.revision+1,from}]:[])];
    const rewriteFloor=Math.max(info.rewriteFloor||0,rewrites.length>128?rewrites[rewrites.length-129].revision:0);
    const next: ArchiveInfo = { version: 1, count, turns: chunkTurns.reduce((n, c) => n + c, 0), revision: info.revision + 1,
      ...(rewrites.length?{rewrites:rewrites.slice(-128),rewriteFloor}:{}),
      allocated: Math.max(info.allocated, chunkCount), chunkTurns,
      operations: operationId ? [...info.operations, { id: operationId, hash: digest }].slice(-32) : info.operations };
    entries.push({ file: file(scope, 'meta'), content: JSON.stringify(next) });
    batch(entries);
    for (const update of cacheUpdates) cacheIndex(update.path, update.value, update.bytes);
    return next;
  },
  /** Compatibility with old bounded-window clients, retaining all old prefixes. */
  saveWindow<T extends ArchivedMessage>(scope: string, messages: T[], trustTimestamps = true, operation?: { revision: number; id: string; hash: string }): ArchiveInfo {
    const info = this.info(scope);
    if (operation) {
      const prior = info.operations.find(op => op.id === operation.id);
      if (prior) { if (prior.hash !== operation.hash) throw new Error('ARCHIVE_OPERATION_CONFLICT'); return info; }
      if (operation.revision !== info.revision) throw new Error('ARCHIVE_REVISION_CONFLICT');
    }
    if (!messages.length) return info;
    const start = Math.max(0, info.count - Math.max(512, messages.length + 256));
    const previous = this.range<T>(scope, start, info.count);
    const wrap = (m: T) => ({ role: m.role, content: m.content, timestamp: stamp(m.timestamp), value: m });
    const merged = mergeTranscript(previous.map(wrap), messages.map(wrap), trustTimestamps).map(m => m.value);
    let same = 0;
    while (same < previous.length && same < merged.length && JSON.stringify(previous[same]) === JSON.stringify(merged[same])) same++;
    if (same === previous.length && same === merged.length && !operation) return info;
    return this.writeSuffix(scope, start + same, merged.slice(same), info.revision, operation?.id, operation?.hash);
  },
  /** Full-text lexical candidates over every archived chunk, then exact evidence.
   * No generated facts, no paid calls, no sampled-away early chapters.
   */
  search<T extends ArchivedMessage>(scope: string, query: string, before?: number, limit = 4): Array<{ at: number; message: T; score: number }> {
    const info = this.info(scope), end = Math.min(info.count, before ?? info.count);
    const terms = archiveTerms(query).slice(0, 40);
    if (!terms.length || end <= 0) return [];
    const candidates: Array<{ chunk: number; hits: string[] }> = [];
    const frequency = new Map<string, number>();
    for (let c = 0; c < Math.ceil(end / ARCHIVE_CHUNK_SIZE); c++) {
      const path = file(scope, 'index-' + c);
      let stored = indexes.get(path)?.value;
      if (!stored) {
        const raw = persistence.read(path); if (!raw) throw new Error('ARCHIVE_INDEX_MISSING');
        stored = JSON.parse(raw) as ChunkIndex; cacheIndex(path, stored, raw.length * 2);
      }
      const hits = terms.filter(term => Object.prototype.hasOwnProperty.call(stored, term));
      if (hits.length) candidates.push({ chunk: c, hits });
      for (const term of hits) frequency.set(term, (frequency.get(term) || 0) + 1);
    }
    const weight = (term: string) => Math.log(1 + Math.ceil(end / ARCHIVE_CHUNK_SIZE) / (frequency.get(term) || 1));
    const selected = candidates.map(c => ({ ...c, score: c.hits.reduce((n, term) => n + weight(term), 0) }))
      .sort((a, b) => b.score - a.score || b.chunk - a.chunk).slice(0, 12);
    const results: Array<{ at: number; message: T; score: number }> = [];
    for (const c of selected) {
      const from = c.chunk * ARCHIVE_CHUNK_SIZE;
      const rows = this.range<T>(scope, from, Math.min(end, from + ARCHIVE_CHUNK_SIZE));
      rows.forEach((message, offset) => {
        const tokens = new Set(archiveTerms(message.content));
        const hits = terms.filter(term => tokens.has(term));
        if (!hits.length) return;
        const score = hits.reduce((n, term) => n + weight(term), 0);
        results.push({ at: from + offset, message, score });
      });
    }
    return results.sort((a, b) => b.score - a.score || b.at - a.at).slice(0, Math.min(8, Math.max(1, limit)));
  },
  /** Explicit deletion/expiry only. Never used to limit archive capacity. */
  clear(scope: string): void {
    const info = this.info(scope);
    this.writeSuffix(scope, 0, [], info.revision);
    for (let c = 0; c < info.allocated; c++) {
      const indexPath = file(scope, 'index-' + c), cached = indexes.get(indexPath);
      if (cached) { indexBytes -= cached.bytes; indexes.delete(indexPath); }
      persistence.remove?.(file(scope, 'chunk-' + c)); persistence.remove?.(indexPath);
      persistence.remove?.(file(scope, 'semantic-' + c));
    }
  },
  _clearCache(): void { indexes.clear(); indexBytes = 0; },
};
