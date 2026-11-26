/**
 * 照片墙配置
 * ---------------------------------------------------------------
 * 照片信息全部写在这里，页面只负责渲染和筛选。
 * 加照片：把文件放进 public/images/photos/，再在数组里补一条即可。
 *
 * 字段说明：
 * - id：唯一标识，用于浏览层计数与定位
 * - src：public 下的路径
 * - width / height：原始尺寸，用来占位、避免布局抖动（务必填真实的像素值）
 * - title / description / date / location：都可以留空，留空时界面不显示对应部分
 * - category：必须是下面 photoCategories 里的 key
 * - tags：自由填写，会自动汇总到筛选器
 * - placeholder：true 表示这是程序生成的占位图，不是真实照片（页面上会标注）
 */

export const photoCategories = [
  { key: 'life', name: '生活' },
  { key: 'travel', name: '旅行' },
  { key: 'landscape', name: '风景' },
  { key: 'daily', name: '日常' },
  { key: 'photography', name: '摄影' },
] as const;

export type PhotoCategoryKey = (typeof photoCategories)[number]['key'];

export interface Photo {
  id: string;
  src: string;
  width: number;
  height: number;
  title?: string;
  description?: string;
  category: PhotoCategoryKey;
  tags: string[];
  date?: string;
  location?: string;
  placeholder?: boolean;
}

const PLACEHOLDER = true;

export const photos: Photo[] = [
  {
    id: 'ph-01',
    src: '/images/photos/ph-01.webp',
    width: 1200,
    height: 800,
    title: '晨雾里的山脊',
    description: '天刚亮的时候，山脊一层层退到雾里。',
    category: 'landscape',
    tags: ['山', '天空', '日落'],
    placeholder: PLACEHOLDER,
  },
  {
    id: 'ph-02',
    src: '/images/photos/ph-02.webp',
    width: 800,
    height: 1200,
    title: '窗边的光',
    description: '',
    category: 'daily',
    tags: ['光影', '静物'],
    placeholder: PLACEHOLDER,
  },
  {
    id: 'ph-03',
    src: '/images/photos/ph-03.webp',
    width: 1000,
    height: 1000,
    title: '日落时分',
    category: 'landscape',
    tags: ['天空', '日落'],
    placeholder: PLACEHOLDER,
  },
  {
    id: 'ph-04',
    src: '/images/photos/ph-04.webp',
    width: 1200,
    height: 900,
    title: '海平面',
    description: '出海那天，海面几乎没有风。',
    category: 'travel',
    tags: ['海', '天空'],
    date: '2026-10-03',
    location: '示例地点 · 海边',
    placeholder: PLACEHOLDER,
  },
  {
    id: 'ph-05',
    src: '/images/photos/ph-05.webp',
    width: 900,
    height: 1200,
    title: '雾中的远山',
    category: 'landscape',
    tags: ['山', '雾'],
    placeholder: PLACEHOLDER,
  },
  {
    id: 'ph-06',
    src: '/images/photos/ph-06.webp',
    width: 1200,
    height: 675,
    title: '夜色',
    description: '灯亮起来之后，城市才真正安静下来。',
    category: 'travel',
    tags: ['城市', '夜景', '建筑'],
    placeholder: PLACEHOLDER,
  },
  {
    id: 'ph-07',
    src: '/images/photos/ph-07.webp',
    width: 900,
    height: 900,
    title: '立面的秩序',
    category: 'photography',
    tags: ['建筑', '城市'],
    placeholder: PLACEHOLDER,
  },
  {
    id: 'ph-08',
    src: '/images/photos/ph-08.webp',
    width: 1000,
    height: 1250,
    title: '黄昏的山坡',
    category: 'travel',
    tags: ['山', '日落'],
    date: '2026-09-18',
    location: '示例地点 · 山间',
    placeholder: PLACEHOLDER,
  },
  {
    id: 'ph-09',
    src: '/images/photos/ph-09.webp',
    width: 1250,
    height: 1000,
    title: '退潮之后',
    category: 'life',
    tags: ['海', '生活记录'],
    placeholder: PLACEHOLDER,
  },
  {
    id: 'ph-10',
    src: '/images/photos/ph-10.webp',
    width: 1200,
    height: 800,
    title: '一束斜光',
    description: '',
    category: 'life',
    tags: ['光影', '生活记录'],
    placeholder: PLACEHOLDER,
  },
  {
    id: 'ph-11',
    src: '/images/photos/ph-11.webp',
    width: 800,
    height: 1000,
    title: '街角',
    category: 'daily',
    tags: ['建筑', '街道', '城市'],
    placeholder: PLACEHOLDER,
  },
  {
    id: 'ph-12',
    src: '/images/photos/ph-12.webp',
    width: 1200,
    height: 800,
    title: '远处的山',
    category: 'life',
    tags: ['山', '天空'],
    placeholder: PLACEHOLDER,
  },
];

export function getPhotoCategoryName(key: PhotoCategoryKey): string {
  return photoCategories.find((category) => category.key === key)?.name ?? key;
}

/** 分类统计：固定五类都返回，没有照片的显示 0 */
export function collectCategoryStats() {
  return photoCategories.map((category) => ({
    ...category,
    count: photos.filter((photo) => photo.category === category.key).length,
  }));
}

/** 标签统计：只统计真正用到的标签 */
export function collectPhotoTagStats() {
  const counter = new Map<string, number>();

  for (const photo of photos) {
    for (const tag of photo.tags) {
      counter.set(tag, (counter.get(tag) ?? 0) + 1);
    }
  }

  return [...counter.entries()]
    .map(([name, count]) => ({ name, count }))
    .sort((a, b) => b.count - a.count || a.name.localeCompare(b.name, 'zh-CN'));
}
