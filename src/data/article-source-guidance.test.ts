import { describe, expect, it } from "vitest";
import { getArticleSourceGuide } from "./article-source-guidance";
import type { ArticleCategory } from "@/types";

const CATEGORIES: ArticleCategory[] = [
  "currency",
  "visa",
  "packing",
  "transport",
  "insurance",
  "budget",
  "destination",
  "tips",
  "safety",
  "tech",
];

describe("article source guidance", () => {
  it("provides a source path and limitation for every article category", () => {
    for (const category of CATEGORIES) {
      const guide = getArticleSourceGuide(category);
      expect(guide.summary.length, category).toBeGreaterThan(20);
      expect(guide.links.length, category).toBeGreaterThan(0);
      expect(guide.links.every((source) => source.href.startsWith("https://")), category).toBe(true);
      expect(guide.limitation.length, category).toBeGreaterThan(20);
    }
  });
});
