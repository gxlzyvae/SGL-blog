/**
 * 定价引擎（移植自 TikProfit / utils/pricing-engine.js）
 * ---------------------------------------------------------------
 * 核心公式：
 *   建议售价 = 单件固定成本 ÷ (1 - 比例费用合计 - 目标净利润率)
 *
 * 精度策略（与小程序完全一致）：
 * - 所有目标货币金额先转换为整数「分」；
 * - 所有百分比先转换为整数「基点」（1% = 100 bps）；
 * - 汇率使用整数万分之一参与采购成本换算；
 * - 最终售价按取整方式向上取整，保证不会低于理论售价；
 * - 全程不用浮点数保存金额，只在输出展示比率时做除法。
 */

import {
  LIMITS,
  validateCalculatorInput,
  type CalculatorValues,
  type OrderedError,
  type RoundingMode,
} from './validator';

const MAX_MONEY_CENTS = LIMITS.MAX_MONEY * 100;
const MAX_PRICE_CENTS = LIMITS.MAX_MONEY * 100;

function formatWholeNumber(value: number): string {
  return String(Math.round(value)).replace(/\B(?=(\d{3})+(?!\d))/g, ',');
}

export interface RoundingOption {
  value: RoundingMode;
  stepCents: number;
  name: string;
  label: string;
  shortLabel: string;
}

export const ROUNDING_OPTIONS: readonly RoundingOption[] = Object.freeze([
  { value: 'cent', stepCents: 1, name: '精确到分', label: '精确到分', shortLabel: '0.01' },
  { value: 'tenth', stepCents: 10, name: '向上到 0.1', label: '向上取整到 0.1', shortLabel: '0.1' },
  { value: 'integer', stepCents: 100, name: '向上到整数', label: '向上取整到整数', shortLabel: '1' },
]);

const ROUNDING_BY_VALUE = ROUNDING_OPTIONS.reduce(
  (map, option) => {
    map[option.value] = option;
    return map;
  },
  {} as Record<RoundingMode, RoundingOption>,
);

function toCents(amount: number): number {
  return Math.round(amount * 100);
}

function toBasisPoints(percent: number): number {
  return Math.round(percent * 100);
}

/** 计算 (a * b) / divisor 并四舍五入，避免 a * b 直接超过安全整数 */
function multiplyDivideRound(a: number, b: number, divisor: number): number {
  const high = Math.floor(a / divisor);
  const low = a - high * divisor;
  return high * b + Math.round((low * b) / divisor);
}

function safeMultiply(a: number, b: number): number | null {
  const result = a * b;
  if (!Number.isSafeInteger(result)) {
    return null;
  }
  return result;
}

function ceilDividePositive(numerator: number, denominator: number): number {
  // 不直接依赖浮点除法的 ceil：先取整数商，再用余数决定是否进位。
  const quotient = Math.floor(numerator / denominator);
  const remainder = numerator - quotient * denominator;
  return remainder > 0 ? quotient + 1 : quotient;
}

function toTheoreticalPriceE4(cents: number, denominatorBps: number): number {
  // 理论售价 = (cents / 100) / (denominatorBps / 10000)
  // 转为 0.0001 货币单位 = cents * 1000000 / denominatorBps
  const whole = Math.floor(cents / denominatorBps);
  const remainder = cents - whole * denominatorBps;
  return whole * 1000000 + Math.round((remainder * 1000000) / denominatorBps);
}

export interface CostBreakdown {
  domesticLogisticsCents: number;
  headhaulFreightCents: number;
  customsClearanceCents: number;
  lastMileDeliveryCents: number;
  productPackagingCents: number;
  packagingMaterialsCents: number;
  laborCostCents: number;
  warehousingCostCents: number;
  otherCostsCents: number;
}

export interface CostResult {
  unitPurchaseCents: number;
  purchaseBatchCents: number;
  logisticsCents: number;
  packagingCents: number;
  operationsCents: number;
  goodsFixedCents: number;
  adCostCents: number;
  otherFixedCostCents: number;
  fixedCents: number;
  batchFixedCents: number;
  breakdown: CostBreakdown;
}

export interface FeeItem {
  key: 'platformCommission' | 'transactionFee' | 'creatorCommission' | 'otherFeeRate';
  bps: number;
  base: 'sellingPrice';
}

export interface FeesResult {
  platformBps: number;
  transactionBps: number;
  creatorBps: number;
  otherBps: number;
  totalBps: number;
  items: FeeItem[];
  fixedCents: number;
  /** 只在成功结果里补上 */
  targetMarginBps?: number;
  denominatorBps?: number;
}

export interface PricingResult {
  roundingMode: RoundingMode;
  roundingStepCents: number;
  roundingLabel: string;
  targetMarginBps: number;
  targetMarginPct: number;
  denominatorBps: number;
  theoreticalPriceE4: number;
  suggestedPriceCents: number;
  feeAmountCents: number;
  netProfitCents: number;
  actualMarginPct: number;
  batchNetProfitCents: number;
  batchRevenueCents: number;
  priceWasRoundedUp: boolean;
  meetsTarget: boolean;
}

export interface CalcFailure {
  ok: false;
  zeroCost: boolean;
  error: { code: string; message: string };
  errors: Record<string, string>;
  firstError: OrderedError | null;
  input: CalculatorValues | null;
  cost: CostResult | null;
  fees: FeesResult | null;
  pricing: null;
}

export interface CalcSuccess {
  ok: true;
  zeroCost: boolean;
  error: null;
  errors: Record<string, string>;
  input: CalculatorValues;
  cost: CostResult;
  fees: FeesResult;
  pricing: PricingResult;
}

export type CalcResult = CalcSuccess | CalcFailure;

interface FailureDetails {
  errors?: Record<string, string>;
  firstError?: OrderedError | null;
  input?: CalculatorValues | null;
  cost?: CostResult | null;
  fees?: FeesResult | null;
}

function failure(code: string, message: string, details: FailureDetails = {}): CalcFailure {
  return {
    ok: false,
    zeroCost: false,
    error: { code, message },
    errors: details.errors ?? {},
    firstError: details.firstError ?? null,
    input: details.input ?? null,
    cost: details.cost ?? null,
    fees: details.fees ?? null,
    pricing: null,
  };
}

type CostBuild =
  | { cost: CostResult; error: null }
  | { cost?: undefined; error: CalcFailure };

function buildCost(values: CalculatorValues): CostBuild {
  const quantity = values.quantity;
  const cnyCents = toCents(values.unitCostCny);
  const rateUnits = Math.round(values.exchangeRate * 10000);

  const unitPurchaseCents = multiplyDivideRound(cnyCents, rateUnits, 10000);
  const purchaseBatchCents = safeMultiply(unitPurchaseCents, quantity);

  if (purchaseBatchCents === null) {
    return {
      error: failure('TOTAL_TOO_LARGE', '采购总成本超出可计算范围，请降低数量或采购成本。'),
    };
  }

  const domesticLogisticsCents = toCents(values.domesticLogistics);
  const headhaulFreightCents = toCents(values.headhaulFreight);
  const customsClearanceCents = toCents(values.customsClearance);
  const lastMileDeliveryCents = toCents(values.lastMileDelivery);
  const productPackagingCents = toCents(values.productPackaging);
  const packagingMaterialsCents = toCents(values.packagingMaterials);
  const laborCostCents = toCents(values.laborCost);
  const warehousingCostCents = toCents(values.warehousingCost);
  const otherCostsCents = toCents(values.otherCosts);
  const adCostCents = toCents(values.adCost);
  const otherFixedCostCents = toCents(values.otherFixedCost);

  const logisticsCents =
    domesticLogisticsCents + headhaulFreightCents + customsClearanceCents + lastMileDeliveryCents;

  const packagingCents = productPackagingCents + packagingMaterialsCents;

  const operationsCents = laborCostCents + warehousingCostCents + otherCostsCents;

  const goodsFixedCents = unitPurchaseCents + logisticsCents + packagingCents + operationsCents;

  const fixedCents = goodsFixedCents + adCostCents + otherFixedCostCents;

  const batchFixedCents = safeMultiply(fixedCents, quantity);
  if (batchFixedCents === null) {
    return {
      error: failure('TOTAL_TOO_LARGE', '整批固定成本超出可计算范围，请降低数量或单件成本。'),
    };
  }

  const cost: CostResult = {
    unitPurchaseCents,
    purchaseBatchCents,
    logisticsCents,
    packagingCents,
    operationsCents,
    goodsFixedCents,
    adCostCents,
    otherFixedCostCents,
    fixedCents,
    batchFixedCents,
    breakdown: {
      domesticLogisticsCents,
      headhaulFreightCents,
      customsClearanceCents,
      lastMileDeliveryCents,
      productPackagingCents,
      packagingMaterialsCents,
      laborCostCents,
      warehousingCostCents,
      otherCostsCents,
    },
  };

  if (fixedCents > MAX_MONEY_CENTS) {
    return {
      error: failure('COST_TOO_LARGE', `单件固定成本不能超过 ${formatWholeNumber(LIMITS.MAX_MONEY)}。`, {
        cost,
      }),
    };
  }

  return { cost, error: null };
}

function buildFees(values: CalculatorValues): FeesResult {
  const platformBps = toBasisPoints(values.platformCommission);
  const transactionBps = toBasisPoints(values.transactionFee);
  const creatorBps = toBasisPoints(values.creatorCommission);
  const otherBps = toBasisPoints(values.otherFeeRate);

  // 统一以「最终建议售价」为比例费用基数。未来若要支持其它基数，
  // 可在每一项上声明 base，并在定价时把非售价基数的费用拆成固定成本。
  const items: FeeItem[] = [
    { key: 'platformCommission', bps: platformBps, base: 'sellingPrice' },
    { key: 'transactionFee', bps: transactionBps, base: 'sellingPrice' },
    { key: 'creatorCommission', bps: creatorBps, base: 'sellingPrice' },
    { key: 'otherFeeRate', bps: otherBps, base: 'sellingPrice' },
  ];

  const totalBps = items.reduce((total, item) => total + item.bps, 0);

  return {
    platformBps,
    transactionBps,
    creatorBps,
    otherBps,
    totalBps,
    items,
    fixedCents: toCents(values.adCost) + toCents(values.otherFixedCost),
  };
}

export function calculate(rawInput: Record<string, unknown>): CalcResult {
  const validation = validateCalculatorInput(rawInput || {});

  if (!validation.valid) {
    return failure(
      'INVALID_INPUT',
      validation.firstError ? validation.firstError.message : '请检查输入数据。',
      {
        errors: validation.errors as Record<string, string>,
        firstError: validation.firstError,
        input: validation.values,
      },
    );
  }

  const values = validation.values;
  const costResult = buildCost(values);

  if (costResult.error) {
    return costResult.error;
  }

  const cost = costResult.cost;
  const fees = buildFees(values);

  if (fees.totalBps >= 10000) {
    return failure('FEE_RATE_OVERFLOW', '比例费用合计不能达到或超过 100%，请降低各项费率。', {
      input: values,
      cost,
      fees,
    });
  }

  const targetMarginBps = toBasisPoints(values.targetMargin);
  const denominatorBps = 10000 - fees.totalBps - targetMarginBps;

  if (denominatorBps <= 0) {
    return failure(
      'MARGIN_RATE_OVERFLOW',
      '比例费用与目标净利润率之和不能达到或超过 100%，请降低费用率或目标利润率。',
      { input: values, cost, fees },
    );
  }

  const rounding = ROUNDING_BY_VALUE[values.roundingMode] ?? ROUNDING_BY_VALUE.cent;

  const priceNumerator = cost.fixedCents * 10000;
  const priceDenominator = denominatorBps * rounding.stepCents;
  const stepCount = ceilDividePositive(priceNumerator, priceDenominator);
  const maximumStepCount = Math.floor(MAX_PRICE_CENTS / rounding.stepCents);

  if (stepCount > maximumStepCount) {
    return failure('PRICE_TOO_LARGE', '建议售价超出可计算范围，请提高目标利润率或检查成本与费率。', {
      input: values,
      cost,
      fees,
    });
  }

  const suggestedPriceCents = stepCount * rounding.stepCents;

  if (suggestedPriceCents > MAX_PRICE_CENTS) {
    return failure(
      'PRICE_TOO_LARGE',
      `建议售价超过 ${formatWholeNumber(LIMITS.MAX_MONEY)}，请提高目标利润率或检查成本与费率。`,
      { input: values, cost, fees },
    );
  }

  const theoreticalPriceE4 = toTheoreticalPriceE4(cost.fixedCents, denominatorBps);

  // 单件净利润 = 售价 × (1 - 比例费用) - 固定成本。
  // profitNumerator / 10000 的单位为「分」。
  const profitNumerator = suggestedPriceCents * (10000 - fees.totalBps) - cost.fixedCents * 10000;
  const netProfitCents = Math.round(profitNumerator / 10000);
  const feeAmountCents = Math.round((suggestedPriceCents * fees.totalBps) / 10000);
  const actualMarginPct = suggestedPriceCents > 0 ? profitNumerator / (suggestedPriceCents * 100) : 0;

  const batchNetProfitCents = safeMultiply(netProfitCents, values.quantity);
  const batchRevenueCents = safeMultiply(suggestedPriceCents, values.quantity);

  if (batchNetProfitCents === null || batchRevenueCents === null) {
    return failure('TOTAL_TOO_LARGE', '整批利润或销售额超出可计算范围，请降低销售数量或单价。', {
      input: values,
      cost,
      fees,
    });
  }

  const targetMarginPct = targetMarginBps / 100;
  const meetsTarget = cost.fixedCents === 0 || actualMarginPct + 1e-9 >= targetMarginPct;

  return {
    ok: true,
    zeroCost: cost.fixedCents === 0,
    error: null,
    errors: {},
    input: values,
    cost,
    fees: { ...fees, targetMarginBps, denominatorBps },
    pricing: {
      roundingMode: rounding.value,
      roundingStepCents: rounding.stepCents,
      roundingLabel: rounding.label,
      targetMarginBps,
      targetMarginPct,
      denominatorBps,
      theoreticalPriceE4,
      suggestedPriceCents,
      feeAmountCents,
      netProfitCents,
      actualMarginPct,
      batchNetProfitCents,
      batchRevenueCents,
      priceWasRoundedUp: suggestedPriceCents * 100 > theoreticalPriceE4,
      meetsTarget,
    },
  };
}

export { MAX_MONEY_CENTS, MAX_PRICE_CENTS };
