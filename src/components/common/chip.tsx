import type { ReactNode } from "react";
import { cn } from "@/lib/utils";

/** Classes for a selectable filter chip (category and tag links). */
export function chipClass(active?: boolean, className?: string) {
  return cn(
    "inline-flex min-h-9 shrink-0 items-center gap-1.5 rounded-md border px-3 text-[0.8125rem] font-medium whitespace-nowrap transition-colors duration-150 pointer-coarse:min-h-10",
    active
      ? "border-primary/25 bg-accent text-accent-foreground"
      : "border-border bg-card text-muted-foreground hover:border-foreground/15 hover:text-foreground",
    className,
  );
}

/** A small, static label: technologies, skills, counts. */
export function Tag({ children, className }: { children: ReactNode; className?: string }) {
  return (
    <span className={cn("inline-flex items-center rounded-sm bg-surface-2 px-2 py-0.5 text-xs font-medium text-muted-foreground", className)}>
      {children}
    </span>
  );
}
