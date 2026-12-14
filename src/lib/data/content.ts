import "server-only";

import type { Locale } from "@/i18n/routing";
import type {
  AlternateSlugs,
  ApplicationSummary,
  ArticleSummary,
  Category,
  CategoryType,
  ContentSummary,
  ContentType,
  NewsSummary,
  RawApplication,
  RawArticle,
  RawItem,
  RawNews,
  SlugLookup,
  Translation,
} from "@/types/content";
import { normalizeText } from "@/lib/utils/text";
import { loadApplications, loadArticles, loadBody, loadCategories, loadNews } from "./source";

// ---------------------------------------------------------------------------
// Localizing raw items
// ---------------------------------------------------------------------------

function publishedTranslations(raw: RawItem<unknown>): Translation[] {
  return raw.translations.filter((t) => t.isPublished && t.slug);
}

function alternatesOf(raw: RawItem<unknown>): AlternateSlugs {
  return Object.fromEntries(publishedTranslations(raw).map((t) => [t.locale, t.slug!]));
}

function base(
  raw: RawItem<{ id: string; cover_url: string | null; published_at: string | null; updated_at: string }>,
  t: Translation,
) {
  return {
    id: raw.shared.id,
    locale: t.locale,
    title: t.title,
    slug: t.slug!,
    excerpt: t.excerpt ?? "",
    seoTitle: t.seoTitle,
    seoDescription: t.seoDescription,
    coverUrl: t.coverUrl ?? raw.shared.cover_url,
    readingMinutes: t.readingMinutes,
    category: raw.category,
    publishedAt: raw.shared.published_at ?? raw.shared.updated_at,
    updatedAt: t.updatedAt > raw.shared.updated_at ? t.updatedAt : raw.shared.updated_at,
    alternates: alternatesOf(raw),
  };
}

function translationFor(raw: RawItem<unknown>, locale: Locale): Translation | undefined {
  return publishedTranslations(raw).find((t) => t.locale === locale);
}

function localizeApplication(raw: RawApplication, locale: Locale): ApplicationSummary | null {
  const t = translationFor(raw, locale);
  if (!t) return null;
  const s = raw.shared;
  return {
    ...base(raw, t),
    type: "application",
    iconUrl: s.icon_url,
    demoUrl: s.demo_url,
    githubUrl: s.github_url,
    isInternal: s.is_internal,
    technologies: s.technologies,
    devStatus: s.dev_status,
    isFeatured: s.is_featured,
    sortOrder: s.sort_order,
    features: t.features,
  };
}

function localizeArticle(raw: RawArticle, locale: Locale): ArticleSummary | null {
  const t = translationFor(raw, locale);
  if (!t) return null;
  return {
    ...base(raw, t),
    type: "article",
    tags: raw.shared.tags,
    isFeatured: raw.shared.is_featured,
    viewCount: raw.shared.view_count,
  };
}

function localizeNews(raw: RawNews, locale: Locale): NewsSummary | null {
  const t = translationFor(raw, locale);
  if (!t) return null;
  return {
    ...base(raw, t),
    type: "news",
    kind: raw.shared.kind,
    sourceName: raw.shared.source_name,
    sourceUrl: raw.shared.source_url,
    tags: raw.shared.tags,
    isFeatured: raw.shared.is_featured,
  };
}

const notNull = <T,>(value: T | null): value is T => value !== null;

// ---------------------------------------------------------------------------
// Lists
// ---------------------------------------------------------------------------

export async function getApplications(locale: Locale): Promise<ApplicationSummary[]> {
  const raw = await loadApplications();
  return raw
    .map((item) => localizeApplication(item, locale))
    .filter(notNull)
    .sort((a, b) => Number(b.isFeatured) - Number(a.isFeatured) || a.sortOrder - b.sortOrder || b.publishedAt.localeCompare(a.publishedAt));
}

export async function getArticles(locale: Locale): Promise<ArticleSummary[]> {
  const raw = await loadArticles();
  return raw.map((item) => localizeArticle(item, locale)).filter(notNull).sort(byNewest);
}

export async function getNews(locale: Locale): Promise<NewsSummary[]> {
  const raw = await loadNews();
  return raw.map((item) => localizeNews(item, locale)).filter(notNull).sort(byNewest);
}

export async function getCategories(type?: CategoryType): Promise<Category[]> {
  const all = await loadCategories();
  return type ? all.filter((category) => category.type === type) : all;
}

function byNewest(a: { publishedAt: string }, b: { publishedAt: string }) {
  return b.publishedAt.localeCompare(a.publishedAt);
}

// ---------------------------------------------------------------------------
// Detail lookups
// ---------------------------------------------------------------------------

async function lookup<Raw extends RawItem<{ id: string }>, Summary extends ContentSummary>(
  type: ContentType,
  items: Raw[],
  localize: (raw: Raw, locale: Locale) => Summary | null,
  locale: Locale,
  slug: string,
): Promise<SlugLookup<Summary>> {
  const decoded = safeDecode(slug);
  const owner = items.find((raw) => publishedTranslations(raw).some((t) => t.slug === decoded));
  if (!owner) return { status: "not-found" };

  const own = translationFor(owner, locale);
  if (own && own.slug !== decoded) return { status: "redirect", slug: own.slug! };
  if (!own) {
    const other = publishedTranslations(owner)[0]!;
    return { status: "untranslated", availableIn: alternatesOf(owner), title: other.title };
  }

  const summary = localize(owner, locale)!;
  const content = await loadBody(type, owner.shared.id, locale);
  return { status: "found", item: { ...summary, content } };
}

function safeDecode(value: string): string {
  try {
    return decodeURIComponent(value);
  } catch {
    return value;
  }
}

export async function findApplication(locale: Locale, slug: string) {
  return lookup("application", await loadApplications(), localizeApplication, locale, slug);
}

export async function findArticle(locale: Locale, slug: string) {
  return lookup("article", await loadArticles(), localizeArticle, locale, slug);
}

export async function findNews(locale: Locale, slug: string) {
  return lookup("news", await loadNews(), localizeNews, locale, slug);
}

/** Every slug, per locale — for generateStaticParams and the sitemap. */
export async function allSlugs(type: ContentType): Promise<{ locale: Locale; slug: string; alternates: AlternateSlugs; updatedAt: string }[]> {
  const raw: RawItem<{ updated_at: string }>[] =
    type === "application" ? await loadApplications() : type === "article" ? await loadArticles() : await loadNews();
  return raw.flatMap((item) =>
    publishedTranslations(item).map((t) => ({
      locale: t.locale,
      slug: t.slug!,
      alternates: alternatesOf(item),
      updatedAt: t.updatedAt > item.shared.updated_at ? t.updatedAt : item.shared.updated_at,
    })),
  );
}

// ---------------------------------------------------------------------------
// Related content, neighbours
// ---------------------------------------------------------------------------

function overlap(a: string[], b: string[]): number {
  const set = new Set(a.map((tag) => tag.toLowerCase()));
  return b.filter((tag) => set.has(tag.toLowerCase())).length;
}

/** Same category scores most, then shared tags/technologies; newest breaks ties. */
export function related<T extends ContentSummary>(current: T, pool: T[], limit = 3): T[] {
  const keywords = (item: ContentSummary) => (item.type === "application" ? item.technologies : item.tags);
  return pool
    .filter((item) => item.id !== current.id)
    .map((item) => ({
      item,
      score: (item.category && item.category.id === current.category?.id ? 3 : 0) + overlap(keywords(current), keywords(item)),
    }))
    .filter(({ score }) => score > 0)
    .sort((a, b) => b.score - a.score || b.item.publishedAt.localeCompare(a.item.publishedAt))
    .slice(0, limit)
    .map(({ item }) => item);
}

/** Older and newer neighbour in a newest-first list. */
export function neighbours<T extends { id: string }>(current: T, list: T[]): { previous: T | null; next: T | null } {
  const index = list.findIndex((item) => item.id === current.id);
  if (index === -1) return { previous: null, next: null };
  return { previous: list[index + 1] ?? null, next: list[index - 1] ?? null };
}

// ---------------------------------------------------------------------------
// Filtering and search
// ---------------------------------------------------------------------------

export const normalizeForSearch = normalizeText;

function haystack(item: ContentSummary): string {
  const extra = item.type === "application" ? item.technologies : item.tags;
  return normalizeForSearch(
    [item.title, item.excerpt, item.category?.name.vi, item.category?.name.en, ...extra].filter(Boolean).join(" "),
  );
}

export function matchesQuery(item: ContentSummary, query: string): boolean {
  const terms = normalizeForSearch(query).split(/\s+/).filter(Boolean);
  if (terms.length === 0) return true;
  const text = haystack(item);
  return terms.every((term) => text.includes(term));
}

export interface ListFilters {
  q?: string;
  category?: string;
  tag?: string;
  status?: string;
  kind?: string;
  sort?: string;
  page?: number;
}

export interface Paginated<T> {
  items: T[];
  total: number;
  page: number;
  pageCount: number;
}

export function filterItems<T extends ContentSummary>(items: T[], filters: ListFilters): T[] {
  let result = items.filter((item) => {
    if (filters.q && !matchesQuery(item, filters.q)) return false;
    if (filters.category && item.category?.slug !== filters.category) return false;
    if (filters.tag && (item.type === "application" || !item.tags.some((tag) => tag.toLowerCase() === filters.tag!.toLowerCase())))
      return false;
    if (filters.status && (item.type !== "application" || item.devStatus !== filters.status)) return false;
    if (filters.kind && (item.type !== "news" || item.kind !== filters.kind)) return false;
    return true;
  });

  if (filters.sort === "oldest") result = [...result].sort((a, b) => a.publishedAt.localeCompare(b.publishedAt));
  else if (filters.sort === "featured")
    result = [...result].sort(
      (a, b) => Number(isFeatured(b)) - Number(isFeatured(a)) || b.publishedAt.localeCompare(a.publishedAt),
    );
  else if (filters.sort === "newest") result = [...result].sort(byNewest);

  return result;
}

function isFeatured(item: ContentSummary): boolean {
  return item.isFeatured;
}

export function paginate<T>(items: T[], page: number, pageSize: number): Paginated<T> {
  const pageCount = Math.max(1, Math.ceil(items.length / pageSize));
  const current = Math.min(Math.max(1, Math.floor(page) || 1), pageCount);
  return {
    items: items.slice((current - 1) * pageSize, current * pageSize),
    total: items.length,
    page: current,
    pageCount,
  };
}

/** Distinct tags across a list, most used first. */
export function collectTags(items: { tags: string[] }[], limit = 20): string[] {
  const counts = new Map<string, number>();
  for (const item of items) for (const tag of item.tags) counts.set(tag, (counts.get(tag) ?? 0) + 1);
  return [...counts.entries()]
    .sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0]))
    .slice(0, limit)
    .map(([tag]) => tag);
}

export interface SearchResult {
  type: ContentType;
  title: string;
  excerpt: string;
  slug: string;
  category: string | null;
}

export async function searchAll(locale: Locale, query: string, limit = 12): Promise<SearchResult[]> {
  if (!normalizeForSearch(query)) return [];
  const [apps, articles, news] = await Promise.all([getApplications(locale), getArticles(locale), getNews(locale)]);
  const toResult = (item: ContentSummary): SearchResult => ({
    type: item.type,
    title: item.title,
    excerpt: item.excerpt,
    slug: item.slug,
    category: item.category?.name[locale] ?? null,
  });
  return [...apps, ...articles, ...news]
    .filter((item) => matchesQuery(item, query))
    .slice(0, limit)
    .map(toResult);
}
