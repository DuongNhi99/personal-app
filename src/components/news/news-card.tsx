import { getLocale, getTranslations } from "next-intl/server";
import { Link } from "@/i18n/navigation";
import { NewsKindBadge } from "@/components/common/badges";
import { ContentCover } from "@/components/common/content-cover";
import { FormattedDate } from "@/components/common/formatted-date";
import type { NewsSummary } from "@/types/content";
import { contentPath } from "@/lib/utils/url";
import { cn } from "@/lib/utils";
import { toneClass } from "@/lib/tone";

const STRETCHED =
  "after:absolute after:inset-0 after:rounded-[inherit] focus-visible:outline-none focus-visible:after:ring-3 focus-visible:after:ring-ring/60";

type Layout = "feature" | "feed" | "row" | "card";

/**
 * News teaser. The source is always visible on curated and analysis items.
 * - `feature` — the top story: large image, oversized headline;
 * - `feed`    — compact newsroom line: labels, headline, small thumbnail;
 * - `row`     — listing row with a large thumbnail from tablets up;
 * - `card`    — grid card (related news).
 */
export async function NewsCard({
  item,
  layout = "card",
  priority,
  index,
  className,
}: {
  item: NewsSummary;
  layout?: Layout | "headline";
  priority?: boolean;
  /** Feed only: a running number. */
  index?: number;
  className?: string;
}) {
  const [t, locale] = await Promise.all([getTranslations("news"), getLocale()]);
  const href = contentPath("news", item.slug);
  const category = item.category?.name[locale as "vi" | "en"];
  const source = item.kind !== "original" && item.sourceName ? t("sourceShort", { source: item.sourceName }) : null;
  const kind: Layout = layout === "headline" ? "feed" : layout;
  const tone = toneClass(item.id);

  const labels = (
    <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1.5">
      <NewsKindBadge kind={item.kind} />
      {category && <span className="text-kicker text-[0.68rem] text-muted-foreground">{category}</span>}
    </div>
  );
  const meta = (
    <p className="text-kicker flex flex-wrap items-center gap-x-2 gap-y-1 text-[0.68rem] text-muted-foreground">
      <FormattedDate value={item.publishedAt} />
      {source && (
        <>
          <span aria-hidden>/</span>
          <span className="font-semibold text-foreground">{source}</span>
        </>
      )}
    </p>
  );
  const cover = (className: string, sizes?: string) => (
    <ContentCover
      src={item.coverUrl}
      alt=""
      seed={item.id}
      type="news"
      categorySlug={item.category?.slug}
      priority={priority}
      sizes={sizes}
      className={className}
    />
  );

  if (kind === "feed") {
    return (
      <article className={cn("group relative flex gap-4 py-5", tone, className)}>
        {index !== undefined && (
          <span aria-hidden className="text-kicker w-6 shrink-0 pt-1 text-muted-foreground tabular-nums">
            {String(index).padStart(2, "0")}
          </span>
        )}
        <div className="min-w-0 flex-1">
          {labels}
          <h3 className="mt-2.5 text-[1.0625rem] leading-snug font-semibold tracking-tight md:text-lg">
            <Link href={href} className={cn("transition-colors group-hover:text-primary", STRETCHED)}>
              {item.title}
            </Link>
          </h3>
          <div className="mt-2.5">{meta}</div>
        </div>
        {cover("aspect-square w-20 shrink-0 self-start rounded-2xl sm:w-24", "6rem")}
      </article>
    );
  }

  if (kind === "feature") {
    return (
      <article className={cn("group relative flex flex-col gap-6", tone, className)}>
        {cover("reveal-art aspect-[16/10] rounded-4xl", "(min-width: 1024px) 45rem, 100vw")}
        <div>
          {labels}
          <h3 className="mt-4 text-headline">
            <Link href={href} className={STRETCHED}>
              {item.title}
            </Link>
          </h3>
          <p className="mt-3 line-clamp-3 max-w-2xl text-[0.9375rem] leading-relaxed text-muted-foreground md:text-base">{item.excerpt}</p>
          <div className="mt-4">{meta}</div>
        </div>
      </article>
    );
  }

  if (kind === "row") {
    return (
      <article className={cn("group relative flex flex-row-reverse gap-4 py-6 sm:gap-6 md:flex-row md:items-center md:gap-8", tone, className)}>
        {cover(
          "aspect-square w-24 shrink-0 self-start rounded-2xl xs:w-28 md:aspect-[4/3] md:w-64 md:self-center md:rounded-3xl lg:w-72",
          "(min-width: 744px) 18rem, 7rem",
        )}
        <div className="min-w-0 flex-1">
          {labels}
          <h3 className="mt-3 text-teaser text-lg md:text-2xl">
            <Link href={href} className={cn("transition-colors group-hover:text-primary", STRETCHED)}>
              {item.title}
            </Link>
          </h3>
          <p className="mt-2 hidden text-sm leading-relaxed text-muted-foreground sm:line-clamp-2 md:text-[0.9375rem]">{item.excerpt}</p>
          <div className="mt-3">{meta}</div>
        </div>
      </article>
    );
  }

  return (
    <article className={cn("group depth relative flex h-full flex-col rounded-3xl", tone, className)}>
      {cover("depth-art aspect-[16/10] rounded-3xl")}
      <div className="flex flex-1 flex-col px-1 pt-5">
        {labels}
        <h3 className="mt-3 text-teaser">
          <Link href={href} className={STRETCHED}>
            {item.title}
          </Link>
        </h3>
        <p className="mt-2 line-clamp-2 text-sm leading-relaxed text-muted-foreground">{item.excerpt}</p>
        <div className="mt-auto pt-4">{meta}</div>
      </div>
    </article>
  );
}
