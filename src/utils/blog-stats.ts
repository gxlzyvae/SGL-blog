/**
 * 博客统计
 * ---------------------------------------------------------------
 * 所有统计都在构建阶段算完，页面里不再各自计算，避免多处逻辑不一致。
 * 数据来源只有一处：Content Collections（经 utils/blog.ts 过滤草稿并排序）。
 */

import { siteStartYear } from '@/config/site';
import { getCategoryStats, getPosts, type BlogPost } from './blog';

const DAY_MS = 86_400_000;

/** 0 = 没有文章，4 = 4 篇及以上 */
export type ActivityLevel = 0 | 1 | 2 | 3 | 4;

export interface ActivityDay {
  /** 是否属于当前年份（false 表示日历首尾的补位格） */
  inYear: boolean;
  /** 悬停提示，例如「11 月 26 日 · 1 篇」 */
  tip: string;
  count: number;
  level: ActivityLevel;
}

export interface YearActivity {
  year: number;
  /** 按周分组，每组 7 天（周一 → 周日） */
  weeks: ActivityDay[][];
  /** 月份标签及其所在列 */
  monthLabels: { name: string; column: number }[];
  total: number;
  activeDays: number;
}

export interface CategoryShare {
  name: string;
  slug: string;
  count: number;
  /** 占全部文章的比例（四舍五入到整数） */
  percent: number;
}

export interface BlogStats {
  totalPosts: number;
  postsThisMonth: number;
  categoryCount: number;
  startYear: number;
  categoryShares: CategoryShare[];
  recentPosts: BlogPost[];
  currentYear: number;
  /** 按年份倒序：当前年份永远在列表里，其余为有文章的年份 */
  activities: YearActivity[];
}

/** 取 UTC 日期键，避免构建机时区导致日期漂移（frontmatter 的日期是 UTC 零点） */
function toDateKey(date: Date): string {
  const year = date.getUTCFullYear();
  const month = `${date.getUTCMonth() + 1}`.padStart(2, '0');
  const day = `${date.getUTCDate()}`.padStart(2, '0');
  return `${year}-${month}-${day}`;
}

function toLevel(count: number): ActivityLevel {
  if (count <= 0) return 0;
  if (count === 1) return 1;
  if (count === 2) return 2;
  if (count === 3) return 3;
  return 4;
}

function formatTip(date: Date, count: number): string {
  return `${date.getUTCMonth() + 1} 月 ${date.getUTCDate()} 日 · ${count} 篇`;
}

/**
 * 生成某一年的写作日历
 * 以周一为一周的第一天，首尾用补位格对齐整周
 */
function buildYearActivity(year: number, daily: Map<string, number>): YearActivity {
  const firstDay = new Date(Date.UTC(year, 0, 1));
  const lastDay = new Date(Date.UTC(year, 11, 31));

  // getUTCDay: 周日 = 0，这里换算成周一 = 0
  const startOffset = (firstDay.getUTCDay() + 6) % 7;
  const endOffset = (lastDay.getUTCDay() + 6) % 7;

  const gridStart = new Date(firstDay.getTime() - startOffset * DAY_MS);
  const gridEnd = new Date(lastDay.getTime() + (6 - endOffset) * DAY_MS);
  const totalDays = Math.round((gridEnd.getTime() - gridStart.getTime()) / DAY_MS) + 1;

  const weeks: ActivityDay[][] = [];
  let total = 0;
  let activeDays = 0;

  for (let weekIndex = 0; weekIndex < totalDays / 7; weekIndex += 1) {
    const week: ActivityDay[] = [];

    for (let dayIndex = 0; dayIndex < 7; dayIndex += 1) {
      const date = new Date(gridStart.getTime() + (weekIndex * 7 + dayIndex) * DAY_MS);
      const inYear = date.getUTCFullYear() === year;
      const count = inYear ? (daily.get(toDateKey(date)) ?? 0) : 0;

      if (inYear) {
        total += count;
        if (count > 0) activeDays += 1;
      }

      week.push({
        inYear,
        tip: inYear ? formatTip(date, count) : '',
        count,
        level: toLevel(count),
      });
    }

    weeks.push(week);
  }

  const monthLabels: { name: string; column: number }[] = [];
  for (let month = 0; month < 12; month += 1) {
    const firstOfMonth = new Date(Date.UTC(year, month, 1));
    const offsetDays = Math.round((firstOfMonth.getTime() - gridStart.getTime()) / DAY_MS);
    const column = Math.floor(offsetDays / 7);
    const last = monthLabels[monthLabels.length - 1];

    // 同一个月落在同一列时不重复标注（避免月份标签重叠）
    if (!last || column > last.column) {
      monthLabels.push({ name: `${month + 1} 月`, column });
    }
  }

  return { year, weeks, monthLabels, total, activeDays };
}

export interface BlogStatsOptions {
  /** 最近更新取几篇 */
  recentLimit?: number;
  /** 用于计算「本月」的当前时间（测试时可注入） */
  now?: Date;
}

/** 一次性拿到侧栏需要的全部统计 */
export async function getBlogStats(options: BlogStatsOptions = {}): Promise<BlogStats> {
  const { recentLimit = 5, now = new Date() } = options;

  const posts = await getPosts();
  const totalPosts = posts.length;

  const currentYear = now.getUTCFullYear();
  const currentMonth = now.getUTCMonth();

  const postsThisMonth = posts.filter((post) => {
    const date = post.data.pubDate;
    return date.getUTCFullYear() === currentYear && date.getUTCMonth() === currentMonth;
  }).length;

  const categoryStats = await getCategoryStats();
  const categoryShares: CategoryShare[] = categoryStats.map(({ meta, count }) => ({
    name: meta.name,
    slug: meta.slug,
    count,
    percent: totalPosts > 0 ? Math.round((count / totalPosts) * 100) : 0,
  }));

  // 每日发文数
  const daily = new Map<string, number>();
  for (const post of posts) {
    const key = toDateKey(post.data.pubDate);
    daily.set(key, (daily.get(key) ?? 0) + 1);
  }

  // 年份列表：有文章的年份 + 当前年份（保证今年总是可查看）
  const years = [...new Set(posts.map((post) => post.data.pubDate.getUTCFullYear()))];
  if (!years.includes(currentYear)) years.push(currentYear);
  years.sort((a, b) => b - a);

  return {
    totalPosts,
    postsThisMonth,
    categoryCount: categoryStats.length,
    startYear: siteStartYear,
    categoryShares,
    recentPosts: posts.slice(0, recentLimit),
    currentYear,
    activities: years.map((year) => buildYearActivity(year, daily)),
  };
}
