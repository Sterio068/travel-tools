import { notFound } from "next/navigation";
import Link from "next/link";
import { Breadcrumb } from "@/components/layout/Breadcrumb";
import { AdBanner } from "@/components/ads/AdBanner";
import { JsonLd } from "@/components/seo/JsonLd";
import { COUNTRIES, getCountryCodes, getVisaLabel } from "@/data/countries";
import { getCountryGuide, type CountryGuide } from "@/data/country-guides";
import { MALAYSIA_BOCA, MALAYSIA_MDAC_PORTAL, MALAYSIA_MDAC_NOTICE, MALAYSIA_MDAC_FAQ, MALAYSIA_MDAC_TRANSITION } from "@/data/malaysia-entry";
import { INDEXED_ARTICLES } from "@/lib/articles";
import { buildPageMetadata, type FaqItem } from "@/lib/seo";
import { formatMoney } from "@/lib/format";
import { FaqSection } from "@/components/seo/FaqSection";
import type { CountryInfo } from "@/types";

function buildCountryFaqs(country: CountryInfo): FaqItem[] {
  const faqs: FaqItem[] = [];
  faqs.push({
    question: `台灣人去${country.nameZh}需要簽證嗎？`,
    answer: country.visaRequired
      ? `需要。台灣護照前往${country.nameZh}需事先辦理簽證或電子簽證（${getVisaLabel(country)}）。${country.entryRequirements}`
      : `不需要傳統簽證（${getVisaLabel(country)}）。${country.entryRequirements}`,
  });
  if (country.code === "MY") {
    faqs.push({
      question: "馬來西亞免簽還需要填 MDAC 嗎？",
      answer: `${country.entryRequirements}${MALAYSIA_MDAC_TRANSITION} MDAC 不是簽證，填報不代表獲准入境。`,
    });
  }
  faqs.push({
    question: `${country.nameZh}跟台灣差幾個小時？`,
    answer:
      country.timeDiffFromTW > 0
        ? `${country.nameZh}比台灣快 ${country.timeDiffFromTW} 小時。例如台灣中午 12:00，${country.nameZh}是 ${12 + country.timeDiffFromTW}:00。`
        : country.timeDiffFromTW < 0
          ? `${country.nameZh}比台灣慢 ${Math.abs(country.timeDiffFromTW)} 小時。例如台灣中午 12:00，${country.nameZh}是 ${12 + country.timeDiffFromTW}:00。`
          : `${country.nameZh}與台灣同時區，沒有時差。`,
  });
  faqs.push({
    question: `${country.nameZh}插頭和台灣一樣嗎？`,
    answer: `${country.nameZh}使用 Type ${country.plugType.join("/")} 插頭，電壓 ${country.voltage}V、${country.frequencyLabel ?? `${country.frequency}Hz`}。${country.frequencyNote ? `${country.frequencyNote}` : ""}${
      country.plugType.includes("A") && country.voltage === 110
        ? "和台灣相同，不需轉接頭。"
        : country.plugType.includes("A") || country.plugType.includes("B")
          ? "插頭相容但電壓不同，雙電壓電器（手機、筆電）可直接用。"
          : "需要準備萬用轉接頭，手機筆電通常支援寬電壓可直接使用。"
    }`,
  });
  faqs.push({
    question: `${country.nameZh}需要給小費嗎？`,
    answer:
      country.tippingCulture === "none"
        ? `${country.nameZh}沒有小費文化，不需要額外給小費。`
        : country.tippingCulture === "expected"
          ? `${country.nameZh}有強烈的小費文化，餐廳一般給 ${country.tippingPercent}%，計程車也需要給小費。`
          : `${country.nameZh}的小費是可給可不給，一般在 ${country.tippingPercent ?? 10}% 左右，服務滿意可酌給。`,
  });
  if (country.taxRefund.available) {
    faqs.push({
      question: `${country.nameZh}怎麼退稅？`,
      answer: country.code === "SG"
        ? `新加坡 GST 稅率為 9%，含稅金額中的 GST 為金額 × 9/109（約 8.26%）；例如 S$1,090 含 GST S$90，實際退款還須扣除手續費。${country.taxRefund.notes || ""}`
        : `${country.nameZh}退稅門檻${country.taxRefund.minPurchase ? ` ${country.currencySymbol} ${formatMoney(country.taxRefund.minPurchase)}${country.taxRefund.minPurchaseBasis ? `（${country.taxRefund.minPurchaseBasis}）` : ""}` : "依店家而定"}，退稅比例約 ${country.taxRefund.refundPercent}%。${country.taxRefund.notes || ""}`,
    });
  }
  faqs.push({
    question: `從台灣飛${country.nameZh}要多久？`,
    answer: `台灣桃園機場直飛${country.nameZh}約 ${country.flightHours} 小時。加上機場往返、出入境，實際門到門時間要再加 3-5 小時。`,
  });
  return faqs;
}

function InfoRow({ label, value, icon }: { label: string; value: string; icon: string }) {
  return (
    <div className="flex items-start gap-3 py-3 border-b border-brand-100 last:border-0">
      <span className="text-xl shrink-0">{icon}</span>
      <div>
        <dt className="text-sm text-slate-500">{label}</dt>
        <dd className="font-semibold text-brand-900">{value}</dd>
      </div>
    </div>
  );
}

function GuideList({ items }: { items: string[] }) {
  return (
    <ul className="space-y-2 text-brand-800 leading-7 list-disc pl-5">
      {items.map((item) => (
        <li key={item}>{item}</li>
      ))}
    </ul>
  );
}

function CountryGuideSection({ country, guide }: { country: CountryInfo; guide: CountryGuide }) {
  const blocks: Array<{ id: string; title: string; items: string[] }> = [
    { id: "entry", title: `台灣護照入境${country.nameZh}`, items: guide.entry },
    { id: "tax", title: "退稅規則", items: guide.taxFree },
    { id: "power", title: "電壓與插頭", items: guide.power ?? [] },
    { id: "emergency", title: "緊急電話與急難協助", items: guide.emergency },
  ];
  return (
    <section
      aria-labelledby="country-guide-title"
      className="mb-6 rounded-[8px] border border-brand-100 bg-[var(--color-surface-card)] p-6 md:p-8"
    >
      <h2 id="country-guide-title" className="text-xl font-bold text-brand-900">
        台灣旅客行前重點
      </h2>
      <p className="mt-1 text-sm text-slate-500">
        維護：SterioCheng · 查核 {guide.checkedAt} · 每一條都對照下方官方來源整理
      </p>
      <div className="mt-5 space-y-6">
        {blocks
          .filter((block) => block.items.length > 0)
          .map((block) => (
            <div key={block.id}>
              <h3 className="mb-2 text-lg font-bold text-brand-900">{block.title}</h3>
              <GuideList items={block.items} />
            </div>
          ))}
      </div>
      <div className="mt-6 border-t border-brand-100 pt-4">
        <h3 className="text-sm font-bold text-brand-900">資料來源（{guide.checkedAt} 查核）</h3>
        <ul className="mt-2 space-y-1 text-sm">
          {guide.sources.map((source) => (
            <li key={source.href}>
              <a
                href={source.href}
                target="_blank"
                rel="noreferrer"
                className="text-brand-600 underline underline-offset-2 hover:text-brand-800"
              >
                {source.label}
              </a>
            </li>
          ))}
        </ul>
        <p className="mt-3 text-xs leading-6 text-slate-500">
          入境、退稅與緊急聯絡規定可能隨時調整，出發前請再以上列官方頁面確認。下方「基本資料」中的小費、飲酒年齡與最佳月份等欄位為一般參考，未列入本次查核。
        </p>
      </div>
    </section>
  );
}

export function generateStaticParams() {
  return getCountryCodes().map((code) => ({ code: code.toLowerCase() }));
}

export async function generateMetadata({ params }: { params: Promise<{ code: string }> }) {
  const { code } = await params;
  const country = COUNTRIES.find((c) => c.code === code.toUpperCase());
  if (!country) return {};
  const guide = getCountryGuide(country.code);
  const metadata = buildPageMetadata({
    title: guide
      ? `${country.nameZh}入境、退稅與緊急電話：台灣旅客行前重點（${guide.checkedAt} 查核）`
      : `${country.nameZh}旅遊基本資料`,
    description:
      guide?.metaDescription ??
      `${country.nameZh}的簽證類型、時差、插頭與貨幣等基本資料，簽證欄位依外交部領事事務局清單更新。`,
    keywords: [`${country.nameZh}旅遊`, `${country.nameZh}簽證`, `${country.nameZh}入境`, `${country.nameZh}退稅`],
    path: `/countries/${code.toLowerCase()}`,
  });
  // 尚未逐項查核的國家頁：保留給使用者瀏覽，但不提供搜尋引擎索引
  return guide ? metadata : { ...metadata, robots: { index: false, follow: true } };
}

export default async function CountryPage({ params }: { params: Promise<{ code: string }> }) {
  const { code } = await params;
  const country = COUNTRIES.find((c) => c.code === code.toUpperCase());
  if (!country) notFound();

  const guide = getCountryGuide(country.code);

  const schema = {
    "@context": "https://schema.org",
    "@type": "TravelAction",
    name: `台灣到${country.nameZh}旅遊`,
    toLocation: {
      "@type": "Country",
      name: country.nameEn,
    },
  };

  const faqs = buildCountryFaqs(country);
  const countryArticles = INDEXED_ARTICLES.filter(
    (a) => a.country === country.code || guide?.relatedArticles.includes(a.slug),
  );

  return (
    <div className="mx-auto w-full max-w-4xl px-4 sm:px-6 lg:px-8 py-8 md:py-12">
      <JsonLd data={schema} />
      <Breadcrumb items={[
        { label: "首頁", href: "/" },
        { label: "國家速查", href: "/countries" },
        { label: country.nameZh },
      ]} />

      {/* 國家標題 */}
      <div className="text-center mb-8">
        <span className="text-6xl block mb-3">{country.flag}</span>
        <h1 className="text-3xl md:text-4xl font-extrabold text-brand-900">
          {guide ? `${country.nameZh}行前重點` : `${country.nameZh}旅遊基本資料`}
        </h1>
        <p className="text-brand-700 mt-2">{country.nameEn} · 從台灣直飛約 {country.flightHours} 小時</p>
        {guide && (
          <p className="mx-auto mt-4 max-w-2xl text-left text-brand-800 leading-7">{guide.summary}</p>
        )}
      </div>

      {guide ? (
        <CountryGuideSection country={country} guide={guide} />
      ) : (
        <div className="mb-6 rounded-[8px] border border-gold-100 bg-gold-50 p-5 text-sm leading-7 text-brand-800">
          <p>
            這一頁的簽證欄位已依外交部領事事務局 2026-12-11 更新的清單修正，但退稅、緊急電話、小費等其他欄位尚未逐項重新查核，
            所以目前只當作基本資料參考，不提供搜尋引擎索引。出發前請以
            <a href="https://www.boca.gov.tw/" target="_blank" rel="noreferrer" className="font-semibold text-brand-600 underline underline-offset-2">外交部領事事務局</a>
            與目的地政府公告為準。
          </p>
        </div>
      )}

      {country.code === "MY" && (
        <section aria-labelledby="malaysia-mdac-title" className="mb-6 rounded-[8px] border border-brand-100 bg-[var(--color-surface-card)] p-6">
          <h2 id="malaysia-mdac-title" className="text-xl font-bold text-brand-900">馬來西亞入境卡 MDAC</h2>
          <p className="mt-3 text-sm leading-7 text-brand-800">{country.entryRequirements}</p>
          <p className="mt-2 text-sm leading-7 text-brand-800">{MALAYSIA_MDAC_TRANSITION}</p>
          <a href={MALAYSIA_MDAC_PORTAL} className="mt-3 inline-block font-semibold text-brand-600 underline underline-offset-2">MDAC 官方免費填報</a>
          <p className="mt-3 text-sm leading-6 text-slate-500">
            舊表單跨年是否須重填，以官方指引為準；其他身分的豁免請查官方 FAQ。MDAC 並非簽證，填報不保證入境。
          </p>
          <p className="mt-2 flex flex-wrap gap-x-4 gap-y-1 text-xs text-brand-600">
            <a href={MALAYSIA_BOCA} className="underline underline-offset-2">台灣領事局</a>
            <a href={MALAYSIA_MDAC_NOTICE} className="underline underline-offset-2">馬來西亞移民局公告</a>
            <a href={MALAYSIA_MDAC_FAQ} className="underline underline-offset-2">內政部 FAQ</a>
          </p>
          <p className="mt-2 text-xs text-slate-500">MDAC 資訊查核：2026-12-30；其他欄位仍為基本資料參考。</p>
        </section>
      )}

      {/* 速查卡 */}
      <div className="mb-6 rounded-[8px] border border-brand-100 bg-[var(--color-surface-card)] p-6 md:p-8">
        <h2 className="text-xl font-bold text-brand-900 mb-4">基本資訊</h2>
        <dl className="grid grid-cols-1 md:grid-cols-2 gap-x-8">
          <InfoRow icon="🛂" label="簽證" value={getVisaLabel(country)} />
          <InfoRow icon="💱" label="貨幣" value={`${country.currencyName} (${country.currency}) ${country.currencySymbol}`} />
          <InfoRow icon="🕐" label="時差" value={country.timeDiffFromTW > 0 ? `比台灣快 ${country.timeDiffFromTW} 小時` : country.timeDiffFromTW < 0 ? `比台灣慢 ${Math.abs(country.timeDiffFromTW)} 小時` : "與台灣相同"} />
          <InfoRow icon="🔌" label="插頭" value={`Type ${country.plugType.join(", ")} · ${country.voltage}V ${country.frequencyLabel ?? `${country.frequency}Hz`}`} />
          <InfoRow icon="🗣️" label="語言" value={country.languages.join(", ")} />
          <InfoRow icon="🍺" label="飲酒年齡" value={`${country.drinkingAge} 歲`} />
          <InfoRow icon="🚗" label="駕駛方向" value={country.drivingSide === "left" ? "靠左行駛" : "靠右行駛"} />
          <InfoRow icon="💵" label="小費" value={country.tippingCulture === "none" ? "不需要小費" : country.tippingCulture === "optional" ? `可給可不給（約 ${country.tippingPercent || 10}%）` : `需要小費（約 ${country.tippingPercent || 15}%）`} />
          <InfoRow icon="📞" label="緊急電話" value={country.emergencyNumber} />
          {!guide && country.code !== "MY" && <InfoRow icon="📋" label="入境需求" value={country.entryRequirements} />}
        </dl>
      </div>

      {/* 退稅資訊（未查核國家沿用舊資料） */}
      {!guide && (
      <div className="mb-6 rounded-[8px] border border-brand-100 bg-[var(--color-surface-card)] p-6 md:p-8">
        <h2 className="text-xl font-bold text-brand-900 mb-4">🧾 退稅資訊</h2>
        {country.taxRefund.available ? (
          <div className="space-y-2">
            <p className="text-brand-800">
              退稅比例：<strong>{country.taxRefund.refundPercent}%</strong>
            </p>
            {country.taxRefund.minPurchase && (
              <p className="text-brand-800">
                最低消費：<strong>{country.currencySymbol} {formatMoney(country.taxRefund.minPurchase)}</strong>
                {country.taxRefund.minPurchaseBasis && `（${country.taxRefund.minPurchaseBasis}）`}
              </p>
            )}
            {country.taxRefund.notes && (
              <p className="text-sm text-slate-500">{country.taxRefund.notes}</p>
            )}
          </div>
        ) : (
          <p className="text-slate-500">{country.taxRefund.notes || "此國家無退稅制度"}</p>
        )}
      </div>
      )}

      {guide && <AdBanner slot="country-mid" />}

      {/* 工具連結 */}
      <div className="mb-6 rounded-[8px] border border-brand-100 bg-[var(--color-surface-card)] p-6">
        <h2 className="text-xl font-bold text-brand-900 mb-4">相關工具</h2>
        <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
          <Link href="/tools/currency" className="p-3 rounded-[8px] bg-brand-50 hover:bg-brand-100 text-center transition-colors">
            <span className="text-2xl block mb-1">💱</span>
            <span className="text-sm font-medium text-brand-700">{country.currencyName}即時匯率換算</span>
          </Link>
          <Link href="/tools/timezone" className="p-3 rounded-[8px] bg-brand-50 hover:bg-brand-100 text-center transition-colors">
            <span className="text-2xl block mb-1">🕐</span>
            <span className="text-sm font-medium text-brand-700">{country.nameZh}時差查詢</span>
          </Link>
          <Link href="/tools/baggage" className="p-3 rounded-[8px] bg-brand-50 hover:bg-brand-100 text-center transition-colors">
            <span className="text-2xl block mb-1">🧳</span>
            <span className="text-sm font-medium text-brand-700">行李規定速查</span>
          </Link>
          <Link href="/tools/budget" className="p-3 rounded-[8px] bg-brand-50 hover:bg-brand-100 text-center transition-colors">
            <span className="text-2xl block mb-1">💰</span>
            <span className="text-sm font-medium text-brand-700">{country.nameZh}旅遊預算</span>
          </Link>
          <Link href="/tools/plug-voltage" className="p-3 rounded-[8px] bg-brand-50 hover:bg-brand-100 text-center transition-colors">
            <span className="text-2xl block mb-1">🔌</span>
            <span className="text-sm font-medium text-brand-700">插頭電壓查詢</span>
          </Link>
          <Link href="/tools/packing-list" className="p-3 rounded-[8px] bg-brand-50 hover:bg-brand-100 text-center transition-colors">
            <span className="text-2xl block mb-1">📋</span>
            <span className="text-sm font-medium text-brand-700">打包清單</span>
          </Link>
          <Link href="/tools/visa" className="p-3 rounded-[8px] bg-brand-50 hover:bg-brand-100 text-center transition-colors">
            <span className="text-2xl block mb-1">🛂</span>
            <span className="text-sm font-medium text-brand-700">{country.nameZh}簽證查詢</span>
          </Link>
          <Link href="/tools/tax-refund" className="p-3 rounded-[8px] bg-brand-50 hover:bg-brand-100 text-center transition-colors">
            <span className="text-2xl block mb-1">🧾</span>
            <span className="text-sm font-medium text-brand-700">{country.nameZh}退稅計算</span>
          </Link>
          <Link href="/tools/flight-time" className="p-3 rounded-[8px] bg-brand-50 hover:bg-brand-100 text-center transition-colors">
            <span className="text-2xl block mb-1">✈️</span>
            <span className="text-sm font-medium text-brand-700">飛{country.nameZh}幾小時？</span>
          </Link>
        </div>
      </div>

      {countryArticles.length > 0 && (
        <div className="mb-6 rounded-[8px] border border-brand-100 bg-[var(--color-surface-card)] p-6 md:p-8">
          <h2 className="text-xl font-bold text-brand-900 mb-4">📖 {country.nameZh}旅遊文章</h2>
          <ul className="space-y-3">
            {countryArticles.map((article) => (
              <li key={article.slug}>
                <Link href={`/articles/${article.slug}`} className="font-semibold text-brand-700 hover:text-brand-900 underline underline-offset-2">
                  {article.title}
                </Link>
                <p className="text-sm text-slate-500 mt-1">{article.description}</p>
              </li>
            ))}
          </ul>
        </div>
      )}

      <FaqSection title={`${country.nameZh}旅遊常見問題`} faqs={faqs} />

      {guide && <AdBanner slot="country-btm" />}
    </div>
  );
}
