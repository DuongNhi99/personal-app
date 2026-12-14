"use client";

import { useTranslations } from "next-intl";
import { parseValidationMessage } from "@/lib/validations/messages";

/** Turns a schema error code ("tooShort|10") into a localized sentence. */
export function FormError({ id, message }: { id?: string; message?: string }) {
  const t = useTranslations("validation");
  const parsed = parseValidationMessage(message);
  if (!parsed) return null;
  const known = t.has(parsed.key as "required");
  return (
    <p id={id} role="alert" className="text-sm text-destructive">
      {known ? t(parsed.key as "required", { count: parsed.param ?? 0 }) : t("invalid")}
    </p>
  );
}
