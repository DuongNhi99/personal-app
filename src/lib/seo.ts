import type { Metadata } from "next";
import { locales, type Locale } from "@/i18n/routing";
import { absoluteUrl } from "@/lib/utils/url";

/**
 * Canonical URL plus hreflang alternates. `pathFor` returns the locale's path
 * (without the prefix), or null when that language has no version of the page
 * — so an untranslated article never advertises a URL that doesn't exist.
 */
export function localeAlternates(
  locale: Locale,
  pathFor: (locale: Locale) => string | null,
): { canonical: string | undefined; languages: Record<string, string> } {
  const languages: Record<string, string> = {};
  for (const l of locales) {
    const path = pathFor(l);
    if (path !== null) languages[l] = absoluteUrl(l, path);
  }
  const fallback = languages.vi ?? languages.en;
  if (fallback) languages["x-default"] = fallback;

  const own = pathFor(locale);
  return { canonical: own !== null ? absoluteUrl(locale, own) : undefined, languages };
}

export const ogLocale = (locale: Locale) => (locale === "vi" ? "vi_VN" : "en_US");

interface PageMetaInput {
  locale: Locale;
  title: string;
  description: string;
  pathFor: (locale: Locale) => string | null;
  image?: string | null;
  type?: "website" | "article";
  publishedTime?: string;
  modifiedTime?: string;
  tags?: string[];
  noIndex?: boolean;
}

export function pageMetadata(input: PageMetaInput): Metadata {
  const alternates = localeAlternates(input.locale, input.pathFor);
  const others = locales.filter((l) => l !== input.locale && input.pathFor(l) !== null);
  const images = input.image ? [{ url: input.image }] : undefined;

  return {
    title: input.title,
    description: input.description,
    alternates,
    robots: input.noIndex ? { index: false, follow: true } : undefined,
    openGraph: {
      type: input.type ?? "website",
      title: input.title,
      description: input.description,
      url: alternates?.canonical ?? undefined,
      locale: ogLocale(input.locale),
      alternateLocale: others.map(ogLocale),
      images,
      ...(input.type === "article"
        ? { publishedTime: input.publishedTime, modifiedTime: input.modifiedTime, tags: input.tags }
        : {}),
    },
    twitter: { card: "summary_large_image", title: input.title, description: input.description, images: images?.map((i) => i.url) },
  };
}
