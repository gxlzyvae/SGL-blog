/**
 * 站点数据统计（构建时计算，全部是真实内容，不含访客量）
 * ---------------------------------------------------------------
 * 访客量是运行时数据，必须由外部统计服务提供，见 SiteStats.astro。
 */

import { getCategoryStats, getPosts, getTagStats } from './blog';
import { formatDot } from './date';
import { getWordCount } from './reading-time';

export interface SiteStats {
  /** 已发布文章数（不含草稿） */
  postCount: number;
  /** 有文章的分类数 */
  categoryCount: number;
  /** 用到的标签数 */
  tagCount: number;
  /** 全站正文总字数（中文字符 + 英文单词，不含代码块） */
  wordCount: number;
  /** 最近一次更新（取 updatedDate 与 pubDate 的较大值） */
  lastUpdated: string;
  /** 最近更新的那篇文章标题，用于 title 提示 */
  lastUpdatedTitle: string;
  /** 文章数最多的前三个标签 */
  topTags: { name: string; count: number }[];
}

export async function getSiteStats(): Promise<SiteStats> {
  const [posts, categories, tags] = await Promise.all([
    getPosts(),
    getCategoryStats(),
    getTagStats(),
  ]);

  const wordCount = posts.reduce((sum, post) => sum + getWordCount(post.body), 0);

  let stamp = 0;
  let lastUpdatedTitle = '';
  for (const post of posts) {
    const updated = post.data.updatedDate?.getTime() ?? 0;
    const published = post.data.pubDate.getTime();
    const latest = Math.max(updated, published);
    if (latest > stamp) {
      stamp = latest;
      lastUpdatedTitle = post.data.title;
    }
  }

  return {
    postCount: posts.length,
    categoryCount: categories.length,
    tagCount: tags.length,
    wordCount,
    lastUpdated: stamp > 0 ? formatDot(new Date(stamp)) : '—',
    lastUpdatedTitle,
    topTags: tags.slice(0, 3).map(({ name, count }) => ({ name, count })),
  };
}
