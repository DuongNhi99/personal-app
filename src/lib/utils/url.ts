import { siteOrigin } from "@/config/site";
import type { Locale } from "@/i18n/routing";
import type { ContentType } from "@/types/content";

export const SECTION_PATH: Record<ContentType, "/apps" | "/blog" | "/news"> = {
  application: "/apps",
  article: "/blog",
  news: "/news",
};

/** Path without the locale prefix, as next-intl's <Link> expects. */
export function contentPath(type: ContentType, slug: string): string {
  return `${SECTION_PATH[type]}/${slug}`;
}

/** Absolute URL including the locale, for canonical tags, sitemaps and sharing. */
export function absoluteUrl(locale: Locale, path = ""): string {
  const clean = path === "/" ? "" : path;
  return `${siteOrigin()}/${locale}${clean}`;
}

export function isExternalUrl(url: string): boolean {
  return /^https?:\/\//i.test(url);
}
