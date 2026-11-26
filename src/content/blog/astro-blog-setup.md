---
title: "用 Astro 7 和 Tailwind 4 重建我的博客"
description: "这个站点是怎么搭起来的：为什么第三次重建仍然选 Astro，Astro 7 更换 Markdown 处理器之后要注意什么，以及静态站点里那些容易被忽略的排版细节。"
pubDate: 2026-11-26
updatedDate: 2026-11-26
category: "技术探索"
tags:
  - Astro
  - Tailwind CSS
  - 静态站点
cover: "/images/covers/astro-guide.webp"
coverAlt: "米白色背景上一个细线圆环，圆心是一枚砖红色实心圆"
featured: true
draft: false
---

这是我第三次重建自己的博客。前两次分别死在了「样式越改越乱」和「写文章之前先要跑一遍后台」上。这一次的目标很简单：写 Markdown，推送，然后忘掉它。

## 为什么还是 Astro

选型的时候我列了三条硬约束：

- 构建结果必须是纯静态文件，能丢到任何 CDN 上；
- 不能有数据库，也不能有"文章存在哪儿"这种需要维护的状态；
- 我想用 Markdown 写作，并且文章本身要能被版本管理。

Astro 的默认输出就是静态 HTML，内容层直接读文件系统中的 Markdown，三条约束一次满足。相比之下，用前端框架自己搭路由，最后往往会写成一个小型 CMS——而我不需要 CMS。

## Astro 7 换了 Markdown 处理器

升级到 Astro 7 之后，第一个需要注意的变化是：默认的 Markdown 处理器从 remark/rehype 换成了 Sätteri。对只写普通 Markdown 的人来说这是透明的，GFM 表格、任务列表、脚注都还在。

但如果你像我一样需要在文章里写数学公式，就得把处理管线显式切回官方提供的 `unified()`：

```js
// astro.config.mjs
import { unified } from '@astrojs/markdown-remark';
import remarkMath from 'remark-math';
import rehypeKatex from 'rehype-katex';

export default defineConfig({
  markdown: {
    processor: unified({
      remarkPlugins: [remarkMath],
      rehypePlugins: [[rehypeKatex, { throwOnError: false }]],
    }),
  },
});
```

代价是多装了三个依赖，好处是公式、标题锚点、代码高亮都能稳定工作。切换处理器不会影响 Astro 自动为标题生成 `id`——这一点很关键，因为右侧的目录完全依赖它。

## 一个空格引发的排版问题

Astro 7 把 `compressHTML` 的默认值从 `true` 改成了 `'jsx'`。这意味着模板里相邻的行内元素之间，空格会被当成 JSX 规则处理：`<span>a</span> <em>b</em>` 渲染出来可能变成 `ab`。

对以英文为主、块级元素为主的站点，这没什么感知。但对中文正文，行内元素之间的间距直接决定读起来是否顺畅。我在配置里显式写了 `compressHTML: true`，让空格按 HTML 的规则保留。

> 顺带一提：Astro 7 的编译器换成了 Rust 版本，对 Markdown 之外的 HTML 也更严格了——未闭合的标签会直接报错。这其实是好事，它逼着我修掉了几个一直没人发现的嵌套错误。

## Tailwind 4 不再需要配置文件

Tailwind 4 用 Vite 插件的方式接入，没有 `tailwind.config.js`，主题写在 CSS 里：

```css
@import 'tailwindcss';

@theme {
  --color-paper: #f8f7f4;
  --color-ink: #242424;
  --color-accent: #a35d3a;
  --font-serif: 'Source Serif 4', 'Noto Serif SC', serif;
}
```

自定义颜色会直接变成 `bg-paper`、`text-ink` 这类工具类。深色模式我用了 `@custom-variant dark`，把 `<html class="dark">` 作为开关，变量在 `.dark` 下重新赋值，工具类不用改一行。

## 内容层的校验

文章字段全部交给 Zod 校验，分类是一个受控枚举——写错分类名会在构建时报错，而不是悄悄生成一个空分类页：

```ts
// src/content.config.ts
const blog = defineCollection({
  loader: glob({ base: './src/content/blog', pattern: '**/*.{md,mdx}' }),
  schema: z.object({
    title: z.string().min(1),
    pubDate: z.coerce.date(),
    category: z.enum(categoryNames),
    draft: z.boolean().default(false),
  }),
});
```

所有页面都通过同一个查询函数读取文章，草稿在这一层就被过滤掉了，不需要在每个页面记得加 `filter`。

## 构建与搜索索引

整个流水线是线性的，没有任何运行时服务：

![构建流程：Markdown 文件经内容集合校验，由 Astro 静态构建输出 dist，再用 Pagefind 生成搜索索引](/images/diagrams/build-pipeline.svg)

搜索索引必须由 Pagefind 在 `astro build` 之后生成，所以构建脚本是两条命令串起来的：

```bash
npm run build
# => astro build && pagefind --site dist --force-language zh
```

这里踩过一个坑：Pagefind 只有在构建产物上才能建立索引，`npm run dev` 期间搜索页是没有索引可查的。所以搜索功能必须用 `npm run build && npm run preview` 验证，在 dev server 里点一百次都是"没有结果"。

## 复盘

如果再来一次，有三件事我会更早做：

1. **先定排版，再写页面。** 字号阶梯、行高、留白定下来之后，组件写起来几乎是机械劳动；反过来则会反复推翻。
2. **把可替换的信息集中到一个配置文件。** 站点名、邮箱、社交地址散落在十个页面里，改一次要 grep 一遍。
3. **构建脚本里加上类型检查。** `astro check` 挡住的问题，比线上调试便宜太多。

这个博客现在就跑在这套流程上。下一篇大概会写 Pagefind 的中文分词，那是另一个值得单独讲的故事。
