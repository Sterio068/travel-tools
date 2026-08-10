import type { ArticleCategory } from "@/types";

export interface ArticleSourceLink {
  label: string;
  href: string;
}

export interface ArticleSourceGuide {
  summary: string;
  links: readonly ArticleSourceLink[];
  limitation: string;
}

const BOCA: ArticleSourceLink = {
  label: "外交部領事事務局：各國簽證與旅外安全資訊",
  href: "https://www.boca.gov.tw/",
};

const JAPAN_MOFA: ArticleSourceLink = {
  label: "日本外務省：簽證與入境說明",
  href: "https://www.mofa.go.jp/j_info/visit/visa/index.html",
};

const CUSTOMS: ArticleSourceLink = {
  label: "財政部關務署：旅客通關資訊",
  href: "https://web.customs.gov.tw/htmlList/3",
};

const IATA: ArticleSourceLink = {
  label: "IATA：旅客行李與鋰電池安全指引",
  href: "https://www.iata.org/en/programs/cargo/dgr/dgr-guidance-passengers/",
};

const BANK_OF_TAIWAN: ArticleSourceLink = {
  label: "臺灣銀行：牌告匯率",
  href: "https://rate.bot.com.tw/xrt?Lang=zh-TW",
};

const CATEGORY_GUIDANCE: Record<ArticleCategory, ArticleSourceGuide> = {
  currency: {
    summary: "匯率、退稅與支付成本會隨交易日、商家與服務條款變動；本文先整理判斷方法，再提供可操作的估算方式。",
    links: [BANK_OF_TAIWAN, CUSTOMS],
    limitation: "牌告匯率與退稅試算僅供比較，實際金額以交易當下的銀行、店家或退稅服務商資料為準。",
  },
  visa: {
    summary: "簽證與入境內容以台灣旅客查核路徑整理，先提供官方入口，再把常見文件與行前檢查拆成步驟。",
    links: [BOCA, JAPAN_MOFA],
    limitation: "免簽、電子授權、停留天數與入境文件可能依護照、目的與日期改變，出發前請重新查官方公告。",
  },
  packing: {
    summary: "行李文章把尺寸、重量、液體與電池規則轉成打包決策；航空公司票種與航線規定仍是最後判斷依據。",
    links: [IATA],
    limitation: "各航空公司、票種與機場安檢規則可能更嚴格，請以承運航空公司與出發機場最新公告為準。",
  },
  transport: {
    summary: "交通文章以行程條件與票券比較協助規劃，避免把單一票券或單一價格當成所有旅程的答案。",
    links: [BOCA, JAPAN_MOFA],
    limitation: "班次、票價、販售資格與使用區域會更新，購票前請確認營運商的官方條款。",
  },
  insurance: {
    summary: "保險文章用保障情境與理賠文件整理比較框架，協助讀者提出問題，不替個人選擇特定保單。",
    links: [BOCA],
    limitation: "保障、除外責任、申請期限與理賠文件完全以保單條款及承保公司的最新說明為準。",
  },
  budget: {
    summary: "預算文章把固定成本與彈性成本分開，提供區間與試算步驟，讀者可以再用工具換成自己的天數與旅行型態。",
    links: [BANK_OF_TAIWAN],
    limitation: "文中金額是規劃用區間，不是報價或保證；機票、住宿、匯率與活動價格應在預訂前重新確認。",
  },
  destination: {
    summary: "目的地文章先整理行前任務與查核順序，再把交通、文件與安全提醒串成可執行的準備清單。",
    links: [BOCA],
    limitation: "目的地政策、交通與景點營運狀態可能臨時變動，請以當地政府與營運者公告為準。",
  },
  tips: {
    summary: "旅遊技巧文章將常見情境拆成判斷步驟，讓讀者能回到官方規則或服務條款逐項核對。",
    links: [BOCA, IATA],
    limitation: "技巧是一般資訊，不取代航空公司、政府機關、金融機構或其他服務提供者的正式規定。",
  },
  safety: {
    summary: "安全文章優先整理可能造成通關、財物或人身風險的查核點，並附上官方入口以便出發前複核。",
    links: [BOCA, CUSTOMS],
    limitation: "法規與緊急處置要求可能因地區與事件改變，遇到個案請直接聯繫主管機關或駐外館處。",
  },
  tech: {
    summary: "科技與網路文章以裝置、費用與旅程需求建立比較表，避免只用單一品牌或單一方案下結論。",
    links: [IATA],
    limitation: "電信方案、設備相容性與航空安全規範會更新，購買或登機前請確認供應商與承運人的最新要求。",
  },
};

export function getArticleSourceGuide(category: ArticleCategory): ArticleSourceGuide {
  return CATEGORY_GUIDANCE[category];
}
