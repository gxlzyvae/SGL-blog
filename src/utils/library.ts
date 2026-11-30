import { getCollection, type CollectionEntry } from 'astro:content';

import { libraryCategories } from '@/config/library';

/** 一本书（内容集合条目） */
export type LibraryBook = CollectionEntry<'library'>;

/** 按 order 升序取回馆藏；draft 的不出现 */
export async function getLibraryBooks(): Promise<LibraryBook[]> {
  const books = await getCollection('library', ({ data }) => !data.draft);
  return books.sort((a, b) => a.data.order - b.data.order || a.data.year - b.data.year);
}

export interface LibraryGroup {
  key: string;
  name: string;
  note?: string;
  books: LibraryBook[];
}

/** 按配置里的门类顺序分组，空门类不出现 */
export function groupLibraryBooks(books: LibraryBook[]): LibraryGroup[] {
  return libraryCategories
    .map((category) => ({
      ...category,
      books: books.filter((book) => book.data.category === category.key),
    }))
    .filter((group) => group.books.length > 0);
}

export interface LibraryStats {
  /** 册数 */
  count: number;
  /** 门类数 */
  categoryCount: number;
  /** 总页数 */
  pages: number;
  /** 已经能在线读的册数 */
  readable: number;
  /** 可读 PDF 的总体积（MB） */
  sizeMB: number;
  /** 最近入库的一本（order 最大的） */
  recent: LibraryBook | null;
}

export function getLibraryStats(books: LibraryBook[]): LibraryStats {
  const readableBooks = books.filter((book) => book.data.available);
  return {
    count: books.length,
    categoryCount: new Set(books.map((book) => book.data.category)).size,
    pages: books.reduce((sum, book) => sum + book.data.pages, 0),
    readable: readableBooks.length,
    sizeMB: Math.round(readableBooks.reduce((sum, book) => sum + book.data.sizeMB, 0) * 10) / 10,
    recent: books.reduce<LibraryBook | null>(
      (latest, book) => (!latest || book.data.order > latest.data.order ? book : latest),
      null,
    ),
  };
}

/** #rrggbb 的亮度，用来决定书脊上的字是深是浅 */
export function isDarkColor(hex: string): boolean {
  const value = hex.replace('#', '');
  const channels = [0, 2, 4].map((offset) => Number.parseInt(value.slice(offset, offset + 2), 16) / 255);
  const linear = channels.map((c) => (c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4));
  return 0.2126 * linear[0] + 0.7152 * linear[1] + 0.0722 * linear[2] < 0.42;
}
