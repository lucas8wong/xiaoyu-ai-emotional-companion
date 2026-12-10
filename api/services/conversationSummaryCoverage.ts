import {createHash} from 'node:crypto';
import type {ExtractedMemoryFact} from '../../src/lib/memoryEvidence.js';

export interface VerifiedConversationSummary {
  version:1; from:number; to:number; text:string; sourceHash:string;
  archiveScope:string; sourceRevision:number; sourceEndMessage:number;
  /** Set only when active-archive catch-up has reached its small unsummarized tail. */
  coverageActivated?:boolean;
  extractionVersion?:2;
  facts?:ExtractedMemoryFact[];
  noMaterialChange?:boolean;
  /** 2026-10-27：1=普通章节（10 回合级）；2=由多章合并出的「长篇回顾」。 */
  level?:1|2;
  /** 合并出的长篇回顾记录它吞掉了哪些段落（审计用，不参与选择）。 */
  mergedFrom?:string[];
  checkedAt?:number;
  sourceStartMessage?:number;
  /** An archived unanswered user turn followed by a later user turn, never a pending current input. */
  historicalUnanswered?:true;
}
export type CoverageRange={from:number;to:number};
export function validSummary(value:unknown):value is VerifiedConversationSummary {
  const s=value as VerifiedConversationSummary;
  return !!s&&s.version===1&&Number.isInteger(s.from)&&s.from>0&&Number.isInteger(s.to)&&s.to>=s.from
    &&typeof s.text==='string'&&!!s.text.trim()&&/^[a-f0-9]{64}$/.test(s.sourceHash)
    &&typeof s.archiveScope==='string'&&!!s.archiveScope&&Number.isInteger(s.sourceRevision)&&s.sourceRevision>=0
    &&Number.isInteger(s.sourceEndMessage)&&s.sourceEndMessage>0;
}
export function mergedCoverage(ranges:readonly CoverageRange[]):CoverageRange[] {
  const result:CoverageRange[]=[];
  for(const r of ranges.filter(r=>Number.isInteger(r.from)&&r.from>0&&Number.isInteger(r.to)&&r.to>=r.from).sort((a,b)=>a.from-b.from)) {
    const last=result.at(-1);
    if(last&&r.from<=last.to+1)last.to=Math.max(last.to,r.to);else result.push({...r});
  }
  return result;
}
export const coveredTurn=(turn:number,ranges:readonly CoverageRange[])=>ranges.some(r=>turn>=r.from&&turn<=r.to);
export const coveredPrefix=(ranges:readonly CoverageRange[])=>{const first=mergedCoverage(ranges)[0];return first?.from===1?first.to:0;};
export function sourceDigest(messages:readonly {role?:string;content?:string|null}[]):string {
  return createHash('sha256').update(JSON.stringify(messages.map(m=>({role:m.role,content:String(m.content||'')})))).digest('hex');
}
/** A real archive edit invalidates intersecting summaries; ordinary appends do not. */
export function summaryStillCurrent(s:VerifiedConversationSummary,scope:string,info:{revision:number;rewriteFloor?:number;rewrites?:Array<{revision:number;from:number}>}):boolean {
  return validSummary(s)&&s.archiveScope===scope&&s.sourceRevision<=info.revision
    &&s.sourceRevision>=(info.rewriteFloor||0)
    &&!(info.rewrites||[]).some(e=>e.revision>s.sourceRevision&&e.from<s.sourceEndMessage);
}
/** Only server-authored automatic memory rows can remove original messages. */
export function admittedSummaryCoverage(block:string):CoverageRange[] {
  const ranges:CoverageRange[]=[];
  for(const line of block.split('\n'))try {
    const row=JSON.parse(line);
    if(row.source==='automatic'&&/^recap:\d+:\d+$/.test(row.memory||row.id||'')&&row.coverage?.version===1
      &&/^[a-f0-9]{64}$/.test(row.coverage.sourceHash||'')
      &&(row.memory||row.id)===`recap:${row.coverage.from}:${row.coverage.to}`)ranges.push({from:row.coverage.from,to:row.coverage.to});
  }catch{/* Memory text/quotations never become provenance. */}
  return mergedCoverage(ranges);
}
