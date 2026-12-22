import { ExternalLink, Quote } from "lucide-react";
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { getTranslations } from "next-intl/server";
import { ArticleMeta } from "@/components/blog/article-meta";
import { PrevNext } from "@/components/blog/prev-next";
import { ShareButtons } from "@/components/blog/share-buttons";
import { NewsKindBadge } from "@/components/common/badges";
import { Breadcrumbs } from "@/components/common/breadcrumbs";
import { ContentCover } from "@/components/common/content-cover";
import { Markdown } from "@/components/common/markdown";
import { UntranslatedNotice } from "@/components/common/untranslated-notice";
import { NewsCard } from "@/components/news/news-card";
import { JsonLd, breadcrumbLd } from "@/components/seo/json-ld";
import { Link, redirect } from "@/i18n/navigation";
import type { Locale } from "@/i18n/routing";
import { findNews, getNews, neighbours, related } from "@/lib/data/content";
import { getSiteSettings } from "@/lib/data/settings";
import { detailMetadata } from "@/lib/detail-metadata";
import { slugParams } from "@/lib/static-params";
import { hostname } from "@/lib/utils/format";
import { absoluteUrl, contentPath } from "@/lib/utils/url";

export function generateStaticParams() {
  return slugParams("news");
}

export async function generateMetadata({ params }: PageProps<"/[locale]/news/[slug]">): Promise<Metadata> {
  const { locale, slug } = (await params) as { locale: Locale; slug: string };
  return detailMetadata("news", locale, await findNews(locale, slug));
}

export default async function NewsDetailPage({ params }: PageProps<"/[locale]/news/[slug]">) {
  const { locale, slug } = (await params) as { locale: Locale; slug: string };
  const result = await findNews(locale, slug);

  if (result.status === "not-found") notFound();
  if (result.status === "redirect") return redirect({ href: contentPath("news", result.slug), locale });
  if (result.status === "untranslated")
    return <UntranslatedNotice type="news" locale={locale} availableIn={result.availableIn} />;

  const item = result.item;
  const [t, tn, settings, all] = await Promise.all([
    getTranslations("news"),
    getTranslations("navigation"),
    getSiteSettings(),
    getNews(locale),
  ]);
  const { previous, next } = neighbours(item, all);
  const relatedNews = related(item, all);
  const url = absoluteUrl(locale, contentPath("news", item.slug));
  const external = item.kind !== "original" && item.sourceUrl;

  return (
    <>
      <JsonLd
        data={[
          {
            "@context": "https://schema.org",
            "@type": item.kind === "analysis" ? "AnalysisNewsArticle" : "NewsArticle",
            headline: item.title,
            description: item.excerpt,
            datePublished: item.publishedAt,
            dateModified: item.updatedAt,
            inLanguage: locale,
            url,
            image: item.coverUrl ?? undefined,
            author: { "@type": "Person", name: settings.profile.fullName },
            ...(external ? { isBasedOn: item.sourceUrl, citation: item.sourceUrl } : {}),
          },
          breadcrumbLd([
            { name: tn("home"), url: absoluteUrl(locale) },
            { name: tn("news"), url: absoluteUrl(locale, "/news") },
            { name: item.title, url },
          ]),
        ]}
      />
      <article className="container-page pt-6 pb-12 md:pt-10">
        <div className="mx-auto max-w-prose">
          <Breadcrumbs items={[{ label: tn("news"), href: "/news" }, { label: item.title }]} />
          <header className="animate-enter mt-10 md:mt-16">
            <div className="flex flex-wrap items-center gap-2">
              <NewsKindBadge kind={item.kind} />
              {item.category && (
                <Link
                  href={{ pathname: "/news", query: { category: item.category.slug } }}
                  className="text-kicker inline-flex min-h-9 items-center hover:text-primary"
                >
                  {item.category.name[locale]}
                </Link>
              )}
            </div>
            <h1 className="text-title mt-4">{item.title}</h1>
            <p className="mt-6 text-lg leading-relaxed text-muted-foreground md:text-[1.375rem] md:leading-relaxed">{item.excerpt}</p>
            <div className="mt-8 border-t-2 border-foreground pt-6">
              <ArticleMeta
                profile={settings.profile}
                locale={locale}
                publishedAt={item.publishedAt}
                updatedAt={item.updatedAt}
                readingMinutes={item.readingMinutes}
              />
            </div>
          </header>

          {external && (
            <aside aria-labelledby="news-source" className="stage dark mt-8 flex gap-4 rounded-3xl p-5 text-sm md:p-6">
              <Quote className="mt-0.5 size-5 shrink-0 text-brand-cyan" aria-hidden />
              <div className="min-w-0">
              <h2 id="news-source" className="font-semibold">
                {t(`sourceNotice.${item.kind as "curated" | "analysis"}`)}
              </h2>
              <p className="mt-1 text-muted-foreground">
                {t("sourceAttribution", { source: item.sourceName ?? hostname(item.sourceUrl!) })}
              </p>
              <a
                href={item.sourceUrl!}
                target="_blank"
                rel="noopener noreferrer"
                className="mt-3 inline-flex min-h-11 items-center gap-1.5 font-semibold text-brand-cyan hover:underline"
              >
                {t("readOriginal")}
                <ExternalLink className="size-4" aria-hidden />
                <span className="sr-only">{t("opensInNewTab")}</span>
              </a>
              </div>
            </aside>
          )}
        </div>

        {/* Always a cover: the upload, or the story's generated artwork. */}
        {(
          <ContentCover
            src={item.coverUrl}
            alt=""
            seed={item.id}
            type="news"
            categorySlug={item.category?.slug}
            priority
            sizes="(min-width: 1024px) 64rem, 100vw"
            className="reveal-art mx-auto mt-10 max-w-6xl rounded-3xl md:mt-14 md:aspect-[21/9] md:rounded-4xl"
          />
        )}

        <div className="mx-auto mt-10 max-w-prose md:mt-14">
          <Markdown source={item.content} />
          <div className="mt-8 border-t pt-6">
            <ShareButtons url={url} title={item.title} />
          </div>
          <div className="mt-10">
            <PrevNext type="news" previous={previous} next={next} />
          </div>
        </div>
      </article>

      {relatedNews.length > 0 && (
        <section aria-labelledby="related-news" className="reveal mt-8 border-t bg-card">
          <div className="container-page section-y">
            <h2 id="related-news" className="text-section mb-10 md:mb-14">
              {t("related")}
            </h2>
            <ul className="grid grid-cols-1 gap-x-8 gap-y-14 md:grid-cols-2 lg:grid-cols-3">
              {relatedNews.map((n) => (
                <li key={n.id}>
                  <NewsCard item={n} />
                </li>
              ))}
            </ul>
          </div>
        </section>
      )}
    </>
  );
}
