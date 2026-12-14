import "server-only";

import { cacheLife, cacheTag } from "next/cache";
import { isSupabaseConfigured } from "@/lib/supabase/env";
import { createPublicClient } from "@/lib/supabase/public";
import { defaultCategories } from "@/constants/categories";
import type { Locale } from "@/i18n/routing";
import type { CategoryRow, TranslationRow } from "@/types/database";
import type {
  Category,
  ContentType,
  RawApplication,
  RawArticle,
  RawNews,
  Translation,
} from "@/types/content";
import { demoApplications, demoArticles, demoNews, demoBody } from "./demo";

/**
 * Cache tags. Admin Server Actions call `updateTag()` with these after every
 * write, so a published change shows up on the next request.
 */
export const TAGS = {
  application: "content:application",
  article: "content:article",
  news: "content:news",
  categories: "categories",
  settings: "settings",
} as const;

export const TABLE: Record<ContentType, "applications" | "articles" | "news"> = {
  application: "applications",
  article: "articles",
  news: "news",
};

/** Published content changes rarely; refresh in the background every 15 min. */
const CONTENT_LIFE = { stale: 300, revalidate: 900, expire: 86_400 };

export function mapCategory(row: CategoryRow): Category {
  return {
    id: row.id,
    type: row.type,
    slug: row.slug,
    name: { vi: row.name_vi, en: row.name_en },
    description: { vi: row.description_vi ?? "", en: row.description_en ?? "" },
    sortOrder: row.sort_order,
  };
}

export function mapTranslation(row: Omit<TranslationRow, "content"> & { content?: string | null }): Translation {
  return {
    locale: row.locale,
    title: row.title,
    slug: row.slug,
    excerpt: row.excerpt,
    content: row.content ?? null,
    features: row.features ?? [],
    seoTitle: row.seo_title,
    seoDescription: row.seo_description,
    coverUrl: row.cover_url,
    readingMinutes: row.reading_minutes,
    isPublished: row.is_published,
    updatedAt: row.updated_at,
  };
}

const demoCategoryList: Category[] = defaultCategories.map((seed, index) => ({
  id: `demo-${seed.type}-${seed.slug}`,
  type: seed.type,
  slug: seed.slug,
  name: seed.name,
  description: seed.description,
  sortOrder: index,
}));

export async function loadCategories(): Promise<Category[]> {
  "use cache";
  cacheTag(TAGS.categories);
  cacheLife(CONTENT_LIFE);

  if (!isSupabaseConfigured) return demoCategoryList;

  const { data, error } = await createPublicClient()
    .from("categories")
    .select("*")
    .order("sort_order")
    .order("name_en");
  if (error) throw new Error(`Could not load categories: ${error.message}`);
  return data.map(mapCategory);
}

/** Every translation column except the (large) body. */
const TRANSLATION_LIST_COLUMNS =
  "content_id, content_type, locale, title, slug, excerpt, features, seo_title, seo_description, cover_url, reading_minutes, is_published, updated_at, created_at, id";

async function loadFromSupabase(type: ContentType) {
  const supabase = createPublicClient();
  // RLS already limits both queries to what is live; the filters below just
  // make the intent explicit and keep the payload small.
  const [items, translations] = await Promise.all([
    supabase.from(TABLE[type]).select("*").eq("status", "published").order("published_at", { ascending: false }),
    supabase
      .from("content_translations")
      .select(TRANSLATION_LIST_COLUMNS)
      .eq("content_type", type)
      .eq("is_published", true),
  ]);
  if (items.error) throw new Error(`Could not load ${type} items: ${items.error.message}`);
  if (translations.error) throw new Error(`Could not load ${type} translations: ${translations.error.message}`);

  const byParent = new Map<string, Translation[]>();
  for (const row of translations.data) {
    const list = byParent.get(row.content_id) ?? [];
    list.push(mapTranslation(row as Omit<TranslationRow, "content">));
    byParent.set(row.content_id, list);
  }
  return { items: items.data, byParent };
}

function attach<Shared extends { id: string; category_id: string | null }>(
  items: Shared[],
  byParent: Map<string, Translation[]>,
  categories: Category[],
) {
  const categoryById = new Map(categories.map((category) => [category.id, category]));
  return items
    .map((shared) => ({
      shared,
      category: shared.category_id ? (categoryById.get(shared.category_id) ?? null) : null,
      translations: byParent.get(shared.id) ?? [],
    }))
    .filter((item) => item.translations.length > 0);
}

export async function loadApplications(): Promise<RawApplication[]> {
  "use cache";
  cacheTag(TAGS.application, TAGS.categories);
  cacheLife(CONTENT_LIFE);

  if (!isSupabaseConfigured) return demoApplications(demoCategoryList);
  const [{ items, byParent }, categories] = await Promise.all([loadFromSupabase("application"), loadCategories()]);
  return attach(items as RawApplication["shared"][], byParent, categories);
}

export async function loadArticles(): Promise<RawArticle[]> {
  "use cache";
  cacheTag(TAGS.article, TAGS.categories);
  cacheLife(CONTENT_LIFE);

  if (!isSupabaseConfigured) return demoArticles(demoCategoryList);
  const [{ items, byParent }, categories] = await Promise.all([loadFromSupabase("article"), loadCategories()]);
  return attach(items as RawArticle["shared"][], byParent, categories);
}

export async function loadNews(): Promise<RawNews[]> {
  "use cache";
  cacheTag(TAGS.news, TAGS.categories);
  cacheLife(CONTENT_LIFE);

  if (!isSupabaseConfigured) return demoNews(demoCategoryList);
  const [{ items, byParent }, categories] = await Promise.all([loadFromSupabase("news"), loadCategories()]);
  return attach(items as RawNews["shared"][], byParent, categories);
}

/** The Markdown body of one published translation, loaded only on detail pages. */
export async function loadBody(type: ContentType, id: string, locale: Locale): Promise<string> {
  "use cache";
  cacheTag(TAGS[type], `${TAGS[type]}:${id}`);
  cacheLife(CONTENT_LIFE);

  if (!isSupabaseConfigured) return demoBody(type, id, locale);

  const { data, error } = await createPublicClient()
    .from("content_translations")
    .select("content")
    .eq("content_type", type)
    .eq("content_id", id)
    .eq("locale", locale)
    .eq("is_published", true)
    .maybeSingle();
  if (error) throw new Error(`Could not load ${type} body: ${error.message}`);
  return data?.content ?? "";
}
