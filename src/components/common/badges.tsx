import { useTranslations } from "next-intl";
import { Badge } from "@/components/ui/badge";
import type { AppDevStatus, NewsKind } from "@/types/content";
import { cn } from "@/lib/utils";

const LABEL = "h-6 gap-1.5 rounded-full px-2.5 font-mono text-[0.65rem] font-medium tracking-[0.08em] uppercase";

const STATUS_STYLE: Record<AppDevStatus, string> = {
  production: "border-success/30 bg-success/10 text-success",
  development: "border-primary/30 bg-primary/10 text-primary",
  experimental: "border-warning/30 bg-warning/10 text-warning",
  archived: "border-border bg-surface-2 text-muted-foreground",
};

/** App status. Live apps get a softly pulsing dot. */
export function DevStatusBadge({ status, className }: { status: AppDevStatus; className?: string }) {
  const t = useTranslations("apps.devStatus");
  return (
    <Badge variant="outline" className={cn(LABEL, STATUS_STYLE[status], className)}>
      <span
        className={cn("size-1.5 rounded-full bg-current", status === "production" && "animate-[pulse-dot_2.4s_ease-in-out_infinite]")}
        aria-hidden
      />
      {t(status)}
    </Badge>
  );
}

const KIND_STYLE: Record<NewsKind, string> = {
  original: "border-transparent bg-brand-blue text-white",
  curated: "border-border bg-transparent text-foreground",
  analysis: "border-transparent bg-brand-orange text-ink",
};

export function NewsKindBadge({ kind, className }: { kind: NewsKind; className?: string }) {
  const t = useTranslations("news.kind");
  return (
    <Badge variant="outline" className={cn(LABEL, KIND_STYLE[kind], className)}>
      {t(kind)}
    </Badge>
  );
}

export function FeaturedBadge({ className }: { className?: string }) {
  const t = useTranslations("common");
  return (
    <Badge variant="secondary" className={className}>
      {t("featured")}
    </Badge>
  );
}
