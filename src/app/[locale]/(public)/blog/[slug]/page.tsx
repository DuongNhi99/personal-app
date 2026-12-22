import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { getTranslations } from "next-intl/server";
import { ArticleCard } from "@/components/blog/article-card";
import { ArticleMeta } from "@/components/blog/article-meta";
import { PrevNext } from "@/components/blog/prev-next";
import { ReadingProgress } from "@/components/blog/reading-progress";
import { ShareButtons } from "@/components/blog/share-buttons";
import { TableOfContents } from "@/components/blog/table-of-contents";
import { ViewTracker } from "@/components/blog/view-tracker";
import { Breadcrumbs } from "@/components/common/breadcrumbs";
import { chipClass } from "@/components/common/chip";
import { ContentCover } from "@/components/common/content-cover";
import { Markdown } from "@/components/common/markdown";
import { UntranslatedNotice } from "@/components/common/untranslated-notice";
import { JsonLd, breadcrumbLd } from "@/components/seo/json-ld";
import { Link, redirect } from "@/i18n/navigation";
import type { Locale } from "@/i18n/routing";
import { findArticle, getArticles, neighbours, related } from "@/lib/data/content";
import { getSiteSettings } from "@/lib/data/settings";
import { detailMetadata } from "@/lib/detail-metadata";
import { slugParams } from "@/lib/static-params";
import { extractToc } from "@/lib/utils/toc";
import { absoluteUrl, contentPath } from "@/lib/utils/url";
import { toneClass } from "@/lib/tone";

export function generateStaticParams() {
  return slugParams("article");
}

export async function generateMetadata({ params }: PageProps<"/[locale]/blog/[slug]">): Promise<Metadata> {
  const { locale, slug } = (await params) as { locale: Locale; slug: string };
  return detailMetadata("article", locale, await findArticle(locale, slug));
}

export default async function ArticlePage({ params }: PageProps<"/[locale]/blog/[slug]">) {
  const { locale, slug } = (await params) as { locale: Locale; slug: string };
  const result = await findArticle(locale, slug);

  if (result.status === "not-found") notFound();
  if (result.status === "redirect") return redirect({ href: contentPath("article", result.slug), locale });
  if (result.status === "untranslated")
    return <UntranslatedNotice type="article" locale={locale} availableIn={result.availableIn} />;

  const article = result.item;
  const [t, tn, settings, all] = await Promise.all([
    getTranslations("blog"),
    getTranslations("navigation"),
    getSiteSettings(),
    getArticles(locale),
  ]);
  const toc = extractToc(article.content);
  const { previous, next } = neighbours(article, all);
  const relatedArticles = related(article, all);
  const url = absoluteUrl(locale, contentPath("article", article.slug));
  const category = article.category?.name[locale];

  return (
    <>
      <ReadingProgress />
      <ViewTracker articleId={article.id} />
      <JsonLd
        data={[
          {
            "@context": "https://schema.org",
            "@type": "BlogPosting",
            headline: article.title,
            description: article.excerpt,
            datePublished: article.publishedAt,
            dateModified: article.updatedAt,
            inLanguage: locale,
            mainEntityOfPage: url,
            url,
            image: article.coverUrl ?? undefined,
            keywords: article.tags.join(", "),
            articleSection: category,
            author: { "@type": "Person", name: settings.profile.fullName, url: absoluteUrl(locale, "/about") },
            publisher: { "@type": "Person", name: settings.profile.fullName },
          },
          breadcrumbLd([
            { name: tn("home"), url: absoluteUrl(locale) },
            { name: tn("blog"), url: absoluteUrl(locale, "/blog") },
            { name: article.title, url },
          ]),
        ]}
      />

      <article className="container-page pt-6 pb-12 md:pt-10">
        <div className="mx-auto max-w-prose lg:max-w-none">
          <div className="mx-auto max-w-prose">
            <Breadcrumbs items={[{ label: tn("blog"), href: "/blog" }, { label: article.title }]} />
          </div>

          <header className={`animate-enter mx-auto mt-10 max-w-prose md:mt-16 ${toneClass(article.id)}`}>
            {article.category && (
              <Link
                href={{ pathname: "/blog", query: { category: article.category.slug } }}
                className="text-kicker inline-flex min-h-9 items-center gap-2.5 hover:text-primary"
              >
                <span aria-hidden className="h-0.5 w-6 rounded-full bg-tone" />
                {category}
              </Link>
            )}
            <h1 className="text-title mt-3">{article.title}</h1>
            <p className="mt-6 text-lg leading-relaxed text-muted-foreground md:text-[1.375rem] md:leading-relaxed">{article.excerpt}</p>
            <div className="mt-8 border-t-2 border-foreground pt-6">
              <ArticleMeta
                profile={settings.profile}
                locale={locale}
                publishedAt={article.publishedAt}
                updatedAt={article.updatedAt}
                readingMinutes={article.readingMinutes}
              />
            </div>
          </header>

          {/* Always a cover: the upload, or the article's generated artwork. */}
          {(
            <ContentCover
              src={article.coverUrl}
              alt=""
              seed={article.id}
              type="article"
              categorySlug={article.category?.slug}
              priority
              sizes="(min-width: 1024px) 64rem, 100vw"
              className="reveal-art mx-auto mt-10 max-w-6xl rounded-3xl md:mt-14 md:aspect-[21/9] md:rounded-4xl"
            />
          )}

          <div className="mt-10 md:mt-14 lg:grid lg:grid-cols-[minmax(0,1fr)_15rem] lg:gap-10 2xl:grid-cols-[15rem_minmax(0,1fr)_15rem]">
            <div aria-hidden className="hidden 2xl:block" />
            <div className="mx-auto w-full max-w-prose min-w-0">
              <div className="mb-8 lg:hidden">
                <TableOfContents items={toc} variant="inline" />
              </div>
              <Markdown source={article.content} />

              {article.tags.length > 0 && (
                <ul className="mt-12 flex flex-wrap gap-2" aria-label={t("tags")}>
                  {article.tags.map((tag) => (
                    <li key={tag}>
                      <Link href={{ pathname: "/blog", query: { tag } }} className={chipClass(false)}>
                        #{tag}
                      </Link>
                    </li>
                  ))}
                </ul>
              )}

              <div className="mt-8 border-t pt-6">
                <ShareButtons url={url} title={article.title} />
              </div>

              <div className="mt-10">
                <PrevNext type="article" previous={previous} next={next} />
              </div>
            </div>

            <aside className="hidden lg:block">
              <div className="sticky top-[calc(var(--header-height)+2rem)] max-h-[calc(100dvh-var(--header-height)-4rem)] overflow-y-auto">
                <TableOfContents items={toc} variant="sidebar" />
              </div>
            </aside>
          </div>
        </div>
      </article>

      {relatedArticles.length > 0 && (
        <section aria-labelledby="related-articles" className="reveal mt-8 border-t bg-card">
          <div className="container-page section-y">
            <h2 id="related-articles" className="text-section mb-10 md:mb-14">
              {t("related")}
            </h2>
            <ul className="grid grid-cols-1 gap-x-8 gap-y-14 md:grid-cols-2 lg:grid-cols-3">
              {relatedArticles.map((item) => (
                <li key={item.id}>
                  <ArticleCard article={item} />
                </li>
              ))}
            </ul>
          </div>
        </section>
      )}
    </>
  );
}
