import type { Metadata } from "next";
import { getTranslations } from "next-intl/server";
import { Suspense } from "react";
import { AdminListSkeleton, AdminPageHeader } from "@/components/admin/admin-ui";
import { MessageInbox } from "@/components/admin/message-inbox";
import type { Locale } from "@/i18n/routing";
import { requireAdmin } from "@/lib/auth/admin";
import { listMessages } from "@/lib/data/admin";

export async function generateMetadata({ params }: PageProps<"/[locale]/admin/messages">): Promise<Metadata> {
  const { locale } = (await params) as { locale: Locale };
  const t = await getTranslations({ locale, namespace: "admin.messages" });
  return { title: t("title") };
}

export default async function MessagesPage({ params }: PageProps<"/[locale]/admin/messages">) {
  const { locale } = (await params) as { locale: Locale };
  const t = await getTranslations({ locale, namespace: "admin.messages" });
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
  const messages = await listMessages();
  return <MessageInbox messages={messages} />;
}
