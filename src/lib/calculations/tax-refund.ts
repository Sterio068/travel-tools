import { COUNTRIES } from "@/data/countries";
import type { CountryInfo } from "@/types";

export type TaxRefundCalcMode = "inclusive" | "exclusive" | "threshold" | "info";

export interface TaxRefundResult {
  countryCode: string;
  countryName: string;
  flag: string;
  purchaseAmount: number;
  currencySymbol: string;
  refundAvailable: boolean;
  /** 試算方式：只有查得到官方依據的國家才會估算金額 */
  calcMode: TaxRefundCalcMode;
  /** calcMode 為 info 時沒有門檻可判斷，固定為 false */
  meetsMinimum: boolean;
  minPurchase: number;
  /** 門檻的計算基準，例如「未稅」 */
  minPurchaseBasis: string;
  /** true：門檻是「超過」；false：「達到」 */
  minExclusive: boolean;
  /** 法定稅率（%）；不估算金額的國家為 null */
  taxRatePercent: number | null;
  /** 內含或應付的稅額（扣手續費前）；不估算金額的國家為 null */
  estimatedRefund: number | null;
  /** 試算手續費比例（佔退稅金額 %）；不知道時為 null */
  feePercent: number | null;
  refundFee: number | null;
  /** 扣除試算手續費後的金額；不知道時為 null */
  netRefund: number | null;
  notes: string;
}

type CountryLike = Pick<CountryInfo, "currencySymbol" | "taxRefund">;

/** 門檻文字，例如「超過 €100（含稅）」或「¥5,000 以上（未稅）」 */
export function formatTaxRefundThreshold(country: CountryLike): string {
  const { taxRefund, currencySymbol } = country;
  if (!taxRefund.available || !taxRefund.minPurchase) return "";
  const amount = `${currencySymbol}${taxRefund.minPurchase.toLocaleString("en-US", {
    maximumFractionDigits: 2,
  })}`;
  const basis = taxRefund.minPurchaseBasis ? `（${taxRefund.minPurchaseBasis}）` : "";
  return taxRefund.minExclusive ? `超過 ${amount}${basis}` : `${amount} 以上${basis}`;
}

function roundCents(value: number): number {
  return Math.round(value * 100) / 100;
}

export function calculateTaxRefund(
  countryCode: string,
  purchaseAmount: number,
  feePercent?: number,
): TaxRefundResult | null {
  const country = COUNTRIES.find((c) => c.code === countryCode);
  if (!country) return null;
  if (purchaseAmount < 0 || !Number.isSafeInteger(Math.round(purchaseAmount * 100))) return null;

  const { taxRefund } = country;
  const calcMode: TaxRefundCalcMode = taxRefund.calc ?? "threshold";
  const base = {
    countryCode: country.code,
    countryName: country.nameZh,
    flag: country.flag,
    purchaseAmount,
    currencySymbol: country.currencySymbol,
    minPurchase: taxRefund.minPurchase ?? 0,
    minPurchaseBasis: taxRefund.minPurchaseBasis ?? "",
    minExclusive: Boolean(taxRefund.minExclusive),
    notes: taxRefund.notes ?? "",
  };

  if (!taxRefund.available) {
    return {
      ...base,
      refundAvailable: false,
      calcMode,
      meetsMinimum: false,
      taxRatePercent: null,
      estimatedRefund: null,
      feePercent: null,
      refundFee: null,
      netRefund: null,
      notes: base.notes || "此國家無退稅制度",
    };
  }

  const meetsMinimum =
    calcMode === "info"
      ? false
      : base.minExclusive
        ? purchaseAmount > base.minPurchase
        : purchaseAmount >= base.minPurchase;

  const rate = taxRefund.taxRatePercent;
  const canEstimate =
    (calcMode === "inclusive" || calcMode === "exclusive") && typeof rate === "number";

  if (!canEstimate || !meetsMinimum) {
    return {
      ...base,
      refundAvailable: true,
      calcMode,
      meetsMinimum,
      taxRatePercent: canEstimate ? rate : null,
      estimatedRefund: canEstimate ? 0 : null,
      feePercent: null,
      refundFee: canEstimate ? 0 : null,
      netRefund: canEstimate ? 0 : null,
    };
  }

  const estimatedRefund = roundCents(
    calcMode === "inclusive"
      ? (purchaseAmount * rate) / (100 + rate)
      : (purchaseAmount * rate) / 100,
  );
  const feeKnown =
    typeof feePercent === "number" && Number.isFinite(feePercent) && feePercent >= 0 && feePercent <= 100;
  const refundFee = feeKnown ? roundCents((estimatedRefund * feePercent) / 100) : null;
  const netRefund = refundFee === null ? null : roundCents(estimatedRefund - refundFee);

  return {
    ...base,
    refundAvailable: true,
    calcMode,
    meetsMinimum,
    taxRatePercent: rate,
    estimatedRefund,
    feePercent: feeKnown ? feePercent : null,
    refundFee,
    netRefund,
  };
}
