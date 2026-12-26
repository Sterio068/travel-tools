import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { getCountryGuide } from "./country-guides";

const BOCA_DIALING_TABLE = "https://www.boca.gov.tw/cp-87-2121-7a5da-1.html";

describe("overseas emergency assistance dialing guidance", () => {
  it.each([
    ["JP", "警察 110；消防、救護車 119。"],
    ["KR", "警察 112；消防、救護車 119。"],
    ["TH", "警察 191；緊急醫療 1669；觀光警察 1155。"],
    ["SG", "警察 999；消防、救護車 995。"],
    ["HK", "警察、消防、救護車同一個號碼：999。"],
  ])("%s preserves local emergency services and links to dialing conditions", (code, localEmergency) => {
    const guide = getCountryGuide(code)!;
    expect(guide.emergency[0]).toBe(localEmergency);
    const emergency = guide.emergency.join(" ");
    expect(emergency).toContain("+886-800-085-095（需自付國際電話費）");
    expect(emergency).toContain("無法聯繫駐外館處");
    expect(emergency).toContain("國際冠碼、電信商及通話條件");
    expect(emergency).toContain("漫遊費");
    expect(emergency).not.toContain("800-0885-0885");
    expect(guide.sources.some((source) => source.href === BOCA_DIALING_TABLE)).toBe(true);
  });

  it("keeps Vietnam outside the global toll-free dialing area", () => {
    const guide = getCountryGuide("VN")!;
    expect(guide.emergency.join(" ")).toContain("越南不在外交部全球免付費專線的可撥打地區內");
    expect(guide.emergency.join(" ")).toContain("+886-800-085-095（需自付國際電話費）");
  });

  it("gives the standalone Korea article the same safe fallback and official dialing instructions", () => {
    const mdx = readFileSync(
      new URL("../content/articles/korea-entry-requirements.mdx", import.meta.url),
      "utf8",
    );
    expect(mdx).toContain("警察 112；消防、救護車 119。");
    expect(mdx).toContain("+886-800-085-095（需自付國際電話費）");
    expect(mdx).toContain("無法聯繫駐外館處");
    expect(mdx).toContain(`[領事事務局官方撥號表](${BOCA_DIALING_TABLE})`);
    expect(mdx).toContain("南韓國際冠碼、電信商及通話條件");
    expect(mdx).not.toContain("800-0885-0885");
  });
});
