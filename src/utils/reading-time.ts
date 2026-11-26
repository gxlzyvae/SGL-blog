/**
 * 阅读时间估算
 * ---------------------------------------------------------------
 * 中文按字符数、英文按单词数分别计算，再取合计。
 * 代码块不计入正文长度（读代码的速度和读散文完全不同，但这里只做粗略估算）。
 */

/** 中文阅读速度：每分钟约 350 字 */
const CJK_PER_MINUTE = 350;
/** 英文阅读速度：每分钟约 220 词 */
const WORDS_PER_MINUTE = 220;

const CJK_PATTERN = /[\u3400-\u4dbf\u4e00-\u9fff\u3040-\u30ff\uac00-\ud7af]/g;

/** 去掉代码块、行内代码、HTML、图片与链接语法后再统计 */
function normalize(text: string): string {
  return text
    .replace(/```[\s\S]*?```/g, ' ')
    .replace(/<[^>]+>/g, ' ')
    .replace(/!\[[^\]]*\]\([^)]*\)/g, ' ')
    .replace(/\[([^\]]*)\]\([^)]*\)/g, '$1')
    .replace(/`[^`]*`/g, ' ');
}

/** 返回估算的阅读分钟数（最小 1 分钟） */
export function getReadingMinutes(body: string | undefined): number {
  if (!body) return 1;

  const text = normalize(body);
  const cjkCount = (text.match(CJK_PATTERN) ?? []).length;
  const latinWords = (text.replace(CJK_PATTERN, ' ').match(/[A-Za-z0-9][A-Za-z0-9'’-]*/g) ?? []).length;

  const minutes = cjkCount / CJK_PER_MINUTE + latinWords / WORDS_PER_MINUTE;
  return Math.max(1, Math.round(minutes));
}

/** 展示用文案：约 8 分钟 */
export function formatReadingTime(minutes: number): string {
  return `约 ${minutes} 分钟`;
}

/** 粗略统计正文字数（中文字符 + 英文单词） */
export function getWordCount(body: string | undefined): number {
  if (!body) return 0;
  const text = normalize(body);
  const cjkCount = (text.match(CJK_PATTERN) ?? []).length;
  const latinWords = (text.replace(CJK_PATTERN, ' ').match(/[A-Za-z0-9][A-Za-z0-9'’-]*/g) ?? []).length;
  return cjkCount + latinWords;
}
