import { AppWindow, FilePen, FileText, Image as ImageIcon, Languages, Mail, Newspaper, Plus, Settings } from "lucide-react";
import type { Metadata } from "next";
import { getFormatter, getTranslations } from "next-intl/server";
import { Suspense } from "react";
import { AdminListSkeleton, AdminPageHeader, PublishStatusBadge } from "@/components/admin/admin-ui";
import { Button } from "@/components/ui/button";
import { Link } from "@/i18n/navigation";
import type { Locale } from "@/i18n/routing";
import { requireAdmin } from "@/lib/auth/admin";
import { getDashboard } from "@/lib/data/admin";
import type { ContentType } from "@/types/content";

export async function generateMetadata({ params }: PageProps<"/[locale]/admin/dashboard">): Promise<Metadata> {
  const { locale } = (await params) as { locale: Locale };
  const t = await getTranslations({ locale, namespace: "admin.nav" });
  return { title: t("dashboard") };
}

const TINT = ["text-brand-blue", "text-brand-violet", "text-brand-cyan"];

const EDIT_PATH: Record<ContentType, string> = { application: "/admin/apps", article: "/admin/articles", news: "/admin/news" };

export default async function DashboardPage({ params }: PageProps<"/[locale]/admin/dashboard">) {
  const { locale } = (await params) as { locale: Locale };
  const t = await getTranslations("admin.dashboard");
  return (
    <>
      <AdminPageHeader title={t("title")} description={t("description")} />
      <Suspense fallback={<AdminListSkeleton />}>
        <DashboardContent locale={locale} />
      </Suspense>
    </>
  );
}

async function DashboardContent({ locale }: { locale: Locale }) {
  await requireAdmin(locale);
  const [t, ts, format, data] = await Promise.all([
    getTranslations("admin.dashboard"),
    getTranslations("admin.types"),
    getFormatter(),
    getDashboard(),
  ]);

  const stats = [
    { key: "applications", value: data.counts.applications, icon: AppWindow, href: "/admin/apps" },
    { key: "articles", value: data.counts.articles, icon: FileText, href: "/admin/articles" },
    { key: "publishedArticles", value: data.counts.publishedArticles, icon: FileText, href: "/admin/articles" },
    { key: "draftArticles", value: data.counts.draftArticles, icon: FilePen, href: "/admin/articles" },
    { key: "news", value: data.counts.news, icon: Newspaper, href: "/admin/news" },
    { key: "newMessages", value: data.counts.newMessages, icon: Mail, href: "/admin/messages" },
  ] as const;

  const actions = [
    { key: "newArticle", href: "/admin/articles/new", icon: Plus },
    { key: "newNews", href: "/admin/news/new", icon: Plus },
    { key: "newApp", href: "/admin/apps/new", icon: Plus },
    { key: "uploadMedia", href: "/admin/media", icon: ImageIcon },
    { key: "editSettings", href: "/admin/settings", icon: Settings },
  ] as const;

  return (
    <div className="space-y-8">
      <section aria-labelledby="stats-title">
        <h2 id="stats-title" className="sr-only">
          {t("statsTitle")}
        </h2>
        <ul className="grid grid-cols-1 gap-3 xs:grid-cols-2 lg:grid-cols-3">
          {stats.map(({ key, value, icon: Icon, href }, index) => (
            <li key={key}>
              <Link href={href} className="panel lift flex h-full items-center gap-3.5 p-4">
                <span className={`grid size-10 shrink-0 place-items-center rounded-lg bg-surface-2 ${TINT[index % TINT.length]}`}>
                  <Icon className="size-[1.1rem]" aria-hidden />
                </span>
                <span className="min-w-0">
                  <span className="block text-2xl leading-tight font-semibold tracking-tight tabular-nums">{format.number(value)}</span>
                  <span className="block truncate text-xs font-medium text-muted-foreground">{t(`stats.${key}`)}</span>
                </span>
              </Link>
            </li>
          ))}
        </ul>
      </section>

      {data.missingTranslations > 0 && (
        <p role="note" className="flex items-start gap-3 rounded-xl border border-warning/25 bg-warning/10 p-4 text-sm">
          <Languages className="mt-0.5 size-4 shrink-0" aria-hidden />
          {t("missingTranslations", { count: data.missingTranslations })}
        </p>
      )}

      <div className="grid grid-cols-1 gap-8 lg:grid-cols-[minmax(0,1fr)_18rem]">
        <section aria-labelledby="recent-title" className="min-w-0">
          <h2 id="recent-title" className="mb-3 text-sm font-semibold">
            {t("recent")}
          </h2>
          {data.recent.length === 0 ? (
            <p className="rounded-xl border border-dashed p-8 text-center text-sm text-muted-foreground">{t("noActivity")}</p>
          ) : (
            <ul className="panel divide-y overflow-hidden">
              {data.recent.map((item) => (
                <li key={`${item.type}-${item.id}`}>
                  <Link
                    href={`${EDIT_PATH[item.type]}/${item.id}`}
                    className="flex flex-col gap-1.5 px-4 py-3.5 transition-colors hover:bg-surface-2/60 sm:flex-row sm:items-center sm:gap-3"
                  >
                    <span className="min-w-0 flex-1 truncate text-sm font-medium">{item.title || t("untitled")}</span>
                    <span className="flex items-center gap-2 text-xs text-muted-foreground">
                      <span>{ts(item.type)}</span>
                      <PublishStatusBadge status={item.status} />
                      <time dateTime={item.updatedAt}>{format.relativeTime(new Date(item.updatedAt))}</time>
                    </span>
                  </Link>
                </li>
              ))}
            </ul>
          )}
        </section>

        <section aria-labelledby="quick-title">
          <h2 id="quick-title" className="mb-3 text-sm font-semibold">
            {t("quickActions")}
          </h2>
          <ul className="grid gap-2">
            {actions.map(({ key, href, icon: Icon }) => (
              <li key={key}>
                <Button variant="outline" className="w-full justify-start" render={<Link href={href} />} nativeButton={false}>
                  <Icon aria-hidden />
                  {t(`actions.${key}`)}
                </Button>
              </li>
            ))}
          </ul>
        </section>
      </div>
    </div>
  );
}
