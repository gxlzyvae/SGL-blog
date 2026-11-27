/**
 * 自定义售价利润分析（移植自 TikProfit / utils/profit-analysis.js）
 * ---------------------------------------------------------------
 * 不参与反向定价，只复用已经算好的单件固定成本和比例费用：
 *   利润 = 售价 - 固定成本 - 售价 × 比例费用
 *   利润率 = 利润 ÷ 售价 × 100%
 */

import { parseNumericField, type FieldRule } from './validator';

const SALE_PRICE_RULE: FieldRule = {
  label: '商品售价',
  kind: 'money',
  required: true,
  maxKey: 'MAX_MONEY',
};

export type SalePriceParse =
  | { ok: true; empty: false; value: number; cents: number }
  | { ok: false; empty: boolean; error: string };

export function parseSalePrice(rawPrice: unknown): SalePriceParse {
  const parsed = parseNumericField(rawPrice, SALE_PRICE_RULE);

  if (!parsed.ok) {
    return { ok: false, empty: Boolean(parsed.empty), error: parsed.error };
  }

  if (parsed.value <= 0) {
    return { ok: false, empty: false, error: '商品售价必须大于 0' };
  }

  return { ok: true, empty: false, value: parsed.value, cents: Math.round(parsed.value * 100) };
}

export type SalePriceAnalysis =
  | { state: 'empty' }
  | { state: 'invalid'; error: string }
  | { state: 'unavailable' }
  | {
      state: 'ok';
      priceCents: number;
      profitCents: number;
      marginPct: number;
      status: 'profit' | 'breakeven' | 'loss';
      statusText: string;
    };

export function analyzeSalePrice(
  rawPrice: unknown,
  cost: { fixedCents: number } | null,
  fees: { totalBps: number } | null,
): SalePriceAnalysis {
  const price = parseSalePrice(rawPrice);

  if (price.ok === false && price.empty) {
    return { state: 'empty' };
  }

  if (price.ok === false) {
    return { state: 'invalid', error: price.error };
  }

  if (!cost || !fees || fees.totalBps >= 10000) {
    return { state: 'unavailable' };
  }

  const priceCents = price.cents;
  // 与计算引擎一致，统一在整数「分」和「基点」上计算。
  const profitNumerator = priceCents * (10000 - fees.totalBps) - cost.fixedCents * 10000;
  const profitCents = Math.round(profitNumerator / 10000);
  const marginPct = profitNumerator / (priceCents * 100);

  let status: 'profit' | 'breakeven' | 'loss' = 'breakeven';
  let statusText = '保本';

  if (profitCents > 0) {
    status = 'profit';
    statusText = '盈利';
  } else if (profitCents < 0) {
    status = 'loss';
    statusText = '亏损';
  }

  return { state: 'ok', priceCents, profitCents, marginPct, status, statusText };
}

export { SALE_PRICE_RULE };
