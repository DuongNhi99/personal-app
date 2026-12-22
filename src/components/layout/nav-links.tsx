"use client";

import { motion } from "motion/react";
import { useTranslations } from "next-intl";
import { Link, usePathname } from "@/i18n/navigation";
import { NAV_ITEMS, isActivePath } from "@/constants/navigation";
import { cn } from "@/lib/utils";

/** Horizontal navigation for tablet and desktop, highlighting the current section. */
export function NavLinks({ className }: { className?: string }) {
  const pathname = usePathname();
  return <NavLinkList pathname={pathname} className={className} />;
}

/** Same links without the current-page highlight; the Suspense fallback. */
export function StaticNavLinks({ className }: { className?: string }) {
  return <NavLinkList pathname={null} className={className} />;
}

function NavLinkList({ pathname, className }: { pathname: string | null; className?: string }) {
  const t = useTranslations("navigation");
  return (
    <ul className={cn("flex items-center gap-0.5", className)}>
      {NAV_ITEMS.filter((item) => item.key !== "home").map((item) => {
        const active = pathname !== null && isActivePath(pathname, item.href);
        return (
          <li key={item.key} className="relative">
            <Link
              href={item.href}
              aria-current={active ? "page" : undefined}
              className={cn(
                "relative z-10 inline-flex h-9 items-center rounded-full px-3.5 text-sm font-medium text-muted-foreground transition-colors duration-150 hover:text-foreground",
                active && "text-foreground",
              )}
            >
              {t(item.key)}
            </Link>
            {/* The highlight slides between sections instead of jumping. */}
            {active && (
              <motion.span
                layoutId="site-nav-active"
                aria-hidden
                className="absolute inset-0 rounded-full bg-white/10 ring-1 ring-white/10"
                transition={{ type: "spring", stiffness: 500, damping: 40, mass: 0.6 }}
              />
            )}
          </li>
        );
      })}
    </ul>
  );
}
