import { ArrowUpRight, Check } from "lucide-react";
import { GithubIcon } from "@/components/common/brand-icons";
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { getTranslations } from "next-intl/server";
import { AppCard } from "@/components/apps/app-card";
import { AppIcon } from "@/components/apps/app-icon";
import { LaunchLink } from "@/components/apps/launch-link";
import { DevStatusBadge } from "@/components/common/badges";
import { Tag } from "@/components/common/chip";
import { Breadcrumbs } from "@/components/common/breadcrumbs";
import { ContentCover } from "@/components/common/content-cover";
import { FormattedDate } from "@/components/common/formatted-date";
import { Markdown } from "@/components/common/markdown";
import { UntranslatedNotice } from "@/components/common/untranslated-notice";
import { JsonLd, breadcrumbLd } from "@/components/seo/json-ld";
import { Button } from "@/components/ui/button";
import { redirect } from "@/i18n/navigation";
import type { Locale } from "@/i18n/routing";
import { findApplication, getApplications, related } from "@/lib/data/content";
import { detailMetadata } from "@/lib/detail-metadata";
import { slugParams } from "@/lib/static-params";
import { hostname } from "@/lib/utils/format";
import { absoluteUrl, contentPath, isExternalUrl as isExternal } from "@/lib/utils/url";

export function generateStaticParams() {
  return slugParams("application");
}

export async function generateMetadata({ params }: PageProps<"/[locale]/apps/[slug]">): Promise<Metadata> {
  const { locale, slug } = (await params) as { locale: Locale; slug: string };
  return detailMetadata("application", locale, await findApplication(locale, slug));
}

export default async function AppDetailPage({ params }: PageProps<"/[locale]/apps/[slug]">) {
  const { locale, slug } = (await params) as { locale: Locale; slug: string };
  const result = await findApplication(locale, slug);

  if (result.status === "not-found") notFound();
  if (result.status === "redirect") return redirect({ href: contentPath("application", result.slug), locale });
  if (result.status === "untranslated")
    return <UntranslatedNotice type="application" locale={locale} availableIn={result.availableIn} />;

  const app = result.item;
  const [t, tn, all] = await Promise.all([getTranslations("apps"), getTranslations("navigation"), getApplications(locale)]);
  const relatedApps = related(app, all);
  const category = app.category?.name[locale];

  return (
    <article className="container-page pt-6 pb-12 md:pt-10">
      <JsonLd
        data={[
          {
            "@context": "https://schema.org",
            "@type": "SoftwareApplication",
            name: app.title,
            description: app.excerpt,
            applicationCategory: category,
            operatingSystem: "Web",
            url: app.demoUrl && isExternal(app.demoUrl) ? app.demoUrl : absoluteUrl(locale, contentPath("application", app.slug)),
            datePublished: app.publishedAt,
            dateModified: app.updatedAt,
            inLanguage: locale,
            offers: { "@type": "Offer", price: "0", priceCurrency: "USD" },
          },
          breadcrumbLd([
            { name: tn("home"), url: absoluteUrl(locale) },
            { name: tn("apps"), url: absoluteUrl(locale, "/apps") },
            { name: app.title, url: absoluteUrl(locale, contentPath("application", app.slug)) },
          ]),
        ]}
      />
      <Breadcrumbs items={[{ label: tn("apps"), href: "/apps" }, { label: app.title }]} />

      <header className="animate-enter mt-8 flex flex-col gap-6 md:mt-10 lg:flex-row lg:items-end lg:justify-between">
        <div className="flex min-w-0 flex-col gap-5 sm:flex-row sm:items-start">
          <AppIcon name={app.title} src={app.iconUrl} className="size-16 rounded-2xl text-2xl md:size-20 md:text-3xl" />
          <div className="min-w-0">
            <h1 className="text-title font-semibold">{app.title}</h1>
            <div className="mt-2 flex flex-wrap items-center gap-2 text-sm text-muted-foreground">
              <DevStatusBadge status={app.devStatus} />
              {category && <span>{category}</span>}
            </div>
            <p className="mt-4 max-w-2xl text-base text-muted-foreground md:text-lg">{app.excerpt}</p>
          </div>
        </div>
        <div className="flex flex-col gap-2 xs:flex-row lg:shrink-0">
          {app.demoUrl ? (
            <LaunchLink href={app.demoUrl} size="lg">
              {t("launch")}
              {isExternal(app.demoUrl) && <ArrowUpRight aria-hidden />}
            </LaunchLink>
          ) : (
            <p className="rounded-lg border border-dashed px-4 py-2.5 text-sm text-muted-foreground">{t("noDemo")}</p>
          )}
          {app.githubUrl && (
            <Button
              size="lg"
              variant="outline"
              nativeButton={false}
              render={<a href={app.githubUrl} target="_blank" rel="noopener noreferrer" />}
            >
              <GithubIcon />
              {t("sourceCode")}
            </Button>
          )}
        </div>
      </header>

      {app.coverUrl && (
        <figure className="panel mt-10 overflow-hidden rounded-2xl shadow-float md:mt-12">
          <div aria-hidden className="flex h-9 items-center gap-1.5 border-b bg-surface-2/70 px-4">
            <span className="size-2.5 rounded-full bg-border" />
            <span className="size-2.5 rounded-full bg-border" />
            <span className="size-2.5 rounded-full bg-border" />
            {app.demoUrl && isExternal(app.demoUrl) && (
              <span className="mx-auto hidden max-w-xs truncate rounded-md bg-card px-3 py-0.5 text-xs text-muted-foreground sm:block">
                {hostname(app.demoUrl)}
              </span>
            )}
          </div>
          <ContentCover
            src={app.coverUrl}
            alt={t("coverAlt", { name: app.title })}
            seed={app.id}
            type="application"
            categorySlug={app.category?.slug}
            priority
            sizes="(min-width: 1344px) 1280px, 100vw"
            className="md:aspect-[2/1]"
          />
        </figure>
      )}

      <div className="mt-12 grid grid-cols-1 gap-12 md:mt-16 lg:grid-cols-[minmax(0,1fr)_20rem]">
        <div className="min-w-0 space-y-12">
          {app.features.length > 0 && (
            <section aria-labelledby="app-features">
              <h2 id="app-features" className="text-section font-semibold">
                {t("features")}
              </h2>
              <ul className="mt-6 grid grid-cols-1 gap-3 sm:grid-cols-2">
                {app.features.map((feature) => (
                  <li key={feature} className="panel-muted flex gap-3 rounded-xl p-4 text-sm">
                    <span className="grid size-5 shrink-0 place-items-center rounded-full bg-primary-solid text-white">
                      <Check className="size-3" strokeWidth={3} aria-hidden />
                    </span>
                    {feature}
                  </li>
                ))}
              </ul>
            </section>
          )}
          {app.content.trim() && (
            <section aria-labelledby="app-about">
              <h2 id="app-about" className="text-section mb-6 font-semibold">
                {t("about")}
              </h2>
              <Markdown source={app.content} className="md:prose-base" />
            </section>
          )}
        </div>

        <aside aria-labelledby="app-info" className="panel h-fit p-5 lg:sticky lg:top-[calc(var(--header-height)+1.5rem)]">
          <h2 id="app-info" className="text-sm font-semibold">
            {t("projectInfo")}
          </h2>
          <dl className="mt-2 divide-y text-sm [&>div]:py-3 [&>div:last-child]:pb-0">
            <div>
              <dt className="text-muted-foreground">{t("statusLabel")}</dt>
              <dd className="mt-1">
                <DevStatusBadge status={app.devStatus} />
              </dd>
            </div>
            {category && (
              <div>
                <dt className="text-muted-foreground">{t("categoryLabel")}</dt>
                <dd className="mt-1">{category}</dd>
              </div>
            )}
            {app.technologies.length > 0 && (
              <div>
                <dt className="text-muted-foreground">{t("techStack")}</dt>
                <dd className="mt-2 flex flex-wrap gap-1.5">
                  {app.technologies.map((tech) => (
                    <Tag key={tech}>{tech}</Tag>
                  ))}
                </dd>
              </div>
            )}
            <div>
              <dt className="text-muted-foreground">{t("published")}</dt>
              <dd className="mt-1">
                <FormattedDate value={app.publishedAt} style="long" />
              </dd>
            </div>
            <div>
              <dt className="text-muted-foreground">{t("lastUpdated")}</dt>
              <dd className="mt-1">
                <FormattedDate value={app.updatedAt} style="long" />
              </dd>
            </div>
            {app.demoUrl && (
              <div>
                <dt className="text-muted-foreground">{t("demoUrl")}</dt>
                <dd className="mt-1 break-all">
                  {isExternal(app.demoUrl) ? (
                    <a href={app.demoUrl} target="_blank" rel="noopener noreferrer" className="text-primary hover:underline">
                      {hostname(app.demoUrl)}
                    </a>
                  ) : (
                    <span>{t("internalApp")}</span>
                  )}
                </dd>
              </div>
            )}
            {app.githubUrl && (
              <div>
                <dt className="text-muted-foreground">{t("repository")}</dt>
                <dd className="mt-1 break-all">
                  <a href={app.githubUrl} target="_blank" rel="noopener noreferrer" className="text-primary hover:underline">
                    {hostname(app.githubUrl)}
                  </a>
                </dd>
              </div>
            )}
          </dl>
        </aside>
      </div>

      {relatedApps.length > 0 && (
        <section aria-labelledby="related-apps" className="reveal mt-16 border-t pt-12 md:mt-20 md:pt-16">
          <h2 id="related-apps" className="text-section mb-6 font-semibold md:mb-8">
            {t("related")}
          </h2>
          <ul className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3 lg:gap-5">
            {relatedApps.map((item) => (
              <li key={item.id}>
                <AppCard app={item} />
              </li>
            ))}
          </ul>
        </section>
      )}
    </article>
  );
}
