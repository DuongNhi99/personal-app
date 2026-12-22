import { ArrowRight, MapPin } from "lucide-react";
import { getFormatter, getTranslations } from "next-intl/server";
import Image from "next/image";
import { StageLights } from "@/components/artwork/stage-lights";
import { SocialLinks } from "@/components/common/social-links";
import { Button } from "@/components/ui/button";
import { Link } from "@/i18n/navigation";
import type { Locale } from "@/i18n/routing";
import { initials } from "@/lib/utils/format";
import type { SiteSettings } from "@/lib/validations/settings";
import { HeroArt } from "./hero-art";
import { HeroStage, type HeroStageData } from "./hero-stage";

/**
 * Home hero: a night stage. Oversized headline, who-I-am line and the two
 * calls to action on the left; the 3D composition on the right (below the
 * actions on phones, where it is smaller and has no parallax).
 */
export async function Hero({
  settings,
  locale,
  counts,
  stage,
}: {
  settings: SiteSettings;
  locale: Locale;
  counts: { apps: number; articles: number; news: number };
  stage: Pick<HeroStageData, "app" | "article">;
}) {
  const [t, format] = await Promise.all([getTranslations("home.hero"), getFormatter()]);
  const { profile, home } = settings;
  const stats = (["apps", "articles", "news"] as const).filter((key) => counts[key] > 0);

  // The last word of the headline carries the brand gradient.
  const words = home.heroHeadline[locale].trim().split(/\s+/);
  const last = words.pop();
  const city = profile.location[locale];

  const stageData: HeroStageData = {
    name: profile.fullName,
    role: profile.title[locale].split(/[&,]/)[0].trim(),
    city: city.split(",")[0].trim(),
    stack: profile.skills.slice(0, 3),
    counts: { apps: counts.apps, articles: counts.articles },
    languages: "VI · EN",
    ...stage,
  };

  return (
    <section aria-labelledby="hero-title" className="stage dark relative isolate overflow-hidden">
      <StageLights variant="hero" />

      <div className="container-page grid items-center gap-10 pt-10 pb-16 md:pt-16 md:pb-20 lg:min-h-[min(54rem,calc(100svh-var(--header-height)))] lg:grid-cols-[minmax(0,1.08fr)_minmax(0,1fr)] lg:gap-6 lg:pt-14 lg:pb-20">
        <div className="relative z-10 min-w-0">
          <div className="animate-enter flex flex-wrap items-center gap-x-4 gap-y-3">
            <span className="flex min-w-0 items-center gap-3">
              {profile.avatarUrl ? (
                <Image src={profile.avatarUrl} alt="" width={44} height={44} loading="eager" className="size-11 shrink-0 rounded-2xl object-cover ring-2 ring-white/15" />
              ) : (
                <span
                  aria-hidden
                  className="grid size-11 shrink-0 place-items-center rounded-2xl bg-[linear-gradient(140deg,var(--color-brand-cyan),var(--color-brand-blue)_45%,var(--color-brand-violet))] font-display text-sm font-extrabold text-white shadow-[inset_0_1px_0_rgb(255_255_255/0.4),0_10px_30px_-10px_var(--color-brand-blue)]"
                >
                  {initials(profile.fullName)}
                </span>
              )}
              <span className="min-w-0 leading-tight">
                <span className="block text-sm text-muted-foreground">{t("greeting")}</span>
                <span className="block truncate font-semibold text-white">{profile.fullName}</span>
              </span>
            </span>
            <span aria-hidden className="hidden h-8 w-px bg-white/15 md:block" />
            <span className="text-kicker flex items-center gap-2 text-[0.68rem] text-white/75">
              <span className="size-2 rounded-full bg-success text-success animate-[pulse-dot_2.4s_ease-in-out_infinite]" aria-hidden />
              {profile.title[locale]}
            </span>
          </div>

          <h1 id="hero-title" className="text-mega animate-enter mt-8 text-white [--enter-delay:80ms] md:mt-10 lg:text-[clamp(4.25rem,6vw,7.25rem)]">
            {words.join(" ")} {last && <span className="text-gradient">{last}</span>}
          </h1>

          <p className="animate-enter mt-6 max-w-xl text-base leading-relaxed text-muted-foreground [--enter-delay:160ms] md:mt-8 md:text-xl md:leading-relaxed">
            {home.heroDescription[locale]}
          </p>

          <div className="animate-enter mt-8 flex flex-col gap-3 [--enter-delay:240ms] xs:flex-row xs:flex-wrap md:mt-10">
            <Button variant="glow" size="xl" render={<Link href="/apps" />} nativeButton={false}>
              {t("exploreApps")}
              <ArrowRight aria-hidden className="transition-transform duration-300 group-hover/button:translate-x-1" />
            </Button>
            <Button variant="glass" size="xl" render={<Link href="/blog" />} nativeButton={false}>
              {t("readArticles")}
            </Button>
          </div>

          <div className="animate-enter mt-10 flex flex-wrap items-center gap-x-8 gap-y-5 border-t border-white/10 pt-6 [--enter-delay:320ms] md:mt-14">
            {stats.length > 0 && (
              <dl className="flex gap-6 sm:gap-8">
                {stats.map((key) => (
                  <div key={key} className="flex flex-col-reverse">
                    <dt className="text-kicker text-[0.65rem] text-muted-foreground">
                      <span className="sr-only">{t(`statsLabel.${key}`)}: </span>
                      <span aria-hidden>{t(`stats.${key}`, { count: counts[key] })}</span>
                    </dt>
                    <dd className="font-display text-3xl font-bold tracking-tight text-white tabular-nums md:text-4xl">
                      {format.number(counts[key], { minimumIntegerDigits: 2 })}
                    </dd>
                  </div>
                ))}
              </dl>
            )}
            {city && (
              <p className="text-kicker flex items-center gap-2 text-[0.68rem] text-muted-foreground">
                <MapPin className="size-3.5" aria-hidden />
                {city}
              </p>
            )}
            <SocialLinks social={settings.social} className="-ml-2.5 [&_a]:text-white/70 [&_a:hover]:bg-white/10 [&_a:hover]:text-white" />
          </div>
        </div>

        <HeroArt className="animate-enter relative mx-auto w-full max-w-[26rem] [--enter-delay:200ms] sm:max-w-md md:max-w-lg lg:max-w-none lg:translate-x-4">
          <HeroStage data={stageData} />
        </HeroArt>
      </div>
    </section>
  );
}
