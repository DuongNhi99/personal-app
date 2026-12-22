"use client";

import { AppWindow, FileText, Loader2, Newspaper, Search } from "lucide-react";
import { useLocale, useTranslations } from "next-intl";
import { useEffect, useRef, useState } from "react";
import { Button } from "@/components/ui/button";
import { Command, CommandDialog, CommandEmpty, CommandGroup, CommandInput, CommandItem, CommandList } from "@/components/ui/command";
import { useRouter } from "@/i18n/navigation";
import type { SearchResult } from "@/lib/data/content";
import { contentPath } from "@/lib/utils/url";
import type { ContentType } from "@/types/content";

const GROUPS: { type: ContentType; icon: typeof AppWindow }[] = [
  { type: "application", icon: AppWindow },
  { type: "article", icon: FileText },
  { type: "news", icon: Newspaper },
];

/** Site-wide search across apps, articles and news. Opens with Ctrl/⌘ + K. */
export function SearchCommand() {
  const t = useTranslations("search");
  const locale = useLocale();
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState("");
  const [results, setResults] = useState<SearchResult[]>([]);
  const [status, setStatus] = useState<"idle" | "loading" | "error">("idle");
  const requestId = useRef(0);

  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key.toLowerCase() === "k" && (event.metaKey || event.ctrlKey)) {
        event.preventDefault();
        setOpen((value) => !value);
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, []);

  useEffect(() => {
    const trimmed = query.trim();
    const id = ++requestId.current;
    if (!trimmed) {
      const reset = setTimeout(() => {
        setResults([]);
        setStatus("idle");
      }, 0);
      return () => clearTimeout(reset);
    }
    const controller = new AbortController();
    const timer = setTimeout(async () => {
      setStatus("loading");
      try {
        const response = await fetch(`/api/search?locale=${locale}&q=${encodeURIComponent(trimmed)}`, {
          signal: controller.signal,
        });
        if (!response.ok) throw new Error(String(response.status));
        const data = (await response.json()) as { results: SearchResult[] };
        if (id === requestId.current) {
          setResults(data.results);
          setStatus("idle");
        }
      } catch (error) {
        if ((error as Error).name !== "AbortError" && id === requestId.current) setStatus("error");
      }
    }, 200);
    return () => {
      clearTimeout(timer);
      controller.abort();
    };
  }, [query, locale]);

  const go = (result: SearchResult) => {
    setOpen(false);
    setQuery("");
    router.push(contentPath(result.type, result.slug));
  };

  return (
    <>
      <Button
        variant="ghost"
        size="icon"
        className="lg:w-56 lg:justify-start lg:gap-2 lg:rounded-full lg:border lg:border-white/10 lg:bg-white/[0.06] lg:px-3.5 lg:text-muted-foreground lg:hover:bg-white/10 xl:w-64"
        onClick={() => setOpen(true)}
        aria-label={t("open")}
        aria-keyshortcuts="Control+K Meta+K"
      >
        <Search aria-hidden />
        <span className="hidden flex-1 truncate text-left text-sm font-normal lg:inline">{t("trigger")}</span>
        <kbd className="hidden rounded-sm border bg-card px-1.5 py-px font-mono text-[0.65rem] text-muted-foreground shadow-soft lg:inline">
          Ctrl K
        </kbd>
      </Button>
      <CommandDialog open={open} onOpenChange={setOpen} title={t("title")} description={t("description")} className="top-4 sm:top-1/4">
        <Command shouldFilter={false}>
          <CommandInput value={query} onValueChange={setQuery} placeholder={t("placeholder")} />
          <CommandList className="max-h-[min(60vh,24rem)]">
            {status === "loading" && (
              <div className="flex items-center justify-center gap-2 py-6 text-sm text-muted-foreground" role="status">
                <Loader2 className="size-4 animate-spin" aria-hidden /> {t("searching")}
              </div>
            )}
            {status === "error" && (
              <p className="py-6 text-center text-sm text-destructive" role="alert">
                {t("error")}
              </p>
            )}
            {status === "idle" && query.trim() !== "" && <CommandEmpty>{t("empty", { query: query.trim() })}</CommandEmpty>}
            {status === "idle" && query.trim() === "" && (
              <p className="py-6 text-center text-sm text-muted-foreground">{t("hint")}</p>
            )}
            {status === "idle" &&
              GROUPS.map(({ type, icon: Icon }) => {
                const group = results.filter((result) => result.type === type);
                if (group.length === 0) return null;
                return (
                  <CommandGroup key={type} heading={t(`groups.${type}`)}>
                    {group.map((result) => (
                      <CommandItem key={`${type}-${result.slug}`} value={`${type}-${result.slug}`} onSelect={() => go(result)} className="items-start py-2">
                        <Icon className="mt-0.5" aria-hidden />
                        <span className="flex min-w-0 flex-col">
                          <span className="truncate font-medium">{result.title}</span>
                          <span className="line-clamp-1 text-xs text-muted-foreground">{result.excerpt}</span>
                        </span>
                      </CommandItem>
                    ))}
                  </CommandGroup>
                );
              })}
          </CommandList>
        </Command>
      </CommandDialog>
    </>
  );
}
