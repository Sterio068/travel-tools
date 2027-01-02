import { readdirSync, existsSync } from "node:fs";
import path from "node:path";
import { describe, expect, it } from "vitest";
import { TOPIC_CLUSTERS } from "@/data/topic-clusters";
import { COUNTRY_GUIDES } from "@/data/country-guides";
import { ARTICLES } from "@/lib/articles";
import {
  AD_STATIC_PATHS,
  AD_TOOL_SLUGS,
  AD_TOPIC_SLUGS,
  INDEXED_ARTICLE_SLUGS,
  INDEXED_COUNTRY_CODES,
  isAdEligiblePath,
} from "./index-policy";

const APP_DIR = path.join(process.cwd(), "src/app");

describe("ad eligibility follows the index policy", () => {
  it("keeps the country list in sync with the checked country guides", () => {
    expect([...INDEXED_COUNTRY_CODES].sort()).toEqual(Object.keys(COUNTRY_GUIDES).sort());
  });

  it("only lists articles that exist", () => {
    const slugs = new Set(ARTICLES.map((a) => a.slug));
    for (const slug of INDEXED_ARTICLE_SLUGS) expect(slugs.has(slug)).toBe(true);
  });

  it("allows ads on indexed articles and blocks them on noindex articles", () => {
    for (const a of ARTICLES) {
      expect(isAdEligiblePath(`/articles/${a.slug}`)).toBe(INDEXED_ARTICLE_SLUGS.has(a.slug));
    }
    expect(isAdEligiblePath("/articles/does-not-exist")).toBe(false);
  });

  it("blocks ads on unchecked country pages", () => {
    expect(isAdEligiblePath("/countries/jp")).toBe(true);
    expect(isAdEligiblePath("/countries/jp/")).toBe(true);
    expect(isAdEligiblePath("/countries/fr")).toBe(false);
    expect(isAdEligiblePath("/countries/%E0%A4%A")).toBe(false);
  });

  it("allows ads on tool and list pages", () => {
    for (const path of ["/", "/tools/tax-refund", "/articles", "/countries"]) {
      expect(isAdEligiblePath(path)).toBe(true);
    }
    expect(isAdEligiblePath(null)).toBe(false);
  });

  it("keeps the tool and topic lists in sync with the real routes", () => {
    const toolDirs = readdirSync(path.join(APP_DIR, "tools"), { withFileTypes: true })
      .filter((d) => d.isDirectory() && existsSync(path.join(APP_DIR, "tools", d.name, "page.tsx")))
      .map((d) => d.name)
      .sort();
    expect([...AD_TOOL_SLUGS].sort()).toEqual(toolDirs);
    expect([...AD_TOPIC_SLUGS].sort()).toEqual(TOPIC_CLUSTERS.map((t) => t.slug).sort());
    for (const p of AD_STATIC_PATHS) {
      expect(existsSync(path.join(APP_DIR, p, "page.tsx")), p || "/").toBe(true);
    }
  });

  it("blocks ads on URLs that do not exist (404 pages)", () => {
    for (const p of ["/nope", "/tools/nope", "/topics/nope", "/articles/a/b", "/about/x"]) {
      expect(isAdEligiblePath(p), p).toBe(false);
    }
  });
});
