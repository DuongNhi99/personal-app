import type { Metadata } from "next";
import { getTranslations } from "next-intl/server";
import type { Locale } from "@/i18n/routing";

export async function generateMetadata({ params }: LayoutProps<"/[locale]/admin">): Promise<Metadata> {
  const { locale } = (await params) as { locale: Locale };
  const t = await getTranslations({ locale, namespace: "admin" });
  return {
    title: { default: t("title"), template: `%s · ${t("title")}` },
    robots: { index: false, follow: false, nocache: true },
  };
}

export default function AdminRootLayout({ children }: LayoutProps<"/[locale]/admin">) {
  return <div className="min-h-dvh bg-background">{children}</div>;
}
