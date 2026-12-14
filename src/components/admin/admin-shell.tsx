"use client";

import {
  AppWindow,
  ExternalLink,
  FileText,
  FolderTree,
  Image as ImageIcon,
  LayoutDashboard,
  LogOut,
  Mail,
  Menu,
  Newspaper,
  Settings,
} from "lucide-react";
import { useTranslations } from "next-intl";
import { Suspense, useState, useTransition, type ReactNode } from "react";
import { BrandMark } from "@/components/brand/brand-mark";
import { Button } from "@/components/ui/button";
import { Sheet, SheetContent, SheetDescription, SheetHeader, SheetTitle, SheetTrigger } from "@/components/ui/sheet";
import { LanguageMenu, LanguageMenuFallback } from "@/components/layout/language-switcher";
import { ThemeToggle } from "@/components/layout/theme-toggle";
import { Link, usePathname, useRouter } from "@/i18n/navigation";
import { signOut } from "@/lib/actions/admin/other";
import { cn } from "@/lib/utils";

const NAV = [
  { key: "dashboard", href: "/admin/dashboard", icon: LayoutDashboard },
  { key: "apps", href: "/admin/apps", icon: AppWindow },
  { key: "articles", href: "/admin/articles", icon: FileText },
  { key: "news", href: "/admin/news", icon: Newspaper },
  { key: "categories", href: "/admin/categories", icon: FolderTree },
  { key: "media", href: "/admin/media", icon: ImageIcon },
  { key: "messages", href: "/admin/messages", icon: Mail },
  { key: "settings", href: "/admin/settings", icon: Settings },
] as const;

type NavKey = (typeof NAV)[number]["key"];

const isActive = (pathname: string, href: string) => pathname === href || pathname.startsWith(`${href}/`);

function NavList({ pathname, onNavigate }: { pathname: string | null; onNavigate?: () => void }) {
  const t = useTranslations("admin.nav");
  return (
    <ul className="space-y-0.5">
      {NAV.map(({ key, href, icon: Icon }) => {
        const active = pathname !== null && isActive(pathname, href);
        return (
          <li key={key}>
            <Link
              href={href}
              onClick={onNavigate}
              aria-current={active ? "page" : undefined}
              className={cn(
                "flex min-h-10 items-center gap-3 rounded-lg px-3 text-sm font-medium text-muted-foreground transition-colors duration-150 hover:bg-surface-2 hover:text-foreground pointer-coarse:min-h-12",
                active && "bg-card text-foreground shadow-soft ring-1 ring-border hover:bg-card",
              )}
            >
              <Icon className={cn("size-4", active && "text-primary")} aria-hidden />
              {t(key)}
            </Link>
          </li>
        );
      })}
    </ul>
  );
}

function ActiveNavList({ onNavigate }: { onNavigate?: () => void }) {
  const pathname = usePathname();
  return <NavList pathname={pathname} onNavigate={onNavigate} />;
}

/** Current section name for the toolbar. */
function SectionTitle() {
  const t = useTranslations("admin.nav");
  const pathname = usePathname();
  const current = NAV.find(({ href }) => isActive(pathname, href));
  return <span className="truncate">{current ? t(current.key as NavKey) : null}</span>;
}

function Brand({ siteName }: { siteName: string }) {
  const t = useTranslations("admin");
  return (
    <span className="flex min-w-0 items-center gap-2.5 font-semibold tracking-tight">
      <BrandMark className="size-7" />
      <span className="truncate">{siteName}</span>
      <span className="shrink-0 rounded-sm bg-accent px-1.5 py-0.5 text-[0.6875rem] font-semibold text-accent-foreground">{t("badge")}</span>
    </span>
  );
}

function useLogout() {
  const router = useRouter();
  const [pending, startTransition] = useTransition();
  const logout = () =>
    startTransition(async () => {
      await signOut();
      router.replace("/admin/login");
      router.refresh();
    });
  return { logout, pending };
}

/** Site link, language, theme and sign-out. */
function Toolbar({ compact }: { compact?: boolean }) {
  const t = useTranslations("admin");
  const { logout, pending } = useLogout();
  return (
    <div className="flex items-center gap-1">
      <Button
        variant="ghost"
        size={compact ? "icon" : "sm"}
        render={<Link href="/" target="_blank" />}
        nativeButton={false}
        aria-label={compact ? t("viewSite") : undefined}
      >
        <ExternalLink aria-hidden />
        {!compact && t("viewSite")}
      </Button>
      <Suspense fallback={<LanguageMenuFallback />}>
        <LanguageMenu />
      </Suspense>
      <ThemeToggle />
      <Button variant="ghost" size="icon" onClick={logout} disabled={pending} aria-label={t("signOut")}>
        <LogOut aria-hidden />
      </Button>
    </div>
  );
}

export function AdminShell({ siteName, userSlot, children }: { siteName: string; userSlot: ReactNode; children: ReactNode }) {
  const t = useTranslations("admin");
  const [open, setOpen] = useState(false);

  return (
    <div className="min-h-dvh">
      {/* Desktop sidebar */}
      <aside className="fixed inset-y-0 left-0 z-30 hidden w-60 flex-col border-r bg-surface-2/50 lg:flex">
        <div className="flex h-14 items-center border-b px-4">
          <Link href="/admin/dashboard" className="min-w-0 rounded-md">
            <Brand siteName={siteName} />
          </Link>
        </div>
        <nav aria-label={t("nav.label")} className="flex-1 overflow-y-auto p-3">
          <Suspense fallback={<NavList pathname={null} />}>
            <ActiveNavList />
          </Suspense>
        </nav>
        <div className="border-t p-3">{userSlot}</div>
      </aside>

      {/* Toolbar: compact with a drawer on phones and tablets, section title and actions on desktop */}
      <header className="pt-safe sticky top-0 z-30 border-b bg-background/85 backdrop-blur-xl lg:pl-60">
        <div className="mx-auto flex h-14 w-full max-w-6xl items-center gap-2 px-3 md:px-6 lg:px-8">
          <Sheet open={open} onOpenChange={setOpen}>
            <SheetTrigger render={<Button variant="ghost" size="icon" className="-ml-1 lg:hidden" aria-label={t("openMenu")} />}>
              <Menu aria-hidden />
            </SheetTrigger>
            <SheetContent side="left" className="w-[min(18rem,100vw)] gap-0 p-0 pb-safe">
              <SheetHeader className="h-14 justify-center border-b py-0 pt-safe">
                <SheetTitle>
                  <Brand siteName={siteName} />
                </SheetTitle>
                <SheetDescription className="sr-only">{t("nav.label")}</SheetDescription>
              </SheetHeader>
              <nav aria-label={t("nav.label")} className="flex-1 overflow-y-auto p-3">
                <Suspense fallback={<NavList pathname={null} onNavigate={() => setOpen(false)} />}>
                  <ActiveNavList onNavigate={() => setOpen(false)} />
                </Suspense>
              </nav>
              <div className="space-y-2 border-t p-3">
                {userSlot}
                <Toolbar compact />
              </div>
            </SheetContent>
          </Sheet>

          <span className="min-w-0 lg:hidden">
            <Brand siteName={siteName} />
          </span>
          <p className="hidden min-w-0 text-sm font-medium text-muted-foreground lg:block">
            <Suspense fallback={null}>
              <SectionTitle />
            </Suspense>
          </p>

          <div className="ml-auto">
            <div className="hidden md:block">
              <Toolbar />
            </div>
            <div className="md:hidden">
              <ThemeToggle />
            </div>
          </div>
        </div>
      </header>

      <div className="lg:pl-60">
        <main id="main-content" className="mx-auto w-full max-w-6xl px-4 py-6 pb-safe md:px-6 md:py-8 lg:px-8">
          {children}
        </main>
      </div>
    </div>
  );
}
