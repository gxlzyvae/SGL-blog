/**
 * 友情链接
 * ---------------------------------------------------------------
 * 说明：下面三条是「占位示例」，请替换成你真正的朋友 / 收藏的网站。
 * 直接修改数组即可，页面会自动渲染，不需要动组件。
 */

export interface FriendLink {
  /** 站点名称 */
  name: string;
  /** 站点地址（必须包含 https://） */
  url: string;
  /** 一句话介绍 */
  description: string;
  /** 可选：站点图标或头像，放在 public/images 下 */
  avatar?: string;
  /** 可选：标签 */
  tags?: string[];
}

export const friends: FriendLink[] = [
  {
    name: '示例友链 · 请替换',
    url: 'https://example.com/',
    description: '这里是占位内容：把 src/config/friends.ts 里的示例替换成你收藏的网站。',
    tags: ['占位'],
  },
  {
    name: '示例友链 · 请替换',
    url: 'https://example.org/',
    description: '支持中文名称、简介与标签；没有头像时会自动生成字母标记。',
    tags: ['占位', '示例'],
  },
  {
    name: '示例友链 · 请替换',
    url: 'https://example.net/',
    description: '建议按「认识的人 → 长期读的博客 → 有趣的小站」的顺序排列。',
    tags: ['占位'],
  },
];

/** 申请友链的说明（展示在友链页底部） */
export const friendApply = {
  title: '交换友链',
  /** 占位邮箱，请替换为 src/config/site.ts 中的真实邮箱 */
  email: 'hello@example.com',
  note: '欢迎交换友链。请附上站点名称、地址、一句话介绍和一个图标，我会尽快回访并添加。',
  /** 对方需要放的必要信息 */
  requirement: '本站信息：苏格拉没有底、 · https://your-domain.com · 独立博客，记录技术、AI 与独立开发。',
};
