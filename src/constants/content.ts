import type { AppDevStatus, NewsKind, PublishStatus } from "@/types/content";

export const APP_DEV_STATUSES: AppDevStatus[] = ["production", "development", "experimental", "archived"];
export const PUBLISH_STATUSES: PublishStatus[] = ["draft", "published", "archived"];
export const NEWS_KINDS: NewsKind[] = ["original", "curated", "analysis"];

export const PAGE_SIZE = 9;

/** Words per minute used for the reading-time estimate. */
export const READING_WPM = 220;

/** The home page "Featured topics" grid: each one opens a filtered listing. */
export const FEATURED_TOPICS = [
  { key: "programming", href: { pathname: "/blog", query: { category: "programming" } }, icon: "code" },
  { key: "frontend", href: { pathname: "/blog", query: { category: "frontend-development" } }, icon: "layout" },
  { key: "ai", href: { pathname: "/blog", query: { category: "ai-machine-learning" } }, icon: "sparkles" },
  { key: "projects", href: { pathname: "/apps" }, icon: "rocket" },
  { key: "productivity", href: { pathname: "/apps", query: { category: "productivity" } }, icon: "zap" },
  { key: "tutorials", href: { pathname: "/blog", query: { category: "tutorials" } }, icon: "book" },
] as const;

export const SORT_OPTIONS = ["newest", "oldest", "featured"] as const;
export type SortOption = (typeof SORT_OPTIONS)[number];

/** Folders in the `media` storage bucket. */
export const MEDIA_FOLDERS = ["general", "apps", "articles", "news", "branding"] as const;
export type MediaFolder = (typeof MEDIA_FOLDERS)[number];
