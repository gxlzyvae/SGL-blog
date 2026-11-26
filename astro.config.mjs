import { fileURLToPath } from 'node:url';

import { defineConfig } from 'astro/config';
import mdx from '@astrojs/mdx';
import sitemap from '@astrojs/sitemap';
import tailwindcss from '@tailwindcss/vite';
import { unified } from '@astrojs/markdown-remark';
import remarkMath from 'remark-math';
import rehypeKatex from 'rehype-katex';

import { siteConfig } from './src/config/site.ts';

/**
 * Astro 7 配置说明
 *
 * 1. Astro 7 默认的输出模式仍是 static，这里显式写出以表明"纯静态站点"的意图。
 * 2. `compressHTML: true` 使用 HTML 语义的空格压缩（v7 默认值 `'jsx'` 会删除行内元素之间的空格，
 *    对以中文正文和大量行内标签为主的排版并不合适）。
 * 3. 自 Astro 7 起默认 Markdown 处理器是 Sätteri。这里显式切换到官方 `unified()` 处理器，
 *    以便使用 remark-math / rehype-katex 生态（数学公式），同时保留 Astro 自动生成的标题 id。
 */
export default defineConfig({
  site: siteConfig.url,
  output: 'static',
  trailingSlash: 'ignore',
  compressHTML: true,
  // 关掉开发模式底部的 Astro 工具栏（它只在 npm run dev 时出现，构建产物里没有）
  devToolbar: { enabled: false },
  prefetch: {
    prefetchAll: false,
    defaultStrategy: 'hover',
  },
  integrations: [
    mdx(),
    sitemap({
      filter: (page) => !page.endsWith('/search/') && !page.endsWith('/404/'),
      changefreq: 'weekly',
      lastmod: new Date(),
    }),
  ],
  markdown: {
    processor: unified({
      remarkPlugins: [remarkMath],
      rehypePlugins: [
        [
          rehypeKatex,
          {
            throwOnError: false,
            strict: false,
          },
        ],
      ],
    }),
    shikiConfig: {
      themes: {
        light: 'vitesse-light',
        dark: 'vitesse-dark',
      },
      defaultColor: 'light',
      wrap: false,
    },
  },
  vite: {
    plugins: [tailwindcss()],
    resolve: {
      alias: {
        '@': fileURLToPath(new URL('./src', import.meta.url)),
      },
    },
  },
});
