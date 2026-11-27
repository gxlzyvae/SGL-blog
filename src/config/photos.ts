/**
 * 照片墙配置
 * ---------------------------------------------------------------
 * 照片信息全部写在这里，页面只负责渲染和筛选。
 * 加照片：把文件放进 public/images/photos/，再在数组里补一条即可。
 *
 * 字段说明：
 * - id：唯一标识，用于浏览层计数与定位
 * - src：public 下的路径
 * - width / height：真实像素尺寸（决定占位高度，填错会让瀑布流跳动）
 * - title / description / date / location：都可以留空，留空时界面不显示对应部分
 * - category：必须是下面 photoCategories 里的 key
 * - tags：自由填写，会自动汇总到筛选器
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

export const photos: Photo[] = [
  {
    id: 'ph-01',
    src: '/images/photos/ph-01.webp',
    width: 1400,
    height: 1050,
    title: '棕榈树与蓝天',
    category: 'life',
    tags: ['天空', '建筑', '晴天'],
  },
  {
    id: 'ph-02',
    src: '/images/photos/ph-02.webp',
    width: 1400,
    height: 1050,
    title: '火烧云',
    category: 'landscape',
    tags: ['日落', '云', '天空'],
  },
  {
    id: 'ph-03',
    src: '/images/photos/ph-03.webp',
    width: 1050,
    height: 1400,
    title: '城市上空的云',
    category: 'landscape',
    tags: ['天空', '城市', '云'],
  },
  {
    id: 'ph-04',
    src: '/images/photos/ph-04.webp',
    width: 1400,
    height: 1050,
    title: '操场边的晴天',
    category: 'daily',
    tags: ['校园', '篮球场', '晴天'],
  },
  {
    id: 'ph-05',
    src: '/images/photos/ph-05.webp',
    width: 1400,
    height: 1050,
    title: '汽车站',
    category: 'daily',
    tags: ['车站', '街道', '天空'],
  },
  {
    id: 'ph-06',
    src: '/images/photos/ph-06.webp',
    width: 1050,
    height: 1400,
    title: '高铁车厢',
    category: 'travel',
    tags: ['高铁', '旅途', '车厢'],
  },
  {
    id: 'ph-07',
    src: '/images/photos/ph-07.webp',
    width: 1050,
    height: 1400,
    title: '站台与铁轨',
    category: 'travel',
    tags: ['车站', '铁路', '站台'],
  },
  {
    id: 'ph-08',
    src: '/images/photos/ph-08.webp',
    width: 1050,
    height: 1400,
    title: '铁路边的烟囱',
    category: 'photography',
    tags: ['铁路', '工业', '阴天'],
  },
  {
    id: 'ph-09',
    src: '/images/photos/ph-09.webp',
    width: 1050,
    height: 1400,
    title: '落日下的楼群',
    category: 'photography',
    tags: ['城市', '建筑', '日落'],
  },
  {
    id: 'ph-10',
    src: '/images/photos/ph-10.webp',
    width: 1050,
    height: 1400,
    title: '地铁站台',
    category: 'daily',
    tags: ['地铁', '通勤', '站台'],
  },
  {
    id: 'ph-11',
    src: '/images/photos/ph-11.webp',
    width: 1400,
    height: 1050,
    title: '山间的日落',
    category: 'landscape',
    tags: ['日落', '山', '电线'],
  },
  {
    id: 'ph-12',
    src: '/images/photos/ph-12.webp',
    width: 1400,
    height: 1050,
    title: '村庄上空的晚霞',
    category: 'landscape',
    tags: ['晚霞', '山', '村庄'],
  },
  {
    id: 'ph-13',
    src: '/images/photos/ph-13.webp',
    width: 1400,
    height: 1050,
    title: '峰林与稻田',
    category: 'landscape',
    tags: ['山', '田野', '蓝天'],
  },
  {
    id: 'ph-14',
    src: '/images/photos/ph-14.webp',
    width: 1400,
    height: 1050,
    title: '一枝春花',
    category: 'photography',
    tags: ['花', '春天', '特写'],
  },
  {
    id: 'ph-15',
    src: '/images/photos/ph-15.webp',
    width: 1400,
    height: 1050,
    title: '花道',
    category: 'life',
    tags: ['花', '春天', '街道'],
  },
  {
    id: 'ph-16',
    src: '/images/photos/ph-16.webp',
    width: 1050,
    height: 1400,
    title: '海边的石头',
    category: 'travel',
    tags: ['海', '石头', '天空'],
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
