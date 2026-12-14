"use client";

import { Check, Copy, ImagePlus, Loader2, Trash2 } from "lucide-react";
import { useFormatter, useTranslations } from "next-intl";
import { useRef, useState } from "react";
import { toast } from "sonner";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { NativeSelect } from "@/components/ui/native-select";
import { MEDIA_FOLDERS, type MediaFolder } from "@/constants/content";
import { useRouter } from "@/i18n/navigation";
import { deleteMedia } from "@/lib/actions/admin/other";
import type { MediaFile } from "@/lib/data/admin";
import { cn } from "@/lib/utils";
import { ACCEPTED_IMAGES, uploadImage } from "@/lib/utils/upload";
import { ConfirmDialog } from "../confirm-dialog";

type UsageFilter = "" | "used" | "unused";

export function MediaLibrary({ files }: { files: MediaFile[] }) {
  const t = useTranslations("admin.mediaLibrary");
  const tm = useTranslations("admin.media");
  const ta = useTranslations("admin");
  const format = useFormatter();
  const router = useRouter();
  const input = useRef<HTMLInputElement>(null);
  const [folder, setFolder] = useState<"" | MediaFolder>("");
  const [usage, setUsage] = useState<UsageFilter>("");
  const [uploadFolder, setUploadFolder] = useState<MediaFolder>("general");
  const [uploading, setUploading] = useState(0);
  const [copied, setCopied] = useState<string | null>(null);

  const visible = files.filter(
    (file) => (!folder || file.folder === folder) && (!usage || (usage === "used" ? file.inUse : !file.inUse)),
  );

  const upload = async (list: FileList | null) => {
    const selected = Array.from(list ?? []);
    if (selected.length === 0) return;
    setUploading(selected.length);
    let succeeded = 0;
    for (const file of selected) {
      try {
        await uploadImage(file, uploadFolder);
        succeeded += 1;
      } catch (error) {
        const code = (error as Error).message;
        toast.error(`${file.name}: ${code === "tooLarge" ? tm("tooLarge") : code === "notImage" ? tm("notImage") : tm("uploadFailed")}`);
      } finally {
        setUploading((n) => n - 1);
      }
    }
    if (input.current) input.current.value = "";
    if (succeeded > 0) {
      toast.success(t("uploadedCount", { count: succeeded }));
      router.refresh();
    }
  };

  const copy = async (url: string) => {
    try {
      await navigator.clipboard.writeText(url);
      setCopied(url);
      toast.success(t("copied"));
      setTimeout(() => setCopied((current) => (current === url ? null : current)), 2000);
    } catch {
      toast.error(t("copyFailed"));
    }
  };

  const remove = async (file: MediaFile) => {
    const result = await deleteMedia([file.path]);
    if (!result.ok) {
      toast.error(ta(`errors.${result.error}`));
      return;
    }
    toast.success(t("deleted"));
    router.refresh();
  };

  return (
    <div className="space-y-4">
      <div className="grid grid-cols-1 gap-3 panel p-4 sm:grid-cols-[1fr_auto] sm:items-end">
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
          <label className="space-y-1.5 text-sm font-medium">
            <span>{t("folder")}</span>
            <NativeSelect value={folder} onChange={(event) => setFolder(event.target.value as "" | MediaFolder)}>
              <option value="">{t("allFolders")}</option>
              {MEDIA_FOLDERS.map((f) => (
                <option key={f} value={f}>
                  {t(`folders.${f}`)}
                </option>
              ))}
            </NativeSelect>
          </label>
          <label className="space-y-1.5 text-sm font-medium">
            <span>{t("usage")}</span>
            <NativeSelect value={usage} onChange={(event) => setUsage(event.target.value as UsageFilter)}>
              <option value="">{t("allFiles")}</option>
              <option value="used">{t("used")}</option>
              <option value="unused">{t("unused")}</option>
            </NativeSelect>
          </label>
        </div>
        <div className="flex gap-2">
          <NativeSelect
            aria-label={t("uploadTo")}
            value={uploadFolder}
            onChange={(event) => setUploadFolder(event.target.value as MediaFolder)}
            className="w-36"
          >
            {MEDIA_FOLDERS.map((f) => (
              <option key={f} value={f}>
                {t(`folders.${f}`)}
              </option>
            ))}
          </NativeSelect>
          <Button onClick={() => input.current?.click()} disabled={uploading > 0}>
            {uploading > 0 ? <Loader2 className="animate-spin" aria-hidden /> : <ImagePlus aria-hidden />}
            {uploading > 0 ? t("uploadingCount", { count: uploading }) : t("upload")}
          </Button>
          <input ref={input} type="file" accept={ACCEPTED_IMAGES} multiple hidden onChange={(event) => upload(event.target.files)} />
        </div>
      </div>

      <p className="text-sm text-muted-foreground" aria-live="polite">
        {t("count", { count: visible.length, total: files.length })}
      </p>

      {visible.length === 0 ? (
        <p className="rounded-xl border border-dashed p-10 text-center text-sm text-muted-foreground">{files.length === 0 ? t("empty") : t("noMatches")}</p>
      ) : (
        <ul className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4">
          {visible.map((file) => (
            <li key={file.path} className="overflow-hidden panel">
              <div className="relative aspect-square bg-muted">
                {/* eslint-disable-next-line @next/next/no-img-element -- thumbnails straight from storage */}
                <img src={file.url} alt="" loading="lazy" className="size-full object-cover" />
                <Badge
                  variant="outline"
                  className={cn("absolute top-2 left-2 bg-card/90", file.inUse ? "text-success" : "text-muted-foreground")}
                >
                  {file.inUse ? t("used") : t("unused")}
                </Badge>
              </div>
              <div className="space-y-2 p-3">
                <p className="truncate text-sm font-medium" title={file.name}>
                  {file.name}
                </p>
                <p className="text-xs text-muted-foreground">
                  {t(`folders.${file.folder}`)} · {format.number(file.size / 1024, { maximumFractionDigits: 0 })} KB
                </p>
                <div className="flex gap-1">
                  <Button variant="outline" size="sm" className="flex-1" onClick={() => copy(file.url)}>
                    {copied === file.url ? <Check aria-hidden /> : <Copy aria-hidden />}
                    {t("copyUrl")}
                  </Button>
                  <ConfirmDialog
                    trigger={
                      <Button variant="outline" size="icon-sm" className="text-destructive" aria-label={t("deleteNamed", { name: file.name })}>
                        <Trash2 aria-hidden />
                      </Button>
                    }
                    title={t("deleteTitle")}
                    description={file.inUse ? t("deleteInUse") : t("deleteDescription")}
                    onConfirm={() => remove(file)}
                  />
                </div>
              </div>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
