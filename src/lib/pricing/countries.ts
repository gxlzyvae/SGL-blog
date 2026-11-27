/**
 * 可选目标市场（移植自 TikProfit / utils/countries.js）
 * ---------------------------------------------------------------
 * 汇率只是切换市场后的示例初始值，用户可以在页面里改。
 * 计算引擎不依赖具体国家，只使用传入的货币符号做展示。
 */

export interface Country {
  code: string;
  name: string;
  currency: string;
  symbol: string;
  exchangeRate: string;
}

export const COUNTRIES: readonly Country[] = Object.freeze([
  { code: 'SG', name: '新加坡', currency: 'SGD', symbol: 'S$', exchangeRate: '0.1850' },
  { code: 'TH', name: '泰国', currency: 'THB', symbol: '฿', exchangeRate: '4.55' },
  { code: 'VN', name: '越南', currency: 'VND', symbol: '₫', exchangeRate: '3560.00' },
  { code: 'MY', name: '马来西亚', currency: 'MYR', symbol: 'RM', exchangeRate: '0.61' },
  { code: 'ID', name: '印度尼西亚', currency: 'IDR', symbol: 'Rp', exchangeRate: '2310.00' },
  { code: 'PH', name: '菲律宾', currency: 'PHP', symbol: '₱', exchangeRate: '8.10' },
]);

export const DEFAULT_COUNTRY_CODE = 'SG';

export function getCountry(code: string): Country {
  return COUNTRIES.find((country) => country.code === code) ?? COUNTRIES[0];
}

export const DEFAULT_COUNTRY: Country = getCountry(DEFAULT_COUNTRY_CODE);
