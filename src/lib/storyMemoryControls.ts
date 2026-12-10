/** Applies to dispatched memory, never archive retention or reply length. */
export interface StoryMemoryControls {
  inputTokens: number;
  currentState: boolean;
  historicalFacts: boolean;
  retrieval: boolean;
}
export const DEFAULT_STORY_MEMORY_CONTROLS: Readonly<StoryMemoryControls> = Object.freeze({
  inputTokens: 6000, currentState: true, historicalFacts: false, retrieval: true,
});
export function validStoryMemoryControls(value: unknown): value is StoryMemoryControls {
  const v = value as StoryMemoryControls | null;
  return !!v && !Array.isArray(v) && Number.isInteger(v.inputTokens) && v.inputTokens >= 1000 && v.inputTokens <= 108000
    && typeof v.currentState === 'boolean' && typeof v.historicalFacts === 'boolean' && typeof v.retrieval === 'boolean';
}
export function resolveStoryMemoryControls(value?: StoryMemoryControls | null): StoryMemoryControls {
  return validStoryMemoryControls(value)
    ? {inputTokens:value.inputTokens,currentState:value.currentState,historicalFacts:value.historicalFacts,retrieval:value.retrieval}
    : {...DEFAULT_STORY_MEMORY_CONTROLS};
}
