import { createHash } from 'node:crypto';
import { conversationArchive, ARCHIVE_CHUNK_SIZE, type ArchivedMessage } from '../storage/conversationArchive.js';
import { dataFile, persistence } from '../storage/persistence.js';
import { embedBatch, embedOne, ensureEmbeddingReady, isEmbeddingReady } from './embedding.js';
import { splitRecallText } from './archiveRecallText.js';

// Derived, rebuildable, owner/run-scoped indexes in the existing SQLite store.
// Quantized vectors keep disk size bounded per source character; source text is
// always re-read and hash-checked, so edits/deletes cannot recall stale versions.
const MODEL = 'multilingual-MiniLM-L12-v2:int8:110:v1';
// Recall threshold, not a truth/confidence score. Paraphrased corrections can
// score around .34 with this multilingual encoder; exact source evidence and
// the answer's uncertainty rules still apply after retrieval.
const MIN_SIM = 0.32;
const file = (scope: string, chunk: number) => dataFile('conversation-' + createHash('sha256').update(scope).digest('hex') + '-semantic-' + chunk + '.json');
const hash = (messages: ArchivedMessage[]) => createHash('sha256').update(JSON.stringify(messages.map(m => [m.role, m.content, m.timestamp]))).digest('hex');
type Row = { offset: number; start: number; vector: string };
type Index = { model: string; hash: string; rows: Row[] };
export type SemanticHit = { at: number; start: number; message: ArchivedMessage; score: number };
const encode = (v: number[]) => Buffer.from(Int8Array.from(v, n => Math.round(Math.max(-1, Math.min(1, n)) * 127)).buffer).toString('base64');
function similarity(q: number[], encoded: string): number {
  const bytes = Buffer.from(encoded, 'base64');
  if (bytes.length !== q.length) return 0;
  let dot = 0, norm = 0;
  for (let i = 0; i < bytes.length; i++) { const n = bytes.readInt8(i); dot += q[i] * n; norm += n * n; }
  return norm ? dot / Math.sqrt(norm) : 0;
}
const read = (scope: string, chunk: number): Index | null => {
  try { const raw = persistence.read(file(scope, chunk)); return raw ? JSON.parse(raw) : null; } catch { return null; }
};
type Encoder = { ready(): Promise<boolean>; one(text: string): Promise<number[] | null>; batch(text: string[]): Promise<(number[] | null)[]> };

export class ArchiveSemanticIndex {
  private jobs = new Map<string, Promise<void>>();
  private tail: Promise<void> = Promise.resolve();
  constructor(private encoder: Encoder = { ready: ensureEmbeddingReady, one: text => isEmbeddingReady() ? embedOne(text) : Promise.resolve(null), batch: embedBatch }) {}

  status(scope: string): { chunks: number; indexedChunks: number; entries: number } {
    const chunks = Math.ceil(conversationArchive.info(scope).count / ARCHIVE_CHUNK_SIZE);
    let indexedChunks = 0, entries = 0;
    for (let chunk = 0; chunk < chunks; chunk++) {
      const stored = read(scope, chunk);
      if (stored?.model === MODEL && stored.hash === hash(conversationArchive.range(scope, chunk * ARCHIVE_CHUNK_SIZE, (chunk + 1) * ARCHIVE_CHUNK_SIZE))) {
        indexedChunks++; entries += stored.rows.length;
      }
    }
    return { chunks, indexedChunks, entries };
  }

  /** A bounded single-worker queue: background indexing never delays generation.
   * An explicit awaited call is useful for evaluation/restore readiness checks. */
  schedule(scope: string): Promise<void> {
    if (process.env.ARCHIVE_SEMANTIC === '0') return Promise.resolve();
    const existing = this.jobs.get(scope);
    if (existing) return existing;
    if (this.jobs.size >= 8) return Promise.resolve(); // retry on the next turn
    const job = this.tail.then(() => this.build(scope)).catch(() => {}).finally(() => this.jobs.delete(scope));
    this.jobs.set(scope, job); this.tail = job;
    return job;
  }

  private async build(scope: string): Promise<void> {
    if (!await this.encoder.ready()) return;
    const count = conversationArchive.info(scope).count;
    for (let from = 0; from < count; from += ARCHIVE_CHUNK_SIZE) {
      const chunk = from / ARCHIVE_CHUNK_SIZE;
      const messages = conversationArchive.range(scope, from, from + ARCHIVE_CHUNK_SIZE);
      if (!messages.length) break;
      const digest = hash(messages), previous = read(scope, chunk);
      if (previous?.model === MODEL && previous.hash === digest) continue;
      const rows: Row[] = [], pending: Array<{ offset: number; start: number; text: string }> = [];
      const flush = async () => {
        const vectors = await this.encoder.batch(pending.map(p => p.text));
        if (vectors.some(v => !v?.length) || vectors.length !== pending.length) throw new Error('SEMANTIC_INDEX_INCOMPLETE');
        pending.forEach((p, i) => rows.push({ offset: p.offset, start: p.start, vector: encode(vectors[i]!) }));
        pending.length = 0;
        await new Promise<void>(resolve => setImmediate(resolve)); // yield without Windows timer granularity delays
      };
      for (let offset = 0; offset < messages.length; offset++) {
        for (const part of splitRecallText(messages[offset].content)) {
          pending.push({ offset, ...part });
          if (pending.length === 16) await flush();
        }
      }
      if (pending.length) await flush();
      // No await between validation and publication. Concurrent tail rewrites,
      // clears or expiry invalidate work performed against the older source.
      if (hash(conversationArchive.range(scope, from, from + ARCHIVE_CHUNK_SIZE)) !== digest) continue;
      persistence.write(file(scope, chunk), JSON.stringify({ model: MODEL, hash: digest, rows }));
    }
  }

  async search(scope: string, query: string, before: number, after?: number, queryViews?: readonly string[]): Promise<SemanticHit[]> {
    if (process.env.ARCHIVE_SEMANTIC === '0') return [];
    void this.schedule(scope);
    // A compound question can dilute its subject ("collect my books") with
    // unrelated answer slots ("who, which day, what time"). Search the complete
    // question and its substantive clauses without generating new facts.
    const views = queryViews ? [...new Set(queryViews)].slice(0, 8) : semanticQueryViews(query);
    const vectors = (await Promise.all(views.map(v => this.encoder.one(v)))).filter((v): v is number[] => !!v);
    if (!vectors.length) return [];
    const hits = new Map<string, SemanticHit>();
    const info = conversationArchive.info(scope), end = Math.min(before, info.count);
    for (let from = 0; from < end; from += ARCHIVE_CHUNK_SIZE) {
      const stored = read(scope, from / ARCHIVE_CHUNK_SIZE);
      if (!stored || stored.model !== MODEL) continue;
      const messages = conversationArchive.range(scope, from, from + ARCHIVE_CHUNK_SIZE);
      if (stored.hash !== hash(messages)) continue;
      for (const row of stored.rows) {
        const at = from + row.offset, message = messages[row.offset];
        if (!message || at >= end || (after && !(new Date(message.timestamp as string | number).getTime() > after))) continue;
        const score = Math.max(...vectors.map(vector => similarity(vector, row.vector)));
        const key = message.role + ':' + message.content.slice(row.start, row.start + 110);
        if (score < MIN_SIM || score <= (hits.get(key)?.score || 0)) continue;
        hits.set(key, { at, start: row.start, message, score });
      }
      // Bound query memory even for a highly repetitive archive.
      if (hits.size > 48) {
        const keep = [...hits.entries()].sort((a, b) => b[1].score - a[1].score || b[1].at - a[1].at).slice(0, 24);
        hits.clear(); keep.forEach(([key, hit]) => hits.set(key, hit));
      }
      if (from % (ARCHIVE_CHUNK_SIZE * 8) === 0) await new Promise<void>(resolve => setImmediate(resolve));
    }
    if (conversationArchive.info(scope).revision !== info.revision) return [];
    const byMessage = new Map<number, SemanticHit>();
    for (const hit of [...hits.values()].sort((a, b) => b.score - a.score || b.at - a.at)) if (!byMessage.has(hit.at)) byMessage.set(hit.at, hit);
    return [...byMessage.values()].slice(0, 12);
  }
}
/** Short Chinese subject clauses can carry the entire retrieval intent. Keep
 * them alongside the full question, including separate slots in compound asks;
 * no generated synonyms or answer-specific vocabulary is required. */
export function semanticQueryViews(query: string): string[] {
  const clauses = query.split(/[，。？！,;；?！]|(?:\band\b)|(?:以及|还有|還有|和)/i)
    .map(s => s.trim()).filter(s => s.length >= (/[\u3400-\u9fff]/.test(s) ? 4 : 12));
  return [...new Set([query.slice(0, 400), ...clauses.slice(0, 3).map(s => s.slice(0, 200))])];
}
const enabledHere = () => process.env.NODE_ENV !== 'test' || process.env.ARCHIVE_SEMANTIC === '1';
export const archiveSemantic = new ArchiveSemanticIndex({
  ready: () => enabledHere() ? ensureEmbeddingReady() : Promise.resolve(false),
  one: text => enabledHere() && isEmbeddingReady() ? embedOne(text) : Promise.resolve(null),
  batch: embedBatch,
});
