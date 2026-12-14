import type { Metadata } from "next";
import { getTranslations } from "next-intl/server";
import { Suspense } from "react";
import { AdminListSkeleton, AdminPageHeader } from "@/components/admin/admin-ui";
import { CategoryManager } from "@/components/admin/category-manager";
import type { Locale } from "@/i18n/routing";
import { requireAdmin } from "@/lib/auth/admin";
import { listAdminCategories } from "@/lib/data/admin";

export async function generateMetadata({ params }: PageProps<"/[locale]/admin/categories">): Promise<Metadata> {
  const { locale } = (await params) as { locale: Locale };
  const t = await getTranslations({ locale, namespace: "admin.categories" });
  return { title: t("title") };
}

export default async function CategoriesPage({ params }: PageProps<"/[locale]/admin/categories">) {
  const { locale } = (await params) as { locale: Locale };
  const t = await getTranslations({ locale, namespace: "admin.categories" });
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
  const categories = await listAdminCategories();
  return <CategoryManager categories={categories} />;
}
