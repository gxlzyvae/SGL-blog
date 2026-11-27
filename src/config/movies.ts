/**
 * 电影分类
 * ---------------------------------------------------------------
 * 分类是受控词表：frontmatter 里的 genres 必须是这里之一，写错会在构建时报错。
 * 筛选器里的「全部 + 九个分类」也直接读这份列表。
 */

export const movieGenres = [
  '剧情',
  '悬疑',
  '科幻',
  '历史',
  '战争',
  '爱情',
  '动作',
  '喜剧',
  '纪录片',
  '动画',
  '奇幻',
] as const;

export type MovieGenre = (typeof movieGenres)[number];

/** 详情页里的类型顺序与筛选器一致 */
export function sortGenres(genres: string[]): string[] {
  return [...genres].sort((a, b) => movieGenres.indexOf(a as MovieGenre) - movieGenres.indexOf(b as MovieGenre));
}
