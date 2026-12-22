"use client";

import { ArrowUpRight, Menu } from "lucide-react";
import { useTranslations } from "next-intl";
import { Suspense, useState } from "react";
import { Button } from "@/components/ui/button";
import { Sheet, SheetContent, SheetDescription, SheetHeader, SheetTitle, SheetTrigger } from "@/components/ui/sheet";
import { Link, usePathname } from "@/i18n/navigation";
import { NAV_ITEMS, isActivePath } from "@/constants/navigation";
import { cn } from "@/lib/utils";
import { LanguageList } from "./language-switcher";
import { SiteLogo } from "./site-logo";
import { ThemeSegmented } from "./theme-toggle";

/**
 * Phone navigation: a full-screen night overlay with the pages set large and
 * numbered, then language and theme at the bottom within thumb reach. Search
 * stays in the header bar, one tap away.
 */
export function MobileNav({ siteName, logoUrl }: { siteName: string; logoUrl?: string }) {
  const t = useTranslations("navigation");
  const tc = useTranslations("common");
  const [open, setOpen] = useState(false);
  const close = () => setOpen(false);

  return (
    <Sheet open={open} onOpenChange={setOpen}>
      <SheetTrigger render={<Button variant="ghost" size="icon" aria-label={tc("openMenu")} />}>
        <Menu aria-hidden />
      </SheetTrigger>
      <SheetContent
        side="right"
        className="stage dark gap-0 overflow-y-auto border-0 bg-ink pb-safe data-[side=right]:w-full data-[side=right]:sm:max-w-md [&>[data-slot=sheet-close]]:top-[calc(env(safe-area-inset-top)+0.75rem)] [&>[data-slot=sheet-close]]:right-4 [&>[data-slot=sheet-close]]:size-11"
      >
        <div aria-hidden className="pointer-events-none absolute -top-32 -right-32 size-96 rounded-full bg-brand-blue/40 blur-[100px]" />
        <div aria-hidden className="pointer-events-none absolute bottom-0 -left-40 size-80 rounded-full bg-brand-violet/30 blur-[100px]" />

        <SheetHeader className="relative h-(--header-height) flex-row items-center gap-2.5 px-5 py-0 pt-safe box-content">
          <SiteLogo siteName={siteName} logoUrl={logoUrl} className="size-8" />
          <SheetTitle className="truncate font-display text-lg font-bold">{siteName}</SheetTitle>
          <SheetDescription className="sr-only">{t("drawerDescription")}</SheetDescription>
        </SheetHeader>

        <nav aria-label={t("label")} className="relative px-5 pt-6">
          <Suspense fallback={<DrawerLinks pathname={null} onNavigate={close} />}>
            <ActiveDrawerLinks onNavigate={close} />
          </Suspense>
        </nav>

        <div className="relative mt-auto space-y-6 px-5 pt-10 pb-6">
          <section className="space-y-3" aria-labelledby="drawer-language">
            <h2 id="drawer-language" className="text-kicker text-[0.68rem] text-muted-foreground">
              {tc("language.label")}
            </h2>
            <Suspense fallback={null}>
              <LanguageList onSelect={close} />
            </Suspense>
          </section>

          <section className="space-y-3" aria-labelledby="drawer-theme">
            <h2 id="drawer-theme" className="text-kicker text-[0.68rem] text-muted-foreground">
              {tc("theme.label")}
            </h2>
            <ThemeSegmented />
          </section>
        </div>
      </SheetContent>
    </Sheet>
  );
}

function ActiveDrawerLinks({ onNavigate }: { onNavigate: () => void }) {
  const pathname = usePathname();
  return <DrawerLinks pathname={pathname} onNavigate={onNavigate} />;
}

function DrawerLinks({ pathname, onNavigate }: { pathname: string | null; onNavigate: () => void }) {
  const t = useTranslations("navigation");
  return (
    <ol className="border-t border-white/10">
      {NAV_ITEMS.map((item, index) => {
        const active = pathname !== null && isActivePath(pathname, item.href);
        return (
          <li key={item.key} className="border-b border-white/10">
            <Link
              href={item.href}
              onClick={onNavigate}
              aria-current={active ? "page" : undefined}
              className="group flex min-h-16 items-center gap-4 py-2 transition-colors active:text-brand-cyan"
            >
              <span className={cn("text-kicker w-6 text-[0.68rem] text-muted-foreground", active && "text-brand-cyan")}>
                {String(index + 1).padStart(2, "0")}
              </span>
              <span className={cn("flex-1 font-display text-[2rem] leading-none font-bold tracking-[-0.04em]", active ? "text-white" : "text-white/75")}>
                {t(item.key)}
              </span>
              {active ? (
                <span className="size-2.5 rounded-full bg-brand-cyan" aria-hidden />
              ) : (
                <ArrowUpRight className="size-5 text-white/40" aria-hidden />
              )}
            </Link>
          </li>
        );
      })}
    </ol>
  );
}
