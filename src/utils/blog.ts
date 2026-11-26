/**
 * 博客内容查询层
 * ---------------------------------------------------------------
 * 所有页面都通过这里的函数读取文章，避免在多个页面里重复维护数据逻辑。
 * 约定：
 * - 草稿（draft: true）在这里就被过滤掉，因此列表、RSS、归档、sitemap、搜索都不会出现草稿。
 * - 排序统一为「发布时间倒序」，同一天的文章按文件 id 排序，保证构建结果稳定。
 */

import { getCollection, type CollectionEntry } from 'astro:content';

import { categories, categoryMap, type CategoryMeta } from '../config/categories';
import { getMonthIndex, getYear } from './date';
import { getReadingMinutes } from './reading-time';

export type BlogPost = CollectionEntry<'blog'>;

/** 文章详情页 URL：由文件名（content layer 生成的 id）决定 */
export function postUrl(post: BlogPost): string {
  return `/blog/${post.id}/`;
}

/** 文章预计阅读分钟数 */
export function postReadingMinutes(post: BlogPost): number {
  return getReadingMinutes(post.body);
}

function byDateDesc(a: BlogPost, b: BlogPost): number {
  const diff = b.data.pubDate.getTime() - a.data.pubDate.getTime();
  return diff !== 0 ? diff : a.id.localeCompare(b.id);
}

/** 全部已发布文章（按时间倒序） */
export async function getPosts(): Promise<BlogPost[]> {
  const posts = await getCollection('blog', ({ data }) => data.draft !== true);
  return posts.sort(byDateDesc);
}

/** 精选文章；不足时用最新文章补齐，保证首页杂志布局的视觉完整 */
export async function getFeaturedPosts(limit = 3): Promise<BlogPost[]> {
  const posts = await getPosts();
  const featured = posts.filter((post) => post.data.featured).slice(0, limit);
  if (featured.length >= limit) return featured;

  const fallback = posts.filter((post) => !post.data.featured);
  return [...featured, ...fallback].slice(0, Math.min(limit, posts.length));
}

/** 最新文章（排除给定文章，用于首页"最新文章"区域） */
export async function getLatestPosts(limit = 4, excludeIds: string[] = []): Promise<BlogPost[]> {
  const posts = await getPosts();
  return posts.filter((post) => !excludeIds.includes(post.id)).slice(0, limit);
}

/** 某个分类下的文章 */
export async function getPostsByCategory(categoryName: string): Promise<BlogPost[]> {
  const posts = await getPosts();
  return posts.filter((post) => post.data.category === categoryName);
}

export interface CategoryStat {
  meta: CategoryMeta;
  count: number;
  posts: BlogPost[];
}

/** 有文章的分类（没有文章的分类不会出现在任何页面上） */
export async function getCategoryStats(): Promise<CategoryStat[]> {
  const posts = await getPosts();
  return categories
    .map((meta) => {
      const categoryPosts = posts.filter((post) => post.data.category === meta.name);
      return { meta, count: categoryPosts.length, posts: categoryPosts };
    })
    .filter((stat) => stat.count > 0);
}

/** 某个分类元数据（含 0 篇文章的分类，分类页用于给出空状态） */
export function getCategoryMeta(name: string): CategoryMeta | undefined {
  return categoryMap[name];
}

export interface TagStat {
  name: string;
  count: number;
}

/** 标签云：按出现次数倒序，次数相同按名称排序 */
export async function getTagStats(): Promise<TagStat[]> {
  const posts = await getPosts();
  const counter = new Map<string, number>();
  for (const post of posts) {
    for (const tag of post.data.tags) {
      counter.set(tag, (counter.get(tag) ?? 0) + 1);
    }
  }
  return [...counter.entries()]
    .map(([name, count]) => ({ name, count }))
    .sort((a, b) => b.count - a.count || a.name.localeCompare(b.name, 'zh-CN'));
}

export interface ArchiveMonth {
  monthIndex: number;
  posts: BlogPost[];
}

export interface ArchiveYear {
  year: number;
  count: number;
  months: ArchiveMonth[];
}

/** 按年份 / 月份归档，年份与月份均为倒序 */
export async function getArchives(): Promise<ArchiveYear[]> {
  const posts = await getPosts();
  const years = new Map<number, Map<number, BlogPost[]>>();

  for (const post of posts) {
    const year = getYear(post.data.pubDate);
    const month = getMonthIndex(post.data.pubDate);
    if (!years.has(year)) years.set(year, new Map());
    const months = years.get(year)!;
    if (!months.has(month)) months.set(month, []);
    months.get(month)!.push(post);
  }

  return [...years.entries()]
    .sort((a, b) => b[0] - a[0])
    .map(([year, months]) => {
      const monthList = [...months.entries()]
        .sort((a, b) => b[0] - a[0])
        .map(([monthIndex, monthPosts]) => ({ monthIndex, posts: monthPosts }));
      return {
        year,
        count: monthList.reduce((total, month) => total + month.posts.length, 0),
        months: monthList,
      };
    });
}

/** 相关文章：同分类优先，其次共享标签更多者优先 */
export async function getRelatedPosts(post: BlogPost, limit = 3): Promise<BlogPost[]> {
  const posts = await getPosts();
  const tags = new Set(post.data.tags);

  const scored = posts
    .filter((candidate) => candidate.id !== post.id)
    .map((candidate) => {
      const sharedTags = candidate.data.tags.filter((tag) => tags.has(tag)).length;
      const sameCategory = candidate.data.category === post.data.category ? 1 : 0;
      return { post: candidate, score: sameCategory * 3 + sharedTags * 2 };
    })
    .filter((item) => item.score > 0)
    .sort((a, b) => b.score - a.score || byDateDesc(a.post, b.post));

  return scored.slice(0, limit).map((item) => item.post);
}

export interface AdjacentPosts {
  /** 更早发布的一篇 */
  prev: BlogPost | null;
  /** 更晚发布的一篇 */
  next: BlogPost | null;
}

/** 上一篇 / 下一篇（按发布时间排序） */
export async function getAdjacentPosts(post: BlogPost): Promise<AdjacentPosts> {
  const posts = await getPosts();
  const index = posts.findIndex((item) => item.id === post.id);
  if (index === -1) return { prev: null, next: null };
  return {
    prev: index + 1 < posts.length ? posts[index + 1]! : null,
    next: index - 1 >= 0 ? posts[index - 1]! : null,
  };
}
