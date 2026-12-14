import type { Metadata } from "next";
import { getTranslations } from "next-intl/server";
import { Suspense } from "react";
import { AppCard } from "@/components/apps/app-card";
import { EmptyState } from "@/components/common/empty-state";
import { ListFilters, ListFiltersFallback } from "@/components/common/list-filters";
import { CardGridSkeleton } from "@/components/common/list-skeleton";
import { PageHeader } from "@/components/common/page-header";
import { Pagination } from "@/components/common/pagination";
import { APP_DEV_STATUSES, PAGE_SIZE, SORT_OPTIONS } from "@/constants/content";
import type { Locale } from "@/i18n/routing";
import { filterItems, getApplications, getCategories, paginate } from "@/lib/data/content";
import { pageMetadata } from "@/lib/seo";
import { hasActiveFilters, readFilters } from "@/lib/utils/search-params";

export async function generateMetadata({ params }: PageProps<"/[locale]/apps">): Promise<Metadata> {
  const { locale } = (await params) as { locale: Locale };
  const t = await getTranslations({ locale, namespace: "apps" });
  return pageMetadata({ locale, title: t("title"), description: t("description"), pathFor: () => "/apps" });
}

export default async function AppsPage({ params, searchParams }: PageProps<"/[locale]/apps">) {
  const { locale } = (await params) as { locale: Locale };
  const t = await getTranslations("apps");

  return (
    <>
      <PageHeader eyebrow={t("eyebrow")} title={t("title")} description={t("description")} />
      <div className="container-page">
        <Suspense fallback={<CardGridSkeleton />}>
          <AppsResults locale={locale} searchParams={searchParams} />
        </Suspense>
      </div>
    </>
  );
}

async function AppsResults({ locale, searchParams }: { locale: Locale; searchParams: PageProps<"/[locale]/apps">["searchParams"] }) {
  const filters = readFilters(await searchParams);
  const [t, tc, apps, categories] = await Promise.all([
    getTranslations("apps"),
    getTranslations("common"),
    getApplications(locale),
    getCategories("application"),
  ]);

  const filtered = filterItems(apps, filters);
  const { items, page, pageCount, total } = paginate(filtered, filters.page ?? 1, PAGE_SIZE);
  const featured = apps.filter((app) => app.isFeatured);
  const showFeatured = !hasActiveFilters(filters) && page === 1 && featured.length > 0;

  return (
    <div className="space-y-12 md:space-y-16">
      {showFeatured && (
        <section aria-labelledby="apps-featured">
          <h2 id="apps-featured" className="mb-5 text-lg font-semibold tracking-tight md:text-xl">
            {t("featuredTitle")}
          </h2>
          <ul className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3 lg:gap-5">
            {featured.slice(0, 3).map((app, index) => (
              <li key={app.id}>
                <AppCard app={app} variant="featured" priority={index === 0} />
              </li>
            ))}
          </ul>
        </section>
      )}

      <section aria-labelledby="apps-all" className="space-y-5">
        <div className="flex items-baseline justify-between gap-3">
          <h2 id="apps-all" className="text-lg font-semibold tracking-tight md:text-xl">
            {t("allTitle")}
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
                name: "status",
                label: tc("filters.status"),
                allLabel: tc("filters.allStatuses"),
                options: APP_DEV_STATUSES.map((s) => ({ value: s, label: t(`devStatus.${s}`) })),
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
          <ul className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3 lg:gap-5 2xl:grid-cols-4">
            {items.map((app) => (
              <li key={app.id}>
                <AppCard app={app} />
              </li>
            ))}
          </ul>
        ) : (
          <EmptyState
            title={hasActiveFilters(filters) ? tc("noResults") : t("empty")}
            description={hasActiveFilters(filters) ? tc("noResultsHint") : undefined}
          />
        )}
        <Pagination page={page} pageCount={pageCount} pathname="/apps" query={filters.raw} />
      </section>
    </div>
  );
}
