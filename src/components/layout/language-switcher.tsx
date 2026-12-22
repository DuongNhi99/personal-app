"use client";

import { Check, Languages } from "lucide-react";
import { useLocale, useTranslations } from "next-intl";
import { useSearchParams } from "next/navigation";
import { useTransition } from "react";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuLabel,
  DropdownMenuRadioGroup,
  DropdownMenuRadioItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { usePathname, useRouter } from "@/i18n/navigation";
import { localeLabels, locales, type Locale } from "@/i18n/routing";
import { cn } from "@/lib/utils";

/**
 * The current page's path in another language, from its hreflang link (which
 * knows the translated slug of a detail page), without the locale prefix.
 */
function alternatePath(next: Locale): string | null {
  const link = document.querySelector<HTMLLinkElement>(`link[rel="alternate"][hreflang="${next}"]`);
  if (!link) return null;
  try {
    const path = new URL(link.href).pathname;
    const prefix = `/${next}`;
    if (path === prefix) return "/";
    return path.startsWith(`${prefix}/`) ? path.slice(prefix.length) : null;
  } catch {
    return null;
  }
}

/**
 * Switches language on the current page, keeping its search and filter
 * parameters. Detail pages have different slugs per language: the target
 * comes from the page's hreflang link. Without one (the page has no version
 * in that language) the same path is opened, and the server explains that no
 * translation exists yet. The choice is remembered in the NEXT_LOCALE cookie.
 */
function useSwitchLocale() {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const [isPending, startTransition] = useTransition();

  const switchTo = (next: Locale) => {
    const query = searchParams.toString();
    // `page` indexes differ between languages (different item counts).
    const params = new URLSearchParams(query);
    params.delete("page");
    const search = params.toString();
    const target = alternatePath(next) ?? pathname;
    startTransition(() => {
      router.replace(`${target}${search ? `?${search}` : ""}`, { locale: next, scroll: false });
    });
  };

  return { switchTo, isPending };
}

export function LanguageMenu() {
  const t = useTranslations("common.language");
  const locale = useLocale();
  const { switchTo, isPending } = useSwitchLocale();

  return (
    <DropdownMenu>
      <DropdownMenuTrigger
        render={
          <Button variant="ghost" size="sm" aria-label={t("switch")} className="gap-1.5 px-2.5" disabled={isPending} />
        }
      >
        <Languages aria-hidden />
        <span className="uppercase">{locale}</span>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end" className="min-w-44">
        <DropdownMenuRadioGroup value={locale} onValueChange={(value) => switchTo(value as Locale)}>
          <DropdownMenuLabel>{t("label")}</DropdownMenuLabel>
          {locales.map((l) => (
            <DropdownMenuRadioItem key={l} value={l} lang={l}>
              <span aria-hidden>{localeLabels[l].flag}</span>
              {localeLabels[l].native}
            </DropdownMenuRadioItem>
          ))}
        </DropdownMenuRadioGroup>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}

/** Placeholder with the same footprint while the URL is not yet known. */
export function LanguageMenuFallback() {
  const t = useTranslations("common.language");
  const locale = useLocale();
  return (
    <Button variant="ghost" size="sm" aria-label={t("switch")} className="gap-1.5 px-2.5" disabled>
      <Languages aria-hidden />
      <span className="uppercase">{locale}</span>
    </Button>
  );
}

/** Large radio list for the mobile drawer. */
export function LanguageList({ onSelect }: { onSelect?: () => void }) {
  const t = useTranslations("common.language");
  const locale = useLocale();
  const { switchTo, isPending } = useSwitchLocale();

  return (
    <div role="radiogroup" aria-label={t("label")} className="grid grid-cols-2 gap-2">
      {locales.map((l) => {
        const selected = l === locale;
        return (
          <button
            key={l}
            type="button"
            role="radio"
            lang={l}
            aria-checked={selected}
            disabled={isPending}
            onClick={() => {
              if (!selected) switchTo(l);
              onSelect?.();
            }}
            className={cn(
              "flex min-h-12 items-center gap-2 rounded-lg border px-3 text-left text-sm font-medium transition-colors",
              selected ? "border-primary/30 bg-accent text-accent-foreground" : "bg-card hover:bg-surface-2",
            )}
          >
            <span aria-hidden className="text-base">
              {localeLabels[l].flag}
            </span>
            <span className="flex-1">{localeLabels[l].native}</span>
            {selected && <Check className="size-4" aria-hidden />}
          </button>
        );
      })}
    </div>
  );
}
