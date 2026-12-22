import { ArrowUpRight } from "lucide-react";
import { getLocale, getTranslations } from "next-intl/server";
import { GithubIcon } from "@/components/common/brand-icons";
import { DevStatusBadge } from "@/components/common/badges";
import { Tag } from "@/components/common/chip";
import { ContentCover } from "@/components/common/content-cover";
import { Button } from "@/components/ui/button";
import { Link } from "@/i18n/navigation";
import type { ApplicationSummary } from "@/types/content";
import { contentPath, isExternalUrl } from "@/lib/utils/url";
import { cn } from "@/lib/utils";
import { ON_TONE, toneClass } from "@/lib/tone";
import { AppIcon } from "./app-icon";
import { LaunchLink } from "./launch-link";

/** Stretched link: the whole card opens the details page, without nesting links. */
const STRETCHED =
  "after:absolute after:inset-0 after:z-0 after:rounded-[inherit] focus-visible:outline-none focus-visible:after:ring-3 focus-visible:after:ring-ring/60";

type Variant = "spotlight" | "tile" | "compact" | "row";

/**
 * Application card, artwork first. Launch and source buttons sit above the
 * stretched link so they stay separate targets.
 * - `spotlight` — the app's own colour block with large artwork; `split` lays
 *                 it out side by side on wide screens;
 * - `tile`      — gallery card: artwork, then text on the page (no box);
 * - `compact`   — artwork thumbnail beside the text;
 * - `row`       — one line (icon, name, pitch) for short lists.
 */
export async function AppCard({
  app,
  headingLevel = 3,
  variant = "tile",
  priority,
  split,
  className,
}: {
  app: ApplicationSummary;
  headingLevel?: 2 | 3;
  variant?: Variant | "default" | "featured";
  priority?: boolean;
  split?: boolean;
  className?: string;
}) {
  const [t, locale] = await Promise.all([getTranslations("apps"), getLocale()]);
  const Heading = headingLevel === 2 ? "h2" : "h3";
  const href = contentPath("application", app.slug);
  const category = app.category?.name[locale as "vi" | "en"] ?? t("uncategorized");
  const kind: Variant = variant === "featured" ? "spotlight" : variant === "default" ? "tile" : variant;

  const actions = (size: "sm" | "pill", onTone = false) => (
    <div className="relative z-10 flex items-center gap-2">
      {app.demoUrl ? (
        <LaunchLink
          href={app.demoUrl}
          size={size}
          variant={onTone ? "light" : "default"}
          className={size === "sm" ? "rounded-full px-3.5" : undefined}
          label={`${t("open")}: ${app.title}`}
        >
          {t("open")}
          {isExternalUrl(app.demoUrl) && <ArrowUpRight aria-hidden />}
        </LaunchLink>
      ) : null}
      {app.githubUrl && (
        <Button
          variant={onTone ? "glass" : "outline"}
          size="icon"
          className={cn("rounded-full", onTone && "text-tone-ink border-current/25 bg-transparent")}
          render={<a href={app.githubUrl} target="_blank" rel="noopener noreferrer" />}
          nativeButton={false}
          aria-label={t("githubAria", { name: app.title })}
        >
          <GithubIcon />
        </Button>
      )}
    </div>
  );

  const tech = (limit: number) => {
    const shown = app.technologies.slice(0, limit);
    const more = app.technologies.length - shown.length;
    if (shown.length === 0) return null;
    return (
      <ul className="flex flex-wrap gap-1.5" aria-label={t("techStack")}>
        {shown.map((item) => (
          <li key={item}>
            <Tag>{item}</Tag>
          </li>
        ))}
        {more > 0 && (
          <li>
            <Tag className="border-dashed">+{more}</Tag>
          </li>
        )}
      </ul>
    );
  };

  if (kind === "row") {
    return (
      <article className={cn("group relative flex items-center gap-4 py-4 md:py-5", className)}>
        <AppIcon name={app.title} src={app.iconUrl} seed={app.id} />
        <div className="min-w-0 flex-1">
          <div className="flex min-w-0 items-center gap-2">
            <Heading className="truncate text-teaser text-lg">
              <Link href={href} className={cn("transition-colors group-hover:text-primary", STRETCHED)}>
                {app.title}
              </Link>
            </Heading>
            <DevStatusBadge status={app.devStatus} className="hidden shrink-0 xs:inline-flex" />
          </div>
          <p className="mt-0.5 line-clamp-1 text-sm text-muted-foreground">{app.excerpt}</p>
        </div>
        <ArrowUpRight
          className="size-5 shrink-0 text-muted-foreground transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:text-primary"
          aria-hidden
        />
      </article>
    );
  }

  if (kind === "compact") {
    return (
      <article className={cn("group depth relative flex items-center gap-4 rounded-3xl sm:gap-5", toneClass(app.id), className)}>
        <ContentCover
          src={app.coverUrl}
          alt=""
          seed={app.id}
          name={app.title}
          type="application"
          categorySlug={app.category?.slug}
          quiet
          sizes="10rem"
          className="depth-art aspect-square w-24 shrink-0 rounded-2xl sm:w-32 lg:w-36"
        />
        <div className="min-w-0 flex-1">
          <p className="text-kicker flex items-center gap-2 text-muted-foreground">
            <span className="size-2 rounded-full bg-tone" aria-hidden />
            <span className="truncate">{category}</span>
          </p>
          <Heading className="mt-1.5 text-teaser">
            <Link href={href} className={cn("transition-colors group-hover:text-primary", STRETCHED)}>
              {app.title}
            </Link>
          </Heading>
          <p className="mt-1.5 line-clamp-2 text-sm text-muted-foreground">{app.excerpt}</p>
          <div className="mt-3">
            <DevStatusBadge status={app.devStatus} />
          </div>
        </div>
      </article>
    );
  }

  if (kind === "spotlight") {
    return (
      <article
        className={cn(
          "group relative isolate flex h-full flex-col overflow-hidden rounded-4xl bg-tone-deep text-tone-ink",
          split && "lg:grid lg:grid-cols-[minmax(0,1.35fr)_minmax(0,1fr)]",
          toneClass(app.id),
          className,
        )}
        style={ON_TONE}
      >
        <div className={cn("p-2.5 sm:p-3", split ? "lg:order-2 lg:p-4" : "pb-0 sm:pb-0")}>
          <ContentCover
            src={app.coverUrl}
            alt=""
            seed={app.id}
            name={app.title}
            type="application"
            categorySlug={app.category?.slug}
            priority={priority}
            sizes={split ? "(min-width: 1024px) 55vw, 100vw" : "(min-width: 1024px) 40rem, 100vw"}
            className={cn(
              "rounded-[1.75rem] ring-1 ring-white/25 transition-transform duration-700 ease-(--ease-soft) group-hover:scale-[0.985]",
              split ? "aspect-[4/3] lg:aspect-[5/4]" : "aspect-[4/3] sm:aspect-[16/11]",
            )}
          />
        </div>
        <div className={cn("flex flex-1 flex-col p-6 sm:p-8", split && "lg:justify-between lg:p-10 xl:p-12")}>
          <div>
            <div className="flex flex-wrap items-center gap-2">
              <DevStatusBadge status={app.devStatus} className="border-current/30 bg-white/15 text-tone-ink" />
              <span className="text-kicker">{category}</span>
            </div>
            <Heading className={cn("mt-5 text-headline", split && "lg:text-[clamp(2.5rem,1rem+2.6vw,3.75rem)]")}>
              <Link href={href} className={STRETCHED}>
                {app.title}
              </Link>
            </Heading>
            <p className="mt-3 max-w-xl text-[0.9375rem] leading-relaxed md:text-base">{app.excerpt}</p>
          </div>
          <div className="mt-6 flex flex-wrap items-end justify-between gap-4 md:mt-8">
            {tech(4)}
            {actions("pill", true)}
          </div>
        </div>
      </article>
    );
  }

  // tile
  return (
    <article className={cn("group depth relative flex h-full flex-col rounded-3xl", toneClass(app.id), className)}>
      <ContentCover
        src={app.coverUrl}
        alt=""
        seed={app.id}
        name={app.title}
        type="application"
        categorySlug={app.category?.slug}
        priority={priority}
        className="depth-art aspect-[4/3] rounded-3xl"
      />
      <div className="flex flex-1 flex-col px-1 pt-5">
        <div className="flex items-start gap-3">
          <AppIcon name={app.title} src={app.iconUrl} seed={app.id} className="size-11 text-lg" />
          <div className="min-w-0 flex-1">
            <Heading className="text-teaser">
              <Link href={href} className={STRETCHED}>
                {app.title}
              </Link>
            </Heading>
            <p className="text-kicker mt-1 truncate text-muted-foreground">{category}</p>
          </div>
          <DevStatusBadge status={app.devStatus} className="shrink-0" />
        </div>
        <p className="mt-3 line-clamp-2 text-sm leading-relaxed text-muted-foreground">{app.excerpt}</p>
        <div className="mt-auto flex flex-wrap items-center justify-between gap-3 pt-5">
          {tech(3)}
          {actions("sm")}
        </div>
      </div>
    </article>
  );
}
