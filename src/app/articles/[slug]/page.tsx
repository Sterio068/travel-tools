import { notFound } from "next/navigation";
import { Breadcrumb } from "@/components/layout/Breadcrumb";
import { AdBanner } from "@/components/ads/AdBanner";
import { JsonLd } from "@/components/seo/JsonLd";
import { ShareButtons } from "@/components/share/ShareButtons";
import { ArticleToolCards } from "@/components/articles/ArticleToolCards";
import { ARTICLES, CATEGORY_LABELS, CATEGORY_COLORS, getRelatedArticles, isArticleIndexable } from "@/lib/articles";
import { getArticleToolRecommendations } from "@/lib/article-tool-recommendations";
import { buildPageMetadata, articleSchema, SITE_URL } from "@/lib/seo";
import { getArticleSourceGuide } from "@/data/article-source-guidance";
import Link from "next/link";

export function generateStaticParams() {
  return ARTICLES.map((a) => ({ slug: a.slug }));
}

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const article = ARTICLES.find((a) => a.slug === slug);
  if (!article) return {};
  const metadata = buildPageMetadata({
    title: article.title,
    description: article.description,
    keywords: article.keywords,
    path: `/articles/${slug}`,
  });
  // 尚未逐項查核來源的文章不收錄
  return isArticleIndexable(slug) ? metadata : { ...metadata, robots: { index: false, follow: true } };
}

export default async function ArticlePage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const article = ARTICLES.find((a) => a.slug === slug);
  if (!article) notFound();

  const related = getRelatedArticles(slug, 3);
  const toolRecommendations = getArticleToolRecommendations(article);
  const sourceGuide = getArticleSourceGuide(article.category);
  const indexable = isArticleIndexable(slug);
  const articleUrl = `${SITE_URL}/articles/${slug}`;

  let Content;
  try {
    Content = (await import(`@/content/articles/${slug}.mdx`)).default;
  } catch {
    notFound();
  }

  return (
    <div className="mx-auto w-full max-w-4xl px-4 sm:px-6 lg:px-8 py-8 md:py-12">
      <JsonLd
        data={articleSchema({
          title: article.title,
          description: article.description,
          path: `/articles/${slug}`,
          publishedAt: article.publishedAt,
          updatedAt: article.updatedAt,
        })}
      />
      <Breadcrumb items={[
        { label: "首頁", href: "/" },
        { label: "旅遊攻略", href: "/articles" },
        { label: article.title },
      ]} />

      <article>
        <header className="mb-8">
          <span className={`inline-block px-3 py-1 rounded-[20px] text-xs font-semibold mb-3 ${CATEGORY_COLORS[article.category]}`}>
            {CATEGORY_LABELS[article.category]}
          </span>
          <h1 className="text-3xl md:text-4xl font-extrabold text-brand-900 mb-3 leading-tight">
            {article.title}
          </h1>
          <div className="flex items-center gap-4 text-sm text-slate-500">
            <span>維護：SterioCheng</span>
            <span>發布 {article.publishedAt}</span>
            {article.updatedAt && article.updatedAt !== article.publishedAt && (
              <span>更新 {article.updatedAt}</span>
            )}
            <span>{article.readingMinutes} 分鐘閱讀</span>
          </div>
        </header>

        {!indexable && (
          <p className="mb-6 rounded-[8px] border border-gold-100 bg-gold-50 px-4 py-3 text-sm leading-7 text-brand-800">
            本文是本站整理的一般參考，文中的價格與數字為估算值，未逐項附上官方來源（最後更新 {article.updatedAt || article.publishedAt}）。出發前請以官方公告和業者當下的報價為準。
          </p>
        )}

        <div className="prose-travel">
          <Content />
        </div>

        <section
          aria-labelledby="article-source-guide"
          className="mt-10 rounded-[8px] border border-brand-100 bg-[var(--color-surface-card)] p-5 md:p-6"
        >
          <h2 id="article-source-guide" className="text-xl font-bold text-brand-900">
            資料依據與使用限制
          </h2>
          <p className="mt-3 text-sm leading-7 text-brand-700">{sourceGuide.summary}</p>
          <ul className="mt-4 space-y-2 text-sm text-brand-700">
            {sourceGuide.links.map((source) => (
              <li key={source.href}>
                <a
                  href={source.href}
                  target="_blank"
                  rel="noreferrer"
                  className="font-semibold text-brand-600 underline underline-offset-2 hover:text-brand-800"
                >
                  {source.label}
                </a>
              </li>
            ))}
          </ul>
          <p className="mt-4 border-t border-brand-100 pt-4 text-sm leading-7 text-slate-600">
            {sourceGuide.limitation} 詳細編輯原則請參考 <Link href="/editorial-policy" className="font-semibold text-brand-600 underline underline-offset-2">編輯政策</Link>。
          </p>
        </section>

        <ShareButtons title={article.title} url={articleUrl} />
      </article>

      <ArticleToolCards recommendations={toolRecommendations} />

      {indexable && <AdBanner slot="article-bottom" />}

      {related.length > 0 && (
        <section className="mt-12">
          <h2 className="text-xl font-bold text-brand-900 mb-4">相關文章</h2>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {related.map((r) => (
              <Link
                key={r.slug}
                href={`/articles/${r.slug}`}
                className="rounded-[8px] border border-brand-100 bg-[var(--color-surface-card)] p-4 transition-colors hover:border-brand-300 hover:bg-brand-50/40 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-500 focus-visible:ring-offset-2"
              >
                <h3 className="font-bold text-brand-900 text-sm line-clamp-2">{r.title}</h3>
                <p className="text-xs text-slate-500 mt-1">{r.readingMinutes} 分鐘閱讀</p>
              </Link>
            ))}
          </div>
        </section>
      )}
    </div>
  );
}
