import { ChevronLeft, ChevronRight } from "lucide-react";
import { getTranslations } from "next-intl/server";
import { Link } from "@/i18n/navigation";
import { cn } from "@/lib/utils";

type Query = Record<string, string | undefined>;

function pageHref(pathname: string, query: Query, page: number) {
  const clean: Record<string, string> = {};
  for (const [key, value] of Object.entries(query)) if (value && key !== "page") clean[key] = value;
  if (page > 1) clean.page = String(page);
  return { pathname, query: clean };
}

/** Server-rendered pagination that keeps every active filter in the URL. */
export async function Pagination({
  page,
  pageCount,
  pathname,
  query,
}: {
  page: number;
  pageCount: number;
  pathname: "/apps" | "/blog" | "/news";
  query: Query;
}) {
  if (pageCount <= 1) return null;
  const t = await getTranslations("common.pagination");
  const pages = Array.from({ length: pageCount }, (_, i) => i + 1).filter(
    (p) => p === 1 || p === pageCount || Math.abs(p - page) <= 1,
  );

  const itemClass =
    "inline-flex min-h-11 min-w-11 items-center justify-center gap-1 rounded-md border bg-card px-3 text-sm font-medium tabular-nums shadow-soft transition-colors hover:bg-surface-2";

  return (
    <nav aria-label={t("label")} className="mt-10 flex flex-wrap items-center justify-center gap-2">
      {page > 1 ? (
        <Link href={pageHref(pathname, query, page - 1)} className={itemClass} rel="prev">
          <ChevronLeft className="size-4" aria-hidden />
          <span className="hidden sm:inline">{t("previous")}</span>
          <span className="sr-only sm:hidden">{t("previous")}</span>
        </Link>
      ) : null}
      <ul className="flex items-center gap-1">
        {pages.map((p, index) => (
          <li key={p} className="flex items-center gap-1">
            {index > 0 && pages[index - 1] !== p - 1 && (
              <span className="px-1 text-muted-foreground" aria-hidden>
                …
              </span>
            )}
            <Link
              href={pageHref(pathname, query, p)}
              aria-current={p === page ? "page" : undefined}
              aria-label={t("page", { page: p })}
              className={cn(itemClass, p === page && "border-primary-solid bg-primary-solid text-primary-foreground shadow-none hover:bg-primary-solid")}
            >
              {p}
            </Link>
          </li>
        ))}
      </ul>
      {page < pageCount ? (
        <Link href={pageHref(pathname, query, page + 1)} className={itemClass} rel="next">
          <span className="hidden sm:inline">{t("next")}</span>
          <span className="sr-only sm:hidden">{t("next")}</span>
          <ChevronRight className="size-4" aria-hidden />
        </Link>
      ) : null}
    </nav>
  );
}
