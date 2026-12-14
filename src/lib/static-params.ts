import { locale as rootLocale } from "next/root-params";
import { isLocale } from "@/i18n/routing";
import { allSlugs } from "@/lib/data/content";
import type { ContentType } from "@/types/content";

/**
 * Prerenders every published slug, in every language, under the current
 * locale. A slug from the other language is prerendered too: it redirects to
 * this language's slug (or shows the "not translated yet" notice), and with
 * Cache Components only a redirect that runs while prerendering keeps its
 * real 307 status; one decided at request time is streamed as a client-side
 * redirect. Slugs added later in the CMS still work, rendered on demand.
 *
 * Cache Components requires at least one entry, so an empty section
 * contributes a placeholder that resolves to the 404 page.
 */
export async function slugParams(type: ContentType): Promise<{ slug: string }[]> {
  const locale = await rootLocale();
  if (!isLocale(locale)) return [{ slug: "__empty" }];
  const slugs = [...new Set((await allSlugs(type)).map((entry) => entry.slug))];
  return slugs.length > 0 ? slugs.map((slug) => ({ slug })) : [{ slug: "__empty" }];
}
