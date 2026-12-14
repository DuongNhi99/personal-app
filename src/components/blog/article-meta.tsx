import Image from "next/image";
import { getTranslations } from "next-intl/server";
import { FormattedDate } from "@/components/common/formatted-date";
import { initials } from "@/lib/utils/format";
import type { SiteSettings } from "@/lib/validations/settings";
import type { Locale } from "@/i18n/routing";

/** Author line with published/updated dates and reading time. */
export async function ArticleMeta({
  profile,
  locale,
  publishedAt,
  updatedAt,
  readingMinutes,
}: {
  profile: SiteSettings["profile"];
  locale: Locale;
  publishedAt: string;
  updatedAt: string;
  readingMinutes?: number;
}) {
  const t = await getTranslations("common");
  // Only call it an update when it came a day or more after publishing.
  const updated = new Date(updatedAt).getTime() - new Date(publishedAt).getTime() > 86_400_000;

  return (
    <div className="flex items-center gap-3">
      {profile.avatarUrl ? (
        <Image src={profile.avatarUrl} alt="" width={40} height={40} className="size-10 rounded-full border object-cover" />
      ) : (
        <span aria-hidden className="grid size-10 place-items-center rounded-full border bg-card text-sm font-semibold">
          {initials(profile.fullName)}
        </span>
      )}
      <div className="text-sm">
        <p className="font-medium">
          <span className="sr-only">{t("writtenBy")} </span>
          {profile.fullName}
          <span className="font-normal text-muted-foreground"> · {profile.title[locale]}</span>
        </p>
        <p className="flex flex-wrap gap-x-2 text-muted-foreground">
          <span>
            {t("publishedOn")} <FormattedDate value={publishedAt} style="long" />
          </span>
          {updated && (
            <span>
              · {t("updatedOn")} <FormattedDate value={updatedAt} style="long" />
            </span>
          )}
          {readingMinutes !== undefined && <span>· {t("minutesRead", { count: readingMinutes })}</span>}
        </p>
      </div>
    </div>
  );
}
