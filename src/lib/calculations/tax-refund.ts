import { COUNTRIES } from "@/data/countries";

export interface TaxRefundResult {
  countryCode: string;
  countryName: string;
  flag: string;
  purchaseAmount: number;
  currencySymbol: string;
  refundAvailable: boolean;
  meetsMinimum: boolean;
  minPurchase: number;
  /** 門檻的計算基準，例如「未稅」 */
  minPurchaseBasis: string;
  refundPercent: number;
  estimatedRefund: number;
  /** 試算手續費比例（佔退稅金額 %；新加坡未知時為 null） */
  feePercent: number | null;
  refundFee: number | null;
  /** 扣除試算手續費後的預估金額（未知時為 null） */
  netRefund: number | null;
  notes: string;
}

export function calculateTaxRefund(
  countryCode: string,
  purchaseAmount: number,
  feePercent?: number,
): TaxRefundResult | null {
  const quotedFee = feePercent ?? NaN;
  const fee = Number.isFinite(quotedFee)
    ? Math.min(Math.max(quotedFee, 0), 100)
    : 0;
  const country = COUNTRIES.find((c) => c.code === countryCode);
  if (!country) return null;

  const { taxRefund } = country;
  const isSingapore = country.code === "SG";
  if (isSingapore && (!Number.isSafeInteger(Math.round(purchaseAmount * 100)) || purchaseAmount < 0)) return null;

  if (!taxRefund.available) {
    return {
      countryCode: country.code,
      countryName: country.nameZh,
      flag: country.flag,
      purchaseAmount,
      currencySymbol: country.currencySymbol,
      refundAvailable: false,
      meetsMinimum: false,
      minPurchase: 0,
      minPurchaseBasis: "",
      refundPercent: 0,
      estimatedRefund: 0,
      feePercent: fee,
      refundFee: 0,
      netRefund: 0,
      notes: taxRefund.notes || "此國家無退稅制度",
    };
  }

  const minPurchase = taxRefund.minPurchase || 0;
  const meetsMinimum = purchaseAmount >= minPurchase;
  const refundPercent = taxRefund.refundPercent || 0;
  // Singapore retail prices include the 9% GST: extract the tax fraction
  // (9/109), rather than applying 9% again to the inclusive price.
  const estimatedRefundCents = meetsMinimum && isSingapore
    ? Math.round(purchaseAmount * refundPercent * 100 / (100 + refundPercent))
    : 0;
  const estimatedRefund = isSingapore
    ? estimatedRefundCents / 100
    : meetsMinimum ? Math.round(purchaseAmount * refundPercent / 100) : 0;
  const feeKnown = !isSingapore || (Number.isFinite(quotedFee) && quotedFee >= 0 && quotedFee <= 100);
  const refundFeeCents = Math.round(estimatedRefundCents * fee / 100);
  const refundFee = !meetsMinimum ? 0 : !feeKnown ? null
    : isSingapore ? refundFeeCents / 100 : Math.round(estimatedRefund * fee / 100);
  const netRefund = refundFee === null ? null
    : isSingapore ? (estimatedRefundCents - refundFeeCents) / 100 : estimatedRefund - refundFee;

  return {
    countryCode: country.code,
    countryName: country.nameZh,
    flag: country.flag,
    purchaseAmount,
    currencySymbol: country.currencySymbol,
    refundAvailable: true,
    meetsMinimum,
    minPurchase,
    minPurchaseBasis: taxRefund.minPurchaseBasis || "",
    refundPercent,
    estimatedRefund,
    feePercent: feeKnown ? fee : null,
    refundFee,
    netRefund,
    notes: taxRefund.notes || "",
  };
}
