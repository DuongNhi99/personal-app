import type { Metadata } from "next";
import { getTranslations } from "next-intl/server";
import { ContentEditorPage } from "@/components/admin/editor/content-editor-page";

export async function generateMetadata(): Promise<Metadata> {
  const t = await getTranslations("admin.sections.news");
  return { title: t("edit") };
}

export default function Page({ params }: PageProps<"/[locale]/admin/news/[id]">) {
  return <ContentEditorPage type="news" params={params} />;
}
