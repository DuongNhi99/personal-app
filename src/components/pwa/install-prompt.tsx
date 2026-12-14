"use client";

import { Download, PlusSquare, Share, X } from "lucide-react";
import { AnimatePresence, motion } from "motion/react";
import { useTranslations } from "next-intl";
import { useEffect, useState } from "react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { useStandalone } from "@/hooks/use-standalone";

interface BeforeInstallPromptEvent extends Event {
  prompt: () => Promise<void>;
  userChoice: Promise<{ outcome: "accepted" | "dismissed" }>;
}

const DISMISS_KEY = "ph:install-dismissed-at";
const VISITS_KEY = "ph:visits";
const DISMISS_DAYS = 30;
const MIN_VISITS = 2;
const SHOW_DELAY_MS = 8000;

function recentlyDismissed(): boolean {
  try {
    const at = Number(localStorage.getItem(DISMISS_KEY) ?? 0);
    return Date.now() - at < DISMISS_DAYS * 86_400_000;
  } catch {
    return false;
  }
}

function countVisit(): number {
  try {
    if (sessionStorage.getItem(VISITS_KEY)) return Number(localStorage.getItem(VISITS_KEY) ?? 1);
    sessionStorage.setItem(VISITS_KEY, "1");
    const visits = Number(localStorage.getItem(VISITS_KEY) ?? 0) + 1;
    localStorage.setItem(VISITS_KEY, String(visits));
    return visits;
  } catch {
    return 1;
  }
}

function isIosSafari(): boolean {
  const ua = navigator.userAgent;
  const ios = /iphone|ipad|ipod/i.test(ua) || (navigator.platform === "MacIntel" && navigator.maxTouchPoints > 1);
  return ios && /safari/i.test(ua) && !/crios|fxios|edgios/i.test(ua);
}

/**
 * A quiet install suggestion, shown only on a returning visit, never inside
 * the admin area, never in the installed app, and not again for 30 days after
 * it's dismissed. Chromium browsers get the native prompt; iOS Safari, which
 * has no install API, gets step-by-step instructions.
 */
export function InstallPrompt() {
  const t = useTranslations("pwa.install");
  const standalone = useStandalone();
  const [deferred, setDeferred] = useState<BeforeInstallPromptEvent | null>(null);
  const [ios, setIos] = useState(false);
  const [visible, setVisible] = useState(false);
  const [instructionsOpen, setInstructionsOpen] = useState(false);

  useEffect(() => {
    if (standalone || window.location.pathname.includes("/admin")) return;
    const eligible = countVisit() >= MIN_VISITS && !recentlyDismissed();

    const onBeforeInstall = (event: Event) => {
      event.preventDefault(); // keep the browser's mini-bar from appearing; we offer our own
      setDeferred(event as BeforeInstallPromptEvent);
    };
    const onInstalled = () => {
      setVisible(false);
      setDeferred(null);
      toast.success(t("installed"));
    };
    window.addEventListener("beforeinstallprompt", onBeforeInstall);
    window.addEventListener("appinstalled", onInstalled);

    const timer = eligible
      ? setTimeout(() => {
          if (isIosSafari()) setIos(true);
          setVisible(true);
        }, SHOW_DELAY_MS)
      : undefined;

    return () => {
      if (timer) clearTimeout(timer);
      window.removeEventListener("beforeinstallprompt", onBeforeInstall);
      window.removeEventListener("appinstalled", onInstalled);
    };
  }, [standalone, t]);

  const dismiss = () => {
    setVisible(false);
    try {
      localStorage.setItem(DISMISS_KEY, String(Date.now()));
    } catch {
      /* storage unavailable */
    }
  };

  const install = async () => {
    if (ios) {
      setInstructionsOpen(true);
      return;
    }
    if (!deferred) return;
    await deferred.prompt();
    const { outcome } = await deferred.userChoice;
    setDeferred(null);
    if (outcome === "dismissed") dismiss();
    else setVisible(false);
  };

  // Only show when installing is actually possible in this browser.
  const canInstall = !standalone && (ios || deferred !== null);

  return (
    <>
      <AnimatePresence>
        {visible && canInstall && (
          <motion.aside
            aria-labelledby="install-title"
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 16 }}
            transition={{ duration: 0.2 }}
            className="fixed inset-x-3 bottom-[max(0.75rem,env(safe-area-inset-bottom))] z-50 mx-auto max-w-md rounded-2xl border bg-popover p-4 shadow-float md:right-6 md:left-auto"
          >
            <div className="flex items-start gap-3">
              {/* eslint-disable-next-line @next/next/no-img-element -- tiny static icon */}
              <img src="/icons/icon-192.png" alt="" width={44} height={44} className="size-11 rounded-xl" />
              <div className="min-w-0 flex-1">
                <h2 id="install-title" className="text-sm font-semibold">
                  {t("title")}
                </h2>
                <p className="mt-0.5 text-sm text-muted-foreground">{t("description")}</p>
                <div className="mt-3 flex gap-2">
                  <Button size="sm" onClick={install}>
                    <Download aria-hidden />
                    {ios ? t("howTo") : t("install")}
                  </Button>
                  <Button size="sm" variant="ghost" onClick={dismiss}>
                    {t("notNow")}
                  </Button>
                </div>
              </div>
              <Button size="icon-sm" variant="ghost" onClick={dismiss} aria-label={t("dismiss")} className="-mt-1 -mr-1">
                <X aria-hidden />
              </Button>
            </div>
          </motion.aside>
        )}
      </AnimatePresence>

      <Dialog open={instructionsOpen} onOpenChange={setInstructionsOpen}>
        <DialogContent className="max-w-[calc(100vw-2rem)] sm:max-w-sm">
          <DialogHeader>
            <DialogTitle>{t("ios.title")}</DialogTitle>
            <DialogDescription>{t("ios.description")}</DialogDescription>
          </DialogHeader>
          <ol className="space-y-3 text-sm">
            <li className="flex items-center gap-3">
              <span className="grid size-8 shrink-0 place-items-center rounded-lg bg-muted">
                <Share className="size-4" aria-hidden />
              </span>
              {t("ios.step1")}
            </li>
            <li className="flex items-center gap-3">
              <span className="grid size-8 shrink-0 place-items-center rounded-lg bg-muted">
                <PlusSquare className="size-4" aria-hidden />
              </span>
              {t("ios.step2")}
            </li>
            <li className="flex items-center gap-3">
              <span className="grid size-8 shrink-0 place-items-center rounded-lg bg-muted text-xs font-semibold">3</span>
              {t("ios.step3")}
            </li>
          </ol>
          <Button
            onClick={() => {
              setInstructionsOpen(false);
              dismiss();
            }}
          >
            {t("ios.done")}
          </Button>
        </DialogContent>
      </Dialog>
    </>
  );
}
