"use client";

import { RotateCcw } from "lucide-react";
import { useLocale, useTranslations } from "next-intl";
import { useEffect, useState } from "react";
import { Button } from "@/components/ui/button";

export function RetryButton() {
  const t = useTranslations("offline");
  return (
    <Button onClick={() => window.location.reload()}>
      <RotateCcw aria-hidden />
      {t("retry")}
    </Button>
  );
}

/** Lists pages this device saved earlier, which still open without a connection. */
export function CachedPages() {
  const t = useTranslations("offline");
  const locale = useLocale();
  const [pages, setPages] = useState<string[]>([]);

  useEffect(() => {
    if (!("caches" in window)) return;
    (async () => {
      const names = (await caches.keys()).filter((name) => name.startsWith("personal-hub-pages-"));
      const urls = new Set<string>();
      for (const name of names) {
        for (const request of await (await caches.open(name)).keys()) {
          const path = new URL(request.url).pathname;
          if (path.startsWith(`/${locale}`) && !path.endsWith("/offline")) urls.add(path);
        }
      }
      setPages([...urls].sort().slice(0, 20));
    })().catch(() => undefined);
  }, [locale]);

  if (pages.length === 0) return null;
  return (
    <section aria-labelledby="cached-pages" className="mt-12 w-full max-w-md text-left">
      <h2 id="cached-pages" className="text-sm font-semibold">
        {t("cachedTitle")}
      </h2>
      <ul className="mt-3 divide-y panel">
        {pages.map((path) => (
          <li key={path}>
            {/* Plain links: a full navigation lets the service worker answer from its cache. */}
            <a href={path} className="block truncate px-4 py-3 text-sm hover:bg-muted">
              {decodeURIComponent(path.replace(`/${locale}`, "") || "/")}
            </a>
          </li>
        ))}
      </ul>
    </section>
  );
}
