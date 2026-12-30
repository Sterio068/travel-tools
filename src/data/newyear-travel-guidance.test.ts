import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { getCountryByCode, getVisaLabel } from "./countries";
import { getCountryGuide } from "./country-guides";
import { TOOL_FAQS } from "./tool-faqs";
import { TOOL_PAGE_CONTENT } from "./tool-page-content";

const readArticle = (slug: string) =>
  readFileSync(new URL(`../content/articles/${slug}.mdx`, import.meta.url), "utf8");
const officialMDAC = "https://imigresen-online.imi.gov.my/mdac/main";
const officialEVA = "https://www.evaair.com/zh-tw/fly-prepare/baggage/additional-baggage-information/restrictions/";

describe("Malaysia arrival requirements", () => {
  it("preserves visa-free status and limited country detail while adding required free MDAC", () => {
    const malaysia = getCountryByCode("MY")!;
    expect(malaysia.visaRequired).toBe(false);
    expect(malaysia.visaFreeDays).toBe(30);
    expect(getVisaLabel(malaysia)).toBe("免簽 30 天");
    expect(getCountryGuide("MY")).toBeUndefined();
    expect(malaysia.entryRequirements).toContain("入境前 3 天內免費填寫 MDAC");
    expect(malaysia.entryRequirements).toContain("自動通關資格，也須填寫");
  });
  it("states the dated transition and non-mandatory app in visa FAQ", () => {
    const answer = TOOL_FAQS.visa.find(item => item.question.includes("MDAC"))?.answer ?? "";
    for (const text of ["2027/1/1", "NIISe", "MyNIISe App", "旅行資料", "健康申報", "不必下載 App"]) {
      expect(answer).toContain(text);
    }
  });
  it("links the visa overview row to the Malaysia detail and official free form", () => {
    const article = readArticle("taiwan-passport-visa-free");
    expect(article).toContain("[馬來西亞](/countries/my)");
    expect(article).toContain(officialMDAC);
    expect(article).not.toContain("| 馬來西亞 | 免簽 | 30 天 | — |");
  });
});

describe("power bank passenger guidance", () => {
  it("keeps 160 Wh inclusive only in legacy guidance", () => {
    const text = [
      readArticle("power-bank-flight-rules"),
      TOOL_PAGE_CONTENT["power-bank"].answer,
      TOOL_FAQS["power-bank"][0].answer,
      TOOL_FAQS.baggage.find(item => item.question === "行動電源可以託運嗎？")!.answer,
    ];
    for (const value of text) {
      expect(value).toContain("至 160 Wh（含）");
    }
  });
  it("names both onboard charging actions in the article and power bank FAQ", () => {
    for (const value of [readArticle("power-bank-flight-rules"), TOOL_FAQS["power-bank"].map(item => item.answer).join(" ")]) {
      expect(value).toContain("不要用行動電源替裝置充電");
      expect(value).toContain("不要替行動電源充電");
      expect(value).toContain("每人最多");
      expect(value).toContain("2 顆");
    }
    expect(readArticle("power-bank-flight-rules")).toContain(officialEVA);
  });
});
