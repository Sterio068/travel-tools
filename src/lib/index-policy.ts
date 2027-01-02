/**
 * 收錄與廣告資格的共用清單。這個檔案不可以引入大型資料檔，
 * 因為瀏覽器端的廣告載入元件也會用到它。
 */

/**
 * 已逐項對照官方來源查核、內文附來源連結的文章。
 * 只有這些文章會收錄（index）、列在文章列表與主題頁、進 sitemap、顯示廣告。
 * 其餘文章保留網址但設為 noindex，等補上可查證的來源後再加入此清單。
 */
export const INDEXED_ARTICLE_SLUGS: ReadonlySet<string> = new Set([
  "taiwan-passport-visa-free",
  "korea-entry-requirements",
  "schengen-entry-requirements",
  "visit-japan-web-guide",
  "japan-tax-refund-guide",
  "jr-pass-guide-2026",
  "lunar-new-year-2027-travel",
  "power-bank-flight-rules",
  "plug-voltage-guide",
  "taiwan-customs-rules",
  "cash-limit-entry",
  "passport-lost-overseas",
  "europe-tax-refund",
  "budget-airline-baggage-tips",
  "esim-vs-sim-card",
]);


/** 已逐項查核、會收錄的國家頁（與 COUNTRY_GUIDES 的鍵一致，由測試把關） */
export const INDEXED_COUNTRY_CODES: ReadonlySet<string> = new Set(["JP", "KR", "TH", "SG", "HK", "VN"]);

/** 站上實際存在的固定頁面（由測試對照 src/app 目錄把關） */
export const AD_STATIC_PATHS: ReadonlySet<string> = new Set([
  "",
  "/about",
  "/articles",
  "/contact",
  "/countries",
  "/editorial-policy",
  "/faq",
  "/privacy",
  "/sources",
  "/terms",
  "/tools",
  "/topics",
]);

/** 工具頁（由測試對照 src/app/tools 目錄把關） */
export const AD_TOOL_SLUGS: ReadonlySet<string> = new Set([
  "baggage", "best-exchange", "budget", "currency", "customs", "esim", "expense-tracker",
  "flight-time", "packing-list", "plug-voltage", "power-bank", "tax-refund", "timezone",
  "tip", "travel-insurance", "visa",
]);

/** 主題頁（由測試對照 TOPIC_CLUSTERS 把關） */
export const AD_TOPIC_SLUGS: ReadonlySet<string> = new Set([
  "japan-travel-planning", "exchange-budget", "visa-entry", "baggage-packing",
  "travel-insurance-safety", "destination-essentials",
]);

/**
 * 這個路徑能不能顯示廣告（含自動廣告）。
 * 只有實際存在、且會收錄的頁面才可以；不收錄的文章頁與國家頁、
 * 以及不存在的網址（404 頁）一律不載入、不請求廣告。
 */
export function isAdEligiblePath(pathname: string | null | undefined): boolean {
  if (!pathname) return false;
  let path = pathname.split(/[?#]/)[0].replace(/\/+$/, "");
  try {
    path = decodeURIComponent(path);
  } catch {
    return false;
  }
  if (AD_STATIC_PATHS.has(path)) return true;
  const match = /^\/(articles|countries|tools|topics)\/([^/]+)$/.exec(path);
  if (!match) return false;
  const [, section, slug] = match;
  if (section === "articles") return INDEXED_ARTICLE_SLUGS.has(slug);
  if (section === "countries") return INDEXED_COUNTRY_CODES.has(slug.toUpperCase());
  if (section === "tools") return AD_TOOL_SLUGS.has(slug);
  return AD_TOPIC_SLUGS.has(slug);
}
