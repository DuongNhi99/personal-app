import { useTranslations } from "next-intl";
import { Badge } from "@/components/ui/badge";
import type { AppDevStatus, NewsKind } from "@/types/content";
import { cn } from "@/lib/utils";

const STATUS_STYLE: Record<AppDevStatus, string> = {
  production: "border-success/25 bg-success/10 text-success",
  development: "border-primary/25 bg-primary/10 text-primary",
  experimental: "border-warning/25 bg-warning/10 text-warning",
  archived: "border-border bg-surface-2 text-muted-foreground",
};

export function DevStatusBadge({ status, className }: { status: AppDevStatus; className?: string }) {
  const t = useTranslations("apps.devStatus");
  return (
    <Badge variant="outline" className={cn("gap-1.5", STATUS_STYLE[status], className)}>
      <span className="size-1.5 rounded-full bg-current" aria-hidden />
      {t(status)}
    </Badge>
  );
}

const KIND_STYLE: Record<NewsKind, string> = {
  original: "border-primary/30 bg-primary/10 text-primary",
  curated: "border-border bg-surface-2 text-foreground",
  analysis: "border-violet/25 bg-violet/10 text-violet",
};

export function NewsKindBadge({ kind, className }: { kind: NewsKind; className?: string }) {
  const t = useTranslations("news.kind");
  return (
    <Badge variant="outline" className={cn(KIND_STYLE[kind], className)}>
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
