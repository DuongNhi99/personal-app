"use client";

import { useTranslations } from "next-intl";
import { Suspense } from "react";
import { Link, usePathname } from "@/i18n/navigation";
import { NAV_ITEMS, isActivePath } from "@/constants/navigation";
import { cn } from "@/lib/utils";
import { NAV_ICONS } from "./nav-icons";

const TABS = NAV_ITEMS.filter((item) => item.key !== "contact");

/**
 * A tab bar for the installed app on phones, where there is no browser
 * toolbar to fall back on. It only appears in standalone display mode below
 * the tablet breakpoint (see `.bottom-nav` in globals.css); in a browser tab
 * the header and drawer are enough.
 */
export function BottomNav() {
  const t = useTranslations("navigation");
  return (
    <nav id="bottom-nav" aria-label={t("tabsLabel")} className="bottom-nav">
      <Suspense fallback={<Tabs pathname={null} />}>
        <ActiveTabs />
      </Suspense>
    </nav>
  );
}

function ActiveTabs() {
  const pathname = usePathname();
  return <Tabs pathname={pathname} />;
}

function Tabs({ pathname }: { pathname: string | null }) {
  const t = useTranslations("navigation");
  return (
    <ul className="grid w-full grid-cols-5">
      {TABS.map((item) => {
        const active = pathname !== null && isActivePath(pathname, item.href);
        const Icon = NAV_ICONS[item.key];
        return (
          <li key={item.key}>
            <Link
              href={item.href}
              aria-current={active ? "page" : undefined}
              className={cn(
                "flex h-16 flex-col items-center justify-center gap-1 text-[0.6875rem] font-medium text-muted-foreground transition-colors active:text-foreground",
                active && "text-primary",
              )}
            >
              <span className={cn("grid h-7 w-12 place-items-center rounded-full transition-colors", active && "bg-accent")}>
                <Icon className="size-[1.15rem]" aria-hidden />
              </span>
              <span className="max-w-full truncate px-1">{t(item.key)}</span>
            </Link>
          </li>
        );
      })}
    </ul>
  );
}
