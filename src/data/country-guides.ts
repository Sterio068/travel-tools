/**
 * 國家頁「台灣旅客行前重點」：只收錄已逐項對照官方來源查核過的國家。
 * 沒有出現在這裡的國家頁會設為 noindex、不放廣告，也不列入 sitemap。
 * 每一條敘述都必須能在 sources 中找到出處；查核日期寫在 checkedAt。
 */

export interface CountryGuideSource {
  label: string;
  href: string;
}

export interface CountryGuide {
  /** 本頁內容最後一次逐項對照官方來源的日期 */
  checkedAt: string;
  /** 給搜尋結果用的具體描述 */
  metaDescription: string;
  /** 一句話摘要：這個國家最容易出錯的地方 */
  summary: string;
  entry: string[];
  taxFree: string[];
  power?: string[];
  emergency: string[];
  /** 額外指定的相關文章（會與 country 標記相同國家的文章合併） */
  relatedArticles: string[];
  sources: CountryGuideSource[];
}

const BOCA_VISA_LIST: CountryGuideSource = {
  label: "外交部領事事務局：國人可以免簽證、落地簽證及電子簽證前往之國家與地區（2026-12-11 更新）",
  href: "https://www.boca.gov.tw/cp-37-220-9f130-1.html",
};

const BOCA_HOTLINE: CountryGuideSource = {
  label: "外交部領事事務局：旅外國人急難救助服務專線",
  href: "https://www.boca.gov.tw/cp-87-2121-7a5da-1.html",
};

/** 外交部全球免付費專線的國際冠碼與撥接條件依發話地區而異（領事局 2026-12-14 更新頁面） */
const GLOBAL_HOTLINE_LINE =
  "在海外遭遇急難、無法聯繫駐外館處時，可撥外交部緊急聯絡中心 +886-800-085-095（需自付國際電話費）。若使用全球免付費專線，請依下方領事事務局官方撥號表的當地國際冠碼、電信商及通話條件撥打；使用台灣門號可能產生漫遊費。只用於急難事件，護照、簽證問題請在上班時間洽領事局。";

const PAID_HOTLINE_LINE =
  "越南不在外交部全球免付費專線的可撥打地區內，遇急難可撥 +886-800-085-095（需自付國際電話費）聯絡外交部緊急服務專線。";

export const COUNTRY_GUIDES: Record<string, CountryGuide> = {
  JP: {
    checkedAt: "2026-12-12",
    metaDescription:
      "台灣護照免簽日本 90 天的條件、2026/11/1 起免稅改為出境退款的新流程、100V 與東西日本 50/60Hz 差異、110／119 與 24 小時旅客熱線。",
    summary:
      "2026 年 11 月起日本免稅已改成「先付含稅價、出境時退款」，在機場託運前要先刷護照；電器方面注意日本是 100V，東西日本頻率不同。",
    entry: [
      "日本對台灣的免簽只適用護照上載有身分證統一編號的人，每次可停留 90 天。",
      "免簽原則上用於觀光等短期停留，不能在日本從事有報酬的工作。",
    ],
    taxFree: [
      "2026 年 11 月 1 日起的購物改採「リファンド方式」：結帳先付含稅價，出境時經海關確認後才退還消費稅。",
      "門檻是同一店家同一天購買金額（未稅）5,000 日圓以上；有統一退稅櫃台的百貨，可把同日多個專櫃合併計算。",
      "必須在購買日起 90 天內完成海關確認：出境當天在出境大廳、託運行李之前，用終端機刷護照，商品必須帶在身上，不能先放進託運行李。",
      "成田、羽田、關西、中部、福岡、新千歲、那霸機場可在安檢前透過 Visit Japan Web 辦理；終端機顯示紅燈時需到旁邊海關接受檢查。",
      "在日本吃掉或用掉的消耗品不能退稅；退款方式各店不同，結帳時先問清楚。",
    ],
    power: [
      "日本電壓為 100V，插頭為兩腳扁插，台灣的兩腳扁插多半可直接插。",
      "東日本（含東京）是 50Hz，西日本（含名古屋、京都、大阪）是 60Hz；手機與筆電充電器通常不受影響，含馬達或計時功能的電器要看標示。",
    ],
    emergency: [
      "警察 110；消防、救護車 119。",
      "日本政府觀光局 Japan Visitor Hotline：050-3816-2787（海外撥打 +81-50-3816-2787），全年 24 小時，提供英語、中文、韓語服務。",
      GLOBAL_HOTLINE_LINE,
    ],
    relatedArticles: ["lunar-new-year-2027-travel"],
    sources: [
      BOCA_VISA_LIST,
      { label: "日本外務省：免簽證國家與地區（台灣限載有身分證統一編號之護照）", href: "https://www.mofa.go.jp/j_info/visit/visa/short/novisa.html" },
      { label: "日本觀光廳：リファンド方式とは（免稅新制說明）", href: "https://www.mlit.go.jp/kankocho/tax-free/page01_000001_00021.html" },
      { label: "日本駐新加坡大使館：Japan Info — Electricity", href: "https://www.sg.emb-japan.go.jp/itpr_en/japaninfo_electricity.html" },
      { label: "日本政府觀光局 JNTO：Japan Visitor Hotline", href: "https://www.japan.travel/en/plan/hotline/" },
      BOCA_HOTLINE,
    ],
  },
  KR: {
    checkedAt: "2026-12-12",
    metaDescription:
      "台灣護照免簽韓國 90 天、K-ETA 暫時免申請延長到 2027 年底、₩15,000 起退稅與即時退稅上限、112／119 與 1330 旅遊熱線。",
    summary:
      "韓國 K-ETA 暫時免申請措施已公告延長至 2027 年 12 月 31 日；退稅從 ₩15,000 起算，店內即時退稅有單筆與整趟上限。",
    entry: [
      "台灣護照免簽韓國，停留 90 天。",
      "韓國法務部 2026 年 11 月 23 日公告：原本適用 K-ETA 暫時免申請的國家與地區，免申請期間延長到 2027 年 12 月 31 日（韓國時間）。是否屬於免申請對象，在 K-ETA 官網申請頁選擇國籍或掃描護照時會顯示。",
      "免申請對象也可以自費申請 K-ETA，好處是入境時可省略填寫入境申報卡；已核發的 K-ETA 費用不退。",
    ],
    taxFree: [
      "在退稅商店購物金額 ₩15,000 以上可申請，商品須在購買後 3 個月內帶出韓國。",
      "店內即時退稅（結帳直接扣稅）：單筆未滿 ₩1,000,000，且整趟旅程合計 ₩5,000,000 以內。",
      "其餘情況可在市區退稅櫃台或無人機台（單筆 ₩6,000,000 以內，需護照、退稅單與信用卡），或出境時在機場通關後的退稅櫃台、機台辦理。",
      "退稅只適用在韓國沒有收入、停留 6 個月以內的非居民。",
    ],
    emergency: [
      "警察 112；消防、救護車 119。",
      "韓國觀光公社旅遊熱線 1330，提供英語等多種語言服務（服務時間依英國外交部 2026 年資料為早上 7 點至午夜）。",
      GLOBAL_HOTLINE_LINE,
    ],
    relatedArticles: [],
    sources: [
      BOCA_VISA_LIST,
      { label: "Korea.net：Temporary exemption from e-travel authorization extended to 2027（2026-11-25）", href: "https://www.korea.net/NewsFocus/Society/view?articleId=303446" },
      { label: "K-ETA 官方網站：K-ETA 한시 면제 기간 연장 알림（2026-11-23）", href: "https://www.k-eta.go.kr/portal/board/viewboarddetail.do?bbsSn=332883" },
      { label: "VISITKOREA：Comprehensive Tax Refund Guide", href: "https://english.visitkorea.or.kr/svc/contents/infoHtmlView.do?vcontsId=248765" },
      { label: "英國政府 GOV.UK：South Korea travel advice — Getting help", href: "https://www.gov.uk/foreign-travel-advice/south-korea/getting-help" },
      BOCA_HOTLINE,
    ],
  },
  TH: {
    checkedAt: "2026-12-12",
    metaDescription:
      "台灣護照免簽泰國 30 天、入境前免費填 TDAC 數位入境卡、單店單日 ฿2,000 退稅與 60 天期限、191／1669／觀光警察 1155。",
    summary:
      "依外交部 2026-12-11 清單，台灣護照免簽泰國為 30 天；入境前要在泰國移民局官方網站免費填寫 TDAC，小心收費的仿冒網站。",
    entry: [
      "台灣護照免簽泰國，停留 30 天。",
      "外國旅客入境前須填寫泰國數位入境卡 TDAC，官方網址為 tdac.immigration.go.th，不收費；泰國政府入口網站提醒旅客在行程前 72 小時上網登錄。網路上有收費或蒐集個資的仿冒網站，請只用官方網址。",
    ],
    taxFree: [
      "在貼有「VAT REFUND FOR TOURISTS」標示的商店，同一店家同一天消費滿 ฿2,000（含稅），當天出示護照索取 P.P.10 表格與發票正本。",
      "商品須在購買日（算第 1 天）起 60 天內隨身帶出泰國，並從國際機場出境。",
      "購買總額達 ฿20,000 以上，要在報到託運前把商品、P.P.10 與發票正本交給海關查驗。珠寶、手錶等指定精品每件達 ฿40,000，或其他隨身商品每件達 ฿100,000，過出境檢查後要帶到退稅辦公室再出示一次。",
      "退稅 ฿30,000 以內可領泰銖現金、匯票或退到 Visa、Mastercard、JCB 卡；超過 ฿30,000 只能匯票或退到信用卡，銀行與郵寄費用會從退款扣除。",
    ],
    emergency: [
      "警察 191；緊急醫療 1669；觀光警察 1155。",
      "泰國觀光局旅遊資訊專線 1672。",
      GLOBAL_HOTLINE_LINE,
    ],
    relatedArticles: [],
    sources: [
      BOCA_VISA_LIST,
      { label: "泰國政府入口網站：Thailand Digital Arrival Card (TDAC)", href: "https://www.thailand.go.th/guide-book-detail/thailand-digital-arrival-card--tdac---2-2" },
      { label: "泰國觀光局：VAT, Tax Refund", href: "https://www.tourismthailand.org/Articles/plan-your-trip-vat-tax-refund" },
      { label: "泰國稅務廳：VAT Refund for Tourists — Conditions", href: "https://vrtmap.rd.go.th/gps/en/Conditions.aspx" },
      { label: "泰國政府入口網站：Important phone numbers during your stay in Thailand", href: "https://www.thailand.go.th/guide-book-detail/009_152" },
      BOCA_HOTLINE,
    ],
  },
  SG: {
    checkedAt: "2026-12-12",
    metaDescription:
      "台灣護照免簽新加坡 30 天、SG Arrival Card 只在 ICA 官方管道免費填、S$100 退稅門檻與 eTRS 機台位置、999／995 緊急電話。",
    summary:
      "新加坡入境卡 SG Arrival Card 一律免費，只能用 ICA 官方網站或 MyICA App 填；退稅要從樟宜或實里達機場搭機離境才能辦。",
    entry: [
      "台灣護照免簽新加坡 30 天；需要停留超過 30 天，要在入境後申請延期。",
      "SG Arrival Card 只能透過新加坡移民與關卡局（ICA）的 SGAC 線上服務或 MyICA App 送出，不收費；ICA 表示不認可任何代填收費網站，並公布了數十個應避開的仿冒網址。",
    ],
    taxFree: [
      "在參加旅客退稅計畫（TRS）的店家購買符合資格的商品，同日最多合併 3 張收據，店名及 GST 登記號碼都須相同，合計滿 S$100（含 GST）。",
      "GST 稅率為 9%，內含 GST = 含稅金額 × 9/109（約 8.26%）；例如 S$1,090 含 GST S$90。實際退款會扣手續費，請以 eTRS 明細為準。",
      "購買後 2 個月內須攜商品從樟宜或實里達機場搭機離境；當地已全部或部分消費、商業用途出口、貨運寄出、服務及住宿不適用退稅。",
      "要託運的商品：在出境大廳過移民關、託運之前，先到 eTRS 機台申請；隨身帶上機的商品：過移民關後在轉機候機區的機台申請。",
      "購買當日須年滿 16 歲、非新加坡公民或永久居民，且非離境航班機組員；購買日、前 3 個月及機場申請日均不得屬 IRAS 規定的特定身分（例如工作、學生、長期探訪准證持有人）。",
      "購物時本人出示護照正本及電子入境准證（e-Visit Pass），離店前確認收到原始收據及 eTRS 交易紀錄。海關要求查驗時須能出示商品；核准後 12 小時內攜商品離境，並於核准日起 2 個月內領取退款。",
    ],
    emergency: [
      "警察 999；消防、救護車 995。",
      GLOBAL_HOTLINE_LINE,
    ],
    relatedArticles: [],
    sources: [
      BOCA_VISA_LIST,
      { label: "新加坡移民與關卡局 ICA：Public advisory on the submission of SG Arrival Card", href: "https://www.ica.gov.sg/about-ica/news-and-publications/public-advisories/public-advisory-on-the-submission-of-sg-arrival-card-(sgac)" },
      { label: "新加坡關稅局：Tourist Refund Scheme", href: "https://www.customs.gov.sg/at-customs/departing-singapore/tourist-refund-scheme/" },
      { label: "新加坡稅務局 IRAS：Tourist Refund Scheme（2026-12-29 查核）", href: "https://www.iras.gov.sg/taxes/goods-services-tax-(gst)/consumers/tourist-refund-scheme" },
      { label: "新加坡稅務局 IRAS：Retail（含稅計算與小數位，2026-12-29 查核）", href: "https://www.iras.gov.sg/taxes/goods-services-tax-(gst)/specific-business-sectors/retail" },
      { label: "英國政府 GOV.UK：Singapore travel advice — Getting help", href: "https://www.gov.uk/foreign-travel-advice/singapore/getting-help" },
      BOCA_HOTLINE,
    ],
  },
  HK: {
    checkedAt: "2026-12-12",
    metaDescription:
      "台灣居民去香港的「網上預辦入境登記」資格、免費、2 個月內入境 2 次、每次 30 天，回台證件需 6 個月效期，緊急電話 999。",
    summary:
      "香港不在外交部免簽清單內：符合資格的台灣居民要先上網辦「預辦入境登記」，免費、2 個月內可入境 2 次，每次最多 30 天。",
    entry: [
      "香港入境事務處的「台灣居民網上預辦入境登記」免費，登記有效期 2 個月，期間可以訪客身分入境 2 次，每次最多停留 30 天。",
      "資格：在台灣出生，或在其他地方出生但曾以台灣居民身分入境香港的台灣華籍居民；且除台胞證與香港入境許可外，沒有持其他非台灣當局簽發的旅行證件。",
      "登記與入境時都要持有可返回台灣、效期不少於 6 個月的旅行證件；登記成功後須以 A4 白紙印出通知書並簽名，未滿 16 歲由父母或監護人簽名。",
      "登記成功不保證一定獲准入境；不符合資格的人需改辦其他入境許可，以香港入境事務處說明為準。",
    ],
    taxFree: [],
    emergency: [
      "警察、消防、救護車同一個號碼：999。",
      GLOBAL_HOTLINE_LINE,
    ],
    relatedArticles: [],
    sources: [
      BOCA_VISA_LIST,
      { label: "香港入境事務處：台灣居民網上預辦入境登記", href: "https://www.immd.gov.hk/hkt/services/visas/pre-arrival_registration_for_taiwan_residents.html" },
      { label: "英國政府 GOV.UK：Hong Kong travel advice — Getting help", href: "https://www.gov.uk/foreign-travel-advice/hong-kong/getting-help" },
      BOCA_HOTLINE,
    ],
  },
  VN: {
    checkedAt: "2026-12-12",
    metaDescription:
      "台灣護照去越南需事先申請電子簽證：最長停留 90 天，單次 US$25、多次 US$50，3 至 7 個工作天；緊急電話 113／114／115。",
    summary:
      "越南的 45 天免簽不適用台灣護照；台灣旅客要先申請電子簽證，最長停留 90 天，至少預留一週辦理。",
    entry: [
      "台灣護照前往越南需事先申請電子簽證，最長停留 90 天。",
      "外交部 2026-12-11 清單載明費用：單次入境 US$25、多次入境 US$50，申請約需 3 至 7 個工作天，建議訂好機票後盡早送件。",
    ],
    taxFree: [],
    emergency: [
      "警察 113；消防 114；救護車 115（以越南語接聽）。",
      PAID_HOTLINE_LINE,
    ],
    relatedArticles: [],
    sources: [
      BOCA_VISA_LIST,
      { label: "英國政府 GOV.UK：Vietnam travel advice — Getting help", href: "https://www.gov.uk/foreign-travel-advice/vietnam/getting-help" },
      BOCA_HOTLINE,
    ],
  },
};

export function getCountryGuide(code: string): CountryGuide | undefined {
  return COUNTRY_GUIDES[code.toUpperCase()];
}
