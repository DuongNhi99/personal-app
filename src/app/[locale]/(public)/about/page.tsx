import { MapPin } from "lucide-react";
import type { Metadata } from "next";
import Image from "next/image";
import { getTranslations } from "next-intl/server";
import { AppCard } from "@/components/apps/app-card";
import { Tag } from "@/components/common/chip";
import { ArrowLink } from "@/components/common/page-header";
import { SocialLinks } from "@/components/common/social-links";
import { JsonLd } from "@/components/seo/json-ld";
import { Button } from "@/components/ui/button";
import { Link } from "@/i18n/navigation";
import type { Locale } from "@/i18n/routing";
import { getApplications } from "@/lib/data/content";
import { getSiteSettings } from "@/lib/data/settings";
import { pageMetadata } from "@/lib/seo";
import { initials } from "@/lib/utils/format";
import { absoluteUrl } from "@/lib/utils/url";

export async function generateMetadata({ params }: PageProps<"/[locale]/about">): Promise<Metadata> {
  const { locale } = (await params) as { locale: Locale };
  const [t, settings] = await Promise.all([getTranslations({ locale, namespace: "about" }), getSiteSettings()]);
  return pageMetadata({
    locale,
    title: t("title"),
    description: settings.profile.shortBio[locale] || t("description"),
    pathFor: () => "/about",
    image: settings.profile.avatarUrl || null,
  });
}

function Paragraphs({ text }: { text: string }) {
  return (
    <>
      {text
        .split(/\n{2,}/)
        .filter(Boolean)
        .map((paragraph, index) => (
          <p key={index}>{paragraph}</p>
        ))}
    </>
  );
}

export default async function AboutPage({ params }: PageProps<"/[locale]/about">) {
  const { locale } = (await params) as { locale: Locale };
  const [t, settings, apps] = await Promise.all([getTranslations("about"), getSiteSettings(), getApplications(locale)]);
  const { profile } = settings;
  const projects = apps.filter((app) => app.isFeatured).slice(0, 3);
  const email = settings.social.email || settings.footer.contactEmail;

  return (
    <div className="container-page pt-8 pb-12 md:pt-12">
      <JsonLd
        data={{
          "@context": "https://schema.org",
          "@type": "ProfilePage",
          url: absoluteUrl(locale, "/about"),
          inLanguage: locale,
          mainEntity: {
            "@type": "Person",
            name: profile.fullName,
            jobTitle: profile.title[locale],
            description: profile.shortBio[locale],
            knowsAbout: profile.skills,
            image: profile.avatarUrl || undefined,
            sameAs: [settings.social.github, settings.social.linkedin, settings.social.facebook, settings.social.x].filter(Boolean),
          },
        }}
      />

      <header className="animate-enter panel-muted relative isolate flex flex-col gap-6 overflow-hidden rounded-2xl p-6 sm:p-8 md:flex-row md:items-center md:gap-8 md:p-10">
        <div
          aria-hidden
          className="absolute -top-24 -right-24 -z-10 size-80 rounded-full bg-[radial-gradient(closest-side,color-mix(in_oklab,var(--color-brand-violet)_16%,transparent),transparent)]"
        />
        {profile.avatarUrl ? (
          <Image
            src={profile.avatarUrl}
            alt={profile.fullName}
            width={128}
            height={128}
            loading="eager"
            fetchPriority="high"
            className="size-24 rounded-2xl border-4 border-card object-cover shadow-lift md:size-32"
          />
        ) : (
          <span
            aria-hidden
            className="grid size-24 shrink-0 place-items-center rounded-2xl bg-[linear-gradient(135deg,var(--color-brand-blue-soft),var(--color-brand-blue)_45%,var(--color-brand-violet))] text-3xl font-semibold text-white shadow-lift md:size-32 md:text-4xl"
          >
            {initials(profile.fullName)}
          </span>
        )}
        <div className="min-w-0">
          <p className="text-eyebrow">{t("eyebrow")}</p>
          <h1 className="text-title mt-1 font-semibold">{profile.fullName}</h1>
          <p className="mt-1 text-lg text-muted-foreground">{profile.title[locale]}</p>
          {profile.location[locale] && (
            <p className="mt-2 flex items-center gap-1.5 text-sm text-muted-foreground">
              <MapPin className="size-4" aria-hidden />
              {profile.location[locale]}
            </p>
          )}
          <SocialLinks social={settings.social} className="mt-3 -ml-2.5" />
        </div>
      </header>

      <div className="mt-12 grid grid-cols-1 gap-12 md:mt-16 lg:grid-cols-[minmax(0,1fr)_20rem] xl:gap-16">
        <div className="min-w-0 space-y-12">
          <section aria-labelledby="about-intro">
            <h2 id="about-intro" className="text-section font-semibold">
              {t("introduction")}
            </h2>
            <div className="mt-4 space-y-4 leading-relaxed text-muted-foreground">
              <Paragraphs text={profile.bio[locale]} />
            </div>
          </section>

          {profile.background[locale] && (
            <section aria-labelledby="about-background">
              <h2 id="about-background" className="text-section font-semibold">
                {t("background")}
              </h2>
              <div className="mt-4 space-y-4 leading-relaxed text-muted-foreground">
                <Paragraphs text={profile.background[locale]} />
              </div>
            </section>
          )}

          {profile.career.length > 0 && (
            <section aria-labelledby="about-career">
              <h2 id="about-career" className="text-section font-semibold">
                {t("career")}
              </h2>
              <ol className="mt-6 space-y-8 border-l-2 border-border pl-6">
                {profile.career.map((entry, index) => (
                  <li key={index} className="relative">
                    <span className="absolute top-1.5 -left-[1.95rem] size-3.5 rounded-full border-[3px] border-primary-solid bg-background" aria-hidden />
                    <p className="text-xs font-medium text-muted-foreground">{entry.period}</p>
                    <h3 className="mt-1 font-semibold">
                      {entry.role[locale]}
                      {entry.organization && <span className="font-normal text-muted-foreground"> · {entry.organization}</span>}
                    </h3>
                    {entry.description[locale] && <p className="mt-1 text-sm text-muted-foreground">{entry.description[locale]}</p>}
                  </li>
                ))}
              </ol>
            </section>
          )}

          {projects.length > 0 && (
            <section aria-labelledby="about-projects">
              <div className="flex items-end justify-between gap-3">
                <h2 id="about-projects" className="text-section font-semibold">
                  {t("projects")}
                </h2>
                <ArrowLink href="/apps">{t("allProjects")}</ArrowLink>
              </div>
              <ul className="mt-5 grid grid-cols-1 gap-4 md:grid-cols-2">
                {projects.map((app) => (
                  <li key={app.id}>
                    <AppCard app={app} />
                  </li>
                ))}
              </ul>
            </section>
          )}
        </div>

        <aside className="space-y-6">
          <section aria-labelledby="about-skills" className="panel p-5">
            <h2 id="about-skills" className="text-sm font-semibold">
              {t("skills")}
            </h2>
            <ul className="mt-3 flex flex-wrap gap-1.5">
              {profile.skills.map((skill) => (
                <li key={skill}>
                  <Tag className="px-2.5 py-1 text-[0.8125rem] text-foreground">{skill}</Tag>
                </li>
              ))}
            </ul>
          </section>
          {profile.interests[locale].length > 0 && (
            <section aria-labelledby="about-interests" className="panel p-5">
              <h2 id="about-interests" className="text-sm font-semibold">
                {t("interests")}
              </h2>
              <ul className="mt-3 space-y-1.5 text-sm text-muted-foreground">
                {profile.interests[locale].map((interest) => (
                  <li key={interest}>{interest}</li>
                ))}
              </ul>
            </section>
          )}
          <section aria-labelledby="about-contact" className="panel relative overflow-hidden p-5">
            <div aria-hidden className="absolute inset-x-0 top-0 h-1 bg-[linear-gradient(90deg,var(--color-brand-blue),var(--color-brand-violet),var(--color-brand-cyan))]" />
            <h2 id="about-contact" className="text-sm font-semibold">
              {t("contactTitle")}
            </h2>
            <p className="mt-2 text-sm text-muted-foreground">{t("contactText")}</p>
            {email && (
              <a href={`mailto:${email}`} className="mt-2 block break-all text-sm text-primary hover:underline">
                {email}
              </a>
            )}
            <Button className="mt-4 w-full" render={<Link href="/contact" />} nativeButton={false}>
              {t("contactCta")}
            </Button>
          </section>
        </aside>
      </div>
    </div>
  );
}
