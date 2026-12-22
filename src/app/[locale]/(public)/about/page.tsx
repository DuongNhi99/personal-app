import { MapPin } from "lucide-react";
import type { Metadata } from "next";
import { getFormatter, getTranslations } from "next-intl/server";
import { ProfileOrbit } from "@/components/about/profile-orbit";
import { AppCard } from "@/components/apps/app-card";
import { StageLights } from "@/components/artwork/stage-lights";
import { ArrowLink } from "@/components/common/page-header";
import { SocialLinks } from "@/components/common/social-links";
import { JsonLd } from "@/components/seo/json-ld";
import type { Locale } from "@/i18n/routing";
import { getApplications, getArticles } from "@/lib/data/content";
import { getSiteSettings } from "@/lib/data/settings";
import { pageMetadata } from "@/lib/seo";
import { cn } from "@/lib/utils";
import { TONES } from "@/lib/tone";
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

/** Numbered rule that opens each section of the profile. */
function Rule({ index, label }: { index: string; label: string }) {
  return (
    <p aria-hidden className="text-kicker flex items-center gap-4 text-muted-foreground">
      <span className="text-foreground">{index}</span>
      <span className="h-px flex-1 bg-border" />
      <span>{label}</span>
    </p>
  );
}

export default async function AboutPage({ params }: PageProps<"/[locale]/about">) {
  const { locale } = (await params) as { locale: Locale };
  const [t, format, settings, apps, articles] = await Promise.all([
    getTranslations("about"),
    getFormatter(),
    getSiteSettings(),
    getApplications(locale),
    getArticles(locale),
  ]);
  const { profile } = settings;
  const projects = apps.filter((app) => app.isFeatured).slice(0, 4);
  const two = (n: number) => format.number(n, { minimumIntegerDigits: 2 });

  const facts = [
    profile.location[locale] && { label: t("facts.location"), value: profile.location[locale].split(",")[0], small: true },
    apps.length > 0 && { label: t("facts.apps"), value: two(apps.length) },
    articles.length > 0 && { label: t("facts.articles"), value: two(articles.length) },
    profile.skills.length > 0 && { label: t("facts.skills"), value: two(profile.skills.length) },
  ].filter((fact): fact is { label: string; value: string; small?: boolean } => Boolean(fact));

  return (
    <>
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

      {/* Night hero: the name, large, beside the skills orbit. */}
      <header className="stage dark relative isolate overflow-hidden">
        <StageLights variant="hero" />
        <div className="container-page grid items-center gap-12 pt-14 pb-16 md:pt-20 md:pb-24 lg:grid-cols-[minmax(0,1.15fr)_minmax(0,1fr)] lg:gap-10 lg:pt-24">
          <div className="animate-enter min-w-0">
            <p className="text-kicker flex items-center gap-3 text-brand-cyan">
              <span>04</span>
              <span aria-hidden className="h-px w-8 bg-current" />
              <span>{t("eyebrow")}</span>
            </p>
            <h1 className="text-mega mt-6 text-white md:mt-8">{profile.fullName}</h1>
            <p className="mt-5 font-display text-2xl font-semibold tracking-tight md:text-3xl">
              <span className="text-gradient">{profile.title[locale]}</span>
            </p>
            <p className="mt-6 max-w-xl text-base leading-relaxed text-muted-foreground md:text-lg">{profile.shortBio[locale]}</p>
            <div className="mt-8 flex flex-wrap items-center gap-x-6 gap-y-3">
              {profile.location[locale] && (
                <p className="text-kicker flex items-center gap-2 text-[0.7rem] text-white/80">
                  <MapPin className="size-4" aria-hidden />
                  {profile.location[locale]}
                </p>
              )}
              <SocialLinks social={settings.social} className="-ml-2.5 [&_a]:text-white/75 [&_a:hover]:bg-white/10 [&_a:hover]:text-white" />
            </div>
          </div>
          <div className="animate-enter mx-auto w-full max-w-[22rem] text-white [--enter-delay:150ms] sm:max-w-md">
            <ProfileOrbit name={profile.fullName} avatarUrl={profile.avatarUrl} skills={profile.skills} label={t("skills")} />
          </div>
        </div>
      </header>

      {/* Figures */}
      {facts.length > 0 && (
        <section aria-label={t("title")} className="border-b bg-card">
          <dl className="container-page grid grid-cols-2 md:grid-cols-4">
            {facts.map((fact, index) => (
              <div key={fact.label} className={cn("flex flex-col-reverse py-8 md:py-12", index % 2 === 1 && "border-l pl-5 md:pl-8", index > 1 && "border-t md:border-t-0", index > 0 && "md:border-l md:pl-8")}>
                <dt className="text-kicker mt-2 text-[0.65rem] text-muted-foreground">{fact.label}</dt>
                <dd className={cn("font-display font-extrabold tracking-tighter tabular-nums", fact.small ? "text-2xl leading-tight md:text-4xl" : "text-5xl leading-none md:text-7xl")}>
                  {fact.value}
                </dd>
              </div>
            ))}
          </dl>
        </section>
      )}

      <div className="container-page space-y-24 py-20 md:space-y-32 md:py-28">
        {/* Introduction */}
        <section aria-labelledby="about-intro" className="grid gap-8 lg:grid-cols-12 lg:gap-10">
          <div className="lg:col-span-12">
            <Rule index="01" label={t("introduction")} />
          </div>
          <h2 id="about-intro" className="text-section lg:col-span-4">
            {t("introduction")}
          </h2>
          <div className="space-y-5 text-lg leading-relaxed text-muted-foreground lg:col-span-8 md:text-xl md:leading-relaxed [&>p:first-child]:text-foreground">
            <Paragraphs text={profile.bio[locale]} />
            {profile.background[locale] && (
              <div className="space-y-5 border-t pt-6 text-base md:text-lg">
                <h3 className="text-kicker text-foreground">{t("background")}</h3>
                <Paragraphs text={profile.background[locale]} />
              </div>
            )}
          </div>
        </section>

        {/* Toolkit */}
        {profile.skills.length > 0 && (
          <section aria-labelledby="about-skills" className="grid gap-8 lg:grid-cols-12 lg:gap-10">
            <div className="lg:col-span-12">
              <Rule index="02" label={t("skills")} />
            </div>
            <div className="lg:col-span-4">
              <h2 id="about-skills" className="text-section">
                {t("skillsTitle")}
              </h2>
              <p className="mt-4 max-w-sm text-muted-foreground">{t("skillsText")}</p>
            </div>
            <ul className="flex flex-wrap content-start gap-3 lg:col-span-8">
              {profile.skills.map((skill, index) => (
                <li key={skill} className={`tone-${TONES[index % TONES.length]}`}>
                  <span className="inline-flex min-h-12 items-center gap-3 rounded-full border-2 border-foreground/10 bg-card py-2 pr-5 pl-2 font-display text-lg font-semibold tracking-tight transition-colors hover:border-tone md:text-xl">
                    <span aria-hidden className="grid size-8 place-items-center rounded-full bg-tone font-mono text-[0.65rem] text-tone-ink">
                      {String(index + 1).padStart(2, "0")}
                    </span>
                    {skill}
                  </span>
                </li>
              ))}
            </ul>
          </section>
        )}

        {/* Career */}
        {profile.career.length > 0 && (
          <section aria-labelledby="about-career" className="grid gap-8 lg:grid-cols-12 lg:gap-10">
            <div className="lg:col-span-12">
              <Rule index="03" label={t("career")} />
            </div>
            <h2 id="about-career" className="text-section lg:col-span-4">
              {t("career")}
            </h2>
            <ol className="lg:col-span-8">
              {profile.career.map((entry, index) => (
                <li key={index} className="group grid gap-3 border-t-2 border-foreground py-7 md:grid-cols-[10rem_minmax(0,1fr)] md:gap-8 md:py-9">
                  <p className="text-kicker flex items-center gap-2.5 self-start text-muted-foreground md:pt-2.5">
                    {index === 0 && <span className="size-2 rounded-full bg-success text-success animate-[pulse-dot_2.4s_ease-in-out_infinite]" aria-hidden />}
                    {entry.period}
                  </p>
                  <div>
                    <h3 className="font-display text-2xl leading-tight font-bold tracking-tight md:text-[2rem]">{entry.role[locale]}</h3>
                    {entry.organization && <p className="mt-1 font-medium text-primary">{entry.organization}</p>}
                    {entry.description[locale] && <p className="mt-3 max-w-xl text-muted-foreground">{entry.description[locale]}</p>}
                  </div>
                </li>
              ))}
            </ol>
          </section>
        )}

        {/* Projects */}
        {projects.length > 0 && (
          <section aria-labelledby="about-projects" className="space-y-8 md:space-y-10">
            <Rule index="04" label={t("projects")} />
            <div className="flex flex-wrap items-end justify-between gap-4">
              <h2 id="about-projects" className="text-section">
                {t("projects")}
              </h2>
              <ArrowLink href="/apps">{t("allProjects")}</ArrowLink>
            </div>
            <ul className="grid grid-cols-1 gap-8 md:grid-cols-2 md:gap-10">
              {projects.map((app) => (
                <li key={app.id}>
                  <AppCard app={app} variant="compact" />
                </li>
              ))}
            </ul>
          </section>
        )}

        {/* Interests */}
        {profile.interests[locale].length > 0 && (
          <section aria-labelledby="about-interests" className="space-y-8">
            <Rule index="05" label={t("interests")} />
            <h2 id="about-interests" className="sr-only">
              {t("interests")}
            </h2>
            <ul className="flex flex-wrap items-baseline gap-x-4 gap-y-2 font-display text-3xl font-bold tracking-tight md:text-5xl">
              {profile.interests[locale].map((interest, index) => (
                <li key={interest} className="flex items-baseline gap-4">
                  <span className={index % 2 === 1 ? "text-muted-foreground" : undefined}>{interest}</span>
                  {index < profile.interests[locale].length - 1 && (
                    <span aria-hidden className="text-brand-orange">
                      ✦
                    </span>
                  )}
                </li>
              ))}
            </ul>
          </section>
        )}
      </div>
    </>
  );
}
