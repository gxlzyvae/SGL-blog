# 苏格拉没有底、

一个 Editorial（杂志编辑）风格的个人独立博客。纯静态、无数据库、无后端，用 Markdown 写作，构建后可直接部署到 Cloudflare Pages。

- 框架：Astro 7（静态输出）+ TypeScript
- 样式：Tailwind CSS 4（Vite 插件方式，无 `tailwind.config.js`）
- 内容：Markdown / MDX + Astro Content Collections + Zod 校验
- 搜索：Pagefind 1.6（构建后生成索引，中文分词，纯前端检索）
- 高亮：Shiki（浅色 / 深色双主题）
- 公式：KaTeX（通过 `@astrojs/markdown-remark` 的 unified 管线）
- 订阅与索引：`@astrojs/rss`、`@astrojs/sitemap`

---

## 预览

首页（浅色）

![首页预览](docs/preview/home.jpg)

文章详情

![文章详情预览](docs/preview/post.jpg)

关于

![关于页预览](docs/preview/about.jpg)

电商工具

![电商工具页预览](docs/preview/tools.jpg)

电影

![电影页预览](docs/preview/movies.jpg)

照片墙

![照片墙预览](docs/preview/photos.jpg)

首页（深色）

![深色模式预览](docs/preview/dark.jpg)

移动端

<img src="docs/preview/mobile.jpg" alt="移动端预览" width="320" />

---

## 目录

1. [这个项目是什么](#1-这个项目是什么)
2. [快速开始](#2-快速开始)
3. [目录结构](#3-目录结构)
4. [站点配置：改成你自己的](#4-站点配置改成你自己的)
5. [写文章](#5-写文章)
6. [分类与标签](#6-分类与标签)
7. [构建、搜索索引与本地预览](#7-构建搜索索引与本地预览)
8. [部署到 Cloudflare Pages](#8-部署到-cloudflare-pages)
9. [部署前检查清单](#9-部署前检查清单)
10. [设计与实现说明](#10-设计与实现说明)
11. [测试结果](#11-测试结果)
12. [已知问题与后续优化](#12-已知问题与后续优化)

---

## 1. 这个项目是什么

一个可以长期运营的个人博客：

- **文章就是文件。** 每篇文章是 `src/content/blog/` 下的一个 `.md` 或 `.mdx` 文件，文件名就是 URL。
- **没有后台。** 发布文章 = 新建一个 Markdown 文件 + `git push`。
- **没有数据库、没有 API。** 构建产物是一堆静态 HTML、CSS、JS 和图片，可以放在任何静态托管上。
- **所有列表都是自动的。** 首页精选、最新文章、分类、标签、归档、相关文章、RSS、sitemap 全部从文章数据生成，不会出现"忘记更新某个页面"的情况。

页面清单：

| 路径 | 说明 |
| --- | --- |
| `/` | 首页：Hero（左侧站点名 + 简介 + 入口，右侧作者插画）、精选（1 大 + 右栏数据面板与最新三篇）、最新文章、分类 |
| `/blog/` | 全部文章，支持分类 / 标签筛选、「加载更多」 |
| `/blog/[slug]/` | 文章详情：桌面三栏（目录 / 正文 / 博客动态侧栏）、阅读进度、图片放大、复制链接、标签、上下篇、相关阅读、评论与交流 |
| `/categories/` | 分类总览 |
| `/categories/[slug]/` | 分类详情（`tech` / `ai` / `projects` / `essays`） |
| `/archives/` | 按年 / 月归档 |
| `/ecommerce-tools/` | 电商工具：6 个工具平铺陈列，支持搜索 |
| `/ecommerce-tools/[slug]/` | 单个工具（TikTok 定价 / 折扣计算器已上线），未上线的显示「开发中」 |
| `/movies/` | 电影推荐：精选 3 部 + 全部电影（分类 / 标签 / 片名搜索） |
| `/movies/[slug]/` | 电影详情：海报、影片资料、简介 / 推荐理由 / 观影感受、相关推荐 |
| `/photos/` | 照片墙：瀑布流 + 分类 / 标签筛选 + 图片浏览层 |
| `/about/` | 关于 |
| `/friends/` | 友链 |
| `/search/` | Pagefind 全文搜索 |
| `/404.html` | 404 页面 |
| `/rss.xml` | RSS 订阅 |
| `/sitemap-index.xml` | 站点地图 |

---

## 2. 快速开始

### 环境要求

- Node.js **≥ 22.23.4**（Astro 7 的硬性要求；仓库根目录的 `.nvmrc` 已固定为 `22.23.4`）
- npm ≥ 9.6，或 pnpm ≥ 7

### 安装与启动

```bash
# 安装依赖
npm install

# 开发模式（热更新，默认 http://localhost:4321）
npm run dev
```

> **关于搜索**：`npm run dev` 里搜索是**不可用**的。Pagefind 的索引必须在构建之后生成，开发服务器期间 `/pagefind/pagefind.js` 不存在，搜索页会显示「索引还不可用，请先构建」的提示。这是预期行为，不是 bug。要在本地验证搜索，请用下面第 7 节的方式。

### 常用命令

| 命令 | 作用 |
| --- | --- |
| `npm run dev` | 开发服务器 |
| `npm run check` | TypeScript / Astro 类型检查 |
| `npm run build` | 构建 + 生成 Pagefind 索引 |
| `npm run build:astro` | 只跑 `astro build`，不生成搜索索引 |
| `npm run pagefind` | 只对已有的 `dist` 重建搜索索引 |
| `npm run preview` | 预览 `dist`（这时搜索才可用） |

### 本机环境提示（仅针对当前这台机器）

这台机器上系统 `PATH` 里没有全局的 `node` / `npm`，验证时使用的是编辑器自带运行时。如果你在这里直接执行 `npm run dev` 报「找不到命令」，有两种方式：

```powershell
# 方式一：安装 Node.js 22 LTS 后重开终端（推荐）
# 方式二：临时使用内置运行时
$node = 'C:\Users\29322\.dsh\dsh-runtimes\dsh-primary-runtime\dependencies\node\bin\node.exe'
$pnpm = 'C:\Users\29322\.dsh\dsh-runtimes\dsh-primary-runtime\dependencies\pnpm\bin\pnpm.mjs'
& $node $pnpm run build
```

---

## 3. 目录结构

```text
my-personal-blog/
├── public/
│   ├── _headers                  # Cloudflare Pages 缓存与安全响应头
│   ├── favicon.svg
│   ├── robots.txt
│   ├── fonts/                    # 自托管的拉丁字体（Inter / Source Serif 4）
│   └── images/
│       ├── avatar.svg
│       ├── noise.png             # 纸张纹理
│       ├── og-default.webp       # 默认社交分享图
│       ├── covers/               # 文章封面（1600×1000 webp，+ 可选 -800 变体）
│       └── diagrams/             # 文章内插图（SVG）
│
├── src/
│   ├── components/
│   │   ├── layout/   Header.astro, Footer.astro, MobileMenu.astro
│   │   ├── home/     Hero.astro, FeaturedPosts.astro, LatestPosts.astro, CategoryGrid.astro
│   │   ├── blog/     PostCard, PostHeader, PostMeta, TableOfContents, ReadingProgress,
│   │   │              RelatedPosts, PostNav, ImageZoom, PostExplorer
│   │   │   └── sidebar/  BlogSidebar, SidebarSection, RecentUpdates,
│   │   │                 BlogStatistics, CategoryStatistics, WritingActivity
│   │   ├── ecommerce-tools/ ToolCard, ToolWip, tool-icons.ts
│   │   │   └── calculators/  ProductProfit, PriceCalculator, DiscountCalculator,
│   │   │                     AffiliateCommission
│   │   ├── movies/   MovieCard, MovieGrid, MovieFilter, FeaturedMovies, MoviePoster
│   │   ├── photos/   PhotoGrid, PhotoCard, PhotoFilter, PhotoLightbox
│   │   └── common/   SectionTitle, Tag, ThemeToggle, CoverImage
│   ├── layouts/      BaseLayout, BlogLayout, PageLayout
│   ├── pages/        index, about, friends, search, 404, rss.xml.ts,
│   │                 blog/{index,[...slug]}, categories/{index,[category]}, archives/index,
│   │                 ecommerce-tools/{index,[slug]/index}, movies/{index,[slug]}, photos/index
│   ├── content/
│   │   ├── blog/     文章（Markdown / MDX）
│   │   └── movies/   电影（Markdown，一个文件 = 一部电影）
│   ├── config/       site.ts（站点与个人信息）, categories.ts, ecommerce-tools.ts（工具清单）,
│   │                 movies.ts（电影分类）, photos.ts（照片数据）, friends.ts
│   ├── styles/       global.css（设计变量 + 排版）, tools.css（工具页表单与结果）
│   ├── utils/        blog.ts（数据查询）, blog-stats.ts（侧栏统计）, movies.ts（电影查询与相关推荐）,
│   │                 date.ts, reading-time.ts, clipboard.ts
│   └── content.config.ts  内容集合与 Zod 校验
│
├── astro.config.mjs
├── tsconfig.json
├── package.json
├── .nvmrc                        # Node 版本（Cloudflare Pages 会读取）
├── docs/preview/                 # README 预览图
└── README.md
```

数据流只有一个方向，且只在一处维护：

```text
Markdown(frontmatter + 正文)
   → src/content.config.ts（Zod 校验）
   → src/utils/blog.ts（过滤草稿、排序、聚合分类/标签/归档/相关文章）
   → 页面与组件
```

---

## 4. 站点配置：改成你自己的

### 4.1 站点与个人信息 → `src/config/site.ts`

**这是唯一需要改的地方**，所有页面都从这里取值：

```ts
export const siteConfig = {
  name: '苏格拉没有底、',        // 站点名 / Logo 文本
  tagline: '代码、文字，和一些尚未想明白的事',
  heroIntro: '……',               // 首页 Hero 宣言，用 \n 分成两行
  heroSubtitle: '……',            // Hero 副标题：一句话说明博客写什么
  aboutIntro: '……',              // 「关于」页开场引语（与首页互不影响）
  description: '……',            // 默认 SEO 描述、页脚简介
  url: 'https://your-domain.com', // ★ 部署前必须改：canonical / sitemap / RSS 都用它
  lang: 'zh-CN',
  siteStartDate: '2026-08-24',    // 建站日期：页脚版权、侧栏「始于」都从这里推导
  ogImage: '/images/og-default.webp',
  postsPerPage: 4,               // /blog/ 每次「加载更多」增加的数量
} as const;

/** 个人资料：关于页、页脚、导航、JSON-LD、RSS 共用这一份 */
export const profile: ProfileConfig = {
  name: '苏格拉没有底、',
  avatar: '/images/avatar.svg',  // 关于页头像
  bio: '……',                     // 暂未被页面使用（首页名片已移除，保留以便恢复）
  role: '独立开发者 / 长期写作者', // 关于页信息卡
  location: '中国',
  douyin: 'https://www.douyin.com/',   // 暂未被页面使用
  bilibili: 'https://www.bilibili.com/', // 暂未被页面使用
  qq: '10000000',                // 暂未被页面使用
  github: 'https://github.com/',
  email: 'hello@example.com',    // 渲染为 mailto 链接
};
```


同文件里还有：`navItems`（导航，含当前页高亮逻辑）、`footerLinks`、`interests` / `currentProjects` / `toolStack`（关于页内容）。

> `douyin` / `bilibili` / `qq` / `bio` 四个字段是之前首页个人名片的遗留配置，页面已不再读取它们；保留是为了随时恢复那张名片，如果你确定不需要，可以连同 `ProfileConfig` 接口里的对应字段一起删掉。

### 4.2 分类 → `src/config/categories.ts`

分类是**受控词表**：文章里的 `category` 必须是这里 `name` 之一，写错会在构建时报错。`slug` 决定 URL（`/categories/tech/`），用英文是为了 URL 稳定、不被中文转义。

```ts
{
  name: '技术探索',
  slug: 'tech',
  description: '前端、构建工具、性能优化，以及那些值得写下来的技术细节。',
  index: '01',
}
```

### 4.3 友链 → `src/config/friends.ts`

```ts
export const friends: FriendLink[] = [
  { name: '站点名', url: 'https://example.com/', description: '一句话介绍', tags: ['标签'] },
];
```

目前是三条占位示例（`example.com/.org/.net`），请替换成你真正的友链。没有 `avatar` 时会自动用站名首字生成字母标记。

### 4.4 图片与图标

- `public/favicon.svg`：站点图标（极简圆形标记）
- `public/images/og-default.webp`：默认社交分享图（1200×630）
- `public/images/avatar.svg`：关于页头像
- `public/robots.txt`：**记得把 `Sitemap:` 一行改成你的域名**

### 4.5 电商工具 → `src/config/ecommerce-tools.ts`

工具列表、分类和上线状态都在这一份配置里，列表页和每个工具页的路由都由它生成：

```ts
{
  slug: 'tiktok-pricing',           // → /ecommerce-tools/tiktok-pricing/
  name: 'TikTok 定价计算器',
  nameEn: 'Product profit',
  description: '计算商品总成本、利润额和利润率。',
  category: 'pricing',           // pricing / marketing / operations
  icon: 'calculator',            // 见 components/ecommerce-tools/tool-icons.ts
  status: 'ready',               // ready 显示计算器；wip 显示「开发中」
}
```

- **加一个工具**：数组里加一项；要能真正计算，就在 `components/ecommerce-tools/calculators/` 下补一个组件，并登记到 `pages/ecommerce-tools/[slug]/index.astro` 的 `calculators` 映射里。
- **`status: 'wip'`** 的工具页面不会渲染任何输入框，只显示「开发中」说明和返回入口，不会让未完成的工具看起来可用。
- 工具全部平铺在一个网格里，不按分类分组；`category` 目前只用于工具详情页顶部的小标签。
- 工具数量（共 6 个 · 2 个可用）是页面上实时统计的，删/加上线状态不用改别处。

### 4.6 照片墙 → `src/config/photos.ts`

照片不是内容集合，而是一份配置数组（照片是二进制资源，用 Markdown 管理没有意义）：

```ts
{
  id: 'ph-01',
  src: '/images/photos/ph-01.webp',
  width: 1200, height: 800,     // 原始尺寸，用来占位、避免布局抖动
  title: '晨雾里的山脊',
  description: '天刚亮的时候，山脊一层层退到雾里。',
  category: 'landscape',        // life / travel / landscape / daily / photography
  tags: ['山', '天空', '日落'],
  date: '2026-10-03',           // 可选
  location: '青岛',              // 可选
  // placeholder: true,         // 占位图才需要，真实照片不写这一行
}
```

- **加一张照片**：文件放进 `public/images/photos/`，在数组里补一条即可；分类与标签筛选、瀑布流、浏览层都会自动包含它。
- `width` / `height` 要填真实的像素尺寸：图片按原始比例展示，这两个值决定占位时的高度。
- `title` / `description` / `date` / `location` 都可以留空，留空时界面不显示对应部分。
- 现在是 16 张真实照片，尺寸不统一（1400×1050 与 1050×1400 两种），瀑布流正是靠不同比例才有层次；原图已统一压到长边 1400、质量 78，总体积从 53MB 降到 1.6MB。

---

## 5. 写文章

### 5.1 新建文章

在 `src/content/blog/` 下新建 `my-post.md`，URL 就是 `/blog/my-post/`。

```markdown
---
title: "从零开始搭建个人博客"
description: "记录使用 Astro 和 Tailwind CSS 搭建个人博客的过程。"
pubDate: 2026-11-26
updatedDate: 2026-11-26
category: "技术探索"
tags:
  - Astro
  - Tailwind CSS
  - 前端开发
cover: "/images/covers/astro-guide.webp"
featured: true
draft: false
---

正文从这里开始。
```

### 5.2 Frontmatter 字段

| 字段 | 必填 | 说明 |
| --- | --- | --- |
| `title` | ✅ | 标题，≤120 字 |
| `description` | ✅ | 摘要，≤320 字。用于列表、SEO、RSS、搜索摘要 |
| `pubDate` | ✅ | 发布日期，`YYYY-MM-DD` |
| `updatedDate` | — | 更新时间；**不能早于 `pubDate`**（构建时会报错） |
| `category` | ✅ | 必须是 `src/config/categories.ts` 里的四个分类之一 |
| `tags` | — | 字符串数组，可含空格（如 `Tailwind CSS`） |
| `cover` | — | 以 `/` 开头的 public 路径 |
| `coverAlt` | — | 封面替代文字（本项目的可选扩展字段，缺省回退到标题） |
| `featured` | — | 默认 `false`；首页「本期推荐」优先展示 |
| `draft` | — | 默认 `false`；`true` 时**不会**出现在任何页面、RSS、sitemap 和搜索索引中 |

### 5.3 草稿

把 `draft` 设为 `true` 即可。草稿在 `src/utils/blog.ts` 的查询层就被过滤掉了，因此首页、列表、分类、标签、归档、RSS、sitemap、搜索索引全部看不到它，访问 `/blog/文件名/` 会返回 404。

仓库里的 `src/content/blog/draft-in-progress.md` 就是用于验证这一点的示例。

### 5.4 封面图

- 放在 `public/images/covers/`，建议 **1600×1000（16:10）WebP**，长边不超过 1600px。
- 如果同目录存在 `xxx-800.webp`（半尺寸），`CoverImage.astro` 会自动输出 `srcset`，移动端只下载小图；不存在则回退到单张图。
- 所有封面都会带 `width/height` 与固定比例容器，避免布局偏移（CLS）。

### 5.5 正文支持的元素

标准 Markdown、GFM 表格、任务列表、脚注、目录锚点、代码高亮（Shiki 双主题）、数学公式（KaTeX）、MDX 组件。

````markdown
## 二级标题（会出现在右侧目录）

行内代码 `console.log()`、**加粗**、*斜体*、[外链](https://example.com)。

| 列 A | 列 B |
| --- | --- |
| 1 | 2 |

```js
const x = 1;
```

> 引用会以衬线字体 + 左侧强调线呈现。

![图片说明](/images/diagrams/build-pipeline.svg)

行间公式：

$$
S_n = S_0 \times r^{n}
$$
````

> 数学公式只在 `$$ … $$`（行间）与 `$ … $`（行内）之间生效；KaTeX 的 CSS 已随文章页加载。
> 注意：`$$` 需要在 `astro.config.mjs` 里启用 `remark-math` + `rehype-katex`（已配置好）。

### 5.6 MDX

需要在一个文章里使用前沿 JSX 时，把文件后缀改成 `.mdx`：

```mdx
---
title: "……"
---

export const ratio = 1.25;

相邻两级相差 {ratio} 倍。
```

示例：`src/content/blog/editorial-typography.mdx`。

### 5.7 修改文章后

```bash
git add src/content/blog/
git commit -m "post: 新文章标题"
git push
```

推送后 Cloudflare Pages 会自动重新构建并部署。

---

### 5.8 电影（`src/content/movies/`）

`/movies/` 的精选区、全部电影、筛选和详情页都来自这个目录，**一个文件 = 一部电影**，文件名即 URL（`shawshank-redemption.md` → `/movies/shawshank-redemption/`）。

```md
---
title: '肖申克的救赎'
originalTitle: 'The Shawshank Redemption'
year: 1994
director: '弗兰克·德拉邦特'
country: '美国'
duration: 142              # 分钟
genres: ['剧情']           # 必须是 config/movies.ts 里的分类之一
tags: ['自由', '希望', '经典']
poster: '/images/movies/xskdjs.webp'  # 可选，不填用占位样式
featured: false            # true 进精选区（最多 3 部）
order: 8                   # 手工排序，数字小的在前
description: '一段剧情简介'
recommendation: '一句话推荐理由'
review: |                  # 观影感受，支持多段与 **加粗**
  第一段……

  第二段……
rating: null               # 个人评分，默认留空
watched: true              # 是否已看
---
```

几点约定：

- **海报**：放在 `public/images/movies/`，统一 600×900（2:3）WebP，单张 40–160KB。没有 `poster` 的条目自动显示「暂无海报」占位。
- **排序**：`order` 决定列表顺序；不填的按年份倒序排在后面。精选区按同样的顺序取前 3 部。
- **观影感受**：用 YAML 的 `|` 写多段，空行分段，`**文字**` 会渲染成加粗；留空时详情页显示「还没有写观影感受」。
- **相关推荐**：按「相同分类 > 共享标签 > 年份」自动挑选，不需要手动维护。
- 影片资料（年份 / 导演 / 时长 / 国家）必须真实，不要虚构；个人评分 `rating` 默认留空。

---

## 6. 分类与标签

- **分类**：每篇文章只能有一个，四个固定分类（技术探索 / AI 实践 / 项目记录 / 随笔思考）。分类总览页只展示**有文章的分类**，不会出现空分类；分类详情页对空分类给出空状态。
- **标签**：自由填写，自动汇总。点击任意标签会跳到 `/blog/?tag=标签名`，由列表页的客户端筛选真实生效（URL 可直接分享）。
- **归档**：按年份 → 月份自动分组，显示每年 / 每月的文章数，时间倒序。

---

## 7. 构建、搜索索引与本地预览

```bash
npm run build      # astro build && pagefind --site dist --force-language zh
npm run preview    # 预览 dist，此时搜索可用
```

`build` 脚本做了两件事：

1. `astro build` → 输出静态站点到 `dist/`
2. `pagefind --site dist --force-language zh` → 扫描 `dist`，只索引带 `data-pagefind-body` 的文章正文（共 6 篇示例文章），生成 `dist/pagefind/` 索引

关于中文搜索的三个关键点：

- `--force-language zh` 让整站按中文建索引，启用 Pagefind **扩展版**（`Running Pagefind v1.6.0 (Extended)`）的词语切分，这样「分词」「排版」这类中文词才能被正确命中。
- `<html lang="zh-CN">` 必须存在，Pagefind 依赖它做语言判断。
- 文章页的 `<article data-pagefind-body>` 决定「哪些内容进索引」；文章摘要额外用 `data-pagefind-body` 标在 `.post-lead` 上，所以**标题、摘要、正文三者都可被搜索**。

> 如果构建日志出现 `Did not find a data-pagefind-body element on the site`，说明索引范围标记丢失了，搜索会退化成「索引整页」，请检查 `src/layouts/BlogLayout.astro`。

---

## 8. 部署到 Cloudflare Pages

### 8.1 推到 GitHub

```bash
git init
git add .
git commit -m "chore: init editorial blog"
git branch -M main
git remote add origin https://github.com/<你的用户名>/<仓库名>.git
git push -u origin main
```

`.gitignore` 已排除 `node_modules/`、`dist/`、`.astro/`。

### 8.2 连接 Cloudflare Pages

1. 打开 Cloudflare Dashboard → **Workers & Pages** → **Create** → **Pages** → **Connect to Git**
2. 选择仓库，构建配置填：

   | 配置项 | 值 |
   | --- | --- |
   | Framework preset | Astro |
   | Build command | `npm run build` |
   | Build output directory | `dist` |
   | Node version | `22.23.4`（或更高，如 `24`） |

3. **环境变量**里加一条 `NODE_VERSION = 22.23.4`（Astro 7 要求 Node ≥ 22.23.4；仓库的 `.nvmrc` 也已写入同样的版本）
4. 点击 Deploy，等待 1–2 分钟

> `pagefind` 在 `devDependencies` 里。Cloudflare Pages 默认安装 devDependencies，所以 `npm run build` 能正常调用 Pagefind。如果你在项目里显式设置了 `NODE_ENV=production`，请改成 `npm install --include=dev` 或把 `pagefind` 移到 `dependencies`。

### 8.3 绑定自定义域名

1. Pages 项目 → **Custom domains** → **Set up a custom domain**
2. 输入域名，按提示在 DNS 里添加 CNAME（或由 Cloudflare 自动接管）
3. **把 `src/config/site.ts` 的 `url` 改成最终域名**，同时更新 `public/robots.txt` 里的 `Sitemap:` 一行，然后重新部署

### 8.4 缓存与安全响应头

`public/_headers` 会在构建时被复制到 `dist/_headers`，由 Cloudflare Pages 生效：

- `/fonts/*`、`/_astro/*` → 一年强缓存（文件名带哈希或内容稳定）
- `/pagefind/*` → 一天缓存（每次构建都会更新）
- 全局 `X-Content-Type-Options: nosniff`、`Referrer-Policy`、`X-Frame-Options`

### 8.5 以后发布新文章

```bash
git add . && git commit -m "post: xxx" && git push
```

Cloudflare 会自动重新构建、重建搜索索引并上线，无需其他操作。

---

## 9. 部署前检查清单

- [ ] `src/config/site.ts` → `url` 改成真实域名
- [ ] `src/config/site.ts` → `profile.douyin` / `bilibili` / `qq` / `github` / `email` 换成你自己的（现在都是占位值）
- [ ] `public/robots.txt` → `Sitemap:` 域名
- [ ] `src/config/friends.ts` → 替换三条占位友链
- [ ] `public/images/og-default.webp` → 换成自己的分享图（可保留占位）
- [ ] 删除或保留 `draft-in-progress.md`（它不会上线，留作草稿示例也可以）
- [ ] `npm run build` 通过，`npm run preview` 下搜索可用

---

## 10. 设计与实现说明

### 10.1 视觉系统

设计变量集中在 `src/styles/global.css` 的 `@theme` 与 `.dark` 中：

| 用途 | 浅色 | 深色 |
| --- | --- | --- |
| 页面背景 | `#F8F7F4` | `#151412` |
| 主要文字 | `#242424` | `#EDEAE3` |
| 次要文字 | `#858585` | `#9B948A` |
| 边框 | `#E5E2DC` | `#302D28` |
| 强调色 | `#A35D3A` | `#D08A63` |
| 卡片背景 | `#FFFFFF` | `#1C1B18` |

- 主体最大宽度 1200px，正文阅读宽度 736px（`46rem`），正文行高 1.8。
- 标题衬线、正文无衬线；卡片统一 16:10 图片比例；细分隔线（hairline）+ 大面积留白构成杂志式节奏。
- 纸张纹理来自一张 128×128 的低透明度 `noise.png` 平铺，用来削弱纯色背景的"数码感"。

### 10.2 字体策略（性能取舍）

- **拉丁文**：自托管 Inter Variable 与 Source Serif 4 Variable（各约 50KB woff2，带 `unicode-range` 只对拉丁字符生效）。
- **中文**：走系统字体回退（思源宋体 / 思源黑体 / 苹方 / 微软雅黑 / 宋体）。中文字库动辄 5–10MB，为几百个字形加载几兆字体不划算。
- 想换成自托管中文网络字体：把 woff2 放进 `public/fonts/`，在 `global.css` 末尾追加 `@font-face`，并把 `--font-serif` / `--font-sans` 的首选项改成对应字体名即可。

### 10.3 交互实现（全部原生 JS，无前端框架）

| 交互 | 实现要点 |
| --- | --- |
| 深色模式 | `<head>` 内联脚本在首次绘制前读 `localStorage` 并加 `.dark`，无闪烁；按钮只在无存储值时跟随系统 |
| 移动端菜单 | `inert` + `aria-expanded` + 滚动锁定 + Esc 关闭 + Tab 焦点循环 |
| 分类 / 标签筛选 | 服务端渲染全部卡片，客户端按 `data-*` 过滤；状态同步到 `?category=&tag=`；无 JS 时全部可见 |
| 加载更多 | 默认显示 4 篇，按 `postsPerPage` 递增 |
| 文章目录 | 由 `render()` 返回的 `headings` 生成，滚动时高亮当前章节（`aria-current`），移动端折叠为 `<details>` |
| 阅读进度条 | `requestAnimationFrame` 节流的滚动计算，固定在顶部 2px |
| 图片放大 | 原生 `<dialog>` + `showModal()`，支持 Esc、点遮罩关闭、键盘 Enter / 空格打开 |
| 复制链接 | `navigator.clipboard`，失败时回退到 `execCommand`，2 秒后恢复文案 |
| 搜索 | 运行时动态 `import('/pagefind/pagefind.js')`，防抖 200ms，`↑ ↓ / Enter / Esc` 键盘操作，URL 带 `?q=` |

### 10.4 SEO

- 每页独立 `title` / `description` / canonical / Open Graph / Twitter Card
- 文章页输出 `BlogPosting` + `BreadcrumbList` JSON-LD，首页输出 `WebSite` + `Person`（含 SearchAction）
- 自动生成 `sitemap-index.xml`（已排除 `/search/` 与 `/404`）、`rss.xml`
- 语义化标题层级、图片 `alt` 与宽高、`lang` 属性、跳过导航链接

### 10.5 与原始需求的差异（均为有意调整）

1. **分页 → 「加载更多」**：需求允许「分页或加载更多」二选一。改用客户端筛选 + 加载更多后，分类/标签组合筛选不再需要生成 `page/2` 之类的重复 URL，SEO 上也避免内容重复页面。因此没有 `Pagination.astro`。
2. **新增 `coverAlt` 可选字段**：原始 frontmatter 没有封面替代文字，为了图片 `alt` 的可访问性补了一个可选字段，缺省时回退到标题。
3. **分类 slug 英文化**：`/categories/tech/` 代替 `/categories/技术探索/`，避免 URL 转义、便于长期维护。
4. **新增若干组件**：`CoverImage`（响应式封面）、`PostExplorer`（筛选器）、`PostNav`（上下篇）、`ImageZoom`（图片放大）、`ReadingProgress`（进度条）。原结构里这些职责要么没有对应组件，要么混在页面里，拆开后每个文件职责单一。
5. **Markdown 处理器改为 unified**：Astro 7 默认用 Sätteri 处理器，但数学公式需要 remark/rehype 生态，因此在 `astro.config.mjs` 中显式设置 `processor: unified(...)` 并安装 `@astrojs/markdown-remark`。这是官方支持的切换方式。
6. **`compressHTML: true`**：Astro 7 默认值改为 `'jsx'`，会删除行内元素之间的空格；中文正文对间距敏感，因此显式改回 HTML 语义的空格压缩。

### 10.6 文章页右侧信息栏

**数据只算一次。** `src/utils/blog-stats.ts` 的 `getBlogStats()` 把文章总数、本月新增、分类占比、最近更新、每日发文数、年份日历一次性算好，再传给四个模块。模块组件只负责渲染，不各自查询——文章数量变化后统计自动跟着变，不存在两处数字对不上的可能。

- **最近更新**：最近 5 篇，当前文章用强调色左边线 + 标题变色标记（并带 `aria-current="page"`）。
- **博客统计**：文章总数 / 本月新增 / 分类数 / 建站年份。「本月」按构建时刻的 UTC 年月计算，与 frontmatter 的日期基准一致；建站年份从 `siteConfig.siteStartDate` 推导。
- **内容分类**：篇数 + 占比 + 2px 进度条，宽度按占比精确计算（实测 50% / 17% / 17% / 17%），只显示有文章的分类。
- **写作记录**：以周为列、周一为行首的 53 列网格（371 格 = 365 天 + 6 个补位格），按每天发文数分 5 级着色，悬停显示「11 月 26 日 · 1 篇」，并在下方汇总「2026 年 · 6 篇 · 6 天有更新」。有多个年份时顶部会出现年份切换按钮（纯前端切换，无额外请求）。

**布局与断点：**

| 视口 | 布局 | 正文宽度 |
| --- | --- | --- |
| ≥ 1200 | 目录 176 / 正文 704 / 侧栏 272，两侧 sticky | 704px |
| 1024–1199 | 隐藏左目录（正文上方折叠目录）+ 右侧栏 | 716px |
| < 1024 | 单栏：正文 → 侧栏（不再 sticky） | 视口宽 |

> 三栏需要更多横向空间，所以 `.container-page` 的上限从 1200 提到 **1280**，全站（导航、页脚、首页、列表页）同步变宽，左右对齐保持一致。侧栏比需求里的 240px 宽了 32px，是为了让 53 周的日历在桌面端不被截断（4px 格子 → 264px）。

**侧栏高度**：四个模块合计约 1000px。桌面端用 `position: sticky` + `max-height: calc(100svh - 96px)` + 内部滚动，保证矮屏下也能看完所有模块，同时不遮挡导航。

### 10.7 首页视觉图层（人物 + 远山 + 飞燕）

首页 Hero 右侧由三张透明素材叠成，图层顺序固定为 **远山 1 → 飞燕 2 → 人物 3**：

| 文件 | 内容 | 尺寸 | 在页面里的处理 |
| --- | --- | --- | --- |
| `public/images/hero-mountains.webp` | 水墨远山 | 1600×569 | `opacity: .24`，贴右下角、宽 138–146%，边缘渐隐**已烘焙进图片**（顶部/左右），由 Hero 的 `overflow: hidden` 裁掉多余部分 |
| `public/images/hero-swallows.webp` | 五只飞燕 | 1300×651 | `opacity: .55`，落在人物左侧留白处，宽度 62–66%，不压脸 |
| `public/images/hero-portrait.webp` | 人物半身 | 1000×937 | 最上层，底部 `mask-image` 渐隐，占 Hero 高度约 85% |

处理素材时做的事：

1. **抠白底**：三张原图的背景要么是纯白、要么是深色底，直接叠会出现矩形色块。人物用「亮度 → 透明度」重新生成 alpha；远山与飞燕本身带透明通道，只需裁掉空白边（`getbbox()`）并压缩。
2. **烘焙边缘渐隐**：远山的顶部与左右边缘会在导出时乘一条 smoothstep 曲线，避免在页面里露出图片边界。
3. **压缩**：1600px 长边的 WebP，三张合计约 400KB，全部 `pointer-events: none`、`aria-hidden`，不影响点击和读屏。

深色主题：人物身后垫一层极淡的纸色径向光晕（不反相，否则会变成负片）；远山与飞燕反相成浅墨并降低透明度。手机端隐藏飞燕，只保留人物与底部山峦。

---

### 10.8 评论系统（Waline）

> **当前状态：前端已接入，服务端未部署。**
> `siteConfig.walineServerUrl` 为空时，文章页评论区显示「评论服务待配置」，
> **不加载任何第三方脚本、不发起任何请求**，也不会伪造一个能用的评论区。

**前端接入点**

| 项目 | 说明 |
| --- | --- |
| 组件 | `src/components/blog/Comments.astro`（表单 + 列表全部自绘） |
| 位置 | `src/pages/blog/[...slug].astro` 的 `footer` 插槽最后，即「正文 → 标签 → 上下篇 → 相关阅读 → 评论 → 页脚」 |
| 文章标识 | `/blog/{slug}/`（slug 来自文件名），**不用完整 URL**，改标题或摘要不会丢历史评论 |
| 数据来源 | 直接用 Waline 官方 REST API，**不引入 `@waline/client`**，页面不加载任何第三方脚本 |
| 渲染方式 | 留言按**纯文本**渲染（转义 + `white-space: pre-wrap`），不解析 Markdown / HTML，天然没有 XSS 面 |
| 主题 | 复用博客的纸色 / 墨色 / 强调色 CSS 变量，`.dark` 下自动跟随 |

用到的 Waline 接口（都指向 `{walineServerUrl}/api`）：

| 接口 | 用途 |
| --- | --- |
| `GET /comment?path=/blog/{slug}/&page=1&pageSize=10` | 读取留言分页 |
| `POST /comment` | 发表留言 / 回复（回复时带 `pid`、`rid`） |
| `POST /comment/{id}` | 点赞（`{ like: true }`） |

审核、反垃圾、封禁、删除、邮件通知、管理后台仍然全部由 Waline 服务端负责，前端只是换了一层皮。

#### 部署 Waline Server（三选一）

**A. Vercel（最省事）**

1. Fork [walinejs/waline](https://github.com/walinejs/waline) 或直接用 [Vercel 一键部署模板](https://vercel.com/new/clone?repository-url=https%3A%2F%2Fgithub.com%2Fwalinejs%2Fwaline%2Ftree%2Fmain%2Fexample)
2. 在 Vercel 项目设置里填环境变量（见下方「环境变量」）
3. 部署完成后得到 `https://your-waline.vercel.app`

**B. Cloudflare Workers**

用 [walinejs/waline](https://github.com/walinejs/waline) 仓库里的 `example/cloudflare`，`wrangler deploy` 后得到一个 `*.workers.dev` 地址（自定义域名可再绑定）。

**C. Docker**

```bash
docker run -d --restart=always -p 8360:8360 \
  -e LEAN_ID=xxx -e LEAN_KEY=xxx -e LEAN_MASTER_KEY=xxx \
  lizheming/waline:latest
```

#### 数据库

Waline 官方支持的存储任选其一，**不需要自己写数据库**：

| 方案 | 需要的环境变量 | 备注 |
| --- | --- | --- |
| LeanCloud（国际版 / 国内版） | `LEAN_ID` `LEAN_KEY` `LEAN_MASTER_KEY` | 最常用，有免费额度 |
| MySQL / MariaDB | `MYSQL_HOST` `MYSQL_PORT` `MYSQL_DB` `MYSQL_USER` `MYSQL_PASSWORD` | Vercel 等平台可用云数据库 |
| PostgreSQL | `PG_HOST` `PG_PORT` `PG_DB` `PG_USER` `PG_PASSWORD` | 同上 |
| SQLite | `SQLITE_PATH` | 适合有持久磁盘的环境 |
| MongoDB | `MONGO_HOST` `MONGO_PORT` `MONGO_DB` `MONGO_USER` `MONGO_PASSWORD` | — |

#### 环境变量（服务端，**不要写进前端**）

```bash
SITE_NAME=苏格拉没有底、
SITE_URL=https://your-domain.com
SECURE_DOMAINS=your-domain.com,www.your-domain.com
AUTHOR_EMAIL=你的邮箱            # 有回复时通知你
# 评论审核 / 垃圾防护
COMMENT_AUDIT=true               # 新评论先审核
DISABLE_USERAGENT=false
# 数据库变量见上表
```

`SECURE_DOMAINS` 决定哪些域名可以调用这个服务端；**本地调试**时再临时加上 `127.0.0.1:4322`。

#### 接入前端

部署完成拿到地址后，改一处配置：

```ts
// src/config/site.ts
walineServerUrl: 'https://your-waline.vercel.app',
```

然后 `npm run build`。文章页会加载真实的评论框（发评论、回复、点赞、分页、审核都由 Waline 提供）。

#### 管理员后台

部署后访问 `https://your-waline.vercel.app/ui/register` 注册第一个账号——**第一个注册的账号自动成为管理员**，之后在 `https://your-waline.vercel.app/ui` 登录，可以审核、删除、回复评论和管理垃圾评论。没有额外自建后台。

#### 关于「已验证」与「待联调」

- **已验证**：前端逻辑（列表渲染、发表、回复、点赞、表单校验、昵称邮箱记忆、分页）在浏览器里用拦截的假接口跑通过，测试脚本在 `%TEMP%\cdp-test` 的流程里
- **待联调**：真实 Waline 服务端 —— 包括跨域、审核状态、反垃圾、以及上面三个接口的实际返回格式。服务端起来后按下面的清单逐项过一遍

#### 部署后的验证清单

- [ ] 打开任意文章，评论区出现输入框，能发表评论
- [ ] 换一篇文章，评论互不相通（`path` 不同）
- [ ] 刷新页面评论仍在；换个浏览器/无痕窗口也能看到
- [ ] 回复某条评论，层级正确
- [ ] 点赞、分页正常
- [ ] 提交后如果开了 `COMMENT_AUDIT`，后台能看到待审核
- [ ] 切到深色模式，评论框配色跟随
- [ ] 手机端评论框不溢出

---

### 10.9 首页站点数据面板（本期推荐右栏）

首页「本期推荐」右栏自上而下是：**站点数据面板 → 最新三篇 → 查看全部**。

#### 数据来源

| 指标 | 来源 | 说明 |
| --- | --- | --- |
| 文章 | 构建时 | `getPosts()` 过滤草稿后的条数 |
| 分类 | 构建时 | 有文章的分类数 |
| 标签 | 构建时 | 实际用到的标签数 |
| 字数 | 构建时 | 正文中文字符 + 英文单词，**不含代码块**（复用 `getWordCount`） |
| 最近更新 | 构建时 | 取每篇 `updatedDate` 与 `pubDate` 的最大值，悬停显示是哪一篇 |
| 热门标签 | 构建时 | 文章数最多的前三个，可点击跳到 `/blog/?tag=xxx` |
| **访客** | **运行时** | 不蒜子（busuanzi）提供，见下 |

除访客外全部在 `src/utils/stats.ts` 的 `getSiteStats()` 里算好，构建后就是静态数字，不依赖任何服务。

#### 访客量（不蒜子）

- 只有 `site-stats` 这个组件会加载 `busuanzi.pure.mini.js`，且**只在线上域名**加载
- 本地预览（`localhost` / `127.0.0.1` / `::1` / `0.0.0.0` / `*.local`）不加载脚本，直接显示「—」
- 线上脚本超时（4 秒）或加载失败，同样回落成「—」，**绝不显示编造的数字**
- 不想要这一行：删掉 `SiteStats.astro` 里 `stat-row` 的「访客」那一段即可，其余数字不受影响

#### 右栏「最新三篇」为什么是索引行而不是封面卡

右栏在桌面端只有约 330px 宽。原先的 `card-side` 带封面图，一张就占 400px 以上，放进滚动区后一次只看得到半张卡，"滚轮浏览"失去意义。所以这三篇改成「日期 + 标题 + 分类·时长」的索引行：

- 固定高度 `12rem`，鼠标滚轮滚动，滚动条隐藏，底部 `mask` 渐隐提示还有内容
- 容器有 `tabindex="0"`，键盘也能滚动
- 三篇之外想看更多，就走底部的「查看全部文章 →」

#### 响应式规则

| 断点 | 数据面板 | 最新文章 |
| --- | --- | --- |
| `< 640` 手机 | 2 × 2 数字 | **取消固定高度**，三篇自然展开，页面内不再嵌套滚动 |
| `640–1023` 平板 | 数字改成**一行四列**，最近更新 / 访客两行并排 | **三列并排**，一屏看完，无滚动 |
| `≥ 1024` 桌面 | 2 × 2 数字（右栏仅约 330px） | 固定高度 12rem + 鼠标滚轮，底部渐隐 |
| `≥ 1024` 且 `pointer: coarse`（如 iPad） | 同上 | 高度放宽到 16rem，三篇基本一次看全 |

为什么手机和平板要去掉滚动区：页面内嵌的滚动容器在触屏上会和页面滚动抢手势，而且没有滚动条提示"下面还有"。宁可让页面变长，也不做这种隐藏内容。

平板下三篇改成三列，是因为整宽 688px 时竖排列表会显得又长又空；横过来排一屏就能看完。

#### 为什么不放更多指标

面板已经占了右栏一半高度。再塞「本月更新」「写作天数」这类数字会让版面变重，而且和「最近写了什么」区块重复。如果以后想加，`getSiteStats()` 里补字段、`SiteStats.astro` 里加一行即可。

---

### 10.10 TikTok 定价计算器（TikProfit 引擎）

![TikTok 定价计算器](docs/preview/tool-tiktok-pricing.jpg)

`/ecommerce-tools/tiktok-pricing/` 的计算内核移植自微信小程序 **TikProfit（白猫TK计算器）**，不是「成本 + 加价」，而是**先定目标净利润率，再反推售价**：

```
建议售价 = 单件固定成本 ÷ (1 − 比例费用合计 − 目标净利润率)   ← 按所选精度向上取整
单件固定成本 = 采购(CNY×汇率) + 物流4项 + 包装2项 + 运营3项 + 广告 + 其他固定
```

#### 代码位置

| 文件 | 职责 |
| --- | --- |
| `src/lib/pricing/validator.ts` | 18 个字段的规则、限值、错误文案、全角数字规范化 |
| `src/lib/pricing/pricing-engine.ts` | 定价引擎（整数「分」+ 整数「基点」） |
| `src/lib/pricing/profit-analysis.ts` | 自定义售价的盈亏分析 |
| `src/lib/pricing/formatter.ts` | 金额 / 百分比 / 数量格式化 |
| `src/lib/pricing/countries.ts` | 6 个东南亚市场的示例汇率 |
| `src/lib/pricing/demo.ts` | 演示数据、清空数据、分区块重置规则 |
| `src/components/ecommerce-tools/calculators/ProductProfit.astro` | 界面与交互 |

#### 精度策略（原样保留）

- 金额一律用**整数分**存储（`Math.round(amount * 100)`），费率用**整数基点**（1% = 100 bps）
- 汇率用整数万分之一参与换算，`multiplyDivideRound` 拆高位低位避免乘法溢出
- 向上取整不用 `Math.ceil`，而是 `ceilDividePositive`（整数商 + 余数判断），避免浮点误差
- 建议售价永远 **≥ 理论售价**；实际利润率永远 **≥ 目标利润率**

#### 怎么验证移植没有走样

TikProfit 自带 5 个测试文件、376 条断言。把其中三个直接喂给移植后的 TS 模块跑：

```powershell
# 把 src/lib/pricing/*.ts 和三个测试文件复制到临时目录，
# 相对导入补 .ts 后缀、CommonJS 头换成 ESM，然后：
node --test pricing-engine.test.mjs profit-analysis.test.mjs formatter.test.mjs
```

| 测试文件 | 用例 | 结果 |
| --- | --- | --- |
| `pricing-engine.test.js`（23 例，115 断言） | 定价、取整、溢出、校验顺序 | 全部通过 |
| `profit-analysis.test.js`（8 例，31 断言） | 盈利 / 保本 / 亏损、非法售价 | 全部通过 |
| `formatter.test.js`（4 例，16 断言） | 分 / 基点 / 百分比格式化 | 全部通过 |

> 剩下两个文件（`page-controller.test.js` 113 断言、`launch-audit.test.js` 12 断言）测的是小程序页面控制器和项目配置，不属于计算逻辑，没有移植。

#### 与小程序不同的地方

- 小程序底部弹层选国家 → 改成顶部一排市场按钮
- `wx.showToast` / `wx.showModal` → 去掉弹窗，重置直接生效
- 样式换成博客的纸色 / 描线 / 衬线数字，绿色主题没有保留

---

## 11. 测试结果

使用真实 Chrome（Puppeteer 驱动，非模拟）对**构建产物**执行了 147 项检查，全部通过：

**首页**
- Title / H1（站点名）/ canonical / JSON-LD 正确
- 精选 3 篇（1 大 2 小）、最新文章、4 个分类均由数据自动生成
- Hero 右侧为三层素材：远山（z1）/ 飞燕（z2）/ 人物（z3），全部加载成功
- 远山透明度 0.24、飞燕 0.55，均在约定区间；装饰层 `pointer-events: none` 且对读屏隐藏
- 人物保持 1000×937 原始比例，约占 Hero 高度 85%，桌面在标题右侧（间距 77px）
- 移动端人物落到按钮下方，飞燕隐藏、山峦保留，无横向溢出
- 深色模式切换生效，刷新后保留
- 无控制台错误、无失败请求

**文章列表**
- 初始显示 4/6，点击「加载更多」→ 6
- 分类筛选生效并同步 URL（`?category=ai`）
- 分类 + 标签组合筛选生效，无结果时显示空状态
- 清除筛选恢复默认

**文章详情**
- 7 个 h2/h3，目录 7 条且锚点全部有效
- 代码高亮 4 块、引用、表格、图片、有序/无序列表正常
- 阅读进度条 0% → 54%（滚动时）
- 当前章节高亮唯一
- 图片放大可打开、Esc 可关闭
- 复制链接写入剪贴板且文案变为「已复制」
- KaTeX 公式渲染正常（MDX 文章）
- 上一篇 / 相关文章 / JSON-LD / `data-pagefind-body` 均存在

**右侧信息栏**
- 四个模块齐备：最近更新 / 博客统计 / 内容分类 / 写作记录
- 统计数字与真实数据一致：文章总数 6、本月新增 2、分类 4、始于 2026
- 最近更新 5 篇按时间倒序，当前文章用强调色左边线标记
- 分类占比与进度条一致：技术探索 50%、其余各 17%（宽度按比例实测）
- 写作日历 371 格（365 天 + 6 个补位格），6 个高亮日期与 6 篇文章的发布日期逐一对应
- 桌面三栏实测 176 / 704 / 272，顺序正确
- 平板（1100）隐藏左目录并显示折叠目录；移动端单栏，侧栏落到正文下方
- 无横向溢出、无控制台错误

**电商工具**
- 导航「电商工具」进入 `/ecommerce-tools/` 并处于激活状态
- 6 个工具平铺渲染（不分组），4 个标注「开发中」，状态栏显示「共 6 个工具 · 2 个可用」
- 搜索「折扣」只剩 1 个工具；无结果时显示空状态
- 点击工具板块进入 `/ecommerce-tools/tiktok-pricing/`
- 利润计算器反向定价：建议售价 S$83.54、固定成本 S$52.63、费率 17%、净利润 S$16.71、实际利润率 20%
- 改目标利润率到 50% → S$159.49；切「向上取整到整数」→ S$160 且利润率仍 ≥ 50%
- 自定义售价 100 → 盈利 S$30.37；数量填 0 → 提示「销售数量必须大于 0」
- 切换泰国 → 汇率 4.55、货币符号 ₿ 生效
- 商品利润：40 + 6 + 2 + 0 成本、售价 100 → 总成本 ¥48.00、利润 ¥52.00、利润率 52.00%
- 改售价为 60 实时重算，重置恢复默认值
- 折扣：199 打 8.5 折 → ¥169.15，优惠 ¥29.85
- 未上线工具（ROAS）显示「开发中」，页面内没有一个输入框
- 移动端单列、无横向溢出，无控制台错误

**电影推荐**
- 导航「电影」进入 `/movies/` 并处于激活状态
- 精选 3 部（星际穿越 / 你的名字。/ 教父，顺序与文稿一致）、全部 9 部、12 个分类与 22 个标签
- 分类「科幻」→ 1 部并写入 URL；标签「战争」→ 1 部
- 「清除筛选」恢复 9 部并清空 URL
- 搜索「肖申克」→ 1 部；「纪录片 + 战争」→ 空状态
- 点击海报进入详情页，片名与原文名正确
- 详情页影片资料完整（导演 / 年份 / 国家 / 时长 / 类型）
- 观影感受分 3 段渲染，标签与相关推荐正常
- 海报路径指向 600×900 的 WebP，且不再有「示例」标记
- 移动端无横向溢出，无控制台错误

**照片墙**
- 导航「照片墙」进入 `/photos/` 并处于激活状态
- 16 张照片、6 个分类、30 个标签，桌面端 4 列瀑布流，全部 `loading="lazy"`，无占位角标
- 分类「旅行」→ 3 张并写入 URL；再加标签「海」→ 1 张
- 清除筛选恢复 16 张并清空 URL
- 浏览层在筛选结果内打开（显示 1 / 1），按 Esc 关闭并恢复滚动
- 全部照片下浏览层显示 1 / 16，→ 切到 2 / 16 且标题变化
- 移动端两列、无横向溢出，无控制台错误

**首页站点数据面板**
- 右侧「本期推荐」为 1 篇主推 + 3 篇最新（`side-item`）
- 四项数字（文章 / 分类 / 标签 / 字数）都渲染为数字，标签顺序正确
- 「最近更新」「访客」两行存在
- 热门标签可点击且指向 `/blog/?tag=...`
- 最新文章列表 `scrollHeight > clientHeight`，确实可滚动
- 本地预览不加载 busuanzi 脚本
- 平板（768）：数字四列、最新文章三列、无滚动
- 手机（390）：三篇全部展开、无嵌套滚动、无横向溢出

**评论与交流**
- 文章页显示评论区，标题「评论与交流」、引导语「欢迎留下你的想法，与我交流。」
- 区块顺序为 标签 → 上下篇 → 相关阅读 → 评论，标签已从头部移到正文之后
- 留言表单结构完整：输入框、`0 / 2000` 计数、「纯文字 · 保留换行」、昵称/邮箱、发送按钮
- 未配置服务端时表单只读、按钮禁用，并显示「评论服务尚未配置」说明
- 未配置时页面不请求任何第三方资源（`performance` 里没有外部请求）
- 空状态与底部说明文案正确；桌面与移动端都无横向溢出、无控制台错误

**搜索（Pagefind）**
- 「排版」→ 2 条结果，带 3 处 `<mark>` 高亮
- 结果链接为 `/blog/xxx/`（已修正曾经出现的 `/pagefind/` 前缀问题）
- 只出现在正文的词「分词」命中 2 条
- 只出现在摘要的词「容易被忽略的排版细节」命中 1 条
- 无结果关键词显示空状态；清空按钮恢复初始状态

**移动端（390×844）**
- 汉堡按钮可见、桌面导航隐藏
- 菜单打开 + 滚动锁定 + Esc 关闭
- 无横向溢出（scrollWidth = clientWidth = 390）

**其他**
- 未知路径返回 **404** 并渲染 404 页面
- 草稿文章返回 **404**，RSS 中不含草稿
- 49 个站内链接全部有效（无死链）
- RSS 6 篇、sitemap 生成正常
- `astro check`：0 errors / 0 warnings / 0 hints
- `npm run build`：18 个页面构建成功

---

## 12. 已知问题与后续优化

### 已知限制

1. **开发环境无搜索**：Pagefind 只能在构建后工作，`npm run dev` 下搜索页会提示索引不可用（设计如此）。
2. **筛选为客户端渲染**：卡片全部在 HTML 里，文章数量到几百篇时列表页 HTML 会变大。届时建议改为按页静态生成 `/blog/page/2/`，或改成 `?category=` 的服务端多页面方案。
3. **封面不做构建期压缩**：封面是放在 `public/` 的预生成 WebP，不走 Astro 的图片优化管线。原因是 frontmatter 用绝对 public 路径更直观；如果以后要自动生成 AVIF/多尺寸，可换成 `src/assets` + `content` 集合的 `image()` schema。
4. **浅色模式次要文字对比度**：`#858585` 在 `#F8F7F4` 上约为 3.6:1，符合需求给定的色值，但严格按 WCAG AA 要求小字号文本应更深。若在意可把 `--color-muted` 调到 `#6F6F6F`。
5. **Pagefind 的模糊匹配**：极端无意义的长拉丁串偶尔仍会命中 1 条（Pagefind 内部的匹配策略），中文分词结果是准确的。
6. **站点仍是占位信息**：`your-domain.com`、三条示例友链需要替换；`profile` 里的 GitHub / 邮箱会出现在关于页与页脚，其余联系方式字段目前未被页面使用。

### 后续可以加的

- 文章内的「代码块复制」按钮与行号
- 标签独立页 `/tags/[tag]/`（目前标签筛选通过 `/blog/?tag=` 实现）
- 阅读列表 / 系列文章（`series` 字段 + 系列页）
- 基于 `astro:assets` 的封面自动 AVIF / 多尺寸
- 评论系统（Giscus 等，静态站点友好，但会引入第三方脚本）
- 全文搜索的「分类过滤器」（Pagefind `data-pagefind-filter` 已预留位置）
- 文章更新时间的 RSS `<lastBuildDate>` 精细化

---

## 许可

示例文章与代码可自由修改使用。站点中的个人资料、友链均为占位内容，请替换为你自己的信息。
