import type { StoryMemoryControls } from '../../src/lib/storyMemoryControls.js';
import { conversationMemoryBudget } from './conversationContextPolicy.js';
import { memoryQueryTerms, memoryRecallRequested, memoryRelevance, prioritizeMemoryEvidence } from './conversationMemorySelection.js';
import {admittedSummaryCoverage,coveredTurn} from './conversationSummaryCoverage.js';

export interface StoryContextLimits {
  memoryControls?: StoryMemoryControls;
  count: number;
  /** Compatibility alias of inputTokens; no separate working target. */
  tokens: number;
  /** Complete request ceiling (rules + history + memory). */
  inputTokens: number;
  /** Compatibility alias of the same complete-input ceiling. */
  memoryTokens?: number;
}


export class StoryMemoryBudgetError extends Error {
  readonly code = 'STORY_MEMORY_LIMIT';
  constructor(){super('Pinned memories or required chapter coverage exceed the chosen memory input limit');}
}

/** Preserve all records on disk. This policy only chooses automatic dispatch candidates. */
export function allowedStoryMemory(text:string,limits:StoryContextLimits,query=''):string {
  const c=limits.memoryControls;if(!c)return text;
  return memoryUnits(text).filter(unit=>{
    const line=unit.text;
    if(unit.recap||/^\s*(?:【[^】]*】|\[[^\]]*\])\s*$/.test(line))return true;
    try{const row=JSON.parse(line);if(row.pinned===true||row.source==='user-confirmed')return true;
      if(String(row.memory||'').startsWith('recap:'))return true;
      const historical=['event','claim'].includes(row.factKind)||row.memory==='state:bible';
      if(historical)return c.historicalFacts&&memoryRelevance(query,[String(row.fact||'')])[0]>0;
      return c.currentState;
    }catch{return c.currentState;}
  }).map(unit=>unit.text).join('\n');
}

type Content = { role: string; parts: Array<{ text?: string; [key: string]: unknown }>; cacheSegment?: string };
type Estimate = (text: string) => number;

/**
 * 2026-10-27（P0）：「覆盖存在就拒单」改为「只拒绝连最近未覆盖原文一起丢」。
 *
 * 旧口径（`RP_COVERAGE_STRICT=1` 可回滚）在覆盖窗口存在时一律抛 413：线上长剧情里未覆盖的
 * 尾部可能有上百回合（一个免费档用户一晚被拒 18 次，整段剧情没法继续）。新口径只在「再裁一步
 * 就会丢掉最近 N 回合未覆盖原文」时才拒；更旧的原文允许裁掉并标记 `degraded`，它们仍在归档里，
 * 可被检索召回，不是丢数据。
 */
const coverageStrict = () => process.env.RP_COVERAGE_STRICT === '1';
/** 覆盖开启时至少留在提示词里的未覆盖回合数（默认 12，可用 RP_COVERAGE_KEEP_TURNS 覆盖）。 */
const keepUncoveredTurns = () => {
  const n = Number(process.env.RP_COVERAGE_KEEP_TURNS);
  return Number.isFinite(n) && n > 0 ? Math.floor(n) : 12;
};

/** Never silently cut a player's input or mandatory character/safety rules. */
export class StoryInputBudgetError extends Error {
  readonly code = 'STORY_INPUT_TOO_LARGE';
  constructor() { super('Required context and current input exceed the input budget'); }
}

/** Range carried by a recap heading or by a managed-memory recap id. */
const recapRangeOf = (text: string): { from: number; to: number } | null => {
  const zh = text.match(/^【第\s*(\d+)\s*[~～\-–]\s*(\d+)\s*回合/);
  if (zh) return { from: Number(zh[1]), to: Number(zh[2]) };
  const en = text.match(/^\[Chapter\s+(\d+)\s*[~～\-–]\s*(\d+)/i);
  if (en) return { from: Number(en[1]), to: Number(en[2]) };
  // Managed memory emits one JSON fact per line; the recap id carries the range.
  // Anchored: a whole multi-line block must not borrow the first recap id it contains.
  const managed = text.match(/^\s*\{"(?:memory|id)":"recap:(\d+):(\d+)"/);
  if (managed) return { from: Number(managed[1]), to: Number(managed[2]) };
  return null;
};

/** Parse provenance, never let a quotation containing these words become a pin. */
const confirmed = (line: string) => {
  try { const row = JSON.parse(line); return row.source === 'user-confirmed' || row.pinned === true; }
  catch { return false; }
};
const pinned=(line:string)=>{try{return JSON.parse(line).pinned===true;}catch{return false;}};
type MemoryUnit = { text: string; recap: boolean; from: number; to: number };
const factText = (text: string) => { try { return String(JSON.parse(text).fact ?? text); } catch { return text; } };

/** Deduplicate only complete automatic recaps covered by actual admitted prose. */
function outsideVisibleHistory(text: string, from?: number, to?: number): string {
  if (!from) return text;
  return text.split(/\n(?=【第 |\[Chapter |\s*\{"(?:memory|id)":)/).filter(unit => {
    const range = recapRangeOf(unit);
    return admittedSummaryCoverage(unit).length>0 || !range || confirmed(unit) || range.from < from || (to !== undefined && range.to > to);
  }).join('\n');
}

/**
 * Whole units only: no half fact, broken JSON, or partial chapter recap.
 *
 * 装预算的顺序是「当前状态 → 故事起点 → 最近回顾」，不是单纯的「新的优先」。
 *
 * 为什么（2026-10-26 用户反馈「50 轮之前的剧情没了」）：回顾每 10 回合累积一段，最近几段小
 * 回顾加上状态就能吃满预算，而覆盖开场的那段最大的合并回顾总是第一个被挤掉。实测 207 回合的
 * 会话（预算 4968 token）：注入的只有第 185~206 回合，1~175 在库里但从不进提示词。现在先给
 * 「覆盖第 1 回合的那一段」留位置，剩下的预算才给最近的回顾；极小预算下锚点自己都装不下时，
 * 才退回只装最新的；当前剧情永远优先于已经过去的回顾。
 */
function memoryUnits(text: string): MemoryUnit[] {
  const sections = String(text || '').split(/\n(?=【第 |【剧情档案】|\[Chapter )/);
  const units: MemoryUnit[] = [];
  for (const section of sections) {
    const whole = recapRangeOf(section);
    // 回顾整段原子：宁可整段不要，也不切半章。
    if (whole && !section.trim().startsWith('{')) { units.push({ text: section, recap: true, ...whole }); continue; }
    // 状态 / 档案 / 托管记忆（一行一个 JSON 事实）按行拆，每行都是完整事实。
    for (const line of section.split('\n')) {
      if (!line.trim()) continue;
      const range = recapRangeOf(line);
      units.push(range ? { text: line, recap: true, ...range } : { text: line, recap: false, from: 0, to: 0 });
    }
  }
  return units;
}
export function fitMemoryText(text: string, budget: number, estimate: Estimate, query = ''): string {
  // Retrieval v2 keeps conditions and cross-turn event sources indivisible,
  // including this earlier wrapper fit before the final shared allocator.
  if (text.split('\n').some(line => { try { return typeof JSON.parse(line).evidenceGroup === 'string'; } catch { return false; } })) {
    const evidence = prioritizeMemoryEvidence(text, query), selected: string[] = [];
    for (const group of evidence.groups) {
      const candidate = [evidence.header, ...selected, group.text].filter(Boolean).join('\n');
      if (estimate(candidate) <= budget) selected.push(group.text);
    }
    return selected.length ? [evidence.header, ...selected].filter(Boolean).join('\n') : '';
  }
  const units = memoryUnits(text);
  const state = units.filter((u) => !u.recap);
  const recaps = units.filter((u) => u.recap);
  const anchor = recaps.reduce<{ text: string; recap: boolean; from: number; to: number } | null>(
    (best, u) => (!best || u.from < best.from || (u.from === best.from && u.to - u.from > best.to - best.from) ? u : best),
    null,
  );
  const relevance = memoryRelevance(query, recaps.map(u=>factText(u.text)));
  const scores = new Map(recaps.map((u,i)=>[u,relevance[i]]));
  const rest = recaps.filter((u) => u !== anchor).sort((a, b) => (scores.get(b)||0)-(scores.get(a)||0) || b.to - a.to || b.from - a.from);
  const ordered = [...units.filter(u => confirmed(u.text)), ...state.filter(u => !confirmed(u.text)),
    ...(anchor && !confirmed(anchor.text) ? [anchor] : []), ...rest.filter(u => !confirmed(u.text))];
  const out: string[] = [];
  for (const unit of ordered) {
    if (estimate([...out, unit.text].join('\n')) <= budget) out.push(unit.text);
  }
  return out.join('\n');
}

/** Size the memory layers together before provider-specific serialization. */
export function fitStoryMemory(state: string, retrieval: string, limits: StoryContextLimits, estimate: Estimate, historyTokens = limits.tokens, ceiling = limits.tokens, query = '', requiredTexts: ReadonlySet<string> = new Set(), requiredEvidence: ReadonlySet<number> = new Set()) {
  const policyCeiling=limits.memoryControls?.inputTokens;
  ceiling=Math.min(ceiling,policyCeiling??ceiling);
  state=allowedStoryMemory(state,limits,query);
  if(limits.memoryControls?.retrieval===false)retrieval='';
  const units=memoryUnits(state);
  const headers=units.filter(u=>!u.recap && /^\s*(?:【[^】]*】|\[[^\]]*\])\s*$/.test(u.text));
  const facts=units.filter(u=>!headers.includes(u));
  const required=facts.filter(u=>pinned(u.text)||requiredTexts.has(u.text));
  const corrections=facts.filter(u=>confirmed(u.text)&&!pinned(u.text));
  const current=facts.filter(u=>!u.recap&&!confirmed(u.text));
  const recaps=facts.filter(u=>u.recap&&!confirmed(u.text));
  const origin=[...recaps].sort((a,b)=>a.from-b.from||(b.to-b.from)-(a.to-a.from))[0];
  const scores=memoryRelevance(query,recaps.map(u=>factText(u.text)));
  const ranked=recaps.map((u,i)=>({unit:u,score:scores[i]})).sort((a,b)=>b.score-a.score||b.unit.to-a.unit.to);
  const q=memoryQueryTerms(query),covered=new Set<string>(),related: MemoryUnit[]=[];
  for(const {unit,score} of ranked) {
    const terms=[...memoryQueryTerms(factText(unit.text))].filter(t=>q.has(t));
    if(unit!==origin && score>0 && terms.some(t=>!covered.has(t))) {
      related.push(unit); for(const term of terms)covered.add(term);
    }
  }
  const evidence=prioritizeMemoryEvidence(retrieval,query);
  type Pick = { source: 'state'|'retrieval'; text: string; hasSource?: boolean };
  const statePick=new Map(facts.map(u=>[u,{source:'state' as const,text:u.text}]));
  const evidencePick=new Map(evidence.groups.map(g=>[g.order,{source:'retrieval' as const,text:g.text,hasSource:g.hasSource}]));
  const sourceText=(picks: readonly Pick[],source: Pick['source']) => {
    const chosen=picks.filter(p=>p.source===source).map(p=>p.text);
    if(!chosen.length)return '';
    return [...(source==='state'?headers.map(u=>u.text):evidence.header?[evidence.header]:[]),...chosen].join('\n');
  };
  const cost=(picks: readonly Pick[])=>limits.memoryControls
    ? (['state','retrieval'] as const).reduce((n,key)=>{const text=sourceText(picks,key);return n+(text?8+estimate(text):0);},0)
    : estimate(sourceText(picks,'state'))+estimate(sourceText(picks,'retrieval'));
  const must=[...required.map(u=>statePick.get(u)!),...evidence.groups.filter(g=>requiredEvidence.has(g.order)).map(g=>evidencePick.get(g.order)!)];
  if(cost(must)>ceiling){if(policyCeiling!==undefined&&cost(must)>policyCeiling)throw new StoryMemoryBudgetError();throw new StoryInputBudgetError();}
  const currentScores=memoryRelevance(query,current.map(u=>factText(u.text)));
  const isContinuity=(u:MemoryUnit)=>{try{const row=JSON.parse(u.text);return !['event','claim'].includes(row.factKind);}catch{return true;}};
  const currentRanked=current.map((u,i)=>({u,i,score:currentScores[i],continuity:isContinuity(u)}))
    .sort((a,b)=>Number(b.continuity)-Number(a.continuity)||b.score-a.score||b.i-a.i);
  const currentPicks=currentRanked.map(({u})=>statePick.get(u)!);
  const originPick=origin?[statePick.get(origin)!]:[];
  const relatedPicks=related.map(u=>statePick.get(u)!);
  const evidenceGoals=evidence.goals.map(g=>evidencePick.get(g.order)!);
  const correctionPicks=corrections.map(u=>statePick.get(u)!);
  const core=[...must,...correctionPicks,...currentRanked.filter(r=>r.continuity||r.score>0).map(({u})=>statePick.get(u)!),...originPick,...relatedPicks,...evidenceGoals];
  const budget=Math.max(0,Math.min(ceiling,Math.max(conversationMemoryBudget(limits.tokens,historyTokens)-32,cost(core),cost(must))));
  // No percentage subdivision: fund complete relevant sources/chapters jointly.
  // A recall question favors its evidence; ordinary narration favors continuity.
  const order=[...must,...correctionPicks,...(evidence.recall
    ? [...evidenceGoals,...relatedPicks,...currentPicks,...originPick]
    : [...currentPicks,...originPick,...relatedPicks,...evidenceGoals]),
    ...ranked.map(r=>statePick.get(r.unit)!),...evidence.groups.map(g=>evidencePick.get(g.order)!)];
  const selected: Pick[]=[],seen=new Set<Pick>();
  for(const unit of order) {
    if(seen.has(unit))continue; seen.add(unit);
    if(cost([...selected,unit])<=budget)selected.push(unit);
  }
  const capacityItems=[...statePick.values(),...evidencePick.values()];
  const capacityLimited=cost(capacityItems)>ceiling;
  return {stateBlock:sourceText(selected,'state'),retrievalBlock:sourceText(selected,'retrieval'),
    memoryUsage:limits.memoryControls?{budgetTokens:ceiling,requestedTokens:limits.memoryControls.inputTokens,estimatedTokens:cost(selected),currentState:limits.memoryControls.currentState,historicalFacts:limits.memoryControls.historicalFacts,retrieval:limits.memoryControls.retrieval}:undefined,
    memoryCapacity:capacityLimited?{candidateItems:capacityItems.length,selectedItems:selected.length,omittedItems:capacityItems.length-selected.length,memoryBudgetTokens:ceiling,
      omittedMemoryIds:capacityItems.filter(p=>p.source==='state'&&!selected.includes(p)).flatMap(p=>{try{const id=JSON.parse(p.text).memory;return typeof id==='string'?[id]:[];}catch{return [];}})}:undefined,
    memoryFocus:memoryRecallRequested(query)?1:q.size?2:0,
    evidenceGoals:evidenceGoals.filter(g=>g.hasSource).length,evidenceGroups:selected.filter(p=>p.source==='retrieval'&&p.hasSource).length};
}

/** Complete dispatch guard. Counts wrappers and a message overhead allowance.
 * Uses the same local estimate as billing previews, not invented upstream usage.
 * Output caps stay in the provider layer; this is an input-only ceiling.
 * No persistent state, user text logging, storage mutation or model calls.
 */
export function budgetStoryRequest<T extends Content>(source: readonly T[], limits: StoryContextLimits, estimate: Estimate,
  options: { historyEndTurn?: number; coverageMode?:boolean; chunk?: number; query?: string; preserveUncovered?: boolean } = {}) {
  if(options.preserveUncovered)return budgetProgressStoryRequest(source,limits,estimate,options);
  let contents = [...source];
  const costs = new WeakMap<Content, number>();
  const cost = (m: Content) => {
    const cached = costs.get(m);
    if (cached !== undefined) return cached;
    const value = 8 + m.parts.reduce((n, p) => n + estimate(String(p.text || '')), 0);
    costs.set(m, value);
    return value;
  };
  const total = () => contents.reduce((n, m) => n + cost(m), 0);
  const working = () => contents.filter(m => ['history', 'current', 'state', 'retrieval'].includes(m.cacheSegment || '')).reduce((n, m) => n + cost(m), 0);
  const history = contents.filter(m => m.cacheSegment === 'history');
  // Keep the last exchange plus an unfinished assistant continuation intact.
  const protectedStart = Math.max(0, history.length - 2);
  let removedHistory = 0;
  /** P0：本次为了装进预算而裁掉的「未覆盖」回合数（>0 表示这一轮是降级观感，不是拒单）。 */
  let droppedUncoveredTurns = 0;
  let summarizedHistory=new Set<T>();
  const hasSeparateCurrent=source.some(m=>m.cacheSegment==='current');
  const historyEnd=options.historyEndTurn===undefined?undefined:options.historyEndTurn-(hasSeparateCurrent?1:0);
  const absoluteTurn=new Map<T,number>();
  if(historyEnd!==undefined){let turn=historyEnd;for(let i=history.length-1;i>=0;i--){absoluteTurn.set(history[i],turn);if(history[i].role==='user')turn--;}}
  const memories = source.filter(m => m.cacheSegment === 'state' || m.cacheSegment === 'retrieval');
  const ordinary = source.filter(m => !memories.includes(m));
  const currentCost = ordinary.filter(m => m.cacheSegment === 'current').reduce((n,m) => n + cost(m), 0);
  const fixedCost = ordinary.filter(m => m.cacheSegment !== 'history' && m.cacheSegment !== 'current').reduce((n,m) => n + cost(m), 0);
  const protectedCost = history.slice(protectedStart).reduce((n,m) => n + cost(m), currentCost);
  let hardMemory = Math.max(0, Math.min(limits.tokens - protectedCost, limits.inputTokens - fixedCost - protectedCost) - memories.length * 8);
  const textOf = (m: Content) => m.parts.map(p => p.text || '').join('\n');
  const fullState = memories.filter(m => m.cacheSegment === 'state').map(textOf).join('\n');
  const fullRetrieval = memories.filter(m => m.cacheSegment === 'retrieval').map(textOf).join('\n');
  const query=options.query ?? [...source].reverse().find(m=>m.cacheSegment==='current'||m.cacheSegment==='history'&&m.role==='user')?.parts.map(p=>p.text||'').join('\n') ?? '';
  // Saved candidates are not pre-capped by a second recap/fact count. Preserve
  // uncovered source before optional memory consumes the remaining tier space.
  const possibleCoverage=admittedSummaryCoverage(fullState);
  if((options.coverageMode||possibleCoverage.length)&&historyEnd!==undefined) {
    const requiredCost=history.reduce((n,m,i)=>n+(i>=protectedStart||!coveredTurn(absoluteTurn.get(m)!,possibleCoverage)?cost(m):0),currentCost);
    hardMemory=Math.max(0,Math.min(limits.tokens-requiredCost,limits.inputTokens-fixedCost-requiredCost)-memories.length*8);
  }
  let memoryStats:{memoryUsage?:ReturnType<typeof fitStoryMemory>['memoryUsage'];memoryFocus:number;evidenceGoals:number;evidenceGroups:number;memoryCapacity?:{candidateItems:number;selectedItems:number;omittedItems:number;memoryBudgetTokens:number}}={memoryFocus:0,evidenceGoals:0,evidenceGroups:0};
  // Recompute coverage after each batch: dropping prose must never also drop
  // the recap that was skipped because that prose was visible beforehand.
  for (;;) {
    const kept = history.slice(removedHistory).filter(m=>!summarizedHistory.has(m)), original = kept.map(textOf).join('\n');
    const from = historyEnd === undefined || !kept.length ? undefined : Math.max(1, Math.min(...kept.map(m=>absoluteTurn.get(m)!)));
    const dedupe = (text: string) => text.split('\n').filter(line => admittedSummaryCoverage(line).length>0 || confirmed(line) || line.length < 16 || !original.includes(line)).join('\n');
    const historyCost = kept.reduce((n,m) => n + cost(m), currentCost);
    const memory = fitStoryMemory(dedupe(outsideVisibleHistory(fullState, from, options.historyEndTurn)), dedupe(fullRetrieval), limits, estimate, historyCost, hardMemory, query);
    memoryStats={memoryUsage:memory.memoryUsage,memoryFocus:memory.memoryFocus,evidenceGoals:memory.evidenceGoals,evidenceGroups:memory.evidenceGroups,memoryCapacity:memory.memoryCapacity};
    const coverage=admittedSummaryCoverage(memory.stateBlock);
    const summarized=new Set(history.filter(m=>absoluteTurn.has(m)&&coveredTurn(absoluteTurn.get(m)!,coverage)
      &&(hasSeparateCurrent||absoluteTurn.get(m)!<historyEnd!)));
    if(summarized.size!==summarizedHistory.size||[...summarized].some(m=>!summarizedHistory.has(m))){summarizedHistory=summarized;continue;}
    let stateAdded = false, retrievalAdded = false;
    const removed = new Set([...history.slice(0, removedHistory),...summarizedHistory]);
    contents = source.filter(m => !removed.has(m)).flatMap(m => {
      if (m.cacheSegment !== 'state' && m.cacheSegment !== 'retrieval') return [m];
      const isState = m.cacheSegment === 'state';
      if (isState ? stateAdded : retrievalAdded) return [];
      if (isState) stateAdded = true; else retrievalAdded = true;
      const text = isState ? memory.stateBlock : memory.retrievalBlock;
      return text ? [{ ...m, parts: [{ text }] } as T] : [];
    });
    if ((total() <= limits.inputTokens && working() <= limits.tokens) || removedHistory >= protectedStart) break;
    // A covered-history layout must not hide pending/gap evidence to hit a quota.
    // 2026-10-27（P0）：但「一条都不能裁」会让上百回合未覆盖尾巴的长剧情每轮直接 413，
    // 连最后一轮都演不下去。改为：只保住最近 keepUncoveredTurns 个未覆盖回合，更旧的允许裁
    // （原文仍在归档，可被检索召回）；只有连这段保底都要丢时才拒单。
    // Without absolute turn positions a recap cannot authorize omission or prove
    // an uncovered-tail failure. Use the ordinary bounded window in that case.
    if((coverage.length||options.coverageMode)&&historyEnd!==undefined){
      if(coverageStrict())throw new StoryInputBudgetError();
      const uncoveredKept=kept.filter(m=>m.role==='user'&&absoluteTurn.has(m)&&!coveredTurn(absoluteTurn.get(m)!,coverage)).length;
      if(uncoveredKept<=keepUncoveredTurns())throw new StoryInputBudgetError();
    }
    const chunk=Math.max(2,options.chunk||8),excess=Math.max(total()-limits.inputTokens,working()-limits.tokens);
    let end=removedHistory,freed=0;
    while(end<protectedStart&&freed<excess)freed+=cost(history[end++]);
    const nextRemoved=Math.min(protectedStart,removedHistory+Math.max(chunk,Math.ceil((end-removedHistory)/chunk)*chunk));
    droppedUncoveredTurns+=history.slice(removedHistory,nextRemoved)
      .filter(m=>m.role==='user'&&absoluteTurn.has(m)&&!coveredTurn(absoluteTurn.get(m)!,coverage)).length;
    removedHistory=nextRemoved;
  }
  // A single large current exchange may use remaining total capacity. The total
  // ceiling is never bypassed, including continuations and rewrite nudges.
  if (total() > limits.inputTokens) throw new StoryInputBudgetError();
  const retainedHistoryIndices=history.flatMap((m,i)=>contents.includes(m)?[i]:[]);
  const raw=contents.filter(m=>m.cacheSegment==='history'||m.cacheSegment==='current');
  const rawInput={messages:raw.length,user:raw.filter(m=>m.role==='user').length,
    assistant:raw.filter(m=>m.role==='model'||m.role==='assistant').length,
    estimatedTokens:raw.reduce((n,m)=>n+estimate(m.parts.map(p=>p.text||'').join('')),0),removedMessages:history.length-retainedHistoryIndices.length};
  return { contents, estimatedInputTokens: total(), estimatedWorkingTokens: working(),
    borrowedWorkingTokens:0,
    rawInput,
    removedHistory:history.length-retainedHistoryIndices.length,coverageRemovedMessages:summarizedHistory.size,
    degraded:droppedUncoveredTurns>0,droppedUncoveredTurns,coverageKeepTurns:keepUncoveredTurns(),
    firstRetainedHistoryIndex:retainedHistoryIndices[0]??history.length,retainedHistoryIndices,...memoryStats };
}

/** Story prose follows verified chapter progress, never a tier's message count.
 * Fixed controls are deducted from the sole total capacity. No uncovered
 * source is removed to make a request fit, including during summary backlog.
 * Chat retains its existing allocator until explicitly migrated. */
function budgetProgressStoryRequest<T extends Content>(source: readonly T[], limits: StoryContextLimits, estimate: Estimate,
  options: {historyEndTurn?:number;query?:string}) {
  const cost=(m:Content)=>8+m.parts.reduce((n,p)=>n+estimate(String(p.text||'')),0);
  const textOf=(m:Content)=>m.parts.map(p=>String(p.text||'')).join('\n');
  const history=source.filter(m=>m.cacheSegment==='history');
  const memories=source.filter(m=>m.cacheSegment==='state'||m.cacheSegment==='retrieval');
  const ordinary=source.filter(m=>!memories.includes(m));
  const current=ordinary.filter(m=>m.cacheSegment==='current');
  const fixedCost=ordinary.filter(m=>m.cacheSegment!=='history'&&m.cacheSegment!=='current').reduce((n,m)=>n+cost(m),0);
  const absoluteTurn=new Map<T,number>();
  if(options.historyEndTurn!==undefined){
    let turn=options.historyEndTurn-(current.length?1:0);
    for(let i=history.length-1;i>=0;i--){absoluteTurn.set(history[i],turn);if(history[i].role==='user')turn--;}
  }
  // Pending player input keeps the preceding complete exchange as its anchor.
  const protectedStart=Math.max(0,history.length-(history.at(-1)?.role==='user'?3:2));
  const fullState=memories.filter(m=>m.cacheSegment==='state').map(textOf).join('\n');
  const fullRetrieval=memories.filter(m=>m.cacheSegment==='retrieval').map(textOf).join('\n');
  const query=options.query??[...source].reverse().find(m=>m.cacheSegment==='current'||m.cacheSegment==='history'&&m.role==='user')?.parts.map(p=>p.text||'').join('\n')??'';
  const evidence=prioritizeMemoryEvidence(fullRetrieval,query);
  const requiredEvidence=new Set(!limits.memoryControls&&evidence.recall?evidence.goals.filter(g=>g.hasSource).map(g=>g.order):[]);
  const units=memoryUnits(fullState);
  const headers=units.filter(u=>!u.recap&&/^\s*(?:【[^】]*】|\[[^\]]*\])\s*$/.test(u.text));
  const proofs=units.filter(u=>admittedSummaryCoverage(u.text).some(r=>history.some((m,i)=>i<protectedStart&&absoluteTurn.has(m)&&coveredTurn(absoluteTurn.get(m)!,[r]))));
  // A replacing recap is mandatory in this exact request, not just present in storage.
  const requiredTexts=new Set(proofs.map(u=>u.text));
  const origin=units.filter(u=>u.recap).sort((a,b)=>a.from-b.from||(b.to-b.from)-(a.to-a.from))[0];
  if(origin)requiredTexts.add(origin.text);
  for(const u of units){
    if(u.recap||headers.includes(u))continue;
    let continuity=true;
    try{const row=JSON.parse(u.text);continuity=confirmed(u.text)||pinned(u.text)||['state','plan','profile'].includes(row.factKind)||/^state:/.test(row.memory||row.id||'');}catch{/* Plain current-state lines are necessary context. */}
    if(continuity&&(!limits.memoryControls||confirmed(u.text)))requiredTexts.add(u.text);
  }
  const coverage=admittedSummaryCoverage(proofs.map(u=>u.text).join('\n'));
  const removed=new Set(history.filter((m,i)=>i<protectedStart&&absoluteTurn.has(m)&&coveredTurn(absoluteTurn.get(m)!,coverage)));
  const kept=history.filter(m=>!removed.has(m));
  const rawCost=[...kept,...current].reduce((n,m)=>n+cost(m),0);
  const requiredState=units.filter(u=>requiredTexts.has(u.text)||pinned(u.text));
  const requiredGroups=evidence.groups.filter(g=>requiredEvidence.has(g.order));
  const minimumMemory=(requiredState.length?estimate([...headers,...requiredState].map(u=>u.text).join('\n')):0)
    +(requiredGroups.length?estimate([...(evidence.header?[evidence.header]:[]),...requiredGroups.map(g=>g.text)].join('\n')):0)
    +((requiredState.length||requiredGroups.length)?memories.length*8:0);
  const hardWorking=Math.max(0,limits.inputTokens-fixedCost);
  if(rawCost+minimumMemory>hardWorking)throw new StoryInputBudgetError();
  const workingTarget=hardWorking;
  const memoryCeiling=Math.max(0,workingTarget-rawCost-memories.length*8);
  const memory=fitStoryMemory(fullState,fullRetrieval,{...limits,tokens:workingTarget},estimate,rawCost,memoryCeiling,query,requiredTexts,requiredEvidence);
  let stateAdded=false,retrievalAdded=false;
  const contents=source.filter(m=>!removed.has(m)).flatMap(m=>{
    if(m.cacheSegment!=='state'&&m.cacheSegment!=='retrieval')return [m];
    const isState=m.cacheSegment==='state';
    if(isState?stateAdded:retrievalAdded)return [];
    if(isState)stateAdded=true;else retrievalAdded=true;
    const text=isState?memory.stateBlock:memory.retrievalBlock;
    return text?[{...m,parts:[{text}]} as T]:[];
  });
  const admitted=admittedSummaryCoverage(memory.stateBlock);
  if([...removed].some(m=>!coveredTurn(absoluteTurn.get(m)!,admitted)))throw new StoryInputBudgetError();
  const estimatedInputTokens=contents.reduce((n,m)=>n+cost(m),0);
  const estimatedWorkingTokens=contents.filter(m=>['history','current','state','retrieval'].includes(m.cacheSegment||'')).reduce((n,m)=>n+cost(m),0);
  if(estimatedInputTokens>limits.inputTokens)throw new StoryInputBudgetError();
  const retainedHistoryIndices=history.flatMap((m,i)=>removed.has(m)?[]:[i]);
  const raw=contents.filter(m=>m.cacheSegment==='history'||m.cacheSegment==='current');
  return {contents,estimatedInputTokens,estimatedWorkingTokens,
    borrowedWorkingTokens:0,
    rawInput:{messages:raw.length,user:raw.filter(m=>m.role==='user').length,assistant:raw.filter(m=>m.role==='model'||m.role==='assistant').length,
      estimatedTokens:raw.reduce((n,m)=>n+estimate(textOf(m)),0),removedMessages:removed.size},
    removedHistory:removed.size,coverageRemovedMessages:removed.size,
    degraded:false,droppedUncoveredTurns:0,coverageKeepTurns:kept.filter(m=>m.role==='user').length,
    firstRetainedHistoryIndex:retainedHistoryIndices[0]??history.length,retainedHistoryIndices,
    memoryUsage:memory.memoryUsage,memoryCapacity:memory.memoryCapacity,memoryFocus:memory.memoryFocus,evidenceGoals:memory.evidenceGoals,evidenceGroups:memory.evidenceGroups};
}
