import { getLocale, getTranslations } from "next-intl/server";
import { Link } from "@/i18n/navigation";
import { NewsKindBadge } from "@/components/common/badges";
import { ContentCover } from "@/components/common/content-cover";
import { FormattedDate } from "@/components/common/formatted-date";
import type { NewsSummary } from "@/types/content";
import { contentPath } from "@/lib/utils/url";
import { cn } from "@/lib/utils";

const STRETCHED =
  "after:absolute after:inset-0 after:rounded-[inherit] focus-visible:outline-none focus-visible:after:ring-3 focus-visible:after:ring-ring/50";

/**
 * News teaser:
 * - `card`    — grid card with the cover on top (related news);
 * - `row`     — listing row; a small thumbnail on phones, a wider one from tablets;
 * - `compact` — news-feed line with a square thumbnail (home page).
 */
export async function NewsCard({
  item,
  layout = "card",
  priority,
}: {
  item: NewsSummary;
  layout?: "card" | "row" | "compact";
  priority?: boolean;
}) {
  const [t, locale] = await Promise.all([getTranslations("news"), getLocale()]);
  const href = contentPath("news", item.slug);
  const category = item.category?.name[locale as "vi" | "en"];
  const source = item.kind !== "original" && item.sourceName ? t("sourceShort", { source: item.sourceName }) : null;

  const labels = (
    <div className="flex flex-wrap items-center gap-x-2 gap-y-1">
      <NewsKindBadge kind={item.kind} />
      {category && <span className="text-xs text-muted-foreground">{category}</span>}
    </div>
  );
  const meta = (
    <p className="flex flex-wrap items-center gap-x-1.5 gap-y-1 text-xs text-muted-foreground">
      <FormattedDate value={item.publishedAt} />
      {source && (
        <>
          <span aria-hidden>·</span>
          <span className="font-medium text-foreground/80">{source}</span>
        </>
      )}
    </p>
  );

  if (layout === "compact") {
    return (
      <article className="group relative flex items-start gap-4 rounded-xl py-4">
        <ContentCover
          src={item.coverUrl}
          alt=""
          seed={item.id}
          type="news"
          categorySlug={item.category?.slug}
          sizes="5rem"
          className="aspect-square w-16 shrink-0 rounded-lg border sm:w-20"
        />
        <div className="min-w-0 flex-1">
          {labels}
          <h3 className="mt-1.5 line-clamp-2 text-[0.9375rem] leading-snug font-semibold tracking-tight">
            <Link href={href} className={cn("transition-colors group-hover:text-primary", STRETCHED)}>
              {item.title}
            </Link>
          </h3>
          <div className="mt-1.5">{meta}</div>
        </div>
      </article>
    );
  }

  const row = layout === "row";
  return (
    <article
      className={cn(
        "panel lift group relative flex overflow-hidden",
        row ? "flex-row-reverse gap-4 p-4 sm:flex-row sm:gap-0 sm:p-0" : "h-full flex-col",
      )}
    >
      <ContentCover
        src={item.coverUrl}
        alt=""
        seed={item.id}
        type="news"
        categorySlug={item.category?.slug}
        priority={priority}
        className={cn(
          row
            ? "aspect-square w-20 shrink-0 self-start rounded-lg border xs:w-24 sm:aspect-auto sm:w-52 sm:self-stretch sm:rounded-none sm:border-0 sm:border-r md:w-60"
            : "border-b",
        )}
        sizes={row ? "(min-width: 431px) 15rem, 6rem" : undefined}
      />
      <div className={cn("flex min-w-0 flex-1 flex-col", row ? "sm:p-5" : "p-5")}>
        {labels}
        <h3 className={cn("mt-2 leading-snug font-semibold tracking-tight", row ? "line-clamp-3 text-[0.9375rem] sm:text-base" : "text-base")}>
          <Link href={href} className={STRETCHED}>
            {item.title}
          </Link>
        </h3>
        <p className={cn("mt-2 text-sm text-muted-foreground", row ? "hidden sm:line-clamp-2" : "line-clamp-2")}>{item.excerpt}</p>
        <div className="mt-auto pt-3">{meta}</div>
      </div>
    </article>
  );
}
