import { ArrowRight, BookOpen } from "lucide-react";
import { getFormatter, getTranslations } from "next-intl/server";
import Image from "next/image";
import { SocialLinks } from "@/components/common/social-links";
import { HeroScene } from "@/components/illustrations/hero-scene";
import { Button } from "@/components/ui/button";
import { Link } from "@/i18n/navigation";
import type { Locale } from "@/i18n/routing";
import { initials } from "@/lib/utils/format";
import type { SiteSettings } from "@/lib/validations/settings";
import { HeroArt } from "./hero-art";

export async function Hero({
  settings,
  locale,
  counts,
}: {
  settings: SiteSettings;
  locale: Locale;
  counts: { apps: number; articles: number; news: number };
}) {
  const [t, format] = await Promise.all([getTranslations("home.hero"), getFormatter()]);
  const { profile, home } = settings;
  const stats = (["apps", "articles", "news"] as const).filter((key) => counts[key] > 0);

  return (
    <section aria-labelledby="hero-title" className="relative isolate overflow-hidden">
      {/* Backdrop: two soft brand glows and a faint grid that fades out. */}
      <div aria-hidden className="pointer-events-none absolute inset-0 -z-10">
        <div className="absolute -top-48 right-[-12rem] size-[40rem] rounded-full bg-[radial-gradient(closest-side,color-mix(in_oklab,var(--color-brand-blue)_16%,transparent),transparent)] lg:right-[-6rem]" />
        <div className="absolute top-40 right-[18%] hidden size-[30rem] rounded-full bg-[radial-gradient(closest-side,color-mix(in_oklab,var(--color-brand-violet)_12%,transparent),transparent)] lg:block" />
        <div className="absolute inset-0 bg-[linear-gradient(to_right,var(--border)_1px,transparent_1px),linear-gradient(to_bottom,var(--border)_1px,transparent_1px)] [mask-image:radial-gradient(ellipse_70%_60%_at_70%_30%,#000_20%,transparent_75%)] bg-[size:48px_48px] opacity-50" />
      </div>

      <div className="container-page grid items-center gap-8 pt-10 pb-8 md:pt-16 md:pb-12 lg:grid-cols-[minmax(0,1.05fr)_minmax(0,1fr)] lg:gap-10 lg:pt-20 lg:pb-16">
        <div className="min-w-0">
          <p className="animate-enter inline-flex max-w-full items-center gap-2 rounded-full border bg-card/80 py-1 pr-3.5 pl-1 text-sm shadow-soft backdrop-blur">
            {profile.avatarUrl ? (
              <Image
                src={profile.avatarUrl}
                alt=""
                width={28}
                height={28}
                loading="eager"
                className="size-7 shrink-0 rounded-full object-cover"
              />
            ) : (
              <span
                aria-hidden
                className="grid size-7 shrink-0 place-items-center rounded-full bg-[linear-gradient(135deg,var(--color-brand-blue-soft),var(--color-brand-violet))] text-[0.65rem] font-semibold text-white"
              >
                {initials(profile.fullName)}
              </span>
            )}
            <span className="truncate text-muted-foreground">
              {t("greeting")} <span className="font-medium text-foreground">{profile.fullName}</span>
              <span className="hidden sm:inline">
                <span aria-hidden> · </span>
                {profile.title[locale]}
              </span>
            </span>
          </p>

          <h1 id="hero-title" className="text-display animate-enter mt-5 font-semibold [--enter-delay:60ms] md:mt-6">
            {home.heroHeadline[locale]}
          </h1>
          <p className="animate-enter mt-5 max-w-xl text-base text-muted-foreground [--enter-delay:120ms] md:text-lg">
            {home.heroDescription[locale]}
          </p>
          <p className="mt-2 text-sm text-muted-foreground sm:hidden">{profile.title[locale]}</p>

          <div className="animate-enter mt-8 flex flex-col gap-2.5 [--enter-delay:180ms] xs:flex-row xs:flex-wrap">
            <Button size="lg" render={<Link href="/apps" />} nativeButton={false}>
              {t("exploreApps")}
              <ArrowRight aria-hidden />
            </Button>
            <Button size="lg" variant="outline" render={<Link href="/blog" />} nativeButton={false}>
              <BookOpen aria-hidden />
              {t("readArticles")}
            </Button>
          </div>

          <div className="animate-enter mt-8 flex flex-wrap items-center gap-x-6 gap-y-3 [--enter-delay:240ms]">
            <SocialLinks social={settings.social} className="-ml-2.5" />
            {stats.length > 0 && (
              <dl className="flex flex-wrap items-center gap-x-5 gap-y-1 text-sm text-muted-foreground">
                {stats.map((key) => (
                  <div key={key} className="flex items-baseline gap-1.5">
                    <dt className="sr-only">{t(`statsLabel.${key}`)}</dt>
                    <dd className="font-semibold text-foreground tabular-nums">{format.number(counts[key])}</dd>
                    <dd>{t(`stats.${key}`, { count: counts[key] })}</dd>
                  </div>
                ))}
              </dl>
            )}
          </div>
        </div>

        <HeroArt className="animate-enter mx-auto w-full max-w-[21rem] [--enter-delay:150ms] sm:max-w-md lg:max-w-none">
          <HeroScene />
        </HeroArt>
      </div>
    </section>
  );
}
