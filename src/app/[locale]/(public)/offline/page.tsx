import { WifiOff } from "lucide-react";
import type { Metadata } from "next";
import { getTranslations } from "next-intl/server";
import { IsoBlock } from "@/components/illustrations/iso-block";
import { CachedPages, RetryButton } from "@/components/pwa/offline-actions";
import type { Locale } from "@/i18n/routing";

export async function generateMetadata({ params }: PageProps<"/[locale]/offline">): Promise<Metadata> {
  const { locale } = (await params) as { locale: Locale };
  const t = await getTranslations({ locale, namespace: "offline" });
  return { title: t("title"), robots: { index: false, follow: false } };
}

/**
 * Precached by the service worker for both languages and served whenever a
 * page that was never cached is opened without a connection. It renders inside
 * the site's header and footer, so it looks like the rest of the app.
 */
export default async function OfflinePage() {
  const t = await getTranslations("offline");
  return (
    <div className="container-page flex flex-col items-center py-16 text-center md:py-24">
      <div className="relative w-36 md:w-44">
        <div
          aria-hidden
          className="absolute inset-0 -z-10 scale-150 rounded-full bg-[radial-gradient(closest-side,color-mix(in_oklab,var(--color-brand-blue)_14%,transparent),transparent)]"
        />
        <IsoBlock icon={WifiOff} tint="blue" />
      </div>
      <h1 className="text-title mt-6 font-semibold">{t("title")}</h1>
      <p className="mt-3 max-w-md text-muted-foreground">{t("description")}</p>
      <div className="mt-8">
        <RetryButton />
      </div>
      <CachedPages />
    </div>
  );
}
