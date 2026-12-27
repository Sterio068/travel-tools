import { readFileSync } from "node:fs";
import path from "node:path";
import { describe, expect, it } from "vitest";

const guide = readFileSync(path.join(process.cwd(), "src/content/articles/visit-japan-web-guide.mdx"), "utf8");

describe("Visit Japan Web 教學的 QR Code 流程", () => {
  it("入境審查與海關共用一組 QR Code", () => {
    expect(guide).toContain("**一組 QR Code**");
    expect(guide).not.toContain("黃色畫面");
  });

  it("電子閘門用臉部辨識，QR Code 在申報終端機掃描", () => {
    expect(guide).toContain("海關電子申報終端機");
    expect(guide).toContain("用臉部辨識直接通過，不用再掃一次 QR Code");
    expect(guide).not.toContain("海關出口");
  });
});
