import { ArrowLeft, ExternalLink, Pencil } from "lucide-react";
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { getFormatter, getTranslations } from "next-intl/server";
import { Suspense } from "react";
import { AdminListSkeleton, PublishStatusBadge } from "@/components/admin/admin-ui";
import { Markdown } from "@/components/common/markdown";
import { Button } from "@/components/ui/button";
import { Link } from "@/i18n/navigation";
import { isLocale, localeLabels, routing, type Locale } from "@/i18n/routing";
import { requireAdmin } from "@/lib/auth/admin";
import { getPreview } from "@/lib/data/admin";
import { contentPath } from "@/lib/utils/url";
import { cn } from "@/lib/utils";
import { requestTime } from "@/lib/utils/time";
import type { ContentType } from "@/types/content";

const TYPES: ContentType[] = ["application", "article", "news"];
const EDIT_PATH: Record<ContentType, string> = { application: "/admin/apps", article: "/admin/articles", news: "/admin/news" };
const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

export async function generateMetadata(): Promise<Metadata> {
  const t = await getTranslations("admin.preview");
  return { title: t("title") };
}

export default function PreviewPage({ params, searchParams }: PageProps<"/[locale]/admin/preview/[type]/[id]">) {
  return (
    <Suspense fallback={<AdminListSkeleton rows={3} />}>
      <PreviewContent params={params} searchParams={searchParams} />
    </Suspense>
  );
}

async function PreviewContent({
  params,
  searchParams,
}: Pick<PageProps<"/[locale]/admin/preview/[type]/[id]">, "params" | "searchParams">) {
  const { locale, type, id } = (await params) as { locale: Locale; type: string; id: string };
  await requireAdmin(locale);
  if (!TYPES.includes(type as ContentType) || !UUID.test(id)) notFound();
  const contentType = type as ContentType;

  const { lang } = await searchParams;
  const previewLocale: Locale = isLocale(lang) ? lang : locale;
  const [data, t, ts, format] = await Promise.all([
    getPreview(contentType, id, previewLocale),
    getTranslations("admin.preview"),
    getTranslations("admin.types"),
    getFormatter(),
  ]);
  if (!data) notFound();

  const { row, translation, category } = data;
  const now = requestTime();
  const isLive = row.status === "published" && translation?.is_published && (!row.published_at || Date.parse(row.published_at) <= now);
  const cover = translation?.cover_url || row.cover_url;

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <Button variant="ghost" size="sm" render={<Link href={`${EDIT_PATH[contentType]}/${id}`} />} nativeButton={false} className="-ml-2">
          <ArrowLeft aria-hidden />
          {t("backToEditor")}
        </Button>
        <nav aria-label={t("language")} className="flex gap-1 rounded-lg bg-muted p-1">
          {routing.locales.map((l) => (
            <Link
              key={l}
              href={{ pathname: `/admin/preview/${contentType}/${id}`, query: { lang: l } }}
              aria-current={l === previewLocale ? "page" : undefined}
              className={cn(
                "inline-flex min-h-9 items-center rounded-md px-3 text-sm font-medium text-muted-foreground pointer-coarse:min-h-11",
                l === previewLocale && "bg-card text-foreground shadow-sm",
              )}
            >
              {localeLabels[l].native}
            </Link>
          ))}
        </nav>
      </div>

      <div
        role="status"
        className={cn(
          "flex flex-col gap-3 rounded-xl border p-4 text-sm sm:flex-row sm:items-center sm:justify-between",
          isLive ? "border-success/30 bg-success/10" : "border-warning/30 bg-warning/10",
        )}
      >
        <div className="flex flex-wrap items-center gap-2">
          <span className="font-medium">{isLive ? t("live") : t("notLive")}</span>
          <PublishStatusBadge status={row.status} scheduled={Boolean(row.published_at && Date.parse(row.published_at) > now)} />
          <span className="text-muted-foreground">
            {ts(contentType)} · {localeLabels[previewLocale].native} ·{" "}
            {translation ? (translation.is_published ? t("languagePublished") : t("languageDraft")) : t("languageMissing")}
          </span>
        </div>
        <div className="flex gap-2">
          <Button variant="outline" size="sm" render={<Link href={`${EDIT_PATH[contentType]}/${id}`} />} nativeButton={false}>
            <Pencil aria-hidden />
            {t("edit")}
          </Button>
          {isLive && translation?.slug && (
            <Button
              variant="outline"
              size="sm"
              render={<Link href={contentPath(contentType, translation.slug)} locale={previewLocale} target="_blank" />}
              nativeButton={false}
            >
              <ExternalLink aria-hidden />
              {t("openLive")}
            </Button>
          )}
        </div>
      </div>

      {!translation ? (
        <p className="rounded-xl border border-dashed p-10 text-center text-muted-foreground">{t("noTranslation")}</p>
      ) : (
        <article lang={previewLocale} className="mx-auto max-w-3xl">
          {category && <p className="mb-2 text-sm font-medium text-primary">{category.name[previewLocale]}</p>}
          <h1 className="text-title font-semibold tracking-tight text-balance">{translation.title || t("untitled")}</h1>
          {translation.excerpt && <p className="mt-3 text-lg text-muted-foreground">{translation.excerpt}</p>}
          {row.published_at && (
            <p className="mt-3 text-sm text-muted-foreground">{format.dateTime(new Date(row.published_at), { dateStyle: "long", timeStyle: "short" })}</p>
          )}
          {cover && (
            // eslint-disable-next-line @next/next/no-img-element -- previews any URL the editor accepted
            <img src={cover} alt="" className="mt-6 aspect-video w-full rounded-xl border object-cover" />
          )}
          {translation.features.length > 0 && (
            <ul className="mt-6 list-disc space-y-1 pl-5">
              {translation.features.map((feature) => (
                <li key={feature}>{feature}</li>
              ))}
            </ul>
          )}
          {translation.content && <Markdown source={translation.content} className="mt-8" />}
        </article>
      )}
    </div>
  );
}
