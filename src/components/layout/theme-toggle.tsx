"use client";

import { Monitor, Moon, Sun } from "lucide-react";
import { useTheme } from "next-themes";
import { useTranslations } from "next-intl";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuRadioGroup,
  DropdownMenuRadioItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { cn } from "@/lib/utils";

const THEMES = [
  { value: "light", icon: Sun },
  { value: "dark", icon: Moon },
  { value: "system", icon: Monitor },
] as const;

export function ThemeToggle() {
  const t = useTranslations("common.theme");
  const { theme, setTheme } = useTheme();

  return (
    <DropdownMenu>
      <DropdownMenuTrigger render={<Button variant="ghost" size="icon" aria-label={t("toggle")} />}>
        {/* Keyed to the page theme (html.dark), not to the always-dark header it sits in. */}
        <Sun className="rotate-0 scale-100 transition-transform [html.dark_&]:-rotate-90 [html.dark_&]:scale-0" />
        <Moon className="absolute rotate-90 scale-0 transition-transform [html.dark_&]:rotate-0 [html.dark_&]:scale-100" />
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end" className="min-w-40">
        <DropdownMenuRadioGroup value={theme ?? "system"} onValueChange={(value) => setTheme(String(value))}>
          {THEMES.map(({ value, icon: Icon }) => (
            <DropdownMenuRadioItem key={value} value={value}>
              <Icon /> {t(value)}
            </DropdownMenuRadioItem>
          ))}
        </DropdownMenuRadioGroup>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}

/** Segmented control for the mobile drawer: big, always-visible targets. */
export function ThemeSegmented() {
  const t = useTranslations("common.theme");
  const { theme, setTheme } = useTheme();

  return (
    <div role="radiogroup" aria-label={t("label")} className="grid grid-cols-3 gap-1 rounded-lg bg-surface-2 p-1">
      {THEMES.map(({ value, icon: Icon }) => {
        const selected = (theme ?? "system") === value;
        return (
          <button
            key={value}
            type="button"
            role="radio"
            aria-checked={selected}
            onClick={() => setTheme(value)}
            className={cn(
              "flex min-h-11 items-center justify-center gap-2 rounded-md text-sm font-medium text-muted-foreground transition-colors",
              selected && "bg-card text-foreground shadow-soft",
            )}
          >
            <Icon className="size-4" aria-hidden />
            {t(value)}
          </button>
        );
      })}
    </div>
  );
}
