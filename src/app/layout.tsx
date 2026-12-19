import type { Metadata } from "next";
import { Analytics } from "@vercel/analytics/next";
import Script from "next/script";
import localFont from "next/font/local";
import { Header } from "@/components/layout/Header";
import { Footer } from "@/components/layout/Footer";
import { BottomNav } from "@/components/layout/BottomNav";
import { AnalyticsEvents } from "@/components/analytics/AnalyticsEvents";
import { WebVitalsReporter } from "@/components/analytics/WebVitalsReporter";
import { JsonLd } from "@/components/seo/JsonLd";
import { ADSENSE_CLIENT_ID, GOOGLE_ANALYTICS_ID, SITE_URL } from "@/lib/env";
import { organizationSchema, websiteSchema } from "@/lib/seo";
import "../fonts/noto-sans-tc.css";
import "./globals.css";

// 字型放在網站裡（src/fonts），建置時不再向 Google Fonts 下載；
// Vercel 建置曾因抓不到 Google 字型而失敗。
const inter = localFont({
  src: "../fonts/inter-latin.woff2",
  variable: "--font-inter",
  weight: "400 700",
  display: "swap",
});

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: {
    default: "旅遊實用工具站 — 匯率換算、行李規定、時差查詢一站搞定",
    template: "%s | 旅遊實用工具站",
  },
  description:
    "免費出國旅遊工具：匯率換算、時差查詢、行李規定速查、旅遊預算計算、插頭電壓、打包清單。台灣旅客出國前必看的實用工具站。",
  keywords: [
    "旅遊工具",
    "匯率換算",
    "日幣匯率",
    "時差查詢",
    "行李規定",
    "旅遊預算",
    "出國必備",
    "自由行",
    "打包清單",
    "退稅",
  ],
  authors: [{ name: "SterioCheng", url: `${SITE_URL}/about` }],
  icons: {
    icon: "/icon.svg",
  },
  openGraph: {
    type: "website",
    locale: "zh_TW",
    url: SITE_URL,
    siteName: "旅遊實用工具站",
    title: "旅遊實用工具站 — 匯率換算、行李規定、時差查詢一站搞定",
    description:
      "免費出國旅遊工具：匯率換算、時差查詢、行李規定速查、旅遊預算計算。",
  },
  twitter: {
    card: "summary_large_image",
    title: "旅遊實用工具站",
    description: "台灣旅客的免費出國實用工具",
  },
  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      "max-image-preview": "large",
      "max-snippet": -1,
    },
  },
  verification: {
    google: "roZED8LHEvKCh8gH7NSBpjiAbjh5h7M6DfBjeBqSXus",
    other: {
      "google-adsense-account": "ca-pub-2306490072598524",
    },
  },
  alternates: {
    canonical: SITE_URL,
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="zh-TW"
      className={`${inter.variable} h-full antialiased`}
    >
      <body className="min-h-full flex flex-col bg-[#F0FDFA] text-brand-900">
        <JsonLd data={organizationSchema()} />
        <JsonLd data={websiteSchema()} />
        {GOOGLE_ANALYTICS_ID && (
          <>
            <Script
              src={`https://www.googletagmanager.com/gtag/js?id=${GOOGLE_ANALYTICS_ID}`}
              strategy="afterInteractive"
            />
            <Script id="ga4" strategy="afterInteractive">
              {`window.dataLayer=window.dataLayer||[];function gtag(){dataLayer.push(arguments)};gtag('js',new Date());gtag('config','${GOOGLE_ANALYTICS_ID}');`}
            </Script>
          </>
        )}
        {ADSENSE_CLIENT_ID && (
          <Script
            async
            src={`https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=${ADSENSE_CLIENT_ID}`}
            crossOrigin="anonymous"
            strategy="afterInteractive"
          />
        )}
        <AnalyticsEvents />
        <WebVitalsReporter />
        <Header />
        <main className="flex-1">{children}</main>
        <Footer />
        <BottomNav />
        <Analytics />
      </body>
    </html>
  );
}
