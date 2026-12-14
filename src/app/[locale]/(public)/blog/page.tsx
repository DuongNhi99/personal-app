import type { Metadata } from "next";
import { getTranslations } from "next-intl/server";
import { Suspense } from "react";
import { ArticleCard } from "@/components/blog/article-card";
import { chipClass } from "@/components/common/chip";
import { EmptyState } from "@/components/common/empty-state";
import { ListFilters, ListFiltersFallback } from "@/components/common/list-filters";
import { CardGridSkeleton } from "@/components/common/list-skeleton";
import { PageHeader } from "@/components/common/page-header";
import { Pagination } from "@/components/common/pagination";
import { PAGE_SIZE, SORT_OPTIONS } from "@/constants/content";
import { Link } from "@/i18n/navigation";
import type { Locale } from "@/i18n/routing";
import { collectTags, filterItems, getArticles, getCategories, paginate } from "@/lib/data/content";
import { pageMetadata } from "@/lib/seo";
import { hasActiveFilters, readFilters } from "@/lib/utils/search-params";

export async function generateMetadata({ params }: PageProps<"/[locale]/blog">): Promise<Metadata> {
  const { locale } = (await params) as { locale: Locale };
  const t = await getTranslations({ locale, namespace: "blog" });
  return pageMetadata({ locale, title: t("title"), description: t("description"), pathFor: () => "/blog" });
}

export default async function BlogPage({ params, searchParams }: PageProps<"/[locale]/blog">) {
  const { locale } = (await params) as { locale: Locale };
  const t = await getTranslations("blog");
  return (
    <>
      <PageHeader eyebrow={t("eyebrow")} title={t("title")} description={t("description")} />
      <div className="container-page">
        <Suspense fallback={<CardGridSkeleton />}>
          <BlogResults locale={locale} searchParams={searchParams} />
        </Suspense>
      </div>
    </>
  );
}

async function BlogResults({ locale, searchParams }: { locale: Locale; searchParams: PageProps<"/[locale]/blog">["searchParams"] }) {
  const filters = readFilters(await searchParams);
  const [t, tc, articles, categories] = await Promise.all([
    getTranslations("blog"),
    getTranslations("common"),
    getArticles(locale),
    getCategories("article"),
  ]);

  const browsing = !hasActiveFilters(filters) && (filters.page ?? 1) === 1;
  const featured = browsing ? (articles.find((a) => a.isFeatured) ?? articles[0]) : undefined;
  const pool = featured ? articles.filter((a) => a.id !== featured.id) : articles;
  const filtered = filterItems(pool, filters);
  const { items, page, pageCount, total } = paginate(filtered, filters.page ?? 1, PAGE_SIZE);
  const popular = [...articles].sort((a, b) => b.viewCount - a.viewCount).slice(0, 5);
  const tags = collectTags(articles, 16);
  const usedCategories = categories.filter((c) => articles.some((a) => a.category?.id === c.id));

  return (
    <div className="space-y-10 md:space-y-14">
      {usedCategories.length > 0 && (
        <nav aria-labelledby="blog-categories" className="-mx-4 md:mx-0">
          <h2 id="blog-categories" className="sr-only">
            {t("categories")}
          </h2>
          <ul className="fade-x scrollbar-none flex gap-2 overflow-x-auto px-4 pb-1 md:flex-wrap md:overflow-visible md:px-0 md:[mask-image:none]">
            <li>
              <Link href="/blog" className={chipClass(!filters.category)} aria-current={!filters.category ? "page" : undefined}>
                {tc("filters.allCategories")}
              </Link>
            </li>
            {usedCategories.map((category) => {
              const active = filters.category === category.slug;
              return (
                <li key={category.id}>
                  <Link
                    href={{ pathname: "/blog", query: { category: category.slug } }}
                    className={chipClass(active)}
                    aria-current={active ? "page" : undefined}
                  >
                    {category.name[locale]}
                  </Link>
                </li>
              );
            })}
          </ul>
        </nav>
      )}

      {featured && (
        <section aria-labelledby="blog-featured">
          <h2 id="blog-featured" className="sr-only">
            {t("featured")}
          </h2>
          <ArticleCard article={featured} variant="featured" priority />
        </section>
      )}

      <div className="grid grid-cols-1 gap-12 lg:grid-cols-[minmax(0,1fr)_17rem] xl:gap-16">
        <section aria-labelledby="blog-latest" className="min-w-0 space-y-5">
          <div className="flex items-baseline justify-between gap-3">
            <h2 id="blog-latest" className="text-lg font-semibold tracking-tight md:text-xl">
              {hasActiveFilters(filters) ? t("results") : t("latest")}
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
                  name: "tag",
                  label: tc("filters.tag"),
                  allLabel: tc("filters.allTags"),
                  options: tags.map((tag) => ({ value: tag, label: `#${tag}` })),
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
            <ul className="grid grid-cols-1 gap-4 pt-1 md:grid-cols-2 lg:gap-5">
              {items.map((article) => (
                <li key={article.id}>
                  <ArticleCard article={article} />
                </li>
              ))}
            </ul>
          ) : (
            <EmptyState
              title={hasActiveFilters(filters) ? tc("noResults") : t("empty")}
              description={hasActiveFilters(filters) ? tc("noResultsHint") : undefined}
            />
          )}
          <Pagination page={page} pageCount={pageCount} pathname="/blog" query={filters.raw} />
        </section>

        <aside className="space-y-10 lg:pt-1" aria-label={t("sidebar")}>
          {popular.length > 0 && (
            <section aria-labelledby="blog-popular">
              <h2 id="blog-popular" className="text-sm font-semibold">
                {t("popular")}
              </h2>
              <ol className="mt-2 divide-y">
                {popular.map((article, index) => (
                  <li key={article.id}>
                    <ArticleCard article={article} variant="compact" index={index + 1} />
                  </li>
                ))}
              </ol>
            </section>
          )}
          {tags.length > 0 && (
            <section aria-labelledby="blog-tags">
              <h2 id="blog-tags" className="text-sm font-semibold">
                {t("tags")}
              </h2>
              <ul className="mt-3 flex flex-wrap gap-1.5">
                {tags.map((tag) => (
                  <li key={tag}>
                    <Link href={{ pathname: "/blog", query: { tag } }} className={chipClass(filters.tag === tag, "min-h-8 px-2.5 text-xs")}>
                      #{tag}
                    </Link>
                  </li>
                ))}
              </ul>
            </section>
          )}
        </aside>
      </div>
    </div>
  );
}
