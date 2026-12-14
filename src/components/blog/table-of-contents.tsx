"use client";

import { ChevronDown, ListTree } from "lucide-react";
import { useTranslations } from "next-intl";
import { useEffect, useState } from "react";
import type { TocItem } from "@/lib/utils/toc";
import { cn } from "@/lib/utils";

function useActiveHeading(ids: string[]) {
  const [active, setActive] = useState<string | null>(null);
  useEffect(() => {
    const elements = ids.map((id) => document.getElementById(id)).filter((el): el is HTMLElement => el !== null);
    if (elements.length === 0) return;
    const observer = new IntersectionObserver(
      (entries) => {
        const visible = entries.filter((entry) => entry.isIntersecting).sort((a, b) => a.boundingClientRect.top - b.boundingClientRect.top);
        if (visible[0]) setActive(visible[0].target.id);
      },
      { rootMargin: "-80px 0px -65% 0px" },
    );
    elements.forEach((el) => observer.observe(el));
    return () => observer.disconnect();
  }, [ids]);
  return active;
}

function TocList({ items, active, onNavigate }: { items: TocItem[]; active: string | null; onNavigate?: () => void }) {
  return (
    <ol className="space-y-0.5 text-sm">
      {items.map((item) => (
        <li key={item.id}>
          <a
            href={`#${item.id}`}
            onClick={onNavigate}
            aria-current={active === item.id ? "location" : undefined}
            className={cn(
              "block rounded-md border-l-2 border-transparent py-1.5 pr-2 text-muted-foreground transition-colors hover:text-foreground pointer-coarse:py-2.5",
              item.depth === 3 ? "pl-6" : "pl-3",
              active === item.id && "border-primary font-medium text-foreground",
            )}
          >
            {item.text}
          </a>
        </li>
      ))}
    </ol>
  );
}

/** Collapsible on phones and tablets; a sticky sidebar list on desktop. */
export function TableOfContents({ items, variant }: { items: TocItem[]; variant: "inline" | "sidebar" }) {
  const t = useTranslations("blog");
  const active = useActiveHeading(items.map((item) => item.id));
  const [open, setOpen] = useState(false);

  if (items.length < 2) return null;

  if (variant === "sidebar") {
    return (
      <nav aria-labelledby="toc-sidebar-title">
        <h2 id="toc-sidebar-title" className="mb-3 flex items-center gap-2 text-sm font-semibold">
          <ListTree className="size-4" aria-hidden />
          {t("toc")}
        </h2>
        <TocList items={items} active={active} />
      </nav>
    );
  }

  return (
    <nav aria-label={t("toc")} className="panel">
      <button
        type="button"
        aria-expanded={open}
        aria-controls="toc-inline-list"
        onClick={() => setOpen((value) => !value)}
        className="flex min-h-12 w-full items-center justify-between gap-2 px-4 text-sm font-semibold"
      >
        <span className="flex items-center gap-2">
          <ListTree className="size-4" aria-hidden />
          {t("toc")}
        </span>
        <ChevronDown className={cn("size-4 transition-transform", open && "rotate-180")} aria-hidden />
      </button>
      <div id="toc-inline-list" hidden={!open} className="border-t px-2 py-2">
        <TocList items={items} active={active} onNavigate={() => setOpen(false)} />
      </div>
    </nav>
  );
}
