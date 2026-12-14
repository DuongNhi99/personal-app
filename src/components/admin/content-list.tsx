"use client";

import { Eye, MoreHorizontal, Pencil, Search, Star, StarOff, Trash2, Upload, Archive, EyeOff } from "lucide-react";
import { useFormatter, useTranslations } from "next-intl";
import { useMemo, useState, useTransition } from "react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Input } from "@/components/ui/input";
import { NativeSelect } from "@/components/ui/native-select";
import { Link, useRouter } from "@/i18n/navigation";
import type { AdminContentRow } from "@/lib/data/admin";
import { deleteContent, setContentFeatured, setContentStatus } from "@/lib/actions/admin/content";
import type { ActionResult } from "@/lib/actions/admin/result";
import { normalizeText } from "@/lib/utils/text";
import type { Category, ContentType, PublishStatus } from "@/types/content";
import { PublishStatusBadge, TranslationPills } from "./admin-ui";
import { ConfirmDialog } from "./confirm-dialog";

const BASE: Record<ContentType, string> = { application: "/admin/apps", article: "/admin/articles", news: "/admin/news" };

type LanguageFilter = "" | "missing-vi" | "missing-en" | "single";

export function ContentList({ type, rows, categories, now }: { type: ContentType; rows: AdminContentRow[]; categories: Category[]; now: number }) {
  const t = useTranslations("admin.list");
  const tc = useTranslations("admin");
  const format = useFormatter();
  const router = useRouter();
  const [isPending, startTransition] = useTransition();
  const [query, setQuery] = useState("");
  const [status, setStatus] = useState<"" | PublishStatus>("");
  const [language, setLanguage] = useState<LanguageFilter>("");

  const categoryName = (id: string | null) => {
    const category = categories.find((c) => c.id === id);
    return category ? category.name.vi : null;
  };

  const visible = useMemo(() => {
    const q = normalizeText(query);
    return rows.filter((row) => {
      if (status && row.status !== status) return false;
      if (language === "missing-vi" && row.translations.vi === "published") return false;
      if (language === "missing-en" && row.translations.en === "published") return false;
      if (language === "single" && (row.translations.vi === "published") === (row.translations.en === "published")) return false;
      if (q && !normalizeText(`${row.titles.vi ?? ""} ${row.titles.en ?? ""}`).includes(q)) return false;
      return true;
    });
  }, [rows, query, status, language]);

  const run = (action: () => Promise<ActionResult>, success: string) =>
    startTransition(async () => {
      const result = await action();
      if (result.ok) {
        toast.success(success);
        router.refresh();
      } else {
        toast.error(tc(`errors.${result.error}`));
      }
    });

  const isScheduled = (row: AdminContentRow) =>
    row.status === "published" && row.publishedAt !== null && Date.parse(row.publishedAt) > now;

  const actionsFor = (row: AdminContentRow) => (
    <div className="flex items-center justify-end gap-1">
      <Button variant="ghost" size="icon-sm" render={<Link href={`${BASE[type]}/${row.id}`} />} nativeButton={false} aria-label={t("edit")}>
        <Pencil aria-hidden />
      </Button>
      <DropdownMenu>
        <DropdownMenuTrigger render={<Button variant="ghost" size="icon-sm" aria-label={t("more")} disabled={isPending} />}>
          <MoreHorizontal aria-hidden />
        </DropdownMenuTrigger>
        <DropdownMenuContent align="end" className="min-w-48">
          <DropdownMenuItem render={<Link href={`/admin/preview/${type}/${row.id}?lang=vi`} />}>
            <Eye aria-hidden /> {t("previewIn", { language: "VI" })}
          </DropdownMenuItem>
          <DropdownMenuItem render={<Link href={`/admin/preview/${type}/${row.id}?lang=en`} />}>
            <Eye aria-hidden /> {t("previewIn", { language: "EN" })}
          </DropdownMenuItem>
          <DropdownMenuSeparator />
          {row.status !== "published" ? (
            <DropdownMenuItem onClick={() => run(() => setContentStatus(type, row.id, "published"), t("published"))}>
              <Upload aria-hidden /> {t("publish")}
            </DropdownMenuItem>
          ) : (
            <DropdownMenuItem onClick={() => run(() => setContentStatus(type, row.id, "draft"), t("unpublished"))}>
              <EyeOff aria-hidden /> {t("unpublish")}
            </DropdownMenuItem>
          )}
          {row.status !== "archived" && (
            <DropdownMenuItem onClick={() => run(() => setContentStatus(type, row.id, "archived"), t("archived"))}>
              <Archive aria-hidden /> {t("archive")}
            </DropdownMenuItem>
          )}
          <DropdownMenuItem onClick={() => run(() => setContentFeatured(type, row.id, !row.isFeatured), t("saved"))}>
            {row.isFeatured ? <StarOff aria-hidden /> : <Star aria-hidden />}
            {row.isFeatured ? t("unfeature") : t("feature")}
          </DropdownMenuItem>
        </DropdownMenuContent>
      </DropdownMenu>
      <ConfirmDialog
        trigger={
          <Button variant="ghost" size="icon-sm" aria-label={t("delete")} className="text-destructive hover:text-destructive">
            <Trash2 aria-hidden />
          </Button>
        }
        title={t("deleteTitle")}
        description={t("deleteDescription", { title: row.title || t("untitled") })}
        onConfirm={() => run(() => deleteContent(type, row.id), t("deleted"))}
      />
    </div>
  );

  return (
    <div className="space-y-4" aria-busy={isPending}>
      <div className="grid grid-cols-1 gap-2 md:grid-cols-[1fr_12rem_14rem]">
        <div className="relative">
          <Search className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground" aria-hidden />
          <Input
            type="search"
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            placeholder={t("search")}
            aria-label={t("search")}
            className="pl-9"
          />
        </div>
        <NativeSelect value={status} onChange={(event) => setStatus(event.target.value as "" | PublishStatus)} aria-label={t("statusFilter")}>
          <option value="">{t("allStatuses")}</option>
          <option value="published">{tc("status.published")}</option>
          <option value="draft">{tc("status.draft")}</option>
          <option value="archived">{tc("status.archived")}</option>
        </NativeSelect>
        <NativeSelect value={language} onChange={(event) => setLanguage(event.target.value as LanguageFilter)} aria-label={t("languageFilter")}>
          <option value="">{t("allLanguages")}</option>
          <option value="missing-vi">{t("missingVi")}</option>
          <option value="missing-en">{t("missingEn")}</option>
          <option value="single">{t("singleLanguage")}</option>
        </NativeSelect>
      </div>

      <p className="text-sm text-muted-foreground" role="status">
        {t("count", { count: visible.length, total: rows.length })}
      </p>

      {visible.length === 0 ? (
        <p className="rounded-xl border border-dashed p-10 text-center text-sm text-muted-foreground">
          {rows.length === 0 ? t("empty") : t("noMatches")}
        </p>
      ) : (
        <>
          {/* Phones: one card per item. */}
          <ul className="space-y-3 md:hidden">
            {visible.map((row) => (
              <li key={row.id} className="panel p-4">
                <Link href={`${BASE[type]}/${row.id}`} className="block font-medium">
                  {row.isFeatured && <Star className="mr-1 inline size-3.5 fill-current text-warning" aria-label={t("featured")} />}
                  {row.title || <span className="text-muted-foreground">{t("untitled")}</span>}
                </Link>
                <div className="mt-2 flex flex-wrap items-center gap-2 text-xs text-muted-foreground">
                  <PublishStatusBadge status={row.status} scheduled={isScheduled(row)} />
                  <TranslationPills states={row.translations} />
                  <time dateTime={row.updatedAt}>{format.relativeTime(new Date(row.updatedAt), now)}</time>
                </div>
                <div className="mt-2 -mr-2">{actionsFor(row)}</div>
              </li>
            ))}
          </ul>

          {/* Tablet and up: a table. */}
          <div className="hidden overflow-x-auto panel md:block">
            <table className="w-full text-sm">
              <thead className="border-b bg-surface-2/50 text-left text-xs text-muted-foreground">
                <tr>
                  <th scope="col" className="px-4 py-3 font-medium">{t("columns.title")}</th>
                  <th scope="col" className="px-4 py-3 font-medium">{t("columns.languages")}</th>
                  <th scope="col" className="px-4 py-3 font-medium">{t("columns.status")}</th>
                  <th scope="col" className="hidden px-4 py-3 font-medium lg:table-cell">{t("columns.category")}</th>
                  <th scope="col" className="px-4 py-3 font-medium">{t("columns.updated")}</th>
                  <th scope="col" className="px-4 py-3"><span className="sr-only">{t("columns.actions")}</span></th>
                </tr>
              </thead>
              <tbody className="divide-y">
                {visible.map((row) => (
                  <tr key={row.id} className="transition-colors hover:bg-surface-2/50">
                    <td className="max-w-80 px-4 py-3">
                      <Link href={`${BASE[type]}/${row.id}`} className="font-medium hover:underline">
                        {row.isFeatured && <Star className="mr-1 inline size-3.5 fill-current text-warning" aria-label={t("featured")} />}
                        {row.title || <span className="text-muted-foreground">{t("untitled")}</span>}
                      </Link>
                      {row.extra.viewCount !== undefined && (
                        <p className="text-xs text-muted-foreground">{t("views", { count: row.extra.viewCount })}</p>
                      )}
                    </td>
                    <td className="px-4 py-3"><TranslationPills states={row.translations} /></td>
                    <td className="px-4 py-3"><PublishStatusBadge status={row.status} scheduled={isScheduled(row)} /></td>
                    <td className="hidden px-4 py-3 text-muted-foreground lg:table-cell">{categoryName(row.categoryId) ?? "—"}</td>
                    <td className="px-4 py-3 whitespace-nowrap text-muted-foreground">
                      <time dateTime={row.updatedAt}>{format.relativeTime(new Date(row.updatedAt), now)}</time>
                    </td>
                    <td className="px-2 py-2">{actionsFor(row)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </>
      )}
    </div>
  );
}
