import { ArrowUpRight } from "lucide-react";
import { cacheLife } from "next/cache";
import { getLocale, getTranslations } from "next-intl/server";
import { Link } from "@/i18n/navigation";
import { NAV_ITEMS } from "@/constants/navigation";
import { getSiteSettings } from "@/lib/data/settings";
import { SocialLinks } from "@/components/common/social-links";
import { SiteLogo } from "./site-logo";

async function currentYear() {
  "use cache";
  cacheLife("days");
  return new Date().getFullYear();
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
    <footer className="mt-16 border-t bg-card/60 md:mt-24">
      <div className="container-page grid gap-10 py-12 md:grid-cols-[1.6fr_1fr_1fr] md:py-16">
        <div className="space-y-4">
          <Link href="/" className="inline-flex min-h-11 items-center gap-2.5 font-semibold tracking-tight">
            <SiteLogo siteName={siteName} logoUrl={logoUrl} />
            {siteName}
          </Link>
          <p className="max-w-xs text-sm text-muted-foreground">{settings.footer.tagline[lang]}</p>
          <SocialLinks social={settings.social} className="-ml-2.5" size="sm" />
        </div>

        <nav aria-labelledby="footer-nav">
          <h2 id="footer-nav" className="text-sm font-semibold">
            {t("navigation")}
          </h2>
          <ul className="mt-3 grid grid-cols-2 gap-x-4 md:grid-cols-1">
            {NAV_ITEMS.map((item) => (
              <li key={item.key}>
                <Link
                  href={item.href}
                  className="inline-flex min-h-10 items-center text-sm text-muted-foreground transition-colors hover:text-foreground"
                >
                  {tn(item.key)}
                </Link>
              </li>
            ))}
          </ul>
        </nav>

        <div>
          <h2 className="text-sm font-semibold">{t("contact")}</h2>
          <ul className="mt-3 space-y-1 text-sm text-muted-foreground">
            {email && (
              <li>
                <a href={`mailto:${email}`} className="inline-flex min-h-10 items-center break-all transition-colors hover:text-foreground">
                  {email}
                </a>
              </li>
            )}
            {settings.profile.location[lang] && <li className="py-2">{settings.profile.location[lang]}</li>}
            <li>
              <Link href="/contact" className="group inline-flex min-h-10 items-center gap-1 font-medium text-primary">
                {t("sendMessage")}
                <ArrowUpRight className="size-4 transition-transform duration-150 group-hover:translate-x-0.5 group-hover:-translate-y-0.5" aria-hidden />
              </Link>
            </li>
          </ul>
        </div>
      </div>
      <div className="border-t">
        <div className="container-page flex flex-col gap-1 py-5 text-xs text-muted-foreground sm:flex-row sm:items-center sm:justify-between">
          <p>{t("copyright", { year, name: settings.profile.fullName })}</p>
          <p>{t("builtWith")}</p>
        </div>
      </div>
    </footer>
  );
}
