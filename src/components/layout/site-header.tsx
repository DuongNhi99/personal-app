import { getTranslations } from "next-intl/server";
import { Suspense } from "react";
import { Link } from "@/i18n/navigation";
import { getSiteSettings } from "@/lib/data/settings";
import { LanguageMenu, LanguageMenuFallback } from "./language-switcher";
import { MobileNav } from "./mobile-nav";
import { NavLinks, StaticNavLinks } from "./nav-links";
import { SearchCommand } from "./search-command";
import { SiteLogo } from "./site-logo";
import { ThemeToggle } from "./theme-toggle";

/**
 * A compact night bar on every page, in both themes: it frames the bright
 * editorial pages and runs straight into the dark hero on the home page.
 * (`stage dark` gives everything inside it the night tokens.)
 */
export async function SiteHeader() {
  const [settings, t] = await Promise.all([getSiteSettings(), getTranslations("navigation")]);
  const { siteName, logoUrl } = settings.general;

  return (
    <header className="stage dark pt-safe sticky top-0 z-40 border-b border-white/[0.08] bg-ink">
      <div className="container-page flex h-(--header-height) items-center gap-3">
        <Link
          href="/"
          className="-ml-1 flex min-h-11 min-w-0 shrink-0 items-center gap-2.5 rounded-lg px-1 font-display text-[1.0625rem] font-bold tracking-tight text-white"
          aria-label={t("homeAria", { site: siteName })}
        >
          <SiteLogo siteName={siteName} logoUrl={logoUrl} />
          <span className="hidden truncate xs:inline md:hidden lg:inline">{siteName}</span>
        </Link>

        <nav aria-label={t("label")} className="ml-1 hidden md:block lg:ml-6">
          <Suspense fallback={<StaticNavLinks />}>
            <NavLinks />
          </Suspense>
        </nav>

        <div className="ml-auto flex items-center gap-1">
          <SearchCommand />
          <span aria-hidden className="mx-1 hidden h-5 w-px bg-white/15 md:block" />
          <div className="hidden md:block">
            <Suspense fallback={<LanguageMenuFallback />}>
              <LanguageMenu />
            </Suspense>
          </div>
          <ThemeToggle />
          <div className="md:hidden">
            <MobileNav siteName={siteName} logoUrl={logoUrl} />
          </div>
        </div>
      </div>
    </header>
  );
}
