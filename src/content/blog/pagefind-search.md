---
title: "给静态博客加中文搜索：Pagefind 实践笔记"
description: "Pagefind 在没有后端的前提下做全文搜索，中文分词靠的是它的扩展版本。记录接入过程、构建顺序上的坑，以及为什么 dev server 里搜不到东西。"
pubDate: 2026-10-28
category: "技术探索"
tags:
  - Pagefind
  - 搜索
  - Astro
cover: "/images/covers/static-search.webp"
coverAlt: "米白色背景上从底部升起的同心弧线，右上角一枚带手柄的放大镜"
featured: false
draft: false
---

静态站点做搜索通常有三条路：接一个第三方服务、自己维护一份 JSON 索引、或者在构建之后生成一个真正的倒排索引。Pagefind 属于第三种，它把索引和检索都编译成了 WASM，浏览器端直接查，不需要任何服务器。

## 中文站点要额外确认一件事

Pagefind 对中文、日文、泰文这类"词与词之间没有空格"的语言做了特殊处理：索引时先分词，再建索引。但这个能力只在**扩展版（extended release）**里提供。

用 npm 安装后通过 `npx pagefind` 或 `pagefind` 命令调用，默认就是扩展版。真正需要检查的是语言设置——如果页面没有正确的 `lang` 属性，索引会落到 `unknown` 语言上，分词质量会下降。

```html
<!-- BaseLayout.astro -->
<html lang="zh-CN">
  ...
</html>
```

构建时我额外加上了 `--force-language zh`，让整个站点按单一语言建索引，避免个别页面语言识别不一致导致索引被拆成两份。

## 只索引文章正文

Pagefind 的规则很直接：一旦某个页面出现 `data-pagefind-body`，**没有这个属性的页面就不会进入索引**。这正是我想要的——只搜文章，不搜关于页和归档页。

```astro
<article data-pagefind-body>
  <h1 data-pagefind-meta="title">{post.data.title}</h1>
  ...
</article>
```

`data-pagefind-meta` 可以把标题、日期之类的东西挂到结果里。标题其实会自动从 `<h1>` 提取，但日期需要显式标记，才能在搜索结果里显示出来。

至于导航、页脚、目录、相关推荐这些"每页都有"的区块，Pagefind 默认会跳过 `<nav>` 和 `<footer>`，目录我用 `data-pagefind-ignore` 明确排除，免得同一段文字在十篇文章里被重复索引。

## 构建顺序不能反

这是最容易踩的坑：索引必须建立在**构建产物**上。

```json
{
  "scripts": {
    "build": "astro build && pagefind --site dist --force-language zh"
  }
}
```

顺序反过来，Pagefind 会在 `dist` 还不存在或还是上一次内容的时候建索引，结果就是"新文章搜不到"。Cloudflare Pages 的构建命令直接填 `npm run build` 就能覆盖这两步。

## dev server 里为什么搜不到

`npm run dev` 的时候，页面是即时渲染的，`dist/` 根本不存在，`/pagefind/pagefind.js` 是一个 404。所以搜索功能只能在 `npm run build && npm run preview` 之后验证。

我给搜索页做了降级提示：脚本加载失败时，页面会显示"索引需要构建后生成"，而不是一个永远在转圈的输入框。

## 检索接口

Pagefind 的浏览器端 API 很小，够用：

```js
const pagefind = await import('/pagefind/pagefind.js');
await pagefind.init();

const search = await pagefind.search('分词');
const results = await Promise.all(
  search.results.slice(0, 10).map((r) => r.data()),
);

for (const result of results) {
  console.log(result.url, result.meta.title, result.excerpt);
}
```

注意 `excerpt` 里已经带了 `<mark>` 高亮，而且 Pagefind 在输出前做了转义，可以直接插进 `innerHTML`；但 `meta.title` 是原始文本，插入 DOM 前自己转义一次比较安全。

## 值得吗

对一个几十篇文章的博客来说，这份索引大概是几百 KB 的分片文件，首次搜索才加载，平时不产生任何开销。比起在客户端遍历全文做匹配，我更喜欢这个方案：真正的倒排索引、真正的高亮、离线也能用。
