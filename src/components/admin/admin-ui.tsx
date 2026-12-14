import { useTranslations } from "next-intl";
import type { ReactNode } from "react";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import type { Locale } from "@/i18n/routing";
import type { TranslationState } from "@/lib/validations/content";
import type { PublishStatus } from "@/types/content";
import { cn } from "@/lib/utils";

export function AdminPageHeader({ title, description, actions }: { title: string; description?: string; actions?: ReactNode }) {
  return (
    <div className="mb-6 flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between md:mb-8">
      <div>
        <h1 className="text-[1.625rem] leading-tight font-semibold tracking-tight md:text-[1.75rem]">{title}</h1>
        {description && <p className="mt-1 text-sm text-muted-foreground">{description}</p>}
      </div>
      {actions && <div className="flex flex-wrap gap-2">{actions}</div>}
    </div>
  );
}

const STATUS_STYLE: Record<PublishStatus, string> = {
  published: "border-success/30 bg-success/10 text-success",
  draft: "border-warning/30 bg-warning/10 text-warning",
  archived: "border-border bg-surface-2 text-muted-foreground",
};

export function PublishStatusBadge({ status, scheduled }: { status: PublishStatus; scheduled?: boolean }) {
  const t = useTranslations("admin.status");
  return (
    <Badge variant="outline" className={STATUS_STYLE[status]}>
      {scheduled && status === "published" ? t("scheduled") : t(status)}
    </Badge>
  );
}

const DOT: Record<TranslationState, string> = {
  published: "bg-success",
  draft: "bg-warning",
  missing: "bg-muted-foreground/40",
};

/** VI / EN pills showing each language's state at a glance. */
export function TranslationPills({ states }: { states: Record<Locale, TranslationState> }) {
  const t = useTranslations("admin.translation");
  return (
    <span className="inline-flex gap-1">
      {(Object.keys(states) as Locale[]).map((locale) => (
        <span
          key={locale}
          title={`${locale.toUpperCase()}: ${t(states[locale])}`}
          className={cn(
            "inline-flex items-center gap-1 rounded-md border px-1.5 py-0.5 text-[0.7rem] font-medium uppercase",
            states[locale] === "missing" && "text-muted-foreground",
          )}
        >
          <span className={cn("size-1.5 rounded-full", DOT[states[locale]])} aria-hidden />
          {locale}
          <span className="sr-only">: {t(states[locale])}</span>
        </span>
      ))}
    </span>
  );
}

export function AdminListSkeleton({ rows = 6 }: { rows?: number }) {
  return (
    <div className="space-y-3" aria-hidden>
      <Skeleton className="h-10 w-full" />
      {Array.from({ length: rows }, (_, i) => (
        <Skeleton key={i} className="h-16 w-full" />
      ))}
    </div>
  );
}
