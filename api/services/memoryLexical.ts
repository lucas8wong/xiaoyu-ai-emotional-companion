/** Local recall fallback; no remote call and no expansion of the prompt window. */
const STOP = new Set(['what','when','where','with','this','that','have','your','you','and','the','今天','明天','昨天','现在','觉得','记得','什么','怎么','可以','我们','你们','一个','那个','这个','用户']);
function terms(text: string): Set<string> {
  const normalized = text.toLowerCase();
  const result = new Set<string>();
  for (const word of normalized.match(/[a-z0-9]{3,}/g) || []) {
    if (!STOP.has(word)) result.add(word);
  }
  for (const run of normalized.match(/[\u3400-\u9fff]{2,}/g) || []) {
    for (let i = 0; i < run.length - 1; i++) {
      const pair = run.slice(i, i + 2);
      if (!STOP.has(pair)) result.add(pair);
    }
  }
  return result;
}

export function lexicalRecall<T extends { text: string; at: number }>(pool: T[], query: string, limit: number): T[] {
  const wanted = terms(query.slice(-400));
  if (!wanted.size) return [];
  const candidates = pool.map(item => {
    const matches = [...terms(item.text)].filter(term => wanted.has(term));
    const specificWord = matches.some(term => /^[a-z0-9]{4,}$/.test(term));
    return { item, score: matches.length, qualifies: specificWord || matches.length >= 2 };
  });
  return candidates
    .filter(candidate => candidate.qualifies)
    .sort((a, b) => b.score - a.score || b.item.at - a.item.at)
    .slice(0, limit)
    .map(candidate => candidate.item);
}
