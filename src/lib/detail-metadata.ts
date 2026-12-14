import type { Metadata } from "next";
import { getTranslations } from "next-intl/server";
import { localeLabels, type Locale } from "@/i18n/routing";
import { pageMetadata } from "@/lib/seo";
import { absoluteUrl, contentPath } from "@/lib/utils/url";
import type { ContentSummary, ContentType, SlugLookup } from "@/types/content";

/** Metadata for a detail page, including the untranslated and missing cases. */
export async function detailMetadata<T extends ContentSummary>(
  type: ContentType,
  locale: Locale,
  result: SlugLookup<T>,
): Promise<Metadata> {
  if (result.status === "found") {
    const item = result.item;
    return pageMetadata({
      locale,
      title: item.seoTitle || item.title,
      description: item.seoDescription || item.excerpt,
      pathFor: (l) => (item.alternates[l] ? contentPath(type, item.alternates[l]!) : null),
      image: item.coverUrl,
      type: type === "application" ? "website" : "article",
      publishedTime: item.publishedAt,
      modifiedTime: item.updatedAt,
      tags: item.type === "application" ? item.technologies : item.tags,
    });
  }

  if (result.status === "redirect") {
    // The page redirects; point crawlers at the real URL meanwhile.
    return { robots: { index: false, follow: true }, alternates: { canonical: absoluteUrl(locale, contentPath(type, result.slug)) } };
  }

  const t = await getTranslations({ locale, namespace: "errors" });
  if (result.status === "untranslated") {
    return {
      // Never the other language's title: this URL is in `locale`.
      title: t("untranslated.title", { language: localeLabels[locale].native }),
      robots: { index: false, follow: true },
      alternates: {
        languages: Object.fromEntries(
          Object.entries(result.availableIn).map(([l, slug]) => [l, `/${l}${contentPath(type, slug)}`]),
        ),
      },
    };
  }
  return { title: t("notFound.title"), robots: { index: false } };
}
