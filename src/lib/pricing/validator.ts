/**
 * 输入校验与规范化（移植自 TikProfit / utils/validator.js）
 * ---------------------------------------------------------------
 * 这里不依赖任何框架或 DOM，纯函数，方便单独测试。
 * 页面只把原始字符串交给它，所有空值、负数、非数字和极端值都在进入计算前处理。
 */

export const LIMITS = Object.freeze({
  MAX_QUANTITY: 100000,
  MAX_MONEY: 100000000,
  MAX_CNY: 100000000,
  MAX_RATE: 100000,
  MAX_PERCENT: 100,
});

export const ROUNDING_MODES = ['cent', 'tenth', 'integer'] as const;

export type RoundingMode = (typeof ROUNDING_MODES)[number];

export type FieldKind = 'quantity' | 'money' | 'rate' | 'percent';

export type MoneyLimitKey = 'MAX_MONEY' | 'MAX_CNY';

export interface FieldRule {
  label: string;
  kind: FieldKind;
  required: boolean;
  maxKey?: MoneyLimitKey;
}

export const FIELD_RULES = {
  quantity: { label: '销售数量', kind: 'quantity', required: true },
  unitCostCny: { label: '单件采购成本', kind: 'money', maxKey: 'MAX_CNY', required: false },
  exchangeRate: { label: '汇率', kind: 'rate', required: true },
  domesticLogistics: { label: '国内物流成本', kind: 'money', required: false },
  headhaulFreight: { label: '国际头程运输成本', kind: 'money', required: false },
  customsClearance: { label: '清关费用', kind: 'money', required: false },
  lastMileDelivery: { label: '尾程配送成本', kind: 'money', required: false },
  productPackaging: { label: '商品包装成本', kind: 'money', required: false },
  packagingMaterials: { label: '包装耗材成本', kind: 'money', required: false },
  laborCost: { label: '人工成本', kind: 'money', required: false },
  warehousingCost: { label: '仓储成本', kind: 'money', required: false },
  otherCosts: { label: '其他成本', kind: 'money', required: false },
  platformCommission: { label: '平台佣金', kind: 'percent', required: false },
  transactionFee: { label: '交易手续费', kind: 'percent', required: false },
  creatorCommission: { label: '达人佣金', kind: 'percent', required: false },
  otherFeeRate: { label: '其他比例费用', kind: 'percent', required: false },
  adCost: { label: '单件广告成本', kind: 'money', required: false },
  otherFixedCost: { label: '其他单件固定费用', kind: 'money', required: false },
  targetMargin: { label: '目标净利润率', kind: 'percent', required: false },
} as const satisfies Record<string, FieldRule>;

export type FieldKey = keyof typeof FIELD_RULES;

/** 字段顺序同时决定「第一个错误」的优先顺序，与小程序一致 */
export const FIELD_ORDER = Object.keys(FIELD_RULES) as FieldKey[];

export const FIELD_LABELS = FIELD_ORDER.reduce(
  (labels, field) => {
    labels[field] = FIELD_RULES[field].label;
    return labels;
  },
  {} as Record<FieldKey, string>,
);

const NUMERIC_PATTERN = /^(?:\d+(?:\.\d*)?|\.\d+)$/;

export function normalizeText(raw: unknown): string {
  if (raw === null || raw === undefined) {
    return '';
  }

  let text = String(raw).trim();
  if (!text) {
    return '';
  }

  text = text
    .replace(/[０-９]/g, (character) => String.fromCharCode(character.charCodeAt(0) - 0xfee0))
    .replace(/[．。]/g, '.')
    .replace(/[，,\s]/g, '')
    .replace(/＋/g, '+')
    .replace(/－/g, '-');

  return text;
}

function countDecimals(text: string): number {
  const dotIndex = text.indexOf('.');
  return dotIndex === -1 ? 0 : text.length - dotIndex - 1;
}

function formatPlainInteger(value: number): string {
  return String(Math.round(value)).replace(/\B(?=(\d{3})+(?!\d))/g, ',');
}

export type ParseResult =
  | { ok: true; empty: boolean; value: number }
  | { ok: false; error: string; empty?: boolean };

export function parseNumericField(raw: unknown, rule: FieldRule): ParseResult {
  const label = rule.label;
  const text = normalizeText(raw);

  if (!text) {
    if (rule.required) {
      return { ok: false, empty: true, error: `请输入${label}` };
    }
    return { ok: true, empty: true, value: 0 };
  }

  if (text.charAt(0) === '-') {
    return { ok: false, error: `${label}不能为负数` };
  }

  let unsignedText = text;
  if (unsignedText.charAt(0) === '+') {
    unsignedText = unsignedText.slice(1);
  }

  if (!unsignedText || !NUMERIC_PATTERN.test(unsignedText)) {
    return { ok: false, error: `请输入有效的${label}` };
  }

  const value = Number(unsignedText);
  if (!Number.isFinite(value)) {
    return { ok: false, error: `请输入有效的${label}` };
  }

  const decimals = countDecimals(unsignedText);

  if (rule.kind === 'quantity') {
    if (!Number.isInteger(value)) {
      return { ok: false, error: `${label}必须为整数` };
    }
    if (value <= 0) {
      return { ok: false, error: `${label}必须大于 0` };
    }
    if (value > LIMITS.MAX_QUANTITY) {
      return { ok: false, error: `${label}不能超过 ${LIMITS.MAX_QUANTITY} 件` };
    }
  }

  if (rule.kind === 'money') {
    if (decimals > 2) {
      return { ok: false, error: `${label}最多保留两位小数` };
    }
    const max = LIMITS[rule.maxKey ?? 'MAX_MONEY'];
    if (value > max) {
      const symbol = rule.maxKey === 'MAX_CNY' ? '¥' : '';
      return { ok: false, error: `${label}不能超过 ${symbol}${formatPlainInteger(max)}` };
    }
  }

  if (rule.kind === 'rate') {
    if (decimals > 4) {
      return { ok: false, error: `${label}最多保留四位小数` };
    }
    if (value <= 0) {
      return { ok: false, error: '汇率必须大于 0' };
    }
    if (value > LIMITS.MAX_RATE) {
      return { ok: false, error: `汇率不能超过 ${LIMITS.MAX_RATE}` };
    }
  }

  if (rule.kind === 'percent') {
    if (decimals > 2) {
      return { ok: false, error: `${label}最多保留两位小数` };
    }
    if (value > LIMITS.MAX_PERCENT) {
      return { ok: false, error: `${label}不能超过 100%` };
    }
  }

  return { ok: true, empty: false, value };
}

export type CalculatorValues = Record<FieldKey, number> & { roundingMode: RoundingMode };

export interface OrderedError {
  field: FieldKey | 'roundingMode';
  label: string;
  message: string;
}

export interface ValidationResult {
  valid: boolean;
  errors: Partial<Record<FieldKey | 'roundingMode', string>>;
  values: CalculatorValues;
  firstError: OrderedError | null;
}

export function validateCalculatorInput(raw: Record<string, unknown>): ValidationResult {
  const input = raw && typeof raw === 'object' ? raw : {};
  const values = {} as CalculatorValues;
  const errors: Partial<Record<FieldKey | 'roundingMode', string>> = {};
  const orderedErrors: OrderedError[] = [];

  FIELD_ORDER.forEach((field) => {
    const rule = FIELD_RULES[field];
    const parsed = parseNumericField(input[field], rule);

    values[field] = parsed.ok ? parsed.value : 0;

    if (!parsed.ok) {
      errors[field] = parsed.error;
      orderedErrors.push({ field, label: rule.label, message: parsed.error });
    }
  });

  let roundingMode: RoundingMode = 'cent';
  const rawMode = input.roundingMode;

  if (rawMode !== null && rawMode !== undefined && String(rawMode)) {
    const candidate = String(rawMode);
    if ((ROUNDING_MODES as readonly string[]).includes(candidate)) {
      roundingMode = candidate as RoundingMode;
    } else {
      errors.roundingMode = '请选择有效的售价取整方式';
      orderedErrors.push({
        field: 'roundingMode',
        label: '售价取整方式',
        message: errors.roundingMode,
      });
    }
  }

  values.roundingMode = roundingMode;

  return {
    valid: orderedErrors.length === 0,
    errors,
    values,
    firstError: orderedErrors[0] ?? null,
  };
}

/**
 * 输入框失焦时整理显示值：只有当前值合法时才整理，避免把用户正在
 * 输入的错误内容悄悄改掉。
 */
export function normalizeEditableValue(field: FieldKey, raw: unknown): string {
  const rule = FIELD_RULES[field];
  if (!rule) {
    return String(raw ?? '');
  }

  const parsed = parseNumericField(raw, rule);
  if (!parsed.ok || parsed.empty) {
    return String(raw ?? '');
  }

  if (rule.kind === 'quantity') {
    return String(parsed.value);
  }

  if (rule.kind === 'money' || rule.kind === 'percent') {
    return parsed.value.toFixed(2);
  }

  if (rule.kind === 'rate') {
    return String(Number(parsed.value.toFixed(4)));
  }

  return String(raw ?? '');
}
