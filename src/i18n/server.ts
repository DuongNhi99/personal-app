import { getLocale } from "next-intl/server";
import type { Locale } from "./routing";

/** The current request's locale, from the `[locale]` root param. */
export async function currentLocale(): Promise<Locale> {
  return (await getLocale()) as Locale;
}
