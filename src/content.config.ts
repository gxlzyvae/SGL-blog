import { defineCollection } from 'astro:content';
import { glob } from 'astro/loaders';
import { z } from 'astro/zod';

import { categoryNames } from './config/categories';
import { movieGenres } from './config/movies';

/**
 * 博客文章集合
 * ---------------------------------------------------------------
 * - 文件目录：src/content/blog/
 * - 文件名即 URL：src/content/blog/hello-world.md -> /blog/hello-world/
 * - draft: true 的文章不会进入任何页面（列表、RSS、搜索、归档、sitemap）
 */
const blog = defineCollection({
  loader: glob({ base: './src/content/blog', pattern: '**/*.{md,mdx}' }),
  schema: z
    .object({
      title: z.string().min(1, '标题不能为空').max(120, '标题请控制在 120 字以内'),
      description: z.string().min(1, '摘要不能为空').max(320, '摘要请控制在 320 字以内'),
      pubDate: z.coerce.date(),
      updatedDate: z.coerce.date().optional(),
      category: z.enum(categoryNames, {
        message: `分类必须是以下之一：${categoryNames.join('、')}`,
      }),
      tags: z.array(z.string().min(1)).default([]),
      /** 封面图路径，位于 public/ 下，例如 /images/covers/astro-guide.webp */
      cover: z
        .string()
        .regex(/^\/.+/, '封面请使用以 / 开头的 public 路径，例如 /images/covers/xxx.webp')
        .optional(),
      /** 封面图替代文字（可选扩展字段，缺省时组件会回退到文章标题） */
      coverAlt: z.string().max(160).optional(),
      featured: z.boolean().default(false),
      draft: z.boolean().default(false),
    })
    .refine(
      (data) => !data.updatedDate || data.updatedDate.getTime() >= data.pubDate.getTime(),
      {
        message: 'updatedDate 不能早于 pubDate',
        path: ['updatedDate'],
      },
    ),
});

/**
 * 电影推荐集合
 * ---------------------------------------------------------------
 * - 文件目录：src/content/movies/，文件名即 URL：xxx.md -> /movies/xxx/
 * - 影片资料（年份 / 导演 / 时长等）必须真实，不做虚构
 * - rating 与 watched 默认留空：不编造个人评分和观影记录
 * - review（观影感受）留空时，详情页显示「还没有写」而不是占位文字
 * - sample: true 表示这是用于演示结构的示例条目，页面上会标注
 * - draft: true 不进入任何列表和路由
 */
const movies = defineCollection({
  loader: glob({ base: './src/content/movies', pattern: '**/*.{md,mdx}' }),
  schema: z.object({
    title: z.string().min(1, '片名不能为空').max(80),
    originalTitle: z.string().max(120).optional(),
    year: z.number().int().min(1888).max(2100),
    director: z.string().min(1, '导演不能为空').max(60),
    country: z.string().min(1, '国家或地区不能为空').max(40),
    /** 时长，单位分钟 */
    duration: z.number().int().positive().max(1200),
    genres: z.array(z.enum(movieGenres)).min(1, '至少选一个分类').max(3),
    tags: z.array(z.string().min(1)).default([]),
    poster: z
      .string()
      .regex(/^\/.+/, '海报请使用以 / 开头的 public 路径')
      .optional(),
    featured: z.boolean().default(false),
    /** 手工排序：数字小的排前面（可选，不填则按年份倒序） */
    order: z.number().optional(),
    description: z.string().min(1, '简介不能为空').max(400),
    /** 一句话推荐理由 */
    recommendation: z.string().min(1, '推荐理由不能为空').max(160),
    /** 个人观影感受：留空表示还没写 */
    review: z.string().max(2000).optional(),
    rating: z.number().min(0).max(10).nullable().default(null),
    watched: z.boolean().default(false),
    sample: z.boolean().default(false),
    draft: z.boolean().default(false),
  }),
});

export const collections = { blog, movies };
