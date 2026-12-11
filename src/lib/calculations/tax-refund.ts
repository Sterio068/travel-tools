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
  /** 店家或退款業者收取的手續費比例（佔退稅金額 %） */
  feePercent: number;
  refundFee: number;
  /** 扣除手續費後實際拿到的金額 */
  netRefund: number;
  notes: string;
}

export function calculateTaxRefund(
  countryCode: string,
  purchaseAmount: number,
  feePercent = 0,
): TaxRefundResult | null {
  const fee = Number.isFinite(feePercent)
    ? Math.min(Math.max(feePercent, 0), 100)
    : 0;
  const country = COUNTRIES.find((c) => c.code === countryCode);
  if (!country) return null;

  const { taxRefund } = country;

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
  const estimatedRefund = meetsMinimum
    ? Math.round(purchaseAmount * refundPercent / 100)
    : 0;
  const refundFee = Math.round(estimatedRefund * fee / 100);
  const netRefund = estimatedRefund - refundFee;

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
    feePercent: fee,
    refundFee,
    netRefund,
    notes: taxRefund.notes || "",
  };
}
