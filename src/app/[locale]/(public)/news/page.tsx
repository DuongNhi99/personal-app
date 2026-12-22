import { ChevronDown, ShieldCheck } from "lucide-react";
import type { Metadata } from "next";
import { getTranslations } from "next-intl/server";
import { Suspense } from "react";
import { NewsKindBadge } from "@/components/common/badges";
import { EmptyState } from "@/components/common/empty-state";
import { ListFilters, ListFiltersFallback } from "@/components/common/list-filters";
import { CardGridSkeleton } from "@/components/common/list-skeleton";
import { PageHeader } from "@/components/common/page-header";
import { Pagination } from "@/components/common/pagination";
import { NewsCard } from "@/components/news/news-card";
import { NEWS_KINDS, PAGE_SIZE, SORT_OPTIONS } from "@/constants/content";
import type { Locale } from "@/i18n/routing";
import { filterItems, getCategories, getNews, paginate } from "@/lib/data/content";
import { pageMetadata } from "@/lib/seo";
import { hasActiveFilters, readFilters } from "@/lib/utils/search-params";

export async function generateMetadata({ params }: PageProps<"/[locale]/news">): Promise<Metadata> {
  const { locale } = (await params) as { locale: Locale };
  const t = await getTranslations({ locale, namespace: "news" });
  return pageMetadata({ locale, title: t("title"), description: t("description"), pathFor: () => "/news" });
}

export default async function NewsPage({ params, searchParams }: PageProps<"/[locale]/news">) {
  const { locale } = (await params) as { locale: Locale };
  const [t, news] = await Promise.all([getTranslations("news"), getNews(locale)]);
  return (
    <>
      <PageHeader index="03" eyebrow={t("eyebrow")} title={t("title")} description={t("description")} meta={t("meta", { count: news.length })} />
      <div className="container-page pb-20 md:pb-28">
        <Suspense fallback={<CardGridSkeleton />}>
          <NewsResults locale={locale} searchParams={searchParams} />
        </Suspense>
      </div>
    </>
  );
}

async function NewsResults({ locale, searchParams }: { locale: Locale; searchParams: PageProps<"/[locale]/news">["searchParams"] }) {
  const filters = readFilters(await searchParams);
  const [t, tc, news, categories] = await Promise.all([
    getTranslations("news"),
    getTranslations("common"),
    getNews(locale),
    getCategories("news"),
  ]);

  // While browsing (no filters) the featured item sits above the list on
  // page 1 and is left out of the list on every page.
  const browsing = !hasActiveFilters(filters);
  const lead = browsing ? news.find((item) => item.isFeatured) : undefined;
  const pool = lead ? news.filter((item) => item !== lead) : news;
  const filtered = filterItems(pool, filters);
  const { items, page, pageCount, total } = paginate(filtered, filters.page ?? 1, PAGE_SIZE);
  const featured = page === 1 ? lead : undefined;

  return (
    <div className="max-w-5xl space-y-16 md:space-y-20">
      {featured && (
        <section aria-labelledby="news-featured">
          <h2 id="news-featured" className="text-kicker mb-6 flex items-center gap-4 text-muted-foreground">
            <span className="text-foreground">{t("featured")}</span>
            <span aria-hidden className="h-px flex-1 bg-border" />
          </h2>
          <NewsCard item={featured} layout="feature" priority />
        </section>
      )}

      <section aria-labelledby="news-list" className="space-y-8">
        <div className="flex items-baseline justify-between gap-3">
          <h2 id="news-list" className="text-section">
            {t("latest")}
          </h2>
          <p className="text-kicker whitespace-nowrap text-muted-foreground" role="status">
            {tc("resultsCount", { count: total })}
          </p>
        </div>
        <Suspense fallback={<ListFiltersFallback />}>
          <ListFilters
            searchPlaceholder={t("searchPlaceholder")}
            selects={[
              {
                name: "category",
                label: tc("filters.category"),
                allLabel: tc("filters.allCategories"),
                options: categories.map((c) => ({ value: c.slug, label: c.name[locale] })),
              },
              {
                name: "kind",
                label: t("kindLabel"),
                allLabel: t("allKinds"),
                options: NEWS_KINDS.map((kind) => ({ value: kind, label: t(`kind.${kind}`) })),
              },
              {
                name: "sort",
                label: tc("filters.sort"),
                allLabel: tc("filters.sortDefault"),
                options: SORT_OPTIONS.map((s) => ({ value: s, label: tc(`filters.sortOptions.${s}`) })),
              },
            ]}
          />
        </Suspense>
        {items.length > 0 ? (
          <ul className="divide-y border-t-2 border-foreground">
            {items.map((item) => (
              <li key={item.id}>
                <NewsCard item={item} layout="row" />
              </li>
            ))}
          </ul>
        ) : (
          <EmptyState
            title={hasActiveFilters(filters) ? tc("noResults") : t("empty")}
            description={hasActiveFilters(filters) ? tc("noResultsHint") : undefined}
          />
        )}
        <Pagination page={page} pageCount={pageCount} pathname="/news" query={filters.raw} />
      </section>

      {/* How items are labelled: available on request, not in the way. */}
      <details className="group rounded-3xl border bg-card text-sm">
        <summary className="flex min-h-14 cursor-pointer list-none items-center gap-2 px-6 font-semibold [&::-webkit-details-marker]:hidden">
          <ShieldCheck className="size-4 text-primary" aria-hidden />
          {t("policy.title")}
          <ChevronDown className="ml-auto size-4 text-muted-foreground transition-transform group-open:rotate-180" aria-hidden />
        </summary>
        <div className="space-y-4 px-6 pb-6">
          <dl className="grid gap-4 sm:grid-cols-3">
            {NEWS_KINDS.map((kind) => (
              <div key={kind}>
                <dt>
                  <NewsKindBadge kind={kind} />
                </dt>
                <dd className="mt-1.5 text-muted-foreground">{t(`kindDescription.${kind}`)}</dd>
              </div>
            ))}
          </dl>
          <p className="border-t pt-4 text-muted-foreground">{t("policy.attribution")}</p>
        </div>
      </details>
    </div>
  );
}
