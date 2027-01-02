import { describe, expect, it } from "vitest";
import { COUNTRY_GUIDES } from "@/data/country-guides";
import { ARTICLES } from "@/lib/articles";
import { INDEXED_ARTICLE_SLUGS, INDEXED_COUNTRY_CODES, isAdEligiblePath } from "./index-policy";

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
});
