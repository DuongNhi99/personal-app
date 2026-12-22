import { ArrowUp, ArrowUpRight } from "lucide-react";
import { cacheLife } from "next/cache";
import { getLocale, getTranslations } from "next-intl/server";
import { StageLights } from "@/components/artwork/stage-lights";
import { SocialLinks } from "@/components/common/social-links";
import { Button } from "@/components/ui/button";
import { Link } from "@/i18n/navigation";
import { NAV_ITEMS } from "@/constants/navigation";
import { getSiteSettings } from "@/lib/data/settings";
import { SiteLogo } from "./site-logo";

async function currentYear() {
  "use cache";
  cacheLife("days");
  return new Date().getFullYear();
}

/** Glass ring and light orb: the footer's quiet 3D signature. */
function FooterSculpture() {
  return (
    <div aria-hidden className="pointer-events-none relative size-56 md:size-72 lg:size-80">
      {/* Tilt on the wrapper; the spin animation owns the inner transform. */}
      <div className="absolute inset-0" style={{ transform: "perspective(40rem) rotateX(64deg) rotateY(-18deg)" }}>
        <div
          className="size-full rounded-full md:animate-[spin-slow_50s_linear_infinite]"
          style={{
            background: "conic-gradient(from 120deg, #48d9f2, #4263ff, #8b5cf6, #ff7849, #48d9f2)",
            mask: "radial-gradient(circle, transparent 56%, #000 57.5%, #000 70%, transparent 71.5%)",
          }}
        />
      </div>
      <div
        className="absolute inset-[30%] rounded-full md:animate-[float_8s_ease-in-out_infinite]"
        style={{
          background:
            "radial-gradient(circle at 30% 26%, rgb(255 255 255 / 0.95) 0%, rgb(255 255 255 / 0.2) 18%, transparent 40%), radial-gradient(circle at 50% 60%, #8b5cf6 0%, #4263ff 55%, #1a1f4d 100%)",
          boxShadow: "0 30px 60px -10px rgb(66 99 255 / 0.55), inset 0 -10px 24px rgb(255 120 73 / 0.45)",
        }}
      />
    </div>
  );
}

export async function SiteFooter() {
  const [settings, t, tn, locale, year] = await Promise.all([
    getSiteSettings(),
    getTranslations("footer"),
    getTranslations("navigation"),
    getLocale(),
    currentYear(),
  ]);
  const lang = locale as "vi" | "en";
  const { siteName, logoUrl } = settings.general;
  const email = settings.footer.contactEmail || settings.social.email;

  return (
    <footer className="stage dark relative isolate overflow-hidden">
      <StageLights variant="footer" />

      <div className="container-page pt-20 md:pt-28 lg:pt-32">
        {/* Closing statement */}
        <div className="grid items-center gap-10 lg:grid-cols-[minmax(0,1fr)_auto]">
          <div className="min-w-0">
            <p className="text-kicker flex items-center gap-4 text-brand-cyan">
              <span className="h-px w-10 bg-current" aria-hidden />
              {t("closingKicker")}
            </p>
            <h2 className="text-display mt-6 max-w-4xl text-white">{t("closingTitle")}</h2>
            <p className="mt-6 max-w-lg text-base leading-relaxed text-muted-foreground md:text-lg">{t("closingText")}</p>
            <div className="mt-9 flex flex-col gap-3 xs:flex-row xs:flex-wrap xs:items-center">
              <Button variant="glow" size="xl" render={<Link href="/contact" />} nativeButton={false}>
                {t("cta")}
                <ArrowUpRight aria-hidden />
              </Button>
              {email && (
                <a
                  href={`mailto:${email}`}
                  className="inline-flex min-h-12 items-center px-1 font-display text-lg font-semibold break-all text-white underline decoration-white/30 decoration-2 underline-offset-8 transition-colors hover:decoration-brand-cyan md:text-xl"
                >
                  {email}
                </a>
              )}
            </div>
          </div>
          <div className="hidden justify-self-end md:block">
            <FooterSculpture />
          </div>
        </div>

        {/* Directory */}
        <div className="mt-20 grid gap-10 border-t border-white/10 pt-10 md:mt-24 md:grid-cols-[1.2fr_2fr_auto] md:gap-12">
          <div className="space-y-4">
            <Link href="/" className="inline-flex min-h-11 items-center gap-2.5 font-display text-lg font-bold tracking-tight text-white">
              <SiteLogo siteName={siteName} logoUrl={logoUrl} />
              {siteName}
            </Link>
            <p className="max-w-xs text-sm leading-relaxed text-muted-foreground">{settings.footer.tagline[lang]}</p>
            <SocialLinks social={settings.social} className="-ml-2.5 [&_a]:text-white/70 [&_a:hover]:bg-white/10 [&_a:hover]:text-white" />
          </div>

          <nav aria-labelledby="footer-nav">
            <h2 id="footer-nav" className="text-kicker text-[0.68rem] text-muted-foreground">
              {t("navigation")}
            </h2>
            <ul className="mt-4 grid grid-cols-2 gap-x-6 sm:grid-cols-3">
              {NAV_ITEMS.map((item) => (
                <li key={item.key}>
                  <Link
                    href={item.href}
                    className="group inline-flex min-h-11 items-center gap-1.5 font-display text-xl font-semibold tracking-tight text-white/80 transition-colors hover:text-white"
                  >
                    {tn(item.key)}
                    <ArrowUpRight className="size-4 -translate-x-1 opacity-0 transition-[opacity,transform] duration-200 group-hover:translate-x-0 group-hover:opacity-100" aria-hidden />
                  </Link>
                </li>
              ))}
            </ul>
          </nav>

          <a
            href="#main-content"
            className="group inline-flex min-h-11 items-center gap-3 self-start text-sm font-semibold text-white/80 hover:text-white"
          >
            {t("backToTop")}
            <span className="grid size-11 place-items-center rounded-full border border-white/20 transition-colors group-hover:border-white group-hover:bg-white group-hover:text-ink">
              <ArrowUp className="size-4" aria-hidden />
            </span>
          </a>
        </div>

        <div className="text-kicker flex flex-col gap-1 py-8 text-[0.65rem] text-muted-foreground sm:flex-row sm:items-center sm:justify-between">
          <p>{t("copyright", { year, name: settings.profile.fullName })}</p>
          <p>{t("builtWith")}</p>
        </div>
      </div>

      {/* Wordmark, cropped by the page edge. */}
      <p
        aria-hidden
        className="pointer-events-none -mb-[0.2em] text-center font-display text-[clamp(3.5rem,13vw,15rem)] leading-[0.8] font-extrabold tracking-[-0.06em] whitespace-nowrap select-none"
        style={{
          backgroundImage: "linear-gradient(180deg, rgb(255 255 255 / 0.14), rgb(255 255 255 / 0.02))",
          WebkitBackgroundClip: "text",
          backgroundClip: "text",
          color: "transparent",
        }}
      >
        {siteName}
      </p>
    </footer>
  );
}
