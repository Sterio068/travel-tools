export interface CountryInfo {
  code: string;
  flag: string;
  nameZh: string;
  nameEn: string;
  currency: string;
  currencyName: string;
  currencySymbol: string;
  timezone: string;
  utcOffset: number;
  timeDiffFromTW: number;
  plugType: string[];
  voltage: number;
  frequency: number;
  /** 全國頻率不一時的說明（例：日本東 50Hz、西 60Hz） */
  frequencyNote?: string;
  /** 顯示用頻率文字，預設為 `${frequency}Hz` */
  frequencyLabel?: string;
  visaRequired: boolean;
  visaFreeDays?: number;
  /** 卡片用簡短簽證標籤，例如「落地簽 30 天」；未設定時依 visaRequired / visaFreeDays 產生 */
  visaLabel?: string;
  tippingCulture: "none" | "optional" | "expected";
  tippingPercent?: number;
  drinkingAge: number;
  emergencyNumber: string;
  drivingSide: "left" | "right";
  languages: string[];
  flightHours: number;
  bestMonths: number[];
  entryRequirements: string;
  taxRefund: {
    available: boolean;
    minPurchase?: number;
    /** 門檻的計算基準，例如「未稅」或「含稅」 */
    minPurchaseBasis?: string;
    /** true：門檻是「超過」這個金額；false：「達到」即可 */
    minExclusive?: boolean;
    /**
     * 試算方式（只有查得到官方依據的國家才做金額試算）：
     * - inclusive：輸入含稅價，取出內含稅額（金額 × 稅率 / (100 + 稅率)）
     * - exclusive：輸入未稅價，乘上稅率
     * - threshold：只判斷是否達到門檻，不估算金額
     * - info：只顯示說明
     */
    calc?: "inclusive" | "exclusive" | "threshold" | "info";
    /** calc 為 inclusive 或 exclusive 時使用的法定稅率（%） */
    taxRatePercent?: number;
    notes?: string;
  };
}

export interface AirlineBaggage {
  code: string;
  nameZh: string;
  nameEn: string;
  type: "full-service" | "low-cost";
  cabinBag: {
    pieces: number;
    weightKg: number;
    dimensions: string;
  };
  checkedBag: {
    [cabin: string]: {
      pieces: number;
      weightKgPerPiece: number;
      method: "piece" | "weight";
    };
  };
  maxSinglePieceKg: number;
  maxDimensionsCm: string;
  notes: string[];
  url: string;
}

export interface CurrencyConversion {
  from: string;
  to: string;
  amount: number;
  rate: number;
  result: number;
  updatedAt: string;
}

export interface BudgetEstimate {
  destination: string;
  days: number;
  travelers: number;
  style: "budget" | "moderate" | "luxury";
  breakdown: {
    flights: number;
    accommodation: number;
    food: number;
    transport: number;
    activities: number;
    shopping: number;
    insurance: number;
    misc: number;
  };
  totalTWD: number;
  totalLocal: number;
  perPersonPerDay: number;
}

export interface PackingItem {
  id: string;
  category: "documents" | "electronics" | "clothing" | "toiletries" | "medicine" | "misc";
  name: string;
  essential: boolean;
  checked: boolean;
  conditions?: {
    climate?: "tropical" | "temperate" | "cold";
    duration?: "short" | "long";
    purpose?: "business" | "leisure" | "adventure";
  };
}

export interface ArticleMeta {
  slug: string;
  title: string;
  description: string;
  category: ArticleCategory;
  keywords: string[];
  publishedAt: string;
  updatedAt?: string;
  readingMinutes: number;
  country?: string;
}

export type ArticleCategory =
  | "currency"
  | "visa"
  | "packing"
  | "transport"
  | "insurance"
  | "budget"
  | "destination"
  | "tips"
  | "safety"
  | "tech";

export interface ToolInfo {
  name: string;
  description: string;
  href: string;
  icon: string;
  keywords: string[];
}
