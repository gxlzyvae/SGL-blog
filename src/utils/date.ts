/**
 * 日期格式化工具
 * ---------------------------------------------------------------
 * frontmatter 中的 `2026-11-26` 会被解析成 UTC 零点，因此统一使用 UTC 取值，
 * 避免构建机器的时区（Cloudflare Pages 为 UTC）导致日期偏差一天。
 */

const MONTHS = ['一', '二', '三', '四', '五', '六', '七', '八', '九', '十', '十一', '十二'];

function pad(value: number): string {
  return value.toString().padStart(2, '0');
}

/** 2026 年 11 月 26 日 */
export function formatDate(date: Date): string {
  return `${date.getUTCFullYear()} 年 ${date.getUTCMonth() + 1} 月 ${date.getUTCDate()} 日`;
}

/** 2026.11.26（Editorial 风格的数字日期） */
export function formatDot(date: Date): string {
  return `${date.getUTCFullYear()}.${pad(date.getUTCMonth() + 1)}.${pad(date.getUTCDate())}`;
}

/** 11.26 */
export function formatMonthDay(date: Date): string {
  return `${pad(date.getUTCMonth() + 1)}.${pad(date.getUTCDate())}`;
}

/** 机器可读的日期，用于 <time datetime=""> */
export function formatISO(date: Date): string {
  return date.toISOString();
}

/** 2026 年 11 月 */
export function formatYearMonth(year: number, monthIndex: number): string {
  return `${year} 年 ${monthIndex + 1} 月`;
}

/** 11 月 */
export function formatMonthName(monthIndex: number): string {
  return `${MONTHS[monthIndex] ?? monthIndex + 1} 月`;
}

/** 中文月份（数字），用于归档的月份标题，例如 11 月 */
export function formatMonthNumber(monthIndex: number): string {
  return `${pad(monthIndex + 1)} 月`;
}

/** 年份 */
export function getYear(date: Date): number {
  return date.getUTCFullYear();
}

/** 月份索引（0-11） */
export function getMonthIndex(date: Date): number {
  return date.getUTCMonth();
}

/** 是否同一天 */
export function isSameDay(a: Date, b: Date): boolean {
  return (
    a.getUTCFullYear() === b.getUTCFullYear() &&
    a.getUTCMonth() === b.getUTCMonth() &&
    a.getUTCDate() === b.getUTCDate()
  );
}
