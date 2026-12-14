import { ArrowUpRight } from "lucide-react";
import { getLocale, getTranslations } from "next-intl/server";
import { GithubIcon } from "@/components/common/brand-icons";
import { DevStatusBadge } from "@/components/common/badges";
import { Tag } from "@/components/common/chip";
import { ContentCover } from "@/components/common/content-cover";
import { FormattedDate } from "@/components/common/formatted-date";
import { Button } from "@/components/ui/button";
import { Link } from "@/i18n/navigation";
import type { ApplicationSummary } from "@/types/content";
import { contentPath, isExternalUrl } from "@/lib/utils/url";
import { cn } from "@/lib/utils";
import { AppIcon } from "./app-icon";
import { LaunchLink } from "./launch-link";

/**
 * Application card. The whole card opens the details page (a stretched link);
 * the launch and source buttons sit above that link so they stay separate
 * targets. `featured` adds the cover or illustration on top.
 */
export async function AppCard({
  app,
  headingLevel = 3,
  variant = "default",
  priority,
}: {
  app: ApplicationSummary;
  headingLevel?: 2 | 3;
  variant?: "default" | "featured";
  priority?: boolean;
}) {
  const [t, locale] = await Promise.all([getTranslations("apps"), getLocale()]);
  const Heading = headingLevel === 2 ? "h2" : "h3";
  const href = contentPath("application", app.slug);
  const shownTech = app.technologies.slice(0, 3);
  const moreTech = app.technologies.length - shownTech.length;
  const featured = variant === "featured";

  return (
    <article className="panel lift group relative flex h-full flex-col overflow-hidden">
      {featured && (
        <ContentCover
          src={app.coverUrl}
          alt=""
          seed={app.id}
          type="application"
          categorySlug={app.category?.slug}
          priority={priority}
          className="border-b"
        />
      )}
      <div className="flex flex-1 flex-col p-5">
        <div className="flex items-start gap-3.5">
          <AppIcon name={app.title} src={app.iconUrl} className={cn(featured && "relative z-10 -mt-11 size-14 ring-4 ring-card")} />
          <div className={cn("min-w-0 flex-1", featured && "pt-0.5")}>
            <Heading className="text-base leading-snug font-semibold">
              <Link
                href={href}
                className="rounded-sm after:absolute after:inset-0 after:rounded-xl focus-visible:outline-none focus-visible:after:ring-3 focus-visible:after:ring-ring/50"
              >
                {app.title}
              </Link>
            </Heading>
            <div className="mt-1.5 flex min-w-0 items-center gap-2">
              <DevStatusBadge status={app.devStatus} className="shrink-0" />
              <span className="truncate text-xs text-muted-foreground">
                {app.category?.name[locale as "vi" | "en"] ?? t("uncategorized")}
              </span>
            </div>
          </div>
        </div>

        <p className="mt-4 line-clamp-2 text-sm text-muted-foreground">{app.excerpt}</p>

        {shownTech.length > 0 && (
          <ul className="mt-4 flex flex-wrap gap-1.5" aria-label={t("techStack")}>
            {shownTech.map((tech) => (
              <li key={tech}>
                <Tag>{tech}</Tag>
              </li>
            ))}
            {moreTech > 0 && (
              <li>
                <Tag className="bg-transparent">+{moreTech}</Tag>
              </li>
            )}
          </ul>
        )}

        <div className="mt-auto flex items-center gap-2 pt-5">
          <p className="mr-auto text-xs text-muted-foreground">
            {t("lastUpdated")} <FormattedDate value={app.updatedAt} />
          </p>
          {app.githubUrl && (
            <Button
              variant="ghost"
              size="icon-sm"
              className="relative z-10"
              render={<a href={app.githubUrl} target="_blank" rel="noopener noreferrer" />}
              nativeButton={false}
              aria-label={t("githubAria", { name: app.title })}
            >
              <GithubIcon />
            </Button>
          )}
          {app.demoUrl ? (
            <LaunchLink href={app.demoUrl} size="sm" className="relative z-10">
              {t("open")}
              {isExternalUrl(app.demoUrl) && <ArrowUpRight aria-hidden />}
            </LaunchLink>
          ) : (
            <span aria-hidden className="inline-flex items-center gap-1 text-[0.8rem] font-medium text-primary">
              {t("details")}
              <ArrowUpRight className="size-3.5" aria-hidden />
            </span>
          )}
        </div>
      </div>
    </article>
  );
}
