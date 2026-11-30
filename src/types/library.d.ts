/// <reference types="vite/client" />

/** Vite 的 `?url` 静态资源导入：返回产物的最终地址 */
declare module '*?url' {
  const src: string;
  export default src;
}

/** 阅读器在 /library/ 页面脚本里挂到 window 上，供书卡调用 */
interface LibraryReaderApi {
  open: (book: {
    title: string;
    author: string;
    year: number;
    pages: number;
    pdf: string;
    sizeMB: number;
    available: boolean;
    cover: string;
  }) => void;
  close: () => void;
}

interface Window {
  LibraryReader?: LibraryReaderApi;
}

/** 书卡在页面脚本里读取的馆藏数据 */
interface LibraryEntry {
  slug: string;
  title: string;
  originalTitle?: string;
  author: string;
  country: string;
  year: number;
  pages: number;
  category: string;
  categoryName: string;
  blurb: string;
  cover: string;
  pdf: string;
  sizeMB: number;
  available: boolean;
  status?: 'reading' | 'read' | 'want';
}
