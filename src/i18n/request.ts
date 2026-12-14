import { hasLocale } from "next-intl";
import { getRequestConfig } from "next-intl/server";
import { locale as rootLocale } from "next/root-params";
import { routing } from "./routing";
import type { Locale } from "./routing";
import vi from "../../messages/vi.json";
import en from "../../messages/en.json";

const catalogs = { vi, en } as const;

export const TIME_ZONE = "Asia/Ho_Chi_Minh";

/**
 * Pages, layouts and cached functions resolve the locale from the `[locale]`
 * root param. Server Actions and Route Handlers cannot read root params, so
 * they pass it explicitly: `getTranslations({ locale, namespace })`.
 */
export default getRequestConfig(async ({ locale: explicit }) => {
  const requested = explicit ?? (await rootLocale());
  const locale: Locale = hasLocale(routing.locales, requested) ? requested : routing.defaultLocale;

  return {
    locale,
    messages: catalogs[locale],
    timeZone: TIME_ZONE,
    // A missing key renders the English text instead of crashing the page,
    // and the dev console still reports it.
    getMessageFallback({ namespace, key }) {
      const path = [namespace, key].filter(Boolean).join(".");
      const fallback = path
        .split(".")
        .reduce<unknown>((node, part) => (node && typeof node === "object" ? (node as Record<string, unknown>)[part] : undefined), en);
      return typeof fallback === "string" ? fallback : path;
    },
    onError(error) {
      if (process.env.NODE_ENV !== "production") console.warn(error.message);
    },
  };
});
