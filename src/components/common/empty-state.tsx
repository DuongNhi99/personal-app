import type { LucideIcon } from "lucide-react";
import type { ReactNode } from "react";
import { IsoEmptyTray } from "@/components/illustrations/iso-block";
import { cn } from "@/lib/utils";

/**
 * Shown when a list has nothing to show. Without an `icon` it draws a small
 * soft-3D empty tray; pass an icon for compact, utilitarian contexts.
 */
export function EmptyState({
  title,
  description,
  icon: Icon,
  action,
  className,
}: {
  title: string;
  description?: string;
  icon?: LucideIcon;
  action?: ReactNode;
  className?: string;
}) {
  return (
    <div className={cn("flex flex-col items-center rounded-2xl border border-dashed bg-card/50 px-6 py-12 text-center md:py-16", className)}>
      {Icon ? (
        <span className="grid size-12 place-items-center rounded-xl bg-surface-2 text-muted-foreground">
          <Icon className="size-5" aria-hidden />
        </span>
      ) : (
        <IsoEmptyTray className="w-24 md:w-28" />
      )}
      <h2 className="mt-4 text-base font-semibold">{title}</h2>
      {description && <p className="mt-1 max-w-sm text-sm text-muted-foreground">{description}</p>}
      {action && <div className="mt-6">{action}</div>}
    </div>
  );
}
