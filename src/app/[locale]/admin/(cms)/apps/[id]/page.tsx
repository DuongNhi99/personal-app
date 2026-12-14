import type { Metadata } from "next";
import { getTranslations } from "next-intl/server";
import { ContentEditorPage } from "@/components/admin/editor/content-editor-page";

export async function generateMetadata(): Promise<Metadata> {
  const t = await getTranslations("admin.sections.apps");
  return { title: t("edit") };
}

export default function Page({ params }: PageProps<"/[locale]/admin/apps/[id]">) {
  return <ContentEditorPage type="application" params={params} />;
}
