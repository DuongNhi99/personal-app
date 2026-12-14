import type { Locale } from "@/i18n/routing";
import type { ApplicationRow, ArticleRow, CategoryRow, NewsRow, PublishStatus } from "./database";

export type { Locale, PublishStatus };

export type ContentType = "application" | "article" | "news";
export type CategoryType = CategoryRow["type"];
export type AppDevStatus = ApplicationRow["dev_status"];
export type NewsKind = NewsRow["kind"];

export type LocalizedText = Record<Locale, string>;

export interface Category {
  id: string;
  type: CategoryType;
  slug: string;
  name: LocalizedText;
  description: LocalizedText;
  sortOrder: number;
}

/** One language version of a content item, as stored. */
export interface Translation {
  locale: Locale;
  title: string;
  slug: string | null;
  excerpt: string | null;
  content: string | null;
  features: string[];
  seoTitle: string | null;
  seoDescription: string | null;
  coverUrl: string | null;
  readingMinutes: number;
  isPublished: boolean;
  updatedAt: string;
}

/** Slugs of the published translations, so pages can link across languages. */
export type AlternateSlugs = Partial<Record<Locale, string>>;

/** Fields every localized content item shares once resolved for one locale. */
interface LocalizedBase {
  id: string;
  locale: Locale;
  title: string;
  slug: string;
  excerpt: string;
  seoTitle: string | null;
  seoDescription: string | null;
  coverUrl: string | null;
  readingMinutes: number;
  category: Category | null;
  publishedAt: string;
  updatedAt: string;
  alternates: AlternateSlugs;
}

export interface ApplicationSummary extends LocalizedBase {
  type: "application";
  iconUrl: string | null;
  demoUrl: string | null;
  githubUrl: string | null;
  isInternal: boolean;
  technologies: string[];
  devStatus: AppDevStatus;
  isFeatured: boolean;
  sortOrder: number;
  features: string[];
}

export interface ArticleSummary extends LocalizedBase {
  type: "article";
  tags: string[];
  isFeatured: boolean;
  viewCount: number;
}

export interface NewsSummary extends LocalizedBase {
  type: "news";
  kind: NewsKind;
  sourceName: string | null;
  sourceUrl: string | null;
  tags: string[];
  isFeatured: boolean;
}

export type ContentSummary = ApplicationSummary | ArticleSummary | NewsSummary;

export type WithBody<T> = T & { content: string };

/**
 * Outcome of looking a slug up in a locale.
 * - found: render it.
 * - redirect: the slug belongs to this item in another language (e.g. after
 *   switching language on a detail page); go to this locale's own slug.
 * - untranslated: the item exists but has no published version in this
 *   locale; say so instead of showing the other language under this URL.
 */
export type SlugLookup<T> =
  | { status: "found"; item: WithBody<T> }
  | { status: "redirect"; slug: string }
  | { status: "untranslated"; availableIn: Partial<Record<Locale, string>>; title: string }
  | { status: "not-found" };

/** Raw, language-independent item plus all its published translations. */
export interface RawItem<Shared> {
  shared: Shared;
  category: Category | null;
  translations: Translation[];
}

export type RawApplication = RawItem<ApplicationRow>;
export type RawArticle = RawItem<ArticleRow>;
export type RawNews = RawItem<NewsRow>;
