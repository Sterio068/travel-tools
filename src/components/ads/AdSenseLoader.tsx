"use client";

import { useEffect } from "react";
import { usePathname } from "next/navigation";
import { isAdEligiblePath } from "@/lib/index-policy";

declare global {
  interface Window {
    adsbygoogle?: unknown[] & { pauseAdRequests?: number };
  }
}

const SCRIPT_ID = "adsbygoogle-loader";

/**
 * 只在可收錄的頁面載入 AdSense。
 * - 第一次就進入不收錄的頁面：完全不載入廣告腳本。
 * - 站內切換到不收錄的頁面：腳本已載入時暫停廣告請求（pauseAdRequests = 1）。
 * - 切回可收錄的頁面：恢復請求；尚未載入時才載入腳本。
 */
export function AdSenseLoader({ clientId }: { clientId: string }) {
  const pathname = usePathname();
  const eligible = isAdEligiblePath(pathname);

  useEffect(() => {
    const queue = (window.adsbygoogle = window.adsbygoogle || []) as NonNullable<Window["adsbygoogle"]>;
    queue.pauseAdRequests = eligible ? 0 : 1;

    if (!eligible || document.getElementById(SCRIPT_ID)) return;

    const script = document.createElement("script");
    script.id = SCRIPT_ID;
    script.async = true;
    script.src = `https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=${clientId}`;
    script.crossOrigin = "anonymous";
    document.head.appendChild(script);
  }, [eligible, clientId]);

  return null;
}
