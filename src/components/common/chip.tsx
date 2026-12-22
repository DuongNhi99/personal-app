import type { ReactNode } from "react";
import { cn } from "@/lib/utils";

/** Classes for a selectable filter chip (category and tag links). */
export function chipClass(active?: boolean, className?: string) {
  return cn(
    "inline-flex min-h-10 shrink-0 items-center gap-1.5 rounded-full border px-4 text-sm font-medium whitespace-nowrap transition-[color,background-color,border-color] duration-200 pointer-coarse:min-h-11",
    active
      ? "border-foreground bg-foreground text-background"
      : "border-border bg-transparent text-muted-foreground hover:border-foreground/40 hover:text-foreground",
    className,
  );
}

/** A small, static label: technologies, skills, counts. */
export function Tag({ children, className }: { children: ReactNode; className?: string }) {
  return (
    <span
      className={cn(
        "inline-flex items-center rounded-full border px-2.5 py-0.5 font-mono text-[0.6875rem] font-medium tracking-wide text-muted-foreground",
        className,
      )}
    >
      {children}
    </span>
  );
}
