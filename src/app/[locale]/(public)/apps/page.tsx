import type { Metadata } from "next";
import { getFormatter, getTranslations } from "next-intl/server";
import { Suspense } from "react";
import { AppCard } from "@/components/apps/app-card";
import { AppIcon } from "@/components/apps/app-icon";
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
import type { ApplicationSummary } from "@/types/content";

export async function generateMetadata({ params }: PageProps<"/[locale]/apps">): Promise<Metadata> {
  const { locale } = (await params) as { locale: Locale };
  const t = await getTranslations({ locale, namespace: "apps" });
  return pageMetadata({ locale, title: t("title"), description: t("description"), pathFor: () => "/apps" });
}

/** Header figure: the library's icons fanned out in depth, and how many there are. */
async function LibraryFigure({ apps }: { apps: ApplicationSummary[] }) {
  const [t, format] = await Promise.all([getTranslations("apps"), getFormatter()]);
  const shown = apps.slice(0, 4);
  return (
    <div className="flex items-end gap-6 lg:flex-col lg:items-end">
      {shown.length > 0 && (
        <div aria-hidden className="flex pl-3 [perspective:40rem]">
          {shown.map((app, i) => (
            <span
              key={app.id}
              className="-ml-3 block transition-transform duration-500 ease-(--ease-soft) first:ml-0 hover:-translate-y-2"
              style={{ transform: `rotateY(-18deg) rotateZ(${(i - 1.5) * 5}deg) translateY(${Math.abs(i - 1.5) * 6}px)`, zIndex: 10 - i }}
            >
              <AppIcon name={app.title} src={app.iconUrl} seed={app.id} className="size-14 text-2xl ring-4 ring-ink md:size-20 md:text-3xl" />
            </span>
          ))}
        </div>
      )}
      <p className="lg:text-right">
        <span className="block font-display text-5xl leading-none font-extrabold tracking-tighter text-white tabular-nums md:text-7xl">
          {format.number(apps.length, { minimumIntegerDigits: 2 })}
        </span>
        <span className="text-kicker mt-2 block text-muted-foreground">{t("libraryMeta", { count: apps.length })}</span>
      </p>
    </div>
  );
}

export default async function AppsPage({ params, searchParams }: PageProps<"/[locale]/apps">) {
  const { locale } = (await params) as { locale: Locale };
  const [t, apps] = await Promise.all([getTranslations("apps"), getApplications(locale)]);

  return (
    <>
      <PageHeader
        variant="stage"
        index="01"
        eyebrow={t("eyebrow")}
        title={t("title")}
        description={t("description")}
        aside={<LibraryFigure apps={apps.filter((app) => app.isFeatured).concat(apps.filter((app) => !app.isFeatured))} />}
      />
      <div className="container-page pt-12 pb-20 md:pt-16 md:pb-28">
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

  // While browsing (no filters) the featured apps get their own spotlight on
  // page 1 and are left out of the full list on every page, so none shows twice.
  const browsing = !hasActiveFilters(filters);
  const featured = browsing ? apps.filter((app) => app.isFeatured).slice(0, 3) : [];
  const pool = featured.length > 0 ? apps.filter((app) => !featured.includes(app)) : apps;
  const filtered = filterItems(pool, filters);
  const { items, page, pageCount, total } = paginate(filtered, filters.page ?? 1, PAGE_SIZE);
  const showFeatured = page === 1 && featured.length > 0;
  const [lead, ...others] = featured;

  return (
    <div className="space-y-20 md:space-y-28">
      {showFeatured && (
        <section aria-labelledby="apps-featured" className="space-y-6 md:space-y-8">
          <h2 id="apps-featured" className="text-kicker flex items-center gap-4 text-muted-foreground">
            <span className="text-foreground">{t("spotlight")}</span>
            <span aria-hidden className="h-px flex-1 bg-border" />
          </h2>
          <AppCard app={lead} variant="spotlight" split priority />
          {others.length > 0 && (
            <ul className="grid grid-cols-1 gap-6 md:grid-cols-2 md:gap-8">
              {others.map((app) => (
                <li key={app.id}>
                  <AppCard app={app} variant="spotlight" />
                </li>
              ))}
            </ul>
          )}
        </section>
      )}

      <section aria-labelledby="apps-all" className="space-y-8">
        <div className="flex flex-wrap items-end justify-between gap-x-6 gap-y-2">
          <h2 id="apps-all" className="text-section">
            {t("allTitle")}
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
          <ul className="grid grid-cols-1 gap-x-8 gap-y-14 pt-4 md:grid-cols-2 lg:grid-cols-3">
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
