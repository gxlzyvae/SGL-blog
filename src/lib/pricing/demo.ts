/**
 * 表单初始值与重置规则（移植自 TikProfit / pages/index/index.js）
 */

import { getCountry, type Country } from './countries';
import type { FieldKey } from './validator';

/** 演示数据：单位成本 25 CNY、汇率 0.1850、目标利润率 20% */
export const DEMO_FORM: Readonly<Record<string, string>> = Object.freeze({
  quantity: '1',
  unitCostCny: '25.00',
  exchangeRate: '0.1850',
  domesticLogistics: '8.00',
  headhaulFreight: '12.00',
  customsClearance: '3.00',
  lastMileDelivery: '7.00',
  productPackaging: '2.50',
  packagingMaterials: '1.50',
  laborCost: '2.00',
  warehousingCost: '1.00',
  otherCosts: '1.00',
  platformCommission: '5.00',
  transactionFee: '2.00',
  creatorCommission: '10.00',
  otherFeeRate: '0.00',
  adCost: '10.00',
  otherFixedCost: '0.00',
  targetMargin: '20.00',
  salePrice: '',
  roundingMode: 'cent',
});

/** 清空：保留 1 件、当前汇率、20% 目标利润率 */
export const CLEAN_FORM: Readonly<Record<string, string>> = Object.freeze({
  ...DEMO_FORM,
  quantity: '1',
  unitCostCny: '0.00',
  domesticLogistics: '0.00',
  headhaulFreight: '0.00',
  customsClearance: '0.00',
  lastMileDelivery: '0.00',
  productPackaging: '0.00',
  packagingMaterials: '0.00',
  laborCost: '0.00',
  warehousingCost: '0.00',
  otherCosts: '0.00',
  platformCommission: '0.00',
  transactionFee: '0.00',
  creatorCommission: '0.00',
  otherFeeRate: '0.00',
  adCost: '0.00',
  otherFixedCost: '0.00',
  targetMargin: '20.00',
  salePrice: '',
  roundingMode: 'cent',
});

export const SLIDER_MAX = 99;

export type SectionKey = 'product' | 'cost' | 'fees';

export const SECTION_NAMES: Record<SectionKey, string> = {
  product: '基础信息',
  cost: '成本明细',
  fees: '平台费用',
};

export const SECTION_RESET_FIELDS: Record<SectionKey, Partial<Record<FieldKey, string>>> = {
  product: { quantity: '0', unitCostCny: '0.00', exchangeRate: '0.00' },
  cost: {
    domesticLogistics: '0.00',
    headhaulFreight: '0.00',
    customsClearance: '0.00',
    lastMileDelivery: '0.00',
    productPackaging: '0.00',
    packagingMaterials: '0.00',
    laborCost: '0.00',
    warehousingCost: '0.00',
    otherCosts: '0.00',
  },
  fees: {
    platformCommission: '0.00',
    transactionFee: '0.00',
    creatorCommission: '0.00',
    otherFeeRate: '0.00',
    adCost: '0.00',
    otherFixedCost: '0.00',
  },
};

/** 切换市场时需要按新旧汇率换算的「目标货币」字段 */
export const TARGET_MONEY_FIELDS: readonly string[] = Object.freeze([
  'domesticLogistics',
  'headhaulFreight',
  'customsClearance',
  'lastMileDelivery',
  'productPackaging',
  'packagingMaterials',
  'laborCost',
  'warehousingCost',
  'otherCosts',
  'adCost',
  'otherFixedCost',
  'salePrice',
]);

/** 用当前市场汇率覆盖一份表单 */
export function withCountry(form: Record<string, string>, country: Country): Record<string, string> {
  return { ...form, exchangeRate: country.exchangeRate };
}

export function countryOrDefault(code: string | undefined): Country {
  return getCountry(code ?? '');
}
