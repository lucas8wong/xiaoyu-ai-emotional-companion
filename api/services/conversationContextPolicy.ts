import 'dotenv/config';

/** One entitlement policy for Chat and Story. Provider price never changes memory. */
const positive = (name: string, fallback: number) => {
  const n = Number(process.env[name]);
  return Number.isFinite(n) && n > 0 ? Math.floor(n) : fallback;
};
export const CONVERSATION_CONTEXT = {
  free: { count: positive('CONTEXT_FREE', 30), tokens: positive('CONTEXT_TOKEN_FREE', 8000) },
  plus: { count: positive('CONTEXT_PLUS', 60), tokens: positive('CONTEXT_TOKEN_PLUS', 24000) },
  pro: { count: positive('CONTEXT_PRO', 120), tokens: positive('CONTEXT_TOKEN_PRO', 40000) },
  max: { count: positive('CONTEXT_MAX', 240), tokens: positive('CONTEXT_TOKEN_MAX', 56000) },
  mini: { count: 360, tokens: positive('CONTEXT_TOKEN_MINI', 72000) },
  flagship: { count: 480, tokens: positive('CONTEXT_TOKEN_FLAGSHIP', 92000) },
};
export const CONTEXT_TIERS=['free','plus','pro','max','mini','flagship'] as const;
export function conversationContextLimits(plan: string,userId?:string) {
  void userId; // Kept for existing callers; capacity depends only on the tier.
  const base = CONVERSATION_CONTEXT[plan as keyof typeof CONVERSATION_CONTEXT] || CONVERSATION_CONTEXT.free;
  // Existing CONTEXT_TOKEN_* values remain compatible configuration inputs.
  // The derived full-input ceiling is now the sole capacity, not a second
  // history/memory target. Dispatch deducts fixed controls before allocation.
  const configured=positive('CONTEXT_INPUT_'+(plan in CONVERSATION_CONTEXT?plan:'free').toUpperCase(),base.tokens+16000);
  const inputTokens = configured;
  return { ...base, tokens: inputTokens, memoryTokens: inputTokens, inputTokens };
}
/** A preference, never a reservation: unused memory space belongs to prose.
 * Short histories let memory borrow the rest of the same working set. */
export const conversationMemoryBudget = (tokens: number, historyTokens = tokens) =>
  Math.max(Math.floor(tokens * .25), tokens - Math.max(0, historyTokens));
