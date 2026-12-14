"use client";

import { MotionConfig } from "motion/react";
import { ThemeProvider, useTheme } from "next-themes";
import { useEffect, type ReactNode } from "react";
import { Toaster } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";

/** Must match `viewport.themeColor` in app/[locale]/layout.tsx and the --background tokens. */
const THEME_COLOR = { light: "#fafafc", dark: "#101116" } as const;

/**
 * The theme-color meta tags follow the OS setting. When someone picks a theme
 * by hand, point them at that theme instead, so the browser bar and the
 * installed app's status bar match the page.
 */
function ThemeColorSync() {
  const { resolvedTheme } = useTheme();
  useEffect(() => {
    if (resolvedTheme !== "light" && resolvedTheme !== "dark") return;
    document.querySelectorAll<HTMLMetaElement>('meta[name="theme-color"]').forEach((meta) => {
      meta.content = THEME_COLOR[resolvedTheme];
    });
  }, [resolvedTheme]);
  return null;
}

export function Providers({ children }: { children: ReactNode }) {
  return (
    <ThemeProvider attribute="class" defaultTheme="system" enableSystem disableTransitionOnChange>
      <ThemeColorSync />
      {/* Every animation honours the OS "reduce motion" setting. */}
      <MotionConfig reducedMotion="user">
        <TooltipProvider>
          {children}
          <Toaster position="bottom-center" closeButton mobileOffset={{ bottom: "calc(16px + var(--bottom-nav-h))" }} />
        </TooltipProvider>
      </MotionConfig>
    </ThemeProvider>
  );
}
