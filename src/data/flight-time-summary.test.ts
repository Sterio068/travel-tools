import { describe, expect, it } from "vitest";
import { FLIGHT_TIME_SUMMARY_ROWS } from "@/components/tools/FlightTimeSummaryTable";
import { COUNTRIES } from "@/data/countries";
import { TOOL_FAQS } from "@/data/tool-faqs";
import { TOOL_PAGE_CONTENT } from "@/data/tool-page-content";

/** 把「約 14 小時 20 分–15 小時 40 分」這類文字轉成以小時為單位的範圍 */
function parseRange(text: string): [number, number] {
  const values = [...text.matchAll(/(\d+) 小時(?: (\d+)(?:–\d+)? 分)?/g)].map(
    (match) => Number(match[1]) + Number(match[2] ?? 0) / 60,
  );
  const minutesOnlyEnd = text.match(/(\d+) 小時 \d+–(\d+) 分/);
  const end = minutesOnlyEnd ? Number(minutesOnlyEnd[1]) + Number(minutesOnlyEnd[2]) / 60 : values[values.length - 1];
  return [values[0], end];
}

describe("飛行時間摘要表", () => {
  it("每一列都有可追溯的航班編號", () => {
    for (const row of FLIGHT_TIME_SUMMARY_ROWS) {
      expect(row.example, row.city).toMatch(/[A-Z]{2}\d+/);
    }
  });

  it("國家長條的時數落在摘要表主要航點的範圍內（誤差 0.5 小時）", () => {
    const mainCity: Record<string, string> = {
      HK: "香港", KR: "首爾仁川", JP: "東京成田", TH: "曼谷", SG: "新加坡", PH: "馬尼拉",
      AU: "雪梨", FR: "巴黎", DE: "法蘭克福", IT: "米蘭", GB: "倫敦",
    };
    for (const [code, city] of Object.entries(mainCity)) {
      const country = COUNTRIES.find((item) => item.code === code);
      const row = FLIGHT_TIME_SUMMARY_ROWS.find((item) => item.city === city);
      expect(country && row, code).toBeTruthy();
      const [min, max] = parseRange(row!.time);
      expect(country!.flightHours, `${code} ${row!.time}`).toBeGreaterThanOrEqual(min - 0.5);
      expect(country!.flightHours, `${code} ${row!.time}`).toBeLessThanOrEqual(max + 0.5);
    }
  });

  it("倫敦用現行冬季班表的華航 CI81（約 14 小時 10 分），英國長條為 14 小時", () => {
    const london = FLIGHT_TIME_SUMMARY_ROWS.find((row) => row.city === "倫敦");
    expect(london?.time).toBe("約 14 小時 10 分");
    expect(COUNTRIES.find((country) => country.code === "GB")?.flightHours).toBe(14);
  });

  it("頁面文字不再說北美時差會改變飛行時間，也不說所有回程都短 1–2 小時", () => {
    const text = JSON.stringify([TOOL_PAGE_CONTENT["flight-time"], TOOL_FAQS["flight-time"], FLIGHT_TIME_SUMMARY_ROWS]);
    expect(text).not.toMatch(/日光節約時間差約 1 小時/);
    expect(text).not.toMatch(/短 1–2 小時/);
    expect(text).not.toMatch(/每週 5 班/);
  });
});
