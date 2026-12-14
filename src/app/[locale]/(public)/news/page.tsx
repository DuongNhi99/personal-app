import { ShieldCheck } from "lucide-react";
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
  const t = await getTranslations("news");
  return (
    <>
      <PageHeader eyebrow={t("eyebrow")} title={t("title")} description={t("description")} />
      <div className="container-page">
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

  const browsing = !hasActiveFilters(filters) && (filters.page ?? 1) === 1;
  const featured = browsing ? news.filter((item) => item.isFeatured).slice(0, 1) : [];
  const pool = news.filter((item) => !featured.includes(item));
  const filtered = filterItems(pool, filters);
  const { items, page, pageCount, total } = paginate(filtered, filters.page ?? 1, PAGE_SIZE);

  return (
    <div className="grid grid-cols-1 gap-12 lg:grid-cols-[minmax(0,1fr)_17rem] xl:gap-16">
      <div className="min-w-0 space-y-10">
        {featured.map((item) => (
          <section key={item.id} aria-labelledby="news-featured">
            <h2 id="news-featured" className="text-eyebrow mb-3">
              {t("featured")}
            </h2>
            <NewsCard item={item} layout="row" priority />
          </section>
        ))}

        <section aria-labelledby="news-list" className="space-y-5">
          <div className="flex items-baseline justify-between gap-3">
            <h2 id="news-list" className="text-lg font-semibold tracking-tight md:text-xl">
              {t("latest")}
            </h2>
            <p className="text-sm text-muted-foreground" role="status">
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
            <ul className="space-y-3 pt-1 md:space-y-4">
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
      </div>

      <aside aria-labelledby="news-policy" className="panel-muted h-fit space-y-4 p-5 text-sm lg:sticky lg:top-[calc(var(--header-height)+1.5rem)]">
        <h2 id="news-policy" className="flex items-center gap-2 font-semibold">
          <ShieldCheck className="size-4 text-primary" aria-hidden />
          {t("policy.title")}
        </h2>
        <dl className="space-y-3">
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
      </aside>
    </div>
  );
}
