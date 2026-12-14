"use client";

import type { ReactNode } from "react";
import { FormError } from "@/components/common/form-error";
import { Label } from "@/components/ui/label";

/** Label + control + hint + localized error, wired up with ids for screen readers. */
export function EditorField({
  id,
  label,
  hint,
  error,
  counter,
  children,
}: {
  id: string;
  label: string;
  hint?: string;
  error?: string;
  counter?: { value: number; max: number };
  children: ReactNode;
}) {
  return (
    <div className="space-y-2">
      <div className="flex items-baseline justify-between gap-2">
        <Label htmlFor={id}>{label}</Label>
        {counter && (
          <span className={counter.value > counter.max ? "text-xs text-destructive" : "text-xs text-muted-foreground"} aria-live="polite">
            {counter.value}/{counter.max}
          </span>
        )}
      </div>
      {children}
      {hint && !error && (
        <p id={`${id}-hint`} className="text-xs text-muted-foreground">
          {hint}
        </p>
      )}
      <FormError id={`${id}-error`} message={error} />
    </div>
  );
}

export function describedBy(id: string, error?: string, hint?: string): string | undefined {
  if (error) return `${id}-error`;
  if (hint) return `${id}-hint`;
  return undefined;
}
