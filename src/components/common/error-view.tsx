"use client";

import { RotateCcw, TriangleAlert } from "lucide-react";
import { useTranslations } from "next-intl";
import { useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Link } from "@/i18n/navigation";

export function ErrorView({ error, reset }: { error: Error & { digest?: string }; reset: () => void }) {
  const t = useTranslations("errors.generic");
  useEffect(() => {
    console.error(error);
  }, [error]);

  return (
    <div role="alert" className="container-page flex flex-col items-center py-20 text-center md:py-28">
      <span className="grid size-14 place-items-center rounded-2xl bg-destructive/10 text-destructive">
        <TriangleAlert className="size-6" aria-hidden />
      </span>
      <h1 className="text-title mt-6 font-semibold">{t("title")}</h1>
      <p className="mt-3 max-w-md text-muted-foreground">{t("description")}</p>
      {error.digest && <p className="mt-2 font-mono text-xs text-muted-foreground">{t("reference", { digest: error.digest })}</p>}
      <div className="mt-8 flex flex-col gap-2 xs:flex-row">
        <Button onClick={reset}>
          <RotateCcw aria-hidden />
          {t("retry")}
        </Button>
        <Button variant="outline" render={<Link href="/" />} nativeButton={false}>
          {t("home")}
        </Button>
      </div>
    </div>
  );
}
