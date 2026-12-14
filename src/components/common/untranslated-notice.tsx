import { Languages } from "lucide-react";
import { getTranslations } from "next-intl/server";
import { Button } from "@/components/ui/button";
import { Link } from "@/i18n/navigation";
import { localeLabels, type Locale } from "@/i18n/routing";
import type { ContentType } from "@/types/content";
import { SECTION_PATH, contentPath } from "@/lib/utils/url";

/**
 * Shown when an item exists but not in the requested language. We never
 * display the other language under this URL; instead we say so and link to
 * the versions that do exist.
 */
export async function UntranslatedNotice({
  type,
  locale,
  availableIn,
}: {
  type: ContentType;
  locale: Locale;
  availableIn: Partial<Record<Locale, string>>;
}) {
  const t = await getTranslations("errors.untranslated");
  const tn = await getTranslations("navigation");
  const section = SECTION_PATH[type];
  const sectionKey = type === "application" ? "apps" : type === "article" ? "blog" : "news";

  return (
    <div className="container-page py-16 md:py-24">
      <div className="mx-auto max-w-xl panel rounded-2xl p-6 text-center md:p-10">
        <span className="mx-auto grid size-12 place-items-center rounded-xl bg-accent text-accent-foreground">
          <Languages className="size-5" aria-hidden />
        </span>
        <h1 className="mt-5 text-xl font-semibold md:text-2xl">{t("title", { language: localeLabels[locale].native })}</h1>
        <p className="mt-2 text-muted-foreground">{t(`description.${type}`)}</p>
        <div className="mt-6 flex flex-col justify-center gap-2 sm:flex-row">
          {(Object.entries(availableIn) as [Locale, string][]).map(([l, slug]) => (
            <Button key={l} render={<Link href={contentPath(type, slug)} locale={l} />} nativeButton={false}>
              {t("readIn", { language: localeLabels[l].native })}
            </Button>
          ))}
          <Button variant="outline" render={<Link href={section} />} nativeButton={false}>
            {t("backTo", { section: tn(sectionKey) })}
          </Button>
        </div>
      </div>
    </div>
  );
}
