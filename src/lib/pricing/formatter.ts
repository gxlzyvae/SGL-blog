/**
 * 金额与百分比格式化（移植自 TikProfit / utils/formatter.js）
 * ---------------------------------------------------------------
 * 计算引擎内部始终使用整数「分」和整数「基点」，本文件只负责把整数结果
 * 转换成带千分位的展示文本，避免在页面里直接做浮点运算。
 */

function addThousandsSeparator(integerText: string | number): string {
  return String(integerText).replace(/\B(?=(\d{3})+(?!\d))/g, ',');
}

function padTwo(value: number): string {
  return value < 10 ? `0${value}` : String(value);
}

export function formatCents(cents: number): string {
  if (typeof cents !== 'number' || !Number.isFinite(cents)) {
    return '—';
  }

  const safeCents = Math.round(cents);
  const sign = safeCents < 0 ? '-' : '';
  const absolute = Math.abs(safeCents);
  const whole = Math.floor(absolute / 100);
  const fraction = absolute % 100;

  return `${sign}${addThousandsSeparator(whole)}.${padTwo(fraction)}`;
}

/**
 * 引擎中的理论售价以 0.0001 个货币单位保存。展示到分时采用四舍五入；
 * 建议售价本身由引擎向上取整，绝不会低于理论售价。
 */
export function formatPriceE4(unitsE4: number): string {
  if (typeof unitsE4 !== 'number' || !Number.isFinite(unitsE4)) {
    return '—';
  }

  const positive = Math.max(0, unitsE4);
  const cents = Math.floor((Math.round(positive) + 50) / 100);
  return formatCents(cents);
}

export function formatPercentBps(bps: number): string {
  if (typeof bps !== 'number' || !Number.isFinite(bps)) {
    return '—';
  }

  const safeBps = Math.max(0, Math.round(bps));
  const whole = Math.floor(safeBps / 100);
  const fraction = safeBps % 100;
  return `${addThousandsSeparator(whole)}.${padTwo(fraction)}%`;
}

export function formatNumber(value: number, decimals = 2): string {
  if (typeof value !== 'number' || !Number.isFinite(value)) {
    return '—';
  }

  const factor = Math.pow(10, decimals);
  const rounded = Math.round((value + Number.EPSILON) * factor) / factor;
  const parts = rounded.toFixed(decimals).split('.');
  const whole = addThousandsSeparator(parts[0]);

  return parts.length > 1 ? `${whole}.${parts[1]}` : whole;
}

export function formatPercent(value: number, decimals = 2): string {
  if (typeof value !== 'number' || !Number.isFinite(value)) {
    return '—';
  }

  const factor = Math.pow(10, decimals);
  const rounded = Math.round((value + Number.EPSILON) * factor) / factor;
  return `${formatNumber(rounded, decimals)}%`;
}

export function formatInteger(value: number): string {
  if (typeof value !== 'number' || !Number.isFinite(value)) {
    return '—';
  }
  return addThousandsSeparator(Math.round(value));
}

export { addThousandsSeparator };
