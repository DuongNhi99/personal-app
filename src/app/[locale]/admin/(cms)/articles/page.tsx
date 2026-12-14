import type { Metadata } from "next";
import { getTranslations } from "next-intl/server";
import { ContentAdminPage } from "@/components/admin/content-admin-page";
import type { Locale } from "@/i18n/routing";

export async function generateMetadata({ params }: PageProps<"/[locale]/admin/articles">): Promise<Metadata> {
  const { locale } = (await params) as { locale: Locale };
  const t = await getTranslations({ locale, namespace: "admin.sections.articles" });
  return { title: t("title") };
}

export default async function Page({ params }: PageProps<"/[locale]/admin/articles">) {
  const { locale } = (await params) as { locale: Locale };
  return <ContentAdminPage type="article" locale={locale} />;
}
