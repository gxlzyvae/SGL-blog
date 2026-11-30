/**
 * 读书馆 · 馆藏分类
 * ---------------------------------------------------------------
 * 书架按这里的顺序分层，层名即 category 的中文名。
 * key 写在 src/content/library/*.md 的 frontmatter 里，改动 key 会打断已有文章。
 */
export interface LibraryCategory {
  /** frontmatter 里用的英文 key */
  key: string;
  /** 书架上显示的名字 */
  name: string;
  /** 分类说明（可选，用于页面副标题） */
  note?: string;
}

export const libraryCategories: LibraryCategory[] = [
  { key: 'novel', name: '小说', note: '虚构，但比现实更早说出真相' },
  { key: 'society', name: '社科', note: '理解我们身处的这个社会' },
  { key: 'mind', name: '心理', note: '关于人如何想、如何相处' },
  { key: 'essay', name: '随笔', note: '散文、讲稿与过来人的经验' },
];

export const libraryCategoryKeys = libraryCategories.map((item) => item.key) as [
  string,
  ...string[],
];

export const libraryCategoryName = (key: string): string =>
  libraryCategories.find((item) => item.key === key)?.name ?? key;
