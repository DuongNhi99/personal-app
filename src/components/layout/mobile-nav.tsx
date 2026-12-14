"use client";

import { ChevronRight, Menu } from "lucide-react";
import { useTranslations } from "next-intl";
import { Suspense, useState } from "react";
import { Button } from "@/components/ui/button";
import { Sheet, SheetContent, SheetDescription, SheetHeader, SheetTitle, SheetTrigger } from "@/components/ui/sheet";
import { Link, usePathname } from "@/i18n/navigation";
import { NAV_ITEMS, isActivePath } from "@/constants/navigation";
import { cn } from "@/lib/utils";
import { LanguageList } from "./language-switcher";
import { NAV_ICONS } from "./nav-icons";
import { SiteLogo } from "./site-logo";
import { ThemeSegmented } from "./theme-toggle";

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
      <SheetContent side="right" className="w-[min(22rem,100vw)] gap-0 overflow-y-auto pb-safe">
        <SheetHeader className="h-(--header-height) flex-row items-center gap-2.5 border-b py-0 pt-safe">
          <SiteLogo siteName={siteName} logoUrl={logoUrl} className="size-7" />
          <SheetTitle className="truncate font-semibold">{siteName}</SheetTitle>
          <SheetDescription className="sr-only">{t("drawerDescription")}</SheetDescription>
        </SheetHeader>

        <nav aria-label={t("label")} className="p-3">
          <Suspense fallback={<DrawerLinks pathname={null} onNavigate={close} />}>
            <ActiveDrawerLinks onNavigate={close} />
          </Suspense>
        </nav>

        <div className="mt-auto space-y-5 border-t p-4">
          <section className="space-y-2.5" aria-labelledby="drawer-language">
            <h2 id="drawer-language" className="text-xs font-medium text-muted-foreground">
              {tc("language.label")}
            </h2>
            <Suspense fallback={null}>
              <LanguageList onSelect={close} />
            </Suspense>
          </section>

          <section className="space-y-2.5" aria-labelledby="drawer-theme">
            <h2 id="drawer-theme" className="text-xs font-medium text-muted-foreground">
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
    <ul className="space-y-1">
      {NAV_ITEMS.map((item) => {
        const active = pathname !== null && isActivePath(pathname, item.href);
        const Icon = NAV_ICONS[item.key];
        return (
          <li key={item.key}>
            <Link
              href={item.href}
              onClick={onNavigate}
              aria-current={active ? "page" : undefined}
              className={cn(
                "group flex min-h-12 items-center gap-3 rounded-lg px-3 text-[0.9375rem] font-medium transition-colors active:bg-surface-2",
                active ? "bg-accent text-accent-foreground" : "hover:bg-surface-2",
              )}
            >
              <span
                className={cn(
                  "grid size-8 place-items-center rounded-md bg-surface-2 text-muted-foreground",
                  active && "bg-card text-primary shadow-soft",
                )}
              >
                <Icon className="size-4" aria-hidden />
              </span>
              <span className="flex-1">{t(item.key)}</span>
              <ChevronRight className="size-4 text-muted-foreground/60" aria-hidden />
            </Link>
          </li>
        );
      })}
    </ul>
  );
}
