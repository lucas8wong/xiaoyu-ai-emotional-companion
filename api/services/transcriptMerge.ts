interface TranscriptMessage { role: string; content: string; timestamp?: number }

/** Prefix lengths at every archive position, in linear message comparisons.
 * Repeated short replies must not turn every save into a quadratic scan.
 */
function overlaps<T extends TranscriptMessage>(previous: readonly T[], next: readonly T[]): number[] {
  const keys = new Map<string, number>();
  const key = (m: T) => {
    const value = JSON.stringify([m.role, m.content]);
    if (!keys.has(value)) keys.set(value, keys.size + 1);
    return keys.get(value)!;
  };
  const input = [...next.map(key), 0, ...previous.map(key)];
  const z = new Array<number>(input.length).fill(0);
  for (let i = 1, left = 0, right = 0; i < input.length; i++) {
    if (i <= right) z[i] = Math.min(right - i + 1, z[i - left]);
    while (i + z[i] < input.length && input[z[i]] === input[i + z[i]]) z[i]++;
    if (i + z[i] - 1 > right) { left = i; right = i + z[i] - 1; }
  }
  return z.slice(next.length + 1);
}

/** Preserve the prefix and replace only an identifiable editable suffix.
 * Content alone is ambiguous after thousands of repeated replies. Prefer a
 * matching saved timestamp; reject ambiguous legacy windows instead of erasing
 * years of history by choosing the first textual match.
 */
export function mergeTranscript<T extends TranscriptMessage>(previous: T[], next: T[], trustTimestamps = true): T[] {
  if (!previous.length) return next;
  if (!next.length) return previous;
  const matches = overlaps(previous, next);
  const timestamp = next[0].timestamp;
  const anchored = trustTimestamps && Number.isFinite(timestamp)
    ? matches.flatMap((length, i) => length > 0 && previous[i].timestamp === timestamp
      && Array.from({ length: Math.min(4, length) }, (_, j) => j).every(j =>
        Number.isFinite(next[j].timestamp) && previous[i + j].timestamp === next[j].timestamp) ? [i] : [])
    : [];
  const candidates = anchored.length ? anchored : matches.flatMap((length, i) => length > 0 ? [i] : []);
  let start = -1, score = 0, ambiguous = false;
  for (const i of candidates) {
    if (matches[i] > score) { start = i; score = matches[i]; ambiguous = false; }
    else if (matches[i] === score) ambiguous = true;
  }
  if (ambiguous) throw new Error('ARCHIVE_HISTORY_CONFLICT');
  if (start < 0) {
    if (previous.length <= 256) return next;
    throw new Error('ARCHIVE_HISTORY_CONFLICT');
  }
  return [...previous.slice(0, start), ...next];
}
