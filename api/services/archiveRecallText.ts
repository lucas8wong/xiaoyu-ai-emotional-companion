const RECALL_CHUNK_CHARS = 110;
const RECALL_OVERLAP_CHARS = 20;

/**
 * 把一条消息切成 ≤110 字的块，优先在句号/问号/感叹号/换行处断开。
 * 纯函数，单测直接钉住「不超长、覆盖完整、有重叠」。
 */
export function splitRecallText(text: string, max = RECALL_CHUNK_CHARS): Array<{ text: string; start: number }> {
  const s = String(text || '');
  if (!s) return [];
  if (s.length <= max) return [{ text: s, start: 0 }];
  const out: Array<{ text: string; start: number }> = [];
  let start = 0;
  while (start < s.length) {
    let end = Math.min(s.length, start + max);
    if (end < s.length) {
      const win = s.slice(start, end);
      const cut = Math.max(win.lastIndexOf('。'), win.lastIndexOf('！'), win.lastIndexOf('？'), win.lastIndexOf('\n'), win.lastIndexOf('. '));
      if (cut > Math.floor(max * 0.45)) end = start + cut + 1;
    }
    const part = s.slice(start, end).trim();
    if (part) out.push({ text: part, start });
    if (end >= s.length) break;
    start = Math.max(start + 1, end - RECALL_OVERLAP_CHARS);
  }
  return out;
}

/**
 * 常见同义改写扩展（B 方案的小补丁，不是关键词召回）。
 * 例如「出生」→「生日」、「小动物」→「猫/狗」、「营生」→「工作/店」：
 * 只把这些词追加到查询向量与 IDF 候选里，帮助语义模型跨过同义词，不改变检索范围。
 */
const RECALL_SYNONYMS: Array<{ re: RegExp; terms: string[] }> = [
  { re: /出生|出生日期|哪年出生|哪一天出生|哪天出生/, terms: ['生日', '出生日期'] },
  { re: /小动物|宠物|动物/, terms: ['猫', '狗', '宠物'] },
  { re: /营生|谋生|靠什么生活|做什么工作|职业/, terms: ['工作', '职业', '店', '书店', '公司'] },
  { re: /弹琴|弹的什么乐器|乐器/, terms: ['钢琴', '琴'] },
  { re: /声音|声响/, terms: ['声音', '雨声', '音乐'] },
  { re: /盒子|木盒/, terms: ['盒子', '木盒', '盒'] },
  { re: /伞/, terms: ['雨伞', '黑伞', '伞柄'] },
];

export function synonymExpansionEnabled(): boolean {
  return process.env.RP_RECALL_SYNONYMS !== '0';
}

export function expandRecallQuery(query: string): string {
  const q = String(query || '');
  if (!synonymExpansionEnabled()) return q;
  const add: string[] = [];
  for (const { re, terms } of RECALL_SYNONYMS) {
    if (!re.test(q)) continue;
    for (const t of terms) if (!q.includes(t) && !add.includes(t)) add.push(t);
  }
  return add.length ? q + ' ' + add.slice(0, 8).join(' ') : q;
}

/**
 * 是否值得检索：用户是否在**指代旧事**，而不是「你好/继续/晚安」。
 * 这是触发闸，不是关键词检索：真正找哪一段仍由语义 + IDF 决定。
 */
export function shouldRecallQuery(query: string, castNames: readonly string[] = []): boolean {
  const q = String(query || '').trim();
  if ((castNames || []).some((n) => n && q.includes(n))) return true;
  if (q.length < 4) return false;
  return /(记得|想起|上次|之前|以前|曾经|当时|那天|当年|后来|第一次|答应|说过|约定|承诺|那个|那件|那次|那把|那只|那本|那位|谁|叫什么|名字|生日|为什么|怎么|认识|多久|哪里|哪年|哪一天|哪天|哪个|什么时候|住在|藏|装了什么|放了什么|是什么|有什么|什么声音|什么乐器|小动物|妹妹|弟弟|哥哥|姐姐|猫|狗|店|树|盒|伤|疤|弹琴|琴|声音|音乐|唱歌|看.{0,2}什么|听.{0,2}什么|开.{0,2}什么|做.{0,2}什么|干.{0,2}什么|去哪|去哪儿|什么地方|哪座城市)/.test(q);
}
