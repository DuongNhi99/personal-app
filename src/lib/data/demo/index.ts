import type { Locale } from "@/i18n/routing";
import { readingMinutes } from "@/lib/utils/reading-time";
import type { Category, ContentType, RawApplication, RawArticle, RawNews, Translation } from "@/types/content";
import type { ApplicationRow, ArticleRow, NewsRow } from "@/types/database";
import { applicationDefs } from "./applications";
import { articleDefs } from "./articles";
import { newsDefs } from "./news";
import type { DemoTranslations } from "./types";

/**
 * Bundled demo content. It is what the site shows before a Supabase project
 * is connected, and what `npm run seed` copies into a fresh database. It is
 * never mixed with database content.
 */

function translations(defs: DemoTranslations, updatedAt: string): Translation[] {
  return (Object.entries(defs) as [Locale, NonNullable<DemoTranslations[Locale]>][]).map(([locale, t]) => ({
    locale,
    title: t.title,
    slug: t.slug,
    excerpt: t.excerpt,
    content: null, // bodies are served separately by demoBody()
    features: t.features ?? [],
    seoTitle: t.seoTitle ?? null,
    seoDescription: t.seoDescription ?? null,
    coverUrl: null,
    readingMinutes: readingMinutes(t.content),
    isPublished: true,
    updatedAt,
  }));
}

function findCategory(categories: Category[], type: Category["type"], slug: string): Category | null {
  return categories.find((category) => category.type === type && category.slug === slug) ?? null;
}

export function demoApplications(categories: Category[]): RawApplication[] {
  return applicationDefs.map((def) => {
    const category = findCategory(categories, "application", def.category);
    const shared: ApplicationRow = {
      id: def.id,
      icon_url: null,
      cover_url: null,
      demo_url: def.demoUrl ?? null,
      github_url: def.githubUrl ?? null,
      is_internal: def.isInternal ?? false,
      category_id: category?.id ?? null,
      technologies: def.technologies,
      dev_status: def.devStatus,
      status: "published",
      is_featured: def.featured ?? false,
      sort_order: def.sortOrder ?? 0,
      published_at: def.publishedAt,
      created_at: def.publishedAt,
      updated_at: def.updatedAt ?? def.publishedAt,
    };
    return { shared, category, translations: translations(def.tr, shared.updated_at) };
  });
}

export function demoArticles(categories: Category[]): RawArticle[] {
  return articleDefs
    .map((def) => {
      const category = findCategory(categories, "article", def.category);
      const shared: ArticleRow = {
        id: def.id,
        cover_url: null,
        category_id: category?.id ?? null,
        tags: def.tags,
        status: "published",
        is_featured: def.featured ?? false,
        view_count: def.views ?? 0,
        author_id: null,
        published_at: def.publishedAt,
        created_at: def.publishedAt,
        updated_at: def.updatedAt ?? def.publishedAt,
      };
      return { shared, category, translations: translations(def.tr, shared.updated_at) };
    })
    .sort((a, b) => b.shared.published_at!.localeCompare(a.shared.published_at!));
}

export function demoNews(categories: Category[]): RawNews[] {
  return newsDefs
    .map((def) => {
      const category = findCategory(categories, "news", def.category);
      const shared: NewsRow = {
        id: def.id,
        cover_url: null,
        kind: def.kind,
        source_name: def.sourceName ?? null,
        source_url: def.sourceUrl ?? null,
        category_id: category?.id ?? null,
        tags: def.tags,
        status: "published",
        is_featured: def.featured ?? false,
        published_at: def.publishedAt,
        created_at: def.publishedAt,
        updated_at: def.updatedAt ?? def.publishedAt,
      };
      return { shared, category, translations: translations(def.tr, shared.updated_at) };
    })
    .sort((a, b) => b.shared.published_at!.localeCompare(a.shared.published_at!));
}

export function demoBody(type: ContentType, id: string, locale: Locale): string {
  const defs = type === "application" ? applicationDefs : type === "article" ? articleDefs : newsDefs;
  return defs.find((def) => def.id === id)?.tr[locale]?.content ?? "";
}

export { applicationDefs, articleDefs, newsDefs };
