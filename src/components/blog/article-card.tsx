import { getLocale, getTranslations } from "next-intl/server";
import { Link } from "@/i18n/navigation";
import { ContentCover } from "@/components/common/content-cover";
import { FormattedDate } from "@/components/common/formatted-date";
import type { ArticleSummary } from "@/types/content";
import { contentPath } from "@/lib/utils/url";
import { cn } from "@/lib/utils";

type Variant = "default" | "featured" | "row" | "compact";

/** Stretched link: the whole card is one target without nesting links. */
const STRETCHED =
  "after:absolute after:inset-0 after:rounded-[inherit] focus-visible:outline-none focus-visible:after:ring-3 focus-visible:after:ring-ring/50";

/**
 * Article teaser in four densities:
 * - `featured` — the lead story: large cover beside the text on tablets up;
 * - `default`  — grid card with the cover on top;
 * - `row`      — editorial list item with a small thumbnail;
 * - `compact`  — title and meta only, for sidebars.
 */
export async function ArticleCard({
  article,
  variant = "default",
  priority,
  headingLevel = 3,
  index,
  stacked,
}: {
  article: ArticleSummary;
  variant?: Variant;
  priority?: boolean;
  headingLevel?: 2 | 3;
  /** Shown as a rank number in the compact variant. */
  index?: number;
  /** Featured only: keep the cover on top instead of beside the text. */
  stacked?: boolean;
}) {
  const [t, locale] = await Promise.all([getTranslations("common"), getLocale()]);
  const href = contentPath("article", article.slug);
  const Heading = headingLevel === 2 ? "h2" : "h3";
  const category = article.category?.name[locale as "vi" | "en"];

  const meta = (
    <p className="flex flex-wrap items-center gap-x-1.5 gap-y-1 text-xs text-muted-foreground">
      <FormattedDate value={article.publishedAt} />
      <span aria-hidden>·</span>
      <span>{t("minutesRead", { count: article.readingMinutes })}</span>
    </p>
  );

  if (variant === "compact") {
    return (
      <article className="group relative flex gap-3 rounded-lg py-3.5">
        {index !== undefined && (
          <span aria-hidden className="w-5 shrink-0 pt-px text-sm font-semibold text-muted-foreground/70 tabular-nums">
            {String(index).padStart(2, "0")}
          </span>
        )}
        <div className="min-w-0">
          <Heading className="text-sm leading-snug font-medium">
            <Link href={href} className={cn("transition-colors group-hover:text-primary", STRETCHED)}>
              {article.title}
            </Link>
          </Heading>
          <div className="mt-1.5">{meta}</div>
        </div>
      </article>
    );
  }

  if (variant === "row") {
    return (
      <article className="group relative flex gap-4 rounded-xl py-4 sm:gap-5">
        <div className="min-w-0 flex-1">
          {category && <p className="text-eyebrow mb-1.5">{category}</p>}
          <Heading className="text-[0.9375rem] leading-snug font-semibold tracking-tight md:text-base">
            <Link href={href} className={cn("transition-colors group-hover:text-primary", STRETCHED)}>
              {article.title}
            </Link>
          </Heading>
          <p className="mt-1.5 hidden text-sm text-muted-foreground sm:line-clamp-2">{article.excerpt}</p>
          <div className="mt-2">{meta}</div>
        </div>
        <ContentCover
          src={article.coverUrl}
          alt=""
          seed={article.id}
          type="article"
          categorySlug={article.category?.slug}
          sizes="(min-width: 744px) 10rem, 6rem"
          className="aspect-square w-20 shrink-0 self-start rounded-lg border xs:w-24 sm:aspect-[4/3] md:w-36"
        />
      </article>
    );
  }

  const featured = variant === "featured";
  const split = featured && !stacked;
  return (
    <article
      className={cn(
        "panel lift group relative flex h-full overflow-hidden",
        featured ? "flex-col md:rounded-2xl" : "flex-row-reverse gap-4 p-4 md:flex-col md:gap-0 md:p-0",
        split && "md:grid md:grid-cols-[1.15fr_1fr]",
      )}
    >
      <ContentCover
        src={article.coverUrl}
        alt=""
        seed={article.id}
        type="article"
        categorySlug={article.category?.slug}
        priority={priority}
        className={cn(
          featured
            ? "border-b"
            : "aspect-square w-20 shrink-0 self-start rounded-lg border xs:w-24 md:aspect-[16/10] md:w-auto md:self-auto md:rounded-none md:border-0 md:border-b",
          split && "md:aspect-auto md:h-full md:min-h-72 md:border-r md:border-b-0", stacked && "aspect-[16/9] lg:aspect-[2/1]")}
        sizes={split ? "(min-width: 744px) 55vw, 100vw" : featured ? "(min-width: 1024px) 40rem, 100vw" : "(min-width: 1024px) 33vw, (min-width: 744px) 50vw, 6rem"}
      />
      <div className={cn("flex min-w-0 flex-1 flex-col", featured ? "p-5" : "md:p-5", split && "md:justify-center md:p-8 lg:p-10", stacked && "md:p-7")}>
        {category && <p className="text-eyebrow mb-2">{category}</p>}
        <Heading
          className={cn("leading-snug font-semibold tracking-tight", featured ? "text-xl md:text-2xl lg:text-[1.75rem] lg:leading-tight" : "text-base")}
        >
          <Link href={href} className={STRETCHED}>
            {article.title}
          </Link>
        </Heading>
        <p className={cn("mt-2 text-sm text-muted-foreground", featured ? "line-clamp-3 md:mt-3 md:text-base" : "hidden md:line-clamp-2")}>
          {article.excerpt}
        </p>
        <div className={cn("mt-auto", featured ? "pt-4" : "pt-2 md:pt-4", split && "md:mt-6 md:pt-0")}>{meta}</div>
      </div>
    </article>
  );
}
