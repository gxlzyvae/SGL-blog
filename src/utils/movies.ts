/**
 * 电影数据的查询与统计
 */
import { getCollection, type CollectionEntry } from 'astro:content';

import { movieGenres } from '@/config/movies';

export type MovieEntry = CollectionEntry<'movies'>;

export interface GenreStat {
  name: string;
  count: number;
}

export interface TagStat {
  name: string;
  count: number;
}

export function moviePath(entry: MovieEntry): string {
  return `/movies/${entry.id}/`;
}

/** 已发布电影：优先按 order 手工排序，未填 order 的按年份倒序排在后面 */
export async function getMovies(): Promise<MovieEntry[]> {
  const movies = await getCollection('movies', ({ data }) => !data.draft);

  return movies.sort((a, b) => {
    const orderDiff = (a.data.order ?? 1000) - (b.data.order ?? 1000);
    if (orderDiff !== 0) return orderDiff;

    if (b.data.year !== a.data.year) return b.data.year - a.data.year;
    return a.data.title.localeCompare(b.data.title, 'zh-CN');
  });
}

/** 分类统计：固定九类都返回，没有电影的显示 0（筛选器需要完整的分类） */
export function collectGenreStats(movies: MovieEntry[]): GenreStat[] {
  return movieGenres.map((name) => ({
    name,
    count: movies.filter((movie) => movie.data.genres.includes(name)).length,
  }));
}

/** 标签统计：只统计真正用到的标签，出现次数多的在前 */
export function collectTagStats(movies: MovieEntry[]): TagStat[] {
  const counter = new Map<string, number>();

  for (const movie of movies) {
    for (const tag of movie.data.tags) {
      counter.set(tag, (counter.get(tag) ?? 0) + 1);
    }
  }

  return [...counter.entries()]
    .map(([name, count]) => ({ name, count }))
    .sort((a, b) => b.count - a.count || a.name.localeCompare(b.name, 'zh-CN'));
}

/** 精选：最多三条，年份新的在前 */
export function getFeaturedMovies(movies: MovieEntry[]): MovieEntry[] {
  return movies.filter((movie) => movie.data.featured).slice(0, 3);
}

/** 相关电影：同分类优先，其次是共享标签的，最后按年份补足 */
export function getRelatedMovies(movie: MovieEntry, movies: MovieEntry[], limit = 4): MovieEntry[] {
  const others = movies.filter((item) => item.id !== movie.id);

  const scored = others.map((item) => {
    const sameGenre = item.data.genres.filter((genre) => movie.data.genres.includes(genre)).length;
    const sharedTags = item.data.tags.filter((tag) => movie.data.tags.includes(tag)).length;
    return { item, score: sameGenre * 2 + sharedTags };
  });

  return scored
    .filter((entry) => entry.score > 0)
    .sort((a, b) => b.score - a.score || b.item.data.year - a.item.data.year)
    .slice(0, limit)
    .map((entry) => entry.item);
}

export function formatDuration(minutes: number): string {
  return `${minutes} 分钟`;
}

export function formatGenres(genres: string[]): string {
  return genres.join(' / ');
}
