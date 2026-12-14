import type { Metadata } from "next";
import { getTranslations } from "next-intl/server";
import { Suspense } from "react";
import { AdminListSkeleton, AdminPageHeader } from "@/components/admin/admin-ui";
import { MediaLibrary } from "@/components/admin/media/media-library";
import type { Locale } from "@/i18n/routing";
import { requireAdmin } from "@/lib/auth/admin";
import { listMedia } from "@/lib/data/admin";

export async function generateMetadata({ params }: PageProps<"/[locale]/admin/media">): Promise<Metadata> {
  const { locale } = (await params) as { locale: Locale };
  const t = await getTranslations({ locale, namespace: "admin.mediaLibrary" });
  return { title: t("title") };
}

export default async function MediaPage({ params }: PageProps<"/[locale]/admin/media">) {
  const { locale } = (await params) as { locale: Locale };
  const t = await getTranslations({ locale, namespace: "admin.mediaLibrary" });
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
  const files = await listMedia();
  return <MediaLibrary files={files} />;
}
