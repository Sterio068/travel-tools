import { readFileSync } from "node:fs";
import path from "node:path";
import { describe, expect, it } from "vitest";
import sitemap from "@/app/sitemap";
import {
  ARTICLES,
  INDEXED_ARTICLE_SLUGS,
  getAllArticles,
  getRelatedArticles,
  isArticleIndexable,
} from "@/lib/articles";
import { getSearchIndex } from "@/lib/search-index";

function readArticle(slug: string): string {
  return readFileSync(path.join(process.cwd(), "src/content/articles", `${slug}.mdx`), "utf8");
}

describe("article index policy", () => {
  it("only lists slugs that exist", () => {
    const slugs = new Set(ARTICLES.map((a) => a.slug));
    for (const slug of INDEXED_ARTICLE_SLUGS) {
      expect(slugs.has(slug), slug).toBe(true);
    }
  });

  it("requires at least one external source link in every indexed article", () => {
    for (const slug of INDEXED_ARTICLE_SLUGS) {
      const links = readArticle(slug).match(/\]\(https:\/\/[^)]+\)/g) ?? [];
      expect(links.length, slug).toBeGreaterThan(0);
    }
  });

  it("keeps unreviewed articles out of the sitemap, lists and search", () => {
    const urls = sitemap().map((entry) => entry.url);
    const listed = new Set(getAllArticles().map((a) => a.slug));
    const searchHrefs = new Set(getSearchIndex().map((item) => item.href));
    for (const article of ARTICLES) {
      const inSitemap = urls.some((url) => url.endsWith(`/articles/${article.slug}`));
      expect(inSitemap, article.slug).toBe(isArticleIndexable(article.slug));
      expect(listed.has(article.slug), article.slug).toBe(isArticleIndexable(article.slug));
      expect(searchHrefs.has(`/articles/${article.slug}`), article.slug).toBe(
        isArticleIndexable(article.slug),
      );
    }
  });

  it("only recommends indexed articles as related reading", () => {
    for (const article of ARTICLES) {
      for (const related of getRelatedArticles(article.slug, 10)) {
        expect(isArticleIndexable(related.slug), related.slug).toBe(true);
      }
    }
  });
});
