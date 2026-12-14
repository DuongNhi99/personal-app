import { defineRouting } from "next-intl/routing";

export const locales = ["vi", "en"] as const;
export type Locale = (typeof locales)[number];
export const defaultLocale: Locale = "vi";

export const routing = defineRouting({
  locales,
  defaultLocale,
  // Every URL carries its locale (/vi/..., /en/...), so each language is
  // indexed on its own and a shared link always opens in the same language.
  localePrefix: "always",
  // The browser's Accept-Language only decides the very first visit. Once a
  // visitor picks a language, the cookie wins on every later visit.
  localeDetection: true,
  // Slugs differ between languages, so hreflang links come from each page's
  // metadata (which knows both slugs) rather than a path-swapping header.
  alternateLinks: false,
  localeCookie: {
    name: "NEXT_LOCALE",
    maxAge: 60 * 60 * 24 * 365,
    sameSite: "lax",
  },
});

export function isLocale(value: unknown): value is Locale {
  return typeof value === "string" && (locales as readonly string[]).includes(value);
}

export const localeLabels: Record<Locale, { native: string; flag: string; htmlLang: string; ogLocale: string }> = {
  vi: { native: "Tiếng Việt", flag: "🇻🇳", htmlLang: "vi", ogLocale: "vi_VN" },
  en: { native: "English", flag: "🇬🇧", htmlLang: "en", ogLocale: "en_US" },
};
