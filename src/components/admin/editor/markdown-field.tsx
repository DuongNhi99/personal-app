"use client";

import { useTranslations } from "next-intl";
import { useState } from "react";
import { Markdown } from "@/components/common/markdown";
import { Textarea } from "@/components/ui/textarea";
import { cn } from "@/lib/utils";

/** Markdown source with a Write / Preview toggle; the preview uses the public renderer. */
export function MarkdownField({
  id,
  value,
  onChange,
  invalid,
  describedBy,
  lang,
}: {
  id: string;
  value: string;
  onChange: (value: string) => void;
  invalid?: boolean;
  describedBy?: string;
  lang: string;
}) {
  const t = useTranslations("admin.editor");
  const [mode, setMode] = useState<"write" | "preview">("write");

  return (
    <div className="overflow-hidden rounded-lg border bg-card">
      <div role="tablist" aria-label={t("contentMode")} className="flex border-b bg-muted/40 p-1">
        {(["write", "preview"] as const).map((m) => (
          <button
            key={m}
            type="button"
            role="tab"
            aria-selected={mode === m}
            onClick={() => setMode(m)}
            className={cn(
              "min-h-9 rounded-md px-3 text-sm font-medium text-muted-foreground pointer-coarse:min-h-11",
              mode === m && "bg-card text-foreground shadow-sm",
            )}
          >
            {t(m)}
          </button>
        ))}
        <span className="ml-auto self-center px-2 text-xs text-muted-foreground">{t("markdownHint")}</span>
      </div>
      {mode === "write" ? (
        <Textarea
          id={id}
          lang={lang}
          value={value}
          onChange={(event) => onChange(event.target.value)}
          aria-invalid={invalid || undefined}
          aria-describedby={describedBy}
          spellCheck
          className="min-h-80 rounded-none border-0 bg-card font-mono text-sm leading-relaxed focus-visible:ring-0 md:min-h-[28rem]"
        />
      ) : (
        <div className="min-h-80 p-4 md:min-h-[28rem]" lang={lang}>
          {value.trim() ? <Markdown source={value} className="md:prose-base" /> : <p className="text-sm text-muted-foreground">{t("nothingToPreview")}</p>}
        </div>
      )}
    </div>
  );
}
