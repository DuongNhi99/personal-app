import type { AppDevStatus, NewsKind, PublishStatus } from "@/types/content";

export const APP_DEV_STATUSES: AppDevStatus[] = ["production", "development", "experimental", "archived"];
export const PUBLISH_STATUSES: PublishStatus[] = ["draft", "published", "archived"];
export const NEWS_KINDS: NewsKind[] = ["original", "curated", "analysis"];

export const PAGE_SIZE = 9;

/** Words per minute used for the reading-time estimate. */
export const READING_WPM = 220;

/**
 * Upper bounds for the home page sections. The admin settings choose how many
 * to show, but never more than these: the home page is a preview, and every
 * section links to its full listing.
 */
export const HOME_LIMITS = { apps: 4, articles: 3, news: 4, skills: 6 } as const;

export const SORT_OPTIONS = ["newest", "oldest", "featured"] as const;
export type SortOption = (typeof SORT_OPTIONS)[number];

/** Folders in the `media` storage bucket. */
export const MEDIA_FOLDERS = ["general", "apps", "articles", "news", "branding"] as const;
export type MediaFolder = (typeof MEDIA_FOLDERS)[number];
