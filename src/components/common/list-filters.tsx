"use client";

import { Search, SlidersHorizontal, X } from "lucide-react";
import { useTranslations } from "next-intl";
import { useSearchParams } from "next/navigation";
import { useEffect, useId, useRef, useState, useTransition } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { NativeSelect } from "@/components/ui/native-select";
import { usePathname, useRouter } from "@/i18n/navigation";
import { cn } from "@/lib/utils";

export interface FilterOption {
  value: string;
  label: string;
}

export interface FilterSelectConfig {
  name: string;
  label: string;
  allLabel?: string;
  options: FilterOption[];
}

/**
 * Search box plus filter selects, all kept in the URL so results can be
 * shared, bookmarked, and survive a language switch. The search box is always
 * visible; the selects fold into a panel behind a "Filters" button, which
 * starts open when a filter is already applied.
 */
export function ListFilters({ searchPlaceholder, selects }: { searchPlaceholder: string; selects: FilterSelectConfig[] }) {
  const t = useTranslations("common.filters");
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const [isPending, startTransition] = useTransition();
  const activeCount = selects.filter((select) => searchParams.get(select.name)).length;
  const [query, setQuery] = useState(searchParams.get("q") ?? "");
  const [panelOpen, setPanelOpen] = useState(activeCount > 0);
  const panelId = useId();
  const debounce = useRef<ReturnType<typeof setTimeout> | null>(null);

  const update = (changes: Record<string, string | null>) => {
    const params = new URLSearchParams(searchParams.toString());
    for (const [key, value] of Object.entries(changes)) {
      if (value) params.set(key, value);
      else params.delete(key);
    }
    params.delete("page"); // any change starts again from page 1
    const search = params.toString();
    startTransition(() => {
      router.replace(`${pathname}${search ? `?${search}` : ""}`, { scroll: false });
    });
  };

  useEffect(() => () => {
    if (debounce.current) clearTimeout(debounce.current);
  }, []);

  const onQueryChange = (value: string) => {
    setQuery(value);
    if (debounce.current) clearTimeout(debounce.current);
    debounce.current = setTimeout(() => update({ q: value.trim() || null }), 350);
  };

  const clearAll = () => {
    setQuery("");
    update(Object.fromEntries([["q", null], ...selects.map((select) => [select.name, null])]));
  };

  const hasFilters = activeCount > 0 || Boolean(searchParams.get("q"));

  return (
    <div className="space-y-3" aria-busy={isPending}>
      <div className="flex gap-2">
        <div className="relative flex-1">
          <Search className="pointer-events-none absolute top-1/2 left-4 size-[1.1rem] -translate-y-1/2 text-muted-foreground" aria-hidden />
          <Input
            type="search"
            inputMode="search"
            enterKeyHint="search"
            value={query}
            onChange={(event) => onQueryChange(event.target.value)}
            placeholder={searchPlaceholder}
            aria-label={searchPlaceholder}
            className="h-12 rounded-full bg-card pl-11 text-base shadow-soft md:text-[0.9375rem]"
          />
        </div>
        {selects.length > 0 && (
          <Button
            type="button"
            variant="outline"
            className="h-12 rounded-full px-5 pointer-coarse:h-12"
            aria-expanded={panelOpen}
            aria-controls={panelId}
            onClick={() => setPanelOpen((open) => !open)}
          >
            <SlidersHorizontal aria-hidden />
            {t("toggle")}
            {activeCount > 0 && (
              <span className="grid size-5 place-items-center rounded-full bg-primary-solid text-[0.7rem] text-primary-foreground">
                {activeCount}
              </span>
            )}
          </Button>
        )}
      </div>

      {selects.length > 0 && (
        <div
          id={panelId}
          className={cn("gap-3 rounded-3xl border bg-card p-4 md:flex-wrap md:items-end md:p-5", panelOpen ? "grid md:flex" : "hidden")}
        >
          {selects.map((select) => (
            <label key={select.name} className="grid gap-1.5 text-xs font-medium text-muted-foreground md:min-w-44">
              {select.label}
              <NativeSelect
                value={searchParams.get(select.name) ?? ""}
                onChange={(event) => update({ [select.name]: event.target.value || null })}
              >
                {select.allLabel !== undefined && <option value="">{select.allLabel}</option>}
                {select.options.map((option) => (
                  <option key={option.value} value={option.value}>
                    {option.label}
                  </option>
                ))}
              </NativeSelect>
            </label>
          ))}
          {hasFilters && (
            <Button type="button" variant="ghost" onClick={clearAll} className="justify-self-start md:ml-auto">
              <X aria-hidden />
              {t("clear")}
            </Button>
          )}
        </div>
      )}
    </div>
  );
}

export function ListFiltersFallback() {
  return <div className="h-12 rounded-full border bg-card" aria-hidden />;
}
