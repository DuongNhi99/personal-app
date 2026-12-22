import type { Metadata } from "next";
import { ArrowRight, ArrowUpRight } from "lucide-react";
import { getTranslations } from "next-intl/server";
import { ProfileOrbit } from "@/components/about/profile-orbit";
import { AppCard } from "@/components/apps/app-card";
import { StageLights } from "@/components/artwork/stage-lights";
import { ArticleCard } from "@/components/blog/article-card";
import { ArrowLink, SectionHeading } from "@/components/common/page-header";
import { SocialLinks } from "@/components/common/social-links";
import { Hero } from "@/components/home/hero";
import { SkillTape } from "@/components/home/skill-tape";
import { NewsCard } from "@/components/news/news-card";
import { JsonLd } from "@/components/seo/json-ld";
import { Button } from "@/components/ui/button";
import { HOME_LIMITS } from "@/constants/content";
import { Link } from "@/i18n/navigation";
import type { Locale } from "@/i18n/routing";
import { getApplications, getArticles, getNews } from "@/lib/data/content";
import { getSiteSettings } from "@/lib/data/settings";
import { pageMetadata } from "@/lib/seo";
import { absoluteUrl } from "@/lib/utils/url";

export async function generateMetadata({ params }: PageProps<"/[locale]">): Promise<Metadata> {
  const { locale } = (await params) as { locale: Locale };
  const settings = await getSiteSettings();
  return {
    ...pageMetadata({
      locale,
      title: settings.seo.title[locale],
      description: settings.seo.description[locale],
      pathFor: () => "/",
      image: settings.seo.ogImageUrl || null,
    }),
    title: { absolute: settings.seo.title[locale] },
  };
}

/**
 * The home page is a preview with a rhythm: night hero → skills tape → apps
 * (paper) → journal (white) → newsroom (night) → about (electric blue) →
 * footer (night). Each section has its own composition; a section with
 * nothing to show is left out and the numbering follows what is shown.
 */
export default async function HomePage({ params }: PageProps<"/[locale]">) {
  const { locale } = (await params) as { locale: Locale };
  const [t, tApps, tCommon, settings, apps, articles, news] = await Promise.all([
    getTranslations("home"),
    getTranslations("apps"),
    getTranslations("common"),
    getSiteSettings(),
    getApplications(locale),
    getArticles(locale),
    getNews(locale),
  ]);

  const featuredApps = (apps.some((app) => app.isFeatured) ? apps.filter((app) => app.isFeatured) : apps).slice(
    0,
    Math.min(settings.home.featuredAppsLimit, HOME_LIMITS.apps),
  );
  const [leadApp, ...moreApps] = featuredApps;
  const [leadArticle, ...moreArticles] = articles.slice(0, Math.min(settings.home.latestArticlesLimit, HOME_LIMITS.articles));
  const [leadNews, ...moreNews] = news.slice(0, HOME_LIMITS.news);
  const { profile } = settings;
  const career = profile.career[0];

  const shown = [leadApp && "apps", leadArticle && "articles", leadNews && "news", "about"].filter(Boolean);
  const indexOf = (key: string) => shown.indexOf(key) + 1;

  return (
    <>
      <JsonLd
        data={[
          {
            "@context": "https://schema.org",
            "@type": "WebSite",
            name: settings.general.siteName,
            url: absoluteUrl(locale),
            inLanguage: locale,
            description: settings.seo.description[locale],
          },
          {
            "@context": "https://schema.org",
            "@type": "Person",
            name: profile.fullName,
            jobTitle: profile.title[locale],
            description: profile.shortBio[locale],
            url: absoluteUrl(locale, "/about"),
            image: profile.avatarUrl || undefined,
            sameAs: [settings.social.github, settings.social.linkedin, settings.social.facebook, settings.social.x].filter(Boolean),
          },
        ]}
      />

      <Hero
        settings={settings}
        locale={locale}
        counts={{ apps: apps.length, articles: articles.length, news: news.length }}
        stage={{
          app: leadApp && {
            id: leadApp.id,
            title: leadApp.title,
            category: leadApp.category?.name[locale] ?? "",
            status: tApps(`devStatus.${leadApp.devStatus}`),
            live: leadApp.devStatus === "production",
          },
          article: leadArticle && {
            id: leadArticle.id,
            title: leadArticle.title,
            category: leadArticle.category?.name[locale] ?? "",
            readTime: tCommon("minutesRead", { count: leadArticle.readingMinutes }),
          },
        }}
      />

      <SkillTape items={profile.skills} label={t("about.skills")} className="-mt-8 md:-mt-12" />

      {/* Apps: a colour-block spotlight beside smaller supporting apps. */}
      {leadApp && (
        <section aria-labelledby="featured-apps" className="container-page pt-10 pb-20 md:pt-14 md:pb-28 lg:pb-32">
          <SectionHeading
            id="featured-apps"
            index={indexOf("apps")}
            kicker={t("featuredApps.kicker")}
            title={t("featuredApps.title")}
            description={t("featuredApps.description")}
            action={<ArrowLink href="/apps">{t("featuredApps.viewAll")}</ArrowLink>}
          />
          <div className="grid grid-cols-1 gap-10 lg:grid-cols-12 lg:gap-10">
            <AppCard app={leadApp} variant="spotlight" className={moreApps.length > 0 ? "lg:col-span-7" : "lg:col-span-12"} split={moreApps.length === 0} />
            {moreApps.length > 0 && (
              <ul className="flex flex-col gap-8 lg:col-span-5 lg:justify-between lg:gap-6">
                {moreApps.map((app) => (
                  <li key={app.id}>
                    <AppCard app={app} variant="compact" />
                  </li>
                ))}
                <li>
                  <Link
                    href="/apps"
                    className="group flex items-center justify-between gap-6 rounded-3xl border-2 border-dashed border-foreground/15 p-6 transition-colors hover:border-primary-solid hover:bg-accent/60 md:p-7"
                  >
                    <span>
                      <span className="text-kicker block text-muted-foreground">{t("featuredApps.libraryKicker")}</span>
                      <span className="mt-2 block font-display text-2xl font-bold tracking-tight md:text-3xl">
                        {t("featuredApps.library", { count: apps.length })}
                      </span>
                    </span>
                    <span className="grid size-14 shrink-0 place-items-center rounded-full bg-foreground text-background transition-[background-color,transform] duration-300 group-hover:-rotate-45 group-hover:bg-primary-solid group-hover:text-white">
                      <ArrowRight className="size-5" aria-hidden />
                    </span>
                  </Link>
                </li>
              </ul>
            )}
          </div>
        </section>
      )}

      {/* Journal: the lead story beside a ruled list, like a magazine front. */}
      {leadArticle && (
        <section aria-labelledby="latest-articles" className="border-t bg-card">
          <div className="container-page section-y">
            <SectionHeading
              id="latest-articles"
              index={indexOf("articles")}
              kicker={t("latestArticles.kicker")}
              title={t("latestArticles.title")}
              description={t("latestArticles.description")}
              action={<ArrowLink href="/blog">{t("latestArticles.viewAll")}</ArrowLink>}
            />
            <div className="grid grid-cols-1 gap-10 lg:grid-cols-12 lg:gap-14">
              <ArticleCard article={leadArticle} variant="lead" className="lg:col-span-7" />
              {moreArticles.length > 0 && (
                <ol className="divide-y border-t-2 border-foreground lg:col-span-5">
                  {moreArticles.map((article) => (
                    <li key={article.id}>
                      <ArticleCard article={article} variant="row" />
                    </li>
                  ))}
                </ol>
              )}
            </div>
          </div>
        </section>
      )}

      {/* Newsroom: a night band. Top story beside a numbered feed. */}
      {leadNews && (
        <section aria-labelledby="latest-news" className="stage dark relative isolate overflow-hidden">
          <StageLights variant="quiet" />
          <div className="container-page section-y">
            <SectionHeading
              id="latest-news"
              index={indexOf("news")}
              kicker={t("latestNews.kicker")}
              title={t("latestNews.title")}
              description={t("latestNews.description")}
              action={<ArrowLink href="/news">{t("latestNews.viewAll")}</ArrowLink>}
            />
            <div className="grid grid-cols-1 gap-10 lg:grid-cols-12 lg:gap-14">
              <NewsCard item={leadNews} layout="feature" className="lg:col-span-7" />
              {moreNews.length > 0 && (
                <ol className="divide-y border-t-2 border-white/80 lg:col-span-5">
                  {moreNews.map((item, i) => (
                    <li key={item.id}>
                      <NewsCard item={item} layout="feed" index={i + 2} />
                    </li>
                  ))}
                </ol>
              )}
            </div>
          </div>
        </section>
      )}

      {/* About: the electric-blue block. */}
      <section aria-labelledby="about-me" className="block-electric relative isolate overflow-hidden">
        <div aria-hidden className="grain absolute inset-0 -z-10" />
        <div aria-hidden className="absolute -top-1/3 -right-1/4 -z-10 size-[44rem] rounded-full bg-brand-violet/50 blur-[140px]" />
        <div className="container-page section-y grid grid-cols-1 items-center gap-12 lg:grid-cols-12 lg:gap-10">
          <div className="min-w-0 lg:col-span-7">
            <p className="text-kicker flex items-center gap-4" aria-hidden>
              <span>{String(indexOf("about")).padStart(2, "0")}</span>
              <span className="h-px w-16 bg-white/50" />
              <span>{t("about.kicker")}</span>
            </p>
            <h2 id="about-me" className="sr-only">
              {t("about.title")}
            </h2>
            <p className="text-statement mt-8">{profile.shortBio[locale]}</p>

            {career && (
              <dl className="mt-10 grid max-w-xl grid-cols-1 gap-6 border-t border-white/25 pt-6 sm:grid-cols-2">
                <div>
                  <dt className="text-kicker text-[0.68rem]">{t("about.now")}</dt>
                  <dd className="mt-2 font-display text-xl font-semibold tracking-tight">
                    {career.role[locale]}
                    {career.organization && <span className="block text-base font-normal">{career.organization}</span>}
                  </dd>
                </div>
                <div>
                  <dt className="text-kicker text-[0.68rem]">{t("about.based")}</dt>
                  <dd className="mt-2 font-display text-xl font-semibold tracking-tight">{profile.location[locale]}</dd>
                </div>
              </dl>
            )}

            <div className="mt-10 flex flex-col gap-3 xs:flex-row xs:flex-wrap xs:items-center">
              <Button variant="light" size="xl" render={<Link href="/about" />} nativeButton={false}>
                {t("about.cta")}
                <ArrowRight aria-hidden />
              </Button>
              <Button variant="glass" size="xl" render={<Link href="/contact" />} nativeButton={false}>
                {t("about.contact")}
                <ArrowUpRight aria-hidden />
              </Button>
              <SocialLinks social={settings.social} className="[&_a]:text-white [&_a:hover]:bg-white/15" />
            </div>
          </div>
          <div className="mx-auto w-full max-w-[22rem] text-white sm:max-w-sm lg:col-span-5 lg:max-w-md">
            <ProfileOrbit name={profile.fullName} avatarUrl={profile.avatarUrl} skills={profile.skills} label={t("about.skills")} />
          </div>
        </div>
      </section>
    </>
  );
}
