import { getLocale, getTranslations } from "next-intl/server";
import { Link } from "@/i18n/navigation";
import { ContentCover } from "@/components/common/content-cover";
import { FormattedDate } from "@/components/common/formatted-date";
import type { ArticleSummary } from "@/types/content";
import { contentPath } from "@/lib/utils/url";
import { cn } from "@/lib/utils";
import { toneClass } from "@/lib/tone";

type Variant = "lead" | "wide" | "default" | "row" | "compact";

/** Stretched link: the whole card is one target without nesting links. */
const STRETCHED =
  "after:absolute after:inset-0 after:rounded-[inherit] focus-visible:outline-none focus-visible:after:ring-3 focus-visible:after:ring-ring/60";

/**
 * Article teaser, image first, set like a magazine:
 * - `lead`    — the cover story: big artwork, oversized headline; `split`
 *               places them side by side from tablets up;
 * - `wide`    — a feature across two grid columns, image beside text;
 * - `default` — grid card: image, kicker, headline, standfirst;
 * - `row`     — list item with a thumbnail on the right;
 * - `compact` — rank number, headline and meta, for "most read".
 */
export async function ArticleCard({
  article,
  variant = "default",
  priority,
  headingLevel = 3,
  index,
  split,
  className,
}: {
  article: ArticleSummary;
  variant?: Variant | "featured";
  priority?: boolean;
  headingLevel?: 2 | 3;
  /** Shown as a rank number in the compact variant. */
  index?: number;
  /** Lead only: image beside the text on wider screens. */
  split?: boolean;
  /** @deprecated Kept for older call sites. */
  stacked?: boolean;
  /** @deprecated Every cover placeholder is generated artwork now. */
  art?: boolean;
  className?: string;
}) {
  const [t, locale] = await Promise.all([getTranslations("common"), getLocale()]);
  const href = contentPath("article", article.slug);
  const Heading = headingLevel === 2 ? "h2" : "h3";
  const category = article.category?.name[locale as "vi" | "en"];
  const kind: Variant = variant === "featured" ? "lead" : variant;
  const tone = toneClass(article.id);

  const meta = (
    <p className="text-kicker flex flex-wrap items-center gap-x-2 gap-y-1 text-[0.68rem] text-muted-foreground">
      <FormattedDate value={article.publishedAt} />
      <span aria-hidden>/</span>
      <span>{t("minutesRead", { count: article.readingMinutes })}</span>
    </p>
  );
  const kicker = category && (
    <p className="text-kicker flex items-center gap-2 text-foreground">
      <span className="h-0.5 w-5 rounded-full bg-tone" aria-hidden />
      {category}
    </p>
  );
  const cover = (className: string, sizes?: string) => (
    <ContentCover
      src={article.coverUrl}
      alt=""
      seed={article.id}
      type="article"
      categorySlug={article.category?.slug}
      priority={priority}
      sizes={sizes}
      className={className}
    />
  );

  if (kind === "compact") {
    return (
      <article className={cn("group relative flex gap-4 py-4", tone, className)}>
        {index !== undefined && (
          <span aria-hidden className="w-10 shrink-0 font-display text-4xl leading-none font-extrabold tracking-tighter text-tone tabular-nums">
            {String(index).padStart(2, "0")}
          </span>
        )}
        <div className="min-w-0">
          <Heading className="text-[1.0625rem] leading-snug font-semibold tracking-tight">
            <Link href={href} className={cn("transition-colors group-hover:text-primary", STRETCHED)}>
              {article.title}
            </Link>
          </Heading>
          <div className="mt-2">{meta}</div>
        </div>
      </article>
    );
  }

  if (kind === "row") {
    return (
      <article className={cn("group relative flex gap-4 py-5 sm:gap-6", tone, className)}>
        <div className="min-w-0 flex-1">
          {kicker}
          <Heading className="mt-2 text-teaser text-lg md:text-[1.375rem]">
            <Link href={href} className={cn("transition-colors group-hover:text-primary", STRETCHED)}>
              {article.title}
            </Link>
          </Heading>
          <p className="mt-2 hidden text-sm text-muted-foreground sm:line-clamp-2">{article.excerpt}</p>
          <div className="mt-3">{meta}</div>
        </div>
        {cover("aspect-square w-24 shrink-0 self-start rounded-2xl xs:w-28 md:aspect-[4/3] md:w-40", "(min-width: 744px) 10rem, 7rem")}
      </article>
    );
  }

  if (kind === "lead") {
    return (
      <article
        className={cn("group relative flex flex-col gap-6 md:gap-8", split && "md:grid md:grid-cols-[minmax(0,1.3fr)_minmax(0,1fr)] md:items-center md:gap-10 lg:gap-14", tone, className)}
      >
        {cover(
          cn("reveal-art rounded-4xl", split ? "aspect-[4/3] md:aspect-[5/4]" : "aspect-[4/3] md:aspect-[16/10]"),
          split ? "(min-width: 744px) 55vw, 100vw" : "(min-width: 1024px) 45rem, 100vw",
        )}
        <div className="min-w-0">
          {kicker}
          <Heading className="mt-4 text-headline md:text-[clamp(2rem,1rem+2.6vw,3.5rem)]">
            <Link href={href} className={cn("bg-[linear-gradient(currentColor,currentColor)] bg-[length:0%_3px] bg-left-bottom bg-no-repeat transition-[background-size] duration-500 group-hover:bg-[length:100%_3px]", STRETCHED)}>
              {article.title}
            </Link>
          </Heading>
          <p className="mt-4 line-clamp-3 max-w-xl text-base leading-relaxed text-muted-foreground md:mt-5 md:text-lg">{article.excerpt}</p>
          <div className="mt-5 md:mt-6">{meta}</div>
        </div>
      </article>
    );
  }

  if (kind === "wide") {
    return (
      <article className={cn("group depth relative grid gap-5 rounded-3xl md:grid-cols-[minmax(0,1.15fr)_minmax(0,1fr)] md:items-center md:gap-8", tone, className)}>
        {cover("depth-art aspect-[16/10] rounded-3xl md:aspect-[4/3]", "(min-width: 744px) 40vw, 100vw")}
        <div className="min-w-0 px-1">
          {kicker}
          <Heading className="mt-3 text-headline">
            <Link href={href} className={STRETCHED}>
              {article.title}
            </Link>
          </Heading>
          <p className="mt-3 line-clamp-3 text-[0.9375rem] leading-relaxed text-muted-foreground">{article.excerpt}</p>
          <div className="mt-4">{meta}</div>
        </div>
      </article>
    );
  }

  return (
    <article className={cn("group depth relative flex h-full flex-col rounded-3xl", tone, className)}>
      {cover("depth-art aspect-[16/10] rounded-3xl")}
      <div className="flex flex-1 flex-col px-1 pt-5">
        {kicker}
        <Heading className="mt-2.5 text-teaser">
          <Link href={href} className={STRETCHED}>
            {article.title}
          </Link>
        </Heading>
        <p className="mt-2 line-clamp-2 text-sm leading-relaxed text-muted-foreground">{article.excerpt}</p>
        <div className="mt-auto pt-4">{meta}</div>
      </div>
    </article>
  );
}
