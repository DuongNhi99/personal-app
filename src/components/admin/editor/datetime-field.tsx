"use client";

import { Input } from "@/components/ui/input";

function toLocalInput(iso: string): string {
  if (!iso) return "";
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return "";
  const offset = date.getTimezoneOffset() * 60_000;
  return new Date(date.getTime() - offset).toISOString().slice(0, 16);
}

/** Edits an ISO timestamp through the browser's native date-time picker, in local time. */
export function DateTimeField({ id, value, onChange, describedBy }: { id: string; value: string; onChange: (iso: string) => void; describedBy?: string }) {
  return (
    <Input
      id={id}
      type="datetime-local"
      value={toLocalInput(value)}
      onChange={(event) => onChange(event.target.value ? new Date(event.target.value).toISOString() : "")}
      aria-describedby={describedBy}
    />
  );
}
