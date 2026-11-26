/**
 * 电商工具配置
 * ---------------------------------------------------------------
 * 工具列表、分类、路由和上线状态都在这里维护：
 * - 列表页（/ecommerce-tools/）按分类分组渲染
 * - 每个工具的路由由 slug 生成：/ecommerce-tools/{slug}/
 * - status: 'ready' 会渲染计算器；'wip' 显示「开发中」，不会伪装成可用
 *
 * 新增一个工具：在数组里加一项，并在
 * src/components/ecommerce-tools/calculators/ 下补一个组件（可选）。
 */

import type { ToolIconName } from '@/components/ecommerce-tools/tool-icons';

export const toolCategories = [
  { key: 'pricing', name: '商品定价与利润' },
  { key: 'marketing', name: '营销推广' },
  { key: 'operations', name: '运营辅助' },
] as const;

export type ToolCategoryKey = (typeof toolCategories)[number]['key'];

export type ToolStatus = 'ready' | 'wip';

export interface EcommerceTool {
  slug: string;
  name: string;
  nameEn: string;
  description: string;
  category: ToolCategoryKey;
  icon: ToolIconName;
  status: ToolStatus;
}

export const ecommerceTools: EcommerceTool[] = [
  {
    slug: 'product-profit',
    name: '商品利润计算器',
    nameEn: 'Product profit',
    description: '计算商品总成本、利润额和利润率。',
    category: 'pricing',
    icon: 'calculator',
    status: 'ready',
  },
  {
    slug: 'price-calculator',
    name: '目标售价计算器',
    nameEn: 'Target price',
    description: '根据目标利润率反向推算商品售价。',
    category: 'pricing',
    icon: 'target',
    status: 'ready',
  },
  {
    slug: 'cost-breakdown',
    name: '商品成本拆分工具',
    nameEn: 'Cost breakdown',
    description: '把采购、运输、包装和其他费用拆开整理。',
    category: 'pricing',
    icon: 'layers',
    status: 'wip',
  },
  {
    slug: 'discount-calculator',
    name: '折扣计算器',
    nameEn: 'Discount',
    description: '计算折扣比例、优惠金额和折后售价。',
    category: 'marketing',
    icon: 'percent',
    status: 'ready',
  },
  {
    slug: 'affiliate-commission',
    name: '达人佣金计算器',
    nameEn: 'Affiliate commission',
    description: '计算达人佣金，以及扣除佣金后的利润。',
    category: 'marketing',
    icon: 'users',
    status: 'ready',
  },
  {
    slug: 'roas-calculator',
    name: '广告 ROAS 计算器',
    nameEn: 'ROAS',
    description: '分析广告投入产出比与回本情况。',
    category: 'marketing',
    icon: 'chart',
    status: 'wip',
  },
  {
    slug: 'platform-fees',
    name: '平台费用计算器',
    nameEn: 'Platform fees',
    description: '拆分平台佣金、交易费用等运营成本。',
    category: 'operations',
    icon: 'wallet',
    status: 'wip',
  },
  {
    slug: 'break-even',
    name: '盈亏平衡计算器',
    nameEn: 'Break-even',
    description: '计算保本销量和保本销售额。',
    category: 'operations',
    icon: 'bars',
    status: 'wip',
  },
  {
    slug: 'currency-converter',
    name: '汇率换算工具',
    nameEn: 'Currency',
    description: '在 PHP、CNY、USD 等常用货币之间换算。',
    category: 'operations',
    icon: 'exchange',
    status: 'wip',
  },
];

export function toolPath(slug: string): string {
  return `/ecommerce-tools/${slug}/`;
}

export function getTool(slug: string): EcommerceTool | undefined {
  return ecommerceTools.find((tool) => tool.slug === slug);
}

export function getToolCategory(key: ToolCategoryKey) {
  return toolCategories.find((category) => category.key === key);
}

export const readyToolCount = ecommerceTools.filter((tool) => tool.status === 'ready').length;
