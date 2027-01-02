import { COUNTRIES } from "@/data/countries";

export interface TipResult {
  countryCode: string;
  countryName: string;
  flag: string;
  tippingCulture: "none" | "optional" | "expected";
  suggestedPercent: number;
  tipAmount: number;
  totalWithTip: number;
  currencySymbol: string;
  fractionDigits: number;
  advice: string;
}

export function parseTipInput(value: string): number | null {
  // Accept ordinary decimal notation only, never partial or exponential input.
  if (!/^(?:\d+(?:\.\d*)?|\.\d+)$/.test(value)) return null;
  const parsed = Number(value);
  return Number.isFinite(parsed) ? parsed : null;
}

export function tipFractionDigits(currency: string): number {
  return new Intl.NumberFormat("en", { style: "currency", currency })
    .resolvedOptions().maximumFractionDigits ?? 2;
}

export function calculateTip(
  countryCode: string,
  billAmount: number,
  customPercent?: number,
): TipResult | null {
  const country = COUNTRIES.find((c) => c.code === countryCode);
  if (!country) return null;

  const percent = customPercent ?? country.tippingPercent ?? 0;
  if (!Number.isFinite(billAmount) || billAmount <= 0 ||
      !Number.isInteger(percent) || percent < 0 || percent > 100) return null;

  const fractionDigits = tipFractionDigits(country.currency);
  const scale = 10 ** fractionDigits;
  const billMinor = Math.round(billAmount * scale);
  // Round-trip guards against unsupported fractional units. Keep integer
  // multiplication safely representable even at the maximum 100% tip.
  if (!Number.isSafeInteger(billMinor) || billMinor <= 0 ||
      billMinor / scale !== billAmount ||
      billMinor > Math.floor(Number.MAX_SAFE_INTEGER / 100)) return null;

  const tipMinor = Math.round(billMinor * percent / 100);

  let advice: string;
  switch (country.tippingCulture) {
    case "none":
      advice = "此國家沒有小費文化，不需要額外給小費。在日本給小費甚至可能被視為不禮貌。";
      break;
    case "optional":
      advice = `小費非必要但受歡迎，一般給消費金額的 ${percent}% 左右。高級餐廳或滿意服務時可酌給。`;
      break;
    case "expected":
      advice = `此國家有小費文化，餐廳一般給 ${percent}%。服務費未含在帳單中時務必給小費。`;
      break;
  }

  return {
    countryCode: country.code,
    countryName: country.nameZh,
    flag: country.flag,
    tippingCulture: country.tippingCulture,
    suggestedPercent: percent,
    tipAmount: tipMinor / scale,
    totalWithTip: (billMinor + tipMinor) / scale,
    currencySymbol: country.currencySymbol,
    fractionDigits,
    advice,
  };
}
