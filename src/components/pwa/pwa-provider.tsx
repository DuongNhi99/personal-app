"use client";

import { useTranslations } from "next-intl";
import { useEffect, useRef } from "react";
import { toast } from "sonner";
import type { Locale } from "@/i18n/routing";
import { InstallPrompt } from "./install-prompt";
import { OfflineIndicator } from "./offline-indicator";

/** The worker is registered in production builds (and in dev when NEXT_PUBLIC_ENABLE_SW=true). */
const SW_ENABLED = process.env.NODE_ENV === "production" || process.env.NEXT_PUBLIC_ENABLE_SW === "true";
const UPDATE_CHECK_MS = 60 * 60 * 1000;

function useServiceWorker(locale: Locale) {
  const t = useTranslations("pwa.update");
  const acceptedUpdate = useRef(false);
  const shown = useRef(false);

  // Tell the worker which language to use offline and for notifications.
  useEffect(() => {
    if (!SW_ENABLED || !("serviceWorker" in navigator)) return;
    navigator.serviceWorker.ready.then((registration) => registration.active?.postMessage({ type: "SET_LOCALE", locale }));
  }, [locale]);

  useEffect(() => {
    if (!SW_ENABLED || !("serviceWorker" in navigator)) return;
    let registration: ServiceWorkerRegistration | undefined;
    let interval: ReturnType<typeof setInterval> | undefined;

    const promptUpdate = (worker: ServiceWorker) => {
      if (shown.current) return;
      shown.current = true;
      toast(t("title"), {
        description: t("description"),
        duration: Infinity,
        action: {
          label: t("now"),
          onClick: () => {
            acceptedUpdate.current = true;
            worker.postMessage({ type: "SKIP_WAITING" });
          },
        },
        cancel: { label: t("later"), onClick: () => undefined },
        onDismiss: () => {
          shown.current = false;
        },
      });
    };

    const watch = (reg: ServiceWorkerRegistration) => {
      if (reg.waiting && navigator.serviceWorker.controller) promptUpdate(reg.waiting);
      reg.addEventListener("updatefound", () => {
        const installing = reg.installing;
        installing?.addEventListener("statechange", () => {
          // A waiting worker while another controls the page = a new version.
          if (installing.state === "installed" && navigator.serviceWorker.controller) promptUpdate(installing);
        });
      });
    };

    // Reload only in the tab where the user pressed "Update now". Other open
    // tabs are told instead, so nobody loses what they were typing.
    // On a first visit the new worker claims the page, which also fires
    // controllerchange; that is not an update, so only react when the page
    // was already controlled by an earlier worker.
    let controlled = Boolean(navigator.serviceWorker.controller);
    const onControllerChange = () => {
      if (!controlled) {
        controlled = true;
        return;
      }
      if (acceptedUpdate.current) window.location.reload();
      else toast.info(t("appliedElsewhere"));
    };

    const onVisible = () => {
      if (document.visibilityState === "visible") registration?.update().catch(() => undefined);
    };

    navigator.serviceWorker
      .register("/sw.js", { scope: "/", updateViaCache: "none" })
      .then((reg) => {
        registration = reg;
        watch(reg);
        interval = setInterval(() => reg.update().catch(() => undefined), UPDATE_CHECK_MS);
      })
      .catch((error) => console.warn("Service worker registration failed", error));

    navigator.serviceWorker.addEventListener("controllerchange", onControllerChange);
    document.addEventListener("visibilitychange", onVisible);
    return () => {
      if (interval) clearInterval(interval);
      navigator.serviceWorker.removeEventListener("controllerchange", onControllerChange);
      document.removeEventListener("visibilitychange", onVisible);
    };
  }, [t]);
}

export function PwaProvider({ locale }: { locale: Locale }) {
  useServiceWorker(locale);
  return (
    <>
      <OfflineIndicator />
      <InstallPrompt />
    </>
  );
}
