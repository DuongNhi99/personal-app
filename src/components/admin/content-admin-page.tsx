import { Plus } from "lucide-react";
import { getTranslations } from "next-intl/server";
import { Suspense } from "react";
import { Button } from "@/components/ui/button";
import { Link } from "@/i18n/navigation";
import type { Locale } from "@/i18n/routing";
import { requireAdmin } from "@/lib/auth/admin";
import { listAdminCategories, listContent } from "@/lib/data/admin";
import { requestTime } from "@/lib/utils/time";
import type { ContentType } from "@/types/content";
import { AdminListSkeleton, AdminPageHeader } from "./admin-ui";
import { ContentList } from "./content-list";

const SECTION = { application: "apps", article: "articles", news: "news" } as const;

export async function ContentAdminPage({ type, locale }: { type: ContentType; locale: Locale }) {
  const t = await getTranslations(`admin.sections.${SECTION[type]}`);
  return (
    <>
      <AdminPageHeader
        title={t("title")}
        description={t("description")}
        actions={
          <Button render={<Link href={`/admin/${SECTION[type]}/new`} />} nativeButton={false}>
            <Plus aria-hidden />
            {t("new")}
          </Button>
        }
      />
      <Suspense fallback={<AdminListSkeleton />}>
        <ListLoader type={type} locale={locale} />
      </Suspense>
    </>
  );
}

async function ListLoader({ type, locale }: { type: ContentType; locale: Locale }) {
  await requireAdmin(locale);
  const [rows, categories] = await Promise.all([listContent(type), listAdminCategories()]);
  return <ContentList type={type} rows={rows} categories={categories.filter((c) => c.type === type)} now={requestTime()} />;
}
