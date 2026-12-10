import { toZhSimple } from './zhConvert.js';

/** Local ranking only. Source text, ownership and deletion gates stay unchanged. */
const STOP = new Set(['the','and','was','were','who','what','when','where','why','how','this','that','with','your','have','remember','continue','please','next',
  '我们','你们','他们','她们','这个','那个','什么','怎么','如何','哪里','是谁','谁是','之前','以前','当时','现在','记得','还记','告诉','一下','继续','续写','接着','着写','后来','最初','时候','怎样','今天']);
export function memoryQueryTerms(text: string): Set<string> {
  const normalized = toZhSimple(text).normalize('NFKC').toLowerCase();
  const found = new Set<string>();
  for (const word of normalized.match(/[a-z0-9_]{3,}/g) || []) if (!STOP.has(word)) found.add(word);
  for (const run of normalized.match(/[\u3400-\u9fff]{2,}/g) || []) for (let i=0; i<run.length-1; i++) {
    const pair=run.slice(i,i+2); if (!STOP.has(pair)) found.add(pair);
  }
  return found;
}
export const memoryRecallRequested = (query: string) => /记得|記得|回忆|回憶|之前|以前|当时|當時|最初|曾经|曾經|第一次|说过|說過|谁|誰|哪|几[点時时岁歲]|什么时候|什麼時候|什么[颜色顏色名字关系關係]|\b(?:remember|recall|earlier|previous|first|who|where|when|whose)\b/i.test(query);

/** Query overlap with local rarity weighting; ties retain upstream relevance.
 * A zero lexical score never excludes a semantic-only retrieval candidate. */
export function memoryRelevance(query: string, texts: readonly string[]): number[] {
  const q = memoryQueryTerms(query);
  if (!q.size) return texts.map(() => 0);
  const matches = texts.map(text => [...memoryQueryTerms(text)].filter(term => q.has(term)));
  const frequency = new Map<string,number>();
  for (const terms of matches) for (const term of terms) frequency.set(term,(frequency.get(term)||0)+1);
  return matches.map(terms => terms.reduce((n,term) => n+Math.log(1+texts.length/(frequency.get(term)||1)),0));
}

export interface EvidenceGroup { text: string; searchText: string; order: number; hasSource: boolean; matched?: boolean }

/** Keep a retrieved question and its adjacent answer together. Joining is only
 * within the caller's already-authorized source block, never across stores. */
export function groupMemoryEvidenceRecords(block: string): { header: string; groups: EvidenceGroup[] } {
  const rows: Array<{ text: string; row: any; key: string; order: number }> = [];
  const header: string[] = [];
  for (const line of block.split('\n').filter(Boolean)) {
    let row: any;
    try { row=JSON.parse(line); } catch { /* Legacy recall is attributed prose. */ }
    if (!row && (/^\s*[【[]/u.test(line) || !rows.length && !/^（第|^\(Chapter/i.test(line))) { header.push(line); continue; }
    const key = Number.isInteger(row?.message) ? `archive:${row.message}${typeof row.evidenceGroup === 'string' ? ':' + row.evidenceGroup : ''}` : `row:${rows.length}`;
    rows.push({ text: line, row, key, order: rows.length });
  }
  if (!rows.length) return { header: '', groups: block.trim() ? [{ text: block.trim(), searchText: '', order: 0, hasSource: false }] : [] };
  const parent = new Map(rows.map(r=>[r.key,r.key]));
  const find = (key: string): string => { const p=parent.get(key); return !p || p===key ? key : find(p); };
  const join = (a: string,b: string) => { const ar=find(a),br=find(b); if(ar!==br)parent.set(br,ar); };
  const byMessage = new Map(rows.filter(r=>Number.isInteger(r.row?.message)).map(r=>[r.row.message,r]));
  const explicitGroups = new Map<string,string>();
  for (const record of rows) {
    if (typeof record.row?.evidenceGroup === 'string' && /^source:\d+(?::\d+)*$/.test(record.row.evidenceGroup)) {
      const first = explicitGroups.get(record.row.evidenceGroup);
      if (first) join(first,record.key); else explicitGroups.set(record.row.evidenceGroup,record.key);
      continue; // Explicit groups cannot be transitively joined by a shared neighbour.
    }
    const anchor=byMessage.get(record.row?.adjacentTo);
    if (anchor?.row?.role==='user' && record.row?.role==='assistant') join(anchor.key,record.key);
    const answer = record.row?.role==='user' ? byMessage.get(record.row.message+1) : undefined;
    if (answer?.row?.role==='assistant') join(record.key,answer.key);
  }
  const grouped = new Map<string,typeof rows>();
  for (const record of rows) { const key=find(record.key); grouped.set(key,[...(grouped.get(key)||[]),record]); }
  return { header: [...new Set(header)].join('\n'), groups: [...grouped.values()].map(group => ({
    text: [...group].sort((a,b)=>(a.row?.message??a.order)-(b.row?.message??b.order)).map(r=>r.text).join('\n'),
    searchText: group.map(r=>String(r.row?.excerpt ?? r.row?.text ?? r.row?.fact ?? r.text)).join('\n'),
    order: Math.min(...group.map(r=>r.order)),
    hasSource: true, matched: group.some(r=>r.row?.retrievalMatched===true),
  })).sort((a,b)=>a.order-b.order) };
}

export function prioritizeMemoryEvidence(block: string, query: string) {
  const { header, groups }=groupMemoryEvidenceRecords(block);
  const scores=memoryRelevance(query,groups.map(g=>g.searchText));
  const ranked=groups.map((group,i)=>({...group,score:scores[i]})).sort((a,b)=>b.score-a.score||a.order-b.order);
  const recall=memoryRecallRequested(query);
  // Keep upstream semantic/context matches even without literal query overlap.
  let eligible=recall&&ranked.some(g=>g.score>0)?ranked.filter(g=>g.score>0||g.matched):ranked;
  if (eligible.some(g=>g.text.includes('"evidenceGroup":'))) {
    const balanced = new Map<number,typeof ranked[number]>();
    for (const clause of query.split(/[?？;；\n，,]+/u).map(s=>s.trim()).filter(Boolean).slice(0,6)) {
      const scores=memoryRelevance(clause,eligible.map(g=>g.searchText));
      const best=eligible.map((g,i)=>({g,score:scores[i]})).filter(r=>r.score>0).sort((a,b)=>b.score-a.score||a.g.order-b.g.order)[0];
      if(best)balanced.set(best.g.order,best.g);
    }
    for(const group of eligible)balanced.set(group.order,group);
    eligible=[...balanced.values()];
  }
  const goals: typeof ranked=[];
  const covered=new Set<string>(),q=memoryQueryTerms(query);
  for (const group of eligible) {
    const terms=[...memoryQueryTerms(group.searchText)].filter(t=>q.has(t));
    if (!goals.length || recall && (group.score>0 || !ranked.some(g=>g.score>0)) || terms.some(t=>!covered.has(t))) {
      goals.push(group); for(const term of terms)covered.add(term);
    }
  }
  return { header, groups: eligible, goals, recall };
}
