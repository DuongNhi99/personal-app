import type { MetadataRoute } from "next";
import { cacheLife, cacheTag } from "next/cache";
import { locales, type Locale } from "@/i18n/routing";
import { allSlugs } from "@/lib/data/content";
import { TAGS } from "@/lib/data/source";
import { absoluteUrl, contentPath } from "@/lib/utils/url";
import type { ContentType } from "@/types/content";

const STATIC_PATHS = ["/", "/apps", "/blog", "/news", "/about", "/contact"] as const;

/**
 * One entry per language version. Each lists its translations as hreflang
 * alternates, and an untranslated item only appears under the languages it
 * actually exists in.
 */
export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  "use cache";
  cacheLife("hours");
  cacheTag(TAGS.application, TAGS.article, TAGS.news);

  const staticEntries: MetadataRoute.Sitemap = STATIC_PATHS.flatMap((path) =>
    locales.map((locale) => ({
      url: absoluteUrl(locale, path),
      changeFrequency: path === "/" ? "daily" : "weekly",
      priority: path === "/" ? 1 : 0.8,
      alternates: { languages: Object.fromEntries(locales.map((l) => [l, absoluteUrl(l, path)])) },
    })),
  );

  const types: ContentType[] = ["application", "article", "news"];
  const contentEntries = (await Promise.all(types.map(async (type) => ({ type, slugs: await allSlugs(type) })))).flatMap(
    ({ type, slugs }) =>
      slugs.map((entry) => ({
        url: absoluteUrl(entry.locale, contentPath(type, entry.slug)),
        lastModified: new Date(entry.updatedAt),
        changeFrequency: "monthly" as const,
        priority: type === "application" ? 0.7 : 0.6,
        alternates: {
          languages: Object.fromEntries(
            (Object.entries(entry.alternates) as [Locale, string][]).map(([l, slug]) => [l, absoluteUrl(l, contentPath(type, slug))]),
          ),
        },
      })),
  );

  return [...staticEntries, ...contentEntries];
}
