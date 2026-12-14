import type { Metadata } from "next";
import Image from "next/image";
import { getTranslations } from "next-intl/server";
import { AppCard } from "@/components/apps/app-card";
import { ArticleCard } from "@/components/blog/article-card";
import { Tag } from "@/components/common/chip";
import { EmptyState } from "@/components/common/empty-state";
import { ArrowLink, SectionHeading } from "@/components/common/page-header";
import { FeaturedTopics } from "@/components/home/featured-topics";
import { Hero } from "@/components/home/hero";
import { NewsCard } from "@/components/news/news-card";
import { JsonLd } from "@/components/seo/json-ld";
import type { Locale } from "@/i18n/routing";
import { getApplications, getArticles, getNews } from "@/lib/data/content";
import { getSiteSettings } from "@/lib/data/settings";
import { pageMetadata } from "@/lib/seo";
import { initials } from "@/lib/utils/format";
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

export default async function HomePage({ params }: PageProps<"/[locale]">) {
  const { locale } = (await params) as { locale: Locale };
  const [t, settings, apps, articles, news] = await Promise.all([
    getTranslations("home"),
    getSiteSettings(),
    getApplications(locale),
    getArticles(locale),
    getNews(locale),
  ]);

  const featuredApps = (apps.some((app) => app.isFeatured) ? apps.filter((app) => app.isFeatured) : apps).slice(
    0,
    settings.home.featuredAppsLimit,
  );
  const latestArticles = articles.slice(0, settings.home.latestArticlesLimit);
  const [leadArticle, ...moreArticles] = latestArticles;
  const latestNews = news.slice(0, 3);
  const { profile } = settings;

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

      <Hero settings={settings} locale={locale} counts={{ apps: apps.length, articles: articles.length, news: news.length }} />

      {/* Featured applications */}
      <section aria-labelledby="featured-apps" className="container-page reveal py-10 md:py-14 lg:py-16">
        <SectionHeading
          id="featured-apps"
          title={t("featuredApps.title")}
          description={t("featuredApps.description")}
          action={<ArrowLink href="/apps">{t("featuredApps.viewAll")}</ArrowLink>}
        />
        {featuredApps.length > 0 ? (
          <ul className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3 lg:gap-5">
            {featuredApps.map((app) => (
              <li key={app.id}>
                <AppCard app={app} />
              </li>
            ))}
          </ul>
        ) : (
          <EmptyState title={t("featuredApps.empty")} />
        )}
      </section>

      {/* Latest articles: one lead story and a compact list */}
      <section aria-labelledby="latest-articles" className="container-page reveal py-10 md:py-14 lg:py-16">
        <SectionHeading
          id="latest-articles"
          title={t("latestArticles.title")}
          description={t("latestArticles.description")}
          action={<ArrowLink href="/blog">{t("latestArticles.viewAll")}</ArrowLink>}
        />
        {leadArticle ? (
          <div className="grid grid-cols-1 gap-6 lg:grid-cols-[minmax(0,1.2fr)_minmax(0,1fr)] lg:gap-10">
            <ArticleCard article={leadArticle} variant="featured" stacked />
            {moreArticles.length > 0 && (
              <ul className="-my-4 divide-y">
                {moreArticles.map((article) => (
                  <li key={article.id}>
                    <ArticleCard article={article} variant="row" />
                  </li>
                ))}
              </ul>
            )}
          </div>
        ) : (
          <EmptyState title={t("latestArticles.empty")} />
        )}
      </section>

      {/* Tech news feed and topic shortcuts */}
      <section aria-label={t("latestNews.title")} className="container-page reveal py-10 md:py-14 lg:py-16">
        <div
          className={
            latestNews.length > 0
              ? "grid grid-cols-1 gap-12 lg:grid-cols-[minmax(0,1.5fr)_minmax(0,1fr)] lg:gap-14"
              : undefined
          }
        >
          {latestNews.length > 0 && (
            <div className="min-w-0">
              <SectionHeading
                id="latest-news"
                title={t("latestNews.title")}
                description={t("latestNews.description")}
                action={<ArrowLink href="/news">{t("latestNews.viewAll")}</ArrowLink>}
              />
              <ul className="panel divide-y px-4 md:px-6">
                {latestNews.map((item) => (
                  <li key={item.id}>
                    <NewsCard item={item} layout="compact" />
                  </li>
                ))}
              </ul>
            </div>
          )}
          <FeaturedTopics />
        </div>
      </section>

      {/* About */}
      <section aria-labelledby="about-me" className="container-page reveal py-10 md:py-14 lg:py-16">
        <div className="panel-muted grid grid-cols-1 gap-8 rounded-2xl p-6 sm:p-8 md:grid-cols-[minmax(0,1.3fr)_minmax(0,1fr)] md:gap-12 md:p-10 lg:p-12">
          <div className="min-w-0">
            <div className="flex items-center gap-4">
              {profile.avatarUrl ? (
                <Image src={profile.avatarUrl} alt="" width={56} height={56} className="size-14 rounded-2xl border object-cover" />
              ) : (
                <span
                  aria-hidden
                  className="grid size-14 shrink-0 place-items-center rounded-2xl bg-[linear-gradient(135deg,var(--color-brand-blue-soft),var(--color-brand-violet))] text-lg font-semibold text-white"
                >
                  {initials(profile.fullName)}
                </span>
              )}
              <div className="min-w-0">
                <h2 id="about-me" className="text-section font-semibold">
                  {t("about.title")}
                </h2>
                <p className="text-sm text-muted-foreground">{profile.title[locale]}</p>
              </div>
            </div>
            <p className="mt-5 max-w-prose text-muted-foreground md:text-lg">{profile.shortBio[locale]}</p>
            <ArrowLink href="/about" className="mt-4">
              {t("about.cta")}
            </ArrowLink>
          </div>
          <div className="space-y-6">
            <div>
              <h3 className="text-sm font-semibold">{t("about.skills")}</h3>
              <ul className="mt-3 flex flex-wrap gap-1.5">
                {profile.skills.map((skill) => (
                  <li key={skill}>
                    <Tag className="bg-card px-2.5 py-1 text-[0.8125rem] text-foreground shadow-soft">{skill}</Tag>
                  </li>
                ))}
              </ul>
            </div>
            {profile.interests[locale].length > 0 && (
              <div>
                <h3 className="text-sm font-semibold">{t("about.interests")}</h3>
                <p className="mt-2 text-sm text-muted-foreground">{profile.interests[locale].join(" · ")}</p>
              </div>
            )}
          </div>
        </div>
      </section>
    </>
  );
}
