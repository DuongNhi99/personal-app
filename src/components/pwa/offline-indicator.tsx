"use client";

import { WifiOff } from "lucide-react";
import { useTranslations } from "next-intl";
import { useEffect, useRef } from "react";
import { toast } from "sonner";
import { useOnlineStatus } from "@/hooks/use-online-status";

/** A small persistent pill while offline, and a toast when the connection returns. */
export function OfflineIndicator() {
  const t = useTranslations("pwa.offline");
  const online = useOnlineStatus();
  const wasOffline = useRef(false);

  useEffect(() => {
    if (!online) wasOffline.current = true;
    else if (wasOffline.current) {
      wasOffline.current = false;
      toast.success(t("backOnline"));
    }
  }, [online, t]);

  if (online) return null;
  return (
    <div
      role="status"
      className="fixed inset-x-0 bottom-[calc(max(1rem,env(safe-area-inset-bottom))+var(--bottom-nav-h))] z-50 mx-auto flex w-fit max-w-[calc(100vw-2rem)] items-center gap-2 rounded-full bg-foreground px-4 py-2 text-sm font-medium text-background shadow-float"
    >
      <WifiOff className="size-4 shrink-0" aria-hidden />
      <span>{t("message")}</span>
    </div>
  );
}
