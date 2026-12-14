"use client";

import { Check, Link2, Share2 } from "lucide-react";
import { FacebookIcon, LinkedinIcon, XIcon } from "@/components/common/brand-icons";
import { useTranslations } from "next-intl";
import { useEffect, useState } from "react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";

export function ShareButtons({ url, title }: { url: string; title: string }) {
  const t = useTranslations("share");
  const [copied, setCopied] = useState(false);
  const [canNativeShare, setCanNativeShare] = useState(false);

  useEffect(() => {
    const timer = setTimeout(() => setCanNativeShare(typeof navigator !== "undefined" && typeof navigator.share === "function"), 0);
    return () => clearTimeout(timer);
  }, []);

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(url);
      setCopied(true);
      toast.success(t("copied"));
      setTimeout(() => setCopied(false), 2000);
    } catch {
      toast.error(t("copyFailed"));
    }
  };

  const nativeShare = async () => {
    try {
      await navigator.share({ title, url });
    } catch {
      // The user closed the share sheet; nothing to report.
    }
  };

  const encoded = encodeURIComponent(url);
  const text = encodeURIComponent(title);
  const networks = [
    { key: "x", icon: XIcon, href: `https://twitter.com/intent/tweet?url=${encoded}&text=${text}` },
    { key: "facebook", icon: FacebookIcon, href: `https://www.facebook.com/sharer/sharer.php?u=${encoded}` },
    { key: "linkedin", icon: LinkedinIcon, href: `https://www.linkedin.com/sharing/share-offsite/?url=${encoded}` },
  ] as const;

  return (
    <div className="flex flex-wrap items-center gap-2">
      <span className="mr-1 text-sm font-medium">{t("label")}</span>
      <Button variant="outline" size="sm" onClick={copy} aria-live="polite">
        {copied ? <Check aria-hidden /> : <Link2 aria-hidden />}
        {copied ? t("copiedShort") : t("copy")}
      </Button>
      {canNativeShare && (
        <Button variant="outline" size="sm" onClick={nativeShare}>
          <Share2 aria-hidden />
          {t("native")}
        </Button>
      )}
      {networks.map(({ key, icon: Icon, href }) => (
        <Button
          key={key}
          variant="ghost"
          size="icon-sm"
          nativeButton={false}
          render={<a href={href} target="_blank" rel="noopener noreferrer" />}
          aria-label={t("on", { network: t(`networks.${key}`) })}
        >
          <Icon aria-hidden />
        </Button>
      ))}
    </div>
  );
}
