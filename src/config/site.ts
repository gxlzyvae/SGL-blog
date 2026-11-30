/**
 * 站点全局配置
 * ---------------------------------------------------------------
 * 站点中所有"可替换的个人信息"都集中在这里，页面与组件不再硬编码。
 * 下面标注「占位」的内容请替换为你自己的真实信息。
 */

export interface NavItem {
  /** 导航显示文案 */
  label: string;
  /** 英文小字标注（Editorial 风格的导航副标签，可留空） */
  labelEn?: string;
  /** 站内路径，统一以 / 结尾 */
  href: string;
  /** 判断"当前页面"时使用的前缀；首页单独处理 */
  match: (pathname: string) => boolean;
}

export interface SocialLink {
  label: string;
  href: string;
  icon: 'github' | 'mail' | 'rss' | 'link';
  /** 是否在新标签页打开 */
  external?: boolean;
}

export interface ProfileItem {
  title: string;
  description: string;
}

export const siteConfig = {
  /** 博客名称（导航栏、页脚、标题都使用它） */
  name: '苏格拉没有底、',
  /** 站点副标题 / Slogan */
  tagline: '鲜衣怒马少年时，不负韶华行且知。',
  /** 一句话自我介绍（首页 Hero 第一段） */
  intro:
    '我学着不去担心得太远，不计划太多反而能勇敢冒险，丰富地过每一天，快乐地看每一天！',
  /** 博客定位说明（Hero 区域的第二段文字） */
  positioning:
    '',
  /** 首页 Hero 右侧面板的关键词，只做领域标注，不堆技能栈 */
  focusAreas: ['跨境电商', '生活', 'AI', '阅读'],
  /** 「关于」页的开场引语（与首页互不影响） */
  aboutIntro:
    '喜欢探索一些新鲜的玩意，希望这个博客我可以稳定的运行下去，分享一些自己觉得不错的事情，嘿嘿！！！',
  /** 默认 SEO 描述 */
  description:
    '苏格拉没有底、记录日常，写一些东西，长期更新。',
  /** 站点地址：部署后请改成你的真实域名（会用于 canonical、sitemap、RSS） */
  url: 'https://sgl-blog.2830286858.workers.dev',
  /** 默认语言 */
  lang: 'zh-CN',
  /** html lang 属性（Pagefind 会读取它来判断中文分词） */
  locale: 'zh_CN',
  /** 建站日期：写作统计的「建站年份」、页脚版权、RSS 版权都从这里推导 */
  siteStartDate: '2026-08-24',
  /** 默认社交分享图（1200×630） */
  ogImage: '/images/og-default.webp',
  /** RSS 输出路径 */
  rssPath: '/rss.xml',
  /** 每页「加载更多」一次展示的文章数 */
  postsPerPage: 4,
  /**
   * Waline 评论服务端地址，例如 'https://comments.your-domain.com'
   * -------------------------------------------------------------
   * 留空（''）= 尚未部署评论服务：文章页评论区会显示「待配置」说明，
   * 而不是一个连不上的假评论区。部署完 Waline Server 后把地址填在这里即可。
   * 这里只放服务端地址，数据库账号、管理密钥等一律配置在服务端环境变量里。
   */
  walineServerUrl: '',
  /**
   * 读书馆 PDF 的地址前缀
   * -------------------------------------------------------------
   * 书在 src/content/library/*.md 里写 `pdf: books/xxx.pdf`，
   * 真实地址 = libraryPdfBase + pdf。
   *
   * 现在 PDF 和站点一起部署（public/books/），所以这里是 '/'：
   * 同源读取，没有 CORS 问题。以后换成自己的服务器 / R2，
   * 只要把这一行改成 'https://pdf.example.com/'，页面不用动。
   *
   * 留空（''）= 还没接：阅读器显示一段说明而不是坏掉的控件。
   */
  libraryPdfBase: '/',
} as const;

/**
 * 个人资料（全站唯一数据源）
 * ---------------------------------------------------------------
 * 首页右侧名片、关于页信息卡、页脚、导航、JSON-LD、RSS 全部读这里。
 * 联系方式的值留空（''）时，首页名片会自动隐藏该项，不会产生无效链接。
 *
 * 下面都是「可替换的占位值」，请换成自己的信息：
 * - douyin / bilibili / github：个人主页地址（以 https:// 开头）
 * - qq：填纯数字号时，名片上变成「点击复制」；填 https:// 开头的链接时，变成跳转
 * - email：邮箱地址（渲染为 mailto 链接）
 */
export interface ProfileConfig {
  name: string;
  avatar: string;
  bio: string;
  role: string;
  location: string;
  douyin: string;
  bilibili: string;
  qq: string;
  github: string;
  email: string;
}

export const profile: ProfileConfig = {
  /** 个人名称 */
  name: '苏格拉没有底、',
  /** 头像：放在 public/images 下；留空则不显示头像 */
  avatar: '/images/avatar.svg',
  /** 耐心是生活的关键！ */
  bio: '',
  /** 身份描述（显示在关于页的信息卡里） */
  role: '斗宗强者',
  /** 所在地（显示在关于页的信息卡里） */
  location: '中国',
  /** 抖音主页（占位：请替换成你自己的主页地址） */
  douyin: 'https://www.douyin.com/user/self?from_tab_name=main',
  /** 哔哩哔哩空间（占位：请替换成你自己的空间地址） */
  bilibili: 'https://space.bilibili.com/3690985139734922?spm_id_from=333.1007.0.0',
  /** QQ：填号码则点击复制，填 https:// 链接则跳转（占位：请替换） */
  qq: '2830286858',
  /** GitHub 主页（占位：请替换成你自己的主页地址） */
  github: 'https://github.com/gxlzyvae',
  /** 邮箱（占位：请替换） */
  email: 'varxlz@outlook.com',
};

/** 建站年份（页脚版权、写作统计共用，避免出现两个「起始年份」） */
export const siteStartYear = Number(siteConfig.siteStartDate.slice(0, 4));

/**
 * 当前年份：页脚版权、首页刊头、RSS 版权统一读这一处，
 * 不要在组件里各写一遍 new Date()。构建时取一次，之后所有页面一致。
 */
export const siteCurrentYear = new Date().getFullYear();

/** 主导航（顺序即展示顺序） */
export const navItems: NavItem[] = [
  {
    label: '首页',
    labelEn: 'Home',
    href: '/',
    match: (p) => p === '/',
  },
  {
    label: '文章',
    labelEn: 'Blog',
    href: '/blog/',
    match: (p) => p.startsWith('/blog'),
  },
  {
    label: '分类',
    labelEn: 'Categories',
    href: '/categories/',
    match: (p) => p.startsWith('/categories'),
  },
  {
    label: '归档',
    labelEn: 'Archives',
    href: '/archives/',
    match: (p) => p.startsWith('/archives'),
  },
  {
    label: '电商工具',
    labelEn: 'E-commerce Tools',
    href: '/ecommerce-tools/',
    match: (p) => p.startsWith('/ecommerce-tools'),
  },
  {
    label: '电影',
    labelEn: 'Movies',
    href: '/movies/',
    match: (p) => p.startsWith('/movies'),
  },
  {
    label: '读书馆',
    labelEn: 'Library',
    href: '/library/',
    match: (p) => p.startsWith('/library'),
  },
  {
    label: '照片墙',
    labelEn: 'Photos',
    href: '/photos/',
    match: (p) => p.startsWith('/photos'),
  },
  {
    label: '关于',
    labelEn: 'About',
    href: '/about/',
    match: (p) => p.startsWith('/about'),
  },
  {
    label: '友链',
    labelEn: 'Friends',
    href: '/friends/',
    match: (p) => p.startsWith('/friends'),
  },
];

/** 页脚链接 */
export const footerLinks: { title: string; links: { label: string; href: string; external?: boolean }[] }[] = [
  {
    title: '浏览',
    links: [
      { label: '全部文章', href: '/blog/' },
      { label: '分类', href: '/categories/' },
      { label: '归档', href: '/archives/' },
      { label: '读书馆', href: '/library/' },
      { label: '搜索', href: '/search/' },
    ],
  },
  {
    title: '关于',
    links: [
      { label: '关于本站', href: '/about/' },
      { label: '友链', href: '/friends/' },
      { label: 'RSS 订阅', href: '/rss.xml' },
    ],
  },
];

/** 关于页面：正在做的事（占位） */
export const currentProjects: ProfileItem[] = [
  {
    title: '这个博客',
    description: '用 Astro + Markdown 维护的长期写作空间，持续打磨排版与阅读体验。',
  },
  {
    title: '一个还没上线的工具',
    description: '面向个人创作流程的小工具，仍在原型阶段，等它足够好用了再拿出来讲。',
  },
  {
    title: '每周一篇的技术笔记',
    description: '把工作中踩过的坑整理成可以复用的文档，而不是留在聊天记录里。',
  },
];

/** 关于页面：关注领域（占位） */
export const interests: ProfileItem[] = [
  {
    title: '跨境电商',
    description: '工作日常琐碎分享！！！',
  },
  {
    title: 'AI与实践',
    description: '把大模型塞进真实的生产环节：哪些环节值得自动化，哪些环节必须由人判断。',
  },
  {
    title: 'AI独立开发',
    description: '一个人从想法到上线要经过的所有环节，包括那些不性感的部分。',
  },
  {
    title: '写作与表达',
    description: '如何把模糊的直觉写成别人能读懂的句子，这件事本身值得长期练习。',
  },
];

/** 关于页面：常用工具（占位） */
export const toolStack: string[] = [
  'Astro',
  'TypeScript',
  'Tailwind CSS',
  'Node.js',
  'VS Code',
  'Figma',
  'Obsidian',
  'Git',
];

/** 朋友链接类型定义在 ./friends.ts */
