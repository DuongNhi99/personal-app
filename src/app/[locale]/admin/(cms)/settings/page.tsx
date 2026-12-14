import type { Metadata } from "next";
import { getTranslations } from "next-intl/server";
import { Suspense } from "react";
import { AdminListSkeleton, AdminPageHeader } from "@/components/admin/admin-ui";
import { SettingsEditor } from "@/components/admin/settings/settings-editor";
import type { Locale } from "@/i18n/routing";
import { requireAdmin } from "@/lib/auth/admin";
import { getAdminSettings } from "@/lib/data/admin";

export async function generateMetadata({ params }: PageProps<"/[locale]/admin/settings">): Promise<Metadata> {
  const { locale } = (await params) as { locale: Locale };
  const t = await getTranslations({ locale, namespace: "admin.settings" });
  return { title: t("title") };
}

export default async function SettingsPage({ params }: PageProps<"/[locale]/admin/settings">) {
  const { locale } = (await params) as { locale: Locale };
  const t = await getTranslations({ locale, namespace: "admin.settings" });
  return (
    <>
      <AdminPageHeader title={t("title")} description={t("description")} />
      <Suspense fallback={<AdminListSkeleton />}>
        <Loader locale={locale} />
      </Suspense>
    </>
  );
}

async function Loader({ locale }: { locale: Locale }) {
  await requireAdmin(locale);
  const settings = await getAdminSettings();
  return <SettingsEditor settings={settings} />;
}
