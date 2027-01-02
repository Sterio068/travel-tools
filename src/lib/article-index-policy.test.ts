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

  it("shows an update date for every indexed article", () => {
    for (const slug of INDEXED_ARTICLE_SLUGS) {
      const meta = ARTICLES.find((a) => a.slug === slug)!;
      expect(meta.updatedAt ?? meta.publishedAt, slug).toMatch(/^\d{4}-\d{2}-\d{2}$/);
    }
  });

  it("does not start any article with its own H1 (the page template renders the title)", () => {
    for (const article of ARTICLES) {
      expect(readArticle(article.slug).startsWith("# "), article.slug).toBe(false);
    }
  });

  it("does not link indexed articles to noindex articles", () => {
    for (const slug of INDEXED_ARTICLE_SLUGS) {
      const targets = [...readArticle(slug).matchAll(/\]\(\/articles\/([a-z0-9-]+)/g)].map((m) => m[1]);
      for (const target of targets) expect(isArticleIndexable(target), `${slug} -> ${target}`).toBe(true);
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
