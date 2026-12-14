import { notFound } from "next/navigation";
import { getTranslations } from "next-intl/server";
import { Suspense } from "react";
import { Skeleton } from "@/components/ui/skeleton";
import type { Locale } from "@/i18n/routing";
import { requireAdmin } from "@/lib/auth/admin";
import { getContentForEdit, listAdminCategories } from "@/lib/data/admin";
import type { ContentType } from "@/types/content";
import { AdminPageHeader } from "../admin-ui";
import { ContentEditor } from "./content-editor";
import { editorDefaults } from "./defaults";

const SECTION = { application: "apps", article: "articles", news: "news" } as const;
const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

type EditorParams = Promise<{ locale: string; id?: string }>;

/**
 * Shared by the "new" and "edit" pages. The route params (and with them the
 * session check and the database read) are only awaited inside Suspense, so
 * the page shell can be prerendered and stream in the editor.
 */
export async function ContentEditorPage({ type, params }: { type: ContentType; params: EditorParams }) {
  return (
    <Suspense fallback={<EditorSkeleton />}>
      <EditorLoader type={type} params={params} />
    </Suspense>
  );
}

async function EditorLoader({ type, params }: { type: ContentType; params: EditorParams }) {
  const { locale, id = null } = (await params) as { locale: Locale; id?: string };
  await requireAdmin(locale);
  if (id !== null && !UUID.test(id)) notFound();
  const [t, values, categories] = await Promise.all([
    getTranslations({ locale, namespace: `admin.sections.${SECTION[type]}` }),
    id ? getContentForEdit(type, id) : null,
    listAdminCategories(),
  ]);
  if (id && !values) notFound();
  return (
    <>
      <AdminPageHeader title={id ? t("edit") : t("new")} />
      <ContentEditor
        key={id ?? "new"}
        type={type}
        id={id}
        initialValues={editorDefaults(values)}
        categories={categories.filter((c) => c.type === type)}
      />
    </>
  );
}

function EditorSkeleton() {
  return (
    <div aria-hidden>
      <Skeleton className="mb-6 h-8 w-56" />
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-[minmax(0,1fr)_20rem]">
        <div className="space-y-4">
          <Skeleton className="h-10 w-48" />
          <Skeleton className="h-10 w-full" />
          <Skeleton className="h-24 w-full" />
          <Skeleton className="h-80 w-full" />
        </div>
        <Skeleton className="h-96 w-full" />
      </div>
    </div>
  );
}
