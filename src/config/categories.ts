/**
 * 文章分类
 * ---------------------------------------------------------------
 * 分类是"受控词表"：文章 frontmatter 里的 category 必须是下面 name 之一，
 * 由 src/content.config.ts 中的 Zod 枚举做校验，拼错会在构建时报错。
 *
 * slug 用英文，便于生成 /categories/tech/ 这样的稳定 URL（中文分类名不进入 URL）。
 */

export interface CategoryMeta {
  /** 分类中文名，同时也是文章 frontmatter 中 category 的取值 */
  name: string;
  /** URL 片段 */
  slug: string;
  /** 分类介绍，展示在分类页与首页 */
  description: string;
  /** 首页 / 分类页的编号，纯视觉用途 */
  index: string;
}

export const categories: CategoryMeta[] = [
  {
    name: '技术探索',
    slug: 'tech',
    description: '前端、构建工具、性能优化，以及那些值得写下来的技术细节。',
    index: '01',
  },
  {
    name: 'AI 实践',
    slug: 'ai',
    description: '把 AI 用进真实工作流：提示词、自动化、失败案例与边界。',
    index: '02',
  },
  {
    name: '项目记录',
    slug: 'projects',
    description: '独立开发的过程记录，从想法、原型到上线与复盘。',
    index: '03',
  },
  {
    name: '随笔思考',
    slug: 'essays',
    description: '关于工作、写作与生活的一些非技术性思考。',
    index: '04',
  },
];

/** 所有合法分类名，用于 Zod 校验 */
export const categoryNames = categories.map((category) => category.name) as [string, ...string[]];

/** 分类中文名 -> 分类元数据 */
export const categoryMap: Record<string, CategoryMeta> = Object.fromEntries(
  categories.map((category) => [category.name, category]),
);

/** 分类 URL */
export function categoryUrl(name: string): string {
  const meta = categoryMap[name];
  return meta ? `/categories/${meta.slug}/` : '/categories/';
}
