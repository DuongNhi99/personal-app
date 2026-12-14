import "server-only";

import { assertAdmin } from "@/lib/auth/admin";
import type { Locale } from "@/i18n/routing";
import { MEDIA_FOLDERS, type MediaFolder } from "@/constants/content";
import { emptyTranslation, type ContentFormValues, type TranslationFormValues, type TranslationState } from "@/lib/validations/content";
import type {
  ApplicationRow,
  ArticleRow,
  CategoryRow,
  ContactMessageRow,
  NewsRow,
  TranslationRow,
} from "@/types/database";
import type { Category, ContentType, PublishStatus } from "@/types/content";
import { mapCategory, TABLE } from "./source";
import { mergeSettings } from "./settings";

/*
 * Everything here runs with the signed-in admin's session and is never
 * cached: the CMS always shows the current state of the database.
 */

export interface AdminContentRow {
  id: string;
  type: ContentType;
  status: PublishStatus;
  isFeatured: boolean;
  publishedAt: string | null;
  updatedAt: string;
  categoryId: string | null;
  title: string;
  titles: Partial<Record<Locale, string>>;
  translations: Record<Locale, TranslationState>;
  extra: { devStatus?: ApplicationRow["dev_status"]; kind?: NewsRow["kind"]; viewCount?: number };
}

type AnyRow = ApplicationRow | ArticleRow | NewsRow;

function translationStates(rows: Pick<TranslationRow, "locale" | "title" | "is_published">[]): Record<Locale, TranslationState> {
  const state = (locale: Locale): TranslationState => {
    const row = rows.find((r) => r.locale === locale);
    if (!row) return "missing";
    if (row.is_published) return "published";
    return row.title.trim() ? "draft" : "missing";
  };
  return { vi: state("vi"), en: state("en") };
}

export async function listContent(type: ContentType): Promise<AdminContentRow[]> {
  const { supabase } = await assertAdmin();
  const [items, translations] = await Promise.all([
    supabase.from(TABLE[type]).select("*").order("updated_at", { ascending: false }),
    supabase.from("content_translations").select("content_id, locale, title, is_published").eq("content_type", type),
  ]);
  if (items.error) throw new Error(items.error.message);
  if (translations.error) throw new Error(translations.error.message);

  return (items.data as AnyRow[]).map((row) => {
    const own = translations.data.filter((t) => t.content_id === row.id);
    const titles = Object.fromEntries(own.filter((t) => t.title).map((t) => [t.locale, t.title])) as Partial<Record<Locale, string>>;
    return {
      id: row.id,
      type,
      status: row.status,
      isFeatured: row.is_featured,
      publishedAt: row.published_at,
      updatedAt: row.updated_at,
      categoryId: row.category_id,
      title: titles.vi || titles.en || "",
      titles,
      translations: translationStates(own),
      extra: {
        devStatus: "dev_status" in row ? row.dev_status : undefined,
        kind: "kind" in row ? row.kind : undefined,
        viewCount: "view_count" in row ? row.view_count : undefined,
      },
    };
  });
}

function toTranslationForm(row: TranslationRow | undefined): TranslationFormValues {
  if (!row) return { ...emptyTranslation };
  return {
    title: row.title,
    slug: row.slug ?? "",
    excerpt: row.excerpt ?? "",
    content: row.content ?? "",
    features: row.features.join("\n"),
    seoTitle: row.seo_title ?? "",
    seoDescription: row.seo_description ?? "",
    coverUrl: row.cover_url ?? "",
    isPublished: row.is_published,
  };
}

/** The editor's starting values for an existing item, or null if it doesn't exist. */
export async function getContentForEdit(type: ContentType, id: string): Promise<ContentFormValues | null> {
  const { supabase } = await assertAdmin();
  const [item, translations] = await Promise.all([
    supabase.from(TABLE[type]).select("*").eq("id", id).maybeSingle(),
    supabase.from("content_translations").select("*").eq("content_type", type).eq("content_id", id),
  ]);
  if (item.error) throw new Error(item.error.message);
  if (!item.data) return null;
  if (translations.error) throw new Error(translations.error.message);

  const row = item.data as AnyRow;
  const byLocale = (locale: Locale) => translations.data.find((t) => t.locale === locale);
  const base = {
    status: row.status,
    isFeatured: row.is_featured,
    categoryId: row.category_id ?? "",
    coverUrl: row.cover_url ?? "",
    publishedAt: row.published_at ?? "",
    translations: { vi: toTranslationForm(byLocale("vi")), en: toTranslationForm(byLocale("en")) },
  };

  if (type === "application") {
    const app = row as ApplicationRow;
    return {
      ...base,
      iconUrl: app.icon_url ?? "",
      demoUrl: app.demo_url ?? "",
      githubUrl: app.github_url ?? "",
      isInternal: app.is_internal,
      technologies: app.technologies.join(", "),
      devStatus: app.dev_status,
      sortOrder: app.sort_order,
    };
  }
  if (type === "news") {
    const news = row as NewsRow;
    return {
      ...base,
      kind: news.kind,
      sourceName: news.source_name ?? "",
      sourceUrl: news.source_url ?? "",
      tags: news.tags.join(", "),
    };
  }
  return { ...base, tags: (row as ArticleRow).tags.join(", ") };
}

/** One language of an item, drafts included, for the admin preview. */
export async function getPreview(type: ContentType, id: string, locale: Locale) {
  const { supabase } = await assertAdmin();
  const [item, translation, categories] = await Promise.all([
    supabase.from(TABLE[type]).select("*").eq("id", id).maybeSingle(),
    supabase.from("content_translations").select("*").eq("content_type", type).eq("content_id", id).eq("locale", locale).maybeSingle(),
    supabase.from("categories").select("*"),
  ]);
  if (item.error) throw new Error(item.error.message);
  if (!item.data) return null;
  const row = item.data as AnyRow;
  const category = categories.data?.find((c) => c.id === row.category_id);
  return {
    row,
    translation: translation.data,
    category: category ? mapCategory(category) : null,
  };
}

export async function listAdminCategories(): Promise<Category[]> {
  const { supabase } = await assertAdmin();
  const { data, error } = await supabase.from("categories").select("*").order("type").order("sort_order").order("name_en");
  if (error) throw new Error(error.message);
  return (data as CategoryRow[]).map(mapCategory);
}

export async function listMessages(status?: ContactMessageRow["status"]): Promise<ContactMessageRow[]> {
  const { supabase } = await assertAdmin();
  let query = supabase.from("contact_messages").select("*").order("created_at", { ascending: false }).limit(200);
  if (status) query = query.eq("status", status);
  const { data, error } = await query;
  if (error) throw new Error(error.message);
  return data;
}

export async function getAdminSettings() {
  const { supabase } = await assertAdmin();
  const { data, error } = await supabase.from("site_settings").select("key, value");
  if (error) throw new Error(error.message);
  return mergeSettings(data);
}

export interface DashboardData {
  counts: {
    applications: number;
    articles: number;
    publishedArticles: number;
    draftArticles: number;
    news: number;
    newMessages: number;
  };
  recent: { id: string; type: ContentType; title: string; status: PublishStatus; updatedAt: string }[];
  missingTranslations: number;
}

export async function getDashboard(): Promise<DashboardData> {
  const { supabase } = await assertAdmin();
  const count = (table: "applications" | "articles" | "news" | "contact_messages") =>
    supabase.from(table).select("id", { count: "exact", head: true });

  const [apps, articles, published, drafts, news, messages, recentApps, recentArticles, recentNews, translations] =
    await Promise.all([
      count("applications"),
      count("articles"),
      count("articles").eq("status", "published"),
      count("articles").eq("status", "draft"),
      count("news"),
      count("contact_messages").eq("status", "new"),
      supabase.from("applications").select("id, status, updated_at").order("updated_at", { ascending: false }).limit(6),
      supabase.from("articles").select("id, status, updated_at").order("updated_at", { ascending: false }).limit(6),
      supabase.from("news").select("id, status, updated_at").order("updated_at", { ascending: false }).limit(6),
      supabase.from("content_translations").select("content_type, content_id, locale, title, is_published"),
    ]);

  for (const result of [apps, articles, published, drafts, news, messages, recentApps, recentArticles, recentNews, translations]) {
    if (result.error) throw new Error(result.error.message);
  }

  const titleOf = (type: ContentType, id: string) => {
    const rows = translations.data!.filter((t) => t.content_type === type && t.content_id === id);
    return rows.find((t) => t.locale === "vi")?.title || rows.find((t) => t.locale === "en")?.title || "";
  };

  const recent = [
    ...recentApps.data!.map((r) => ({ ...r, type: "application" as const })),
    ...recentArticles.data!.map((r) => ({ ...r, type: "article" as const })),
    ...recentNews.data!.map((r) => ({ ...r, type: "news" as const })),
  ]
    .sort((a, b) => b.updated_at.localeCompare(a.updated_at))
    .slice(0, 8)
    .map((r) => ({ id: r.id, type: r.type, title: titleOf(r.type, r.id), status: r.status as PublishStatus, updatedAt: r.updated_at }));

  // Published items whose other language isn't published yet.
  const byItem = new Map<string, Set<string>>();
  for (const t of translations.data!) {
    if (!t.is_published) continue;
    const key = `${t.content_type}:${t.content_id}`;
    byItem.set(key, (byItem.get(key) ?? new Set()).add(t.locale));
  }
  const missingTranslations = [...byItem.values()].filter((locales) => locales.size === 1).length;

  return {
    counts: {
      applications: apps.count ?? 0,
      articles: articles.count ?? 0,
      publishedArticles: published.count ?? 0,
      draftArticles: drafts.count ?? 0,
      news: news.count ?? 0,
      newMessages: messages.count ?? 0,
    },
    recent,
    missingTranslations,
  };
}

// ---------------------------------------------------------------------------
// Media
// ---------------------------------------------------------------------------

export interface MediaFile {
  path: string;
  name: string;
  folder: MediaFolder;
  url: string;
  size: number;
  createdAt: string;
  mimeType: string;
  inUse: boolean;
}

/** Every stored URL that might reference a media file. */
async function referencedUrls(supabase: Awaited<ReturnType<typeof assertAdmin>>["supabase"]): Promise<string> {
  const [apps, articles, news, translations, settings] = await Promise.all([
    supabase.from("applications").select("icon_url, cover_url"),
    supabase.from("articles").select("cover_url"),
    supabase.from("news").select("cover_url"),
    supabase.from("content_translations").select("cover_url, content"),
    supabase.from("site_settings").select("value"),
  ]);
  return JSON.stringify([apps.data, articles.data, news.data, translations.data, settings.data]);
}

export async function listMedia(folder?: MediaFolder): Promise<MediaFile[]> {
  const { supabase } = await assertAdmin();
  const folders = folder ? [folder] : [...MEDIA_FOLDERS];
  const [listings, references] = await Promise.all([
    Promise.all(
      folders.map(async (f) => {
        const { data, error } = await supabase.storage.from("media").list(f, { limit: 500, sortBy: { column: "created_at", order: "desc" } });
        if (error) throw new Error(error.message);
        return data.filter((file) => file.id).map((file) => ({ file, folder: f }));
      }),
    ),
    referencedUrls(supabase),
  ]);

  return listings.flat().map(({ file, folder: f }) => {
    const path = `${f}/${file.name}`;
    const url = supabase.storage.from("media").getPublicUrl(path).data.publicUrl;
    return {
      path,
      name: file.name,
      folder: f,
      url,
      size: Number((file.metadata as { size?: number } | null)?.size ?? 0),
      createdAt: file.created_at ?? "",
      mimeType: String((file.metadata as { mimetype?: string } | null)?.mimetype ?? ""),
      inUse: references.includes(path),
    };
  });
}
