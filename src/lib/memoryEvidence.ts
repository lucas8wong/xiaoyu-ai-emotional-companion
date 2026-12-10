/** Additive, source-linked records. Message indices refer to the owner's archive. */
export interface MemoryEvidence {
  message: number;
  offset: number;
  role: string;
  quote: string;
  at?: string;
}
export interface ExtractedMemoryFact {
  id: string;
  kind: 'event' | 'state' | 'plan' | 'claim' | 'profile';
  subject: string;
  key: string;
  value: string;
  text: string;
  evidence: MemoryEvidence[];
  replaces: string[];
  date?: string;
  target?: 'place' | 'time' | 'goal' | 'address';
}
export interface MemoryJob {
  state: 'running' | 'failed' | 'idle';
  from: number;
  to: number;
  updatedAt: number;
  attempts: number;
  retryAfter?: number;
  /** Content-free cause, independent of an upstream HTTP-success receipt. */
  errorCode?:string;
  /** 2026-10-27：诊断用的「对不上的名字」（≤40 字），不含原文。 */
  errorDetail?:string;
  policyVersion?:string;
}
