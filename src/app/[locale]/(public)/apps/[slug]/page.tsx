import { ArrowUpRight } from "lucide-react";
import { GithubIcon } from "@/components/common/brand-icons";
import type { Metadata } from "next";
import Image from "next/image";
import { notFound } from "next/navigation";
import { getTranslations } from "next-intl/server";
import { AppCard } from "@/components/apps/app-card";
import { AppIcon } from "@/components/apps/app-icon";
import { LaunchLink } from "@/components/apps/launch-link";
import { AppArtwork } from "@/components/artwork/app-artwork";
import { DevStatusBadge } from "@/components/common/badges";
import { Tag } from "@/components/common/chip";
import { Breadcrumbs } from "@/components/common/breadcrumbs";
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
import { cn } from "@/lib/utils";
import { ON_TONE, toneClass } from "@/lib/tone";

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
    <article>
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

      {/* The app's own colour block: identity, pitch and launch, beside its artwork. */}
      <header className={cn("grain relative isolate overflow-hidden bg-tone-deep text-tone-ink", toneClass(app.id))} style={ON_TONE}>
        <div aria-hidden className="absolute -top-1/3 -right-1/4 -z-10 size-[40rem] rounded-full bg-(--tone-3)/50 blur-[120px]" />
        <div aria-hidden className="absolute -bottom-1/2 -left-1/4 -z-10 size-[36rem] rounded-full bg-(--tone-2)/50 blur-[120px]" />
        <div className="container-page pt-6 pb-14 md:pt-8 md:pb-20 lg:pb-24">
          <Breadcrumbs items={[{ label: tn("apps"), href: "/apps" }, { label: app.title }]} />

          <div className="mt-8 grid items-center gap-10 md:mt-12 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.1fr)] lg:gap-14">
            <div className="animate-enter min-w-0">
              <AppIcon name={app.title} src={app.iconUrl} seed={app.id} className="size-16 text-3xl ring-4 ring-white/25 md:size-20 md:text-4xl" />
              <div className="mt-6 flex flex-wrap items-center gap-2.5">
                <DevStatusBadge status={app.devStatus} className="border-current/30 bg-white/15 text-tone-ink" />
                {category && <span className="text-kicker">{category}</span>}
              </div>
              <h1 className="text-display mt-4">{app.title}</h1>
              <p className="mt-5 max-w-xl text-lg leading-relaxed md:text-xl">{app.excerpt}</p>
              <div className="mt-8 flex flex-col gap-3 xs:flex-row xs:flex-wrap md:mt-10">
                {app.demoUrl ? (
                  <LaunchLink href={app.demoUrl} size="xl" variant="light">
                    {t("launch")}
                    {isExternal(app.demoUrl) && <ArrowUpRight aria-hidden />}
                  </LaunchLink>
                ) : (
                  <p className="inline-flex min-h-13 items-center rounded-full border border-dashed border-current/40 px-6 text-sm">{t("noDemo")}</p>
                )}
                {app.githubUrl && (
                  <Button
                    size="xl"
                    variant="glass"
                    className="border-current/30 text-tone-ink"
                    nativeButton={false}
                    render={<a href={app.githubUrl} target="_blank" rel="noopener noreferrer" />}
                  >
                    <GithubIcon />
                    {t("sourceCode")}
                  </Button>
                )}
              </div>
            </div>

            <div className="animate-enter [--enter-delay:150ms] lg:[perspective:80rem]">
              {app.coverUrl ? (
                <figure className="overflow-hidden rounded-[1.75rem] bg-card shadow-[0_40px_80px_-30px_rgb(10_12_30/0.6)] ring-1 ring-white/30 lg:[transform:rotateY(-8deg)_rotateX(3deg)]">
                  <div aria-hidden className="flex h-10 items-center gap-1.5 border-b border-black/5 bg-surface-2 px-4">
                    <span className="size-2.5 rounded-full bg-[#ff6b6b]" />
                    <span className="size-2.5 rounded-full bg-[#ffc24b]" />
                    <span className="size-2.5 rounded-full bg-[#3ddc97]" />
                    {app.demoUrl && isExternal(app.demoUrl) && (
                      <span className="mx-auto hidden max-w-xs truncate rounded-full bg-card px-3 py-0.5 font-mono text-xs text-muted-foreground sm:block">
                        {hostname(app.demoUrl)}
                      </span>
                    )}
                  </div>
                  <div className="relative aspect-[16/10]">
                    <Image
                      src={app.coverUrl}
                      alt={t("coverAlt", { name: app.title })}
                      fill
                      loading="eager"
                      fetchPriority="high"
                      sizes="(min-width: 1024px) 50vw, 100vw"
                      className="object-cover"
                      unoptimized={app.coverUrl.endsWith(".svg")}
                    />
                  </div>
                </figure>
              ) : (
                <AppArtwork
                  seed={app.id}
                  name={app.title}
                  categorySlug={app.category?.slug}
                  className="aspect-[4/3] rounded-[1.75rem] shadow-[0_40px_80px_-30px_rgb(10_12_30/0.6)] ring-1 ring-white/30 lg:[transform:rotateY(-8deg)_rotateX(3deg)]"
                />
              )}
            </div>
          </div>
        </div>
      </header>

      <div className="container-page grid grid-cols-1 gap-14 pt-14 pb-20 md:pt-20 lg:grid-cols-[minmax(0,1fr)_20rem] lg:gap-20">
        <div className="min-w-0 space-y-16 md:space-y-20">
          {app.features.length > 0 && (
            <section aria-labelledby="app-features" className={toneClass(app.id)}>
              <h2 id="app-features" className="text-section">
                {t("features")}
              </h2>
              <ol className="mt-8 grid grid-cols-1 gap-x-10 sm:grid-cols-2 md:mt-10">
                {app.features.map((feature, index) => (
                  <li key={feature} className="flex gap-5 border-t-2 border-foreground py-6">
                    <span aria-hidden className="font-display text-3xl leading-none font-extrabold tracking-tighter text-tone tabular-nums">
                      {String(index + 1).padStart(2, "0")}
                    </span>
                    <span className="text-[1.0625rem] leading-snug font-medium">{feature}</span>
                  </li>
                ))}
              </ol>
            </section>
          )}
          {app.content.trim() && (
            <section aria-labelledby="app-about">
              <h2 id="app-about" className="text-section mb-8">
                {t("about")}
              </h2>
              <Markdown source={app.content} className="md:prose-base" />
            </section>
          )}
        </div>

        <aside aria-labelledby="app-info" className="h-fit lg:sticky lg:top-[calc(var(--header-height)+2rem)]">
          <h2 id="app-info" className="text-kicker border-b-2 border-foreground pb-3">
            {t("projectInfo")}
          </h2>
          <dl className="divide-y text-[0.9375rem] [&>div]:py-4">
            <div>
              <dt className="text-kicker text-[0.65rem] text-muted-foreground">{t("statusLabel")}</dt>
              <dd className="mt-2">
                <DevStatusBadge status={app.devStatus} />
              </dd>
            </div>
            {category && (
              <div>
                <dt className="text-kicker text-[0.65rem] text-muted-foreground">{t("categoryLabel")}</dt>
                <dd className="mt-1 font-medium">{category}</dd>
              </div>
            )}
            {app.technologies.length > 0 && (
              <div>
                <dt className="text-kicker text-[0.65rem] text-muted-foreground">{t("techStack")}</dt>
                <dd className="mt-2.5 flex flex-wrap gap-1.5">
                  {app.technologies.map((tech) => (
                    <Tag key={tech} className="px-3 py-1 text-xs text-foreground">
                      {tech}
                    </Tag>
                  ))}
                </dd>
              </div>
            )}
            <div>
              <dt className="text-kicker text-[0.65rem] text-muted-foreground">{t("published")}</dt>
              <dd className="mt-1 font-medium">
                <FormattedDate value={app.publishedAt} style="long" />
              </dd>
            </div>
            <div>
              <dt className="text-kicker text-[0.65rem] text-muted-foreground">{t("lastUpdated")}</dt>
              <dd className="mt-1 font-medium">
                <FormattedDate value={app.updatedAt} style="long" />
              </dd>
            </div>
            {app.demoUrl && (
              <div>
                <dt className="text-kicker text-[0.65rem] text-muted-foreground">{t("demoUrl")}</dt>
                <dd className="mt-1 font-medium break-all">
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
                <dt className="text-kicker text-[0.65rem] text-muted-foreground">{t("repository")}</dt>
                <dd className="mt-1 font-medium break-all">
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
        <section aria-labelledby="related-apps" className="reveal border-t bg-card">
          <div className="container-page section-y">
            <h2 id="related-apps" className="text-section mb-10 md:mb-14">
              {t("related")}
            </h2>
            <ul className="grid grid-cols-1 gap-x-8 gap-y-14 md:grid-cols-2 lg:grid-cols-3">
              {relatedApps.map((item) => (
                <li key={item.id}>
                  <AppCard app={item} />
                </li>
              ))}
            </ul>
          </div>
        </section>
      )}
    </article>
  );
}
