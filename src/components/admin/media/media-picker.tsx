"use client";

import { ImagePlus, Library, Loader2, X } from "lucide-react";
import { useTranslations } from "next-intl";
import { useRef, useState } from "react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import type { MediaFolder } from "@/constants/content";
import { refreshMediaList } from "@/lib/actions/admin/other";
import type { MediaFile } from "@/lib/data/admin";
import { ACCEPTED_IMAGES, uploadImage } from "@/lib/utils/upload";

/**
 * An image URL field with two helpers: upload a new file (resized in the
 * browser, stored in Supabase Storage) or pick one from the media library.
 */
export function MediaPicker({
  id,
  value,
  onChange,
  folder,
  invalid,
  describedBy,
}: {
  id: string;
  value: string;
  onChange: (url: string) => void;
  folder: MediaFolder;
  invalid?: boolean;
  describedBy?: string;
}) {
  const t = useTranslations("admin.media");
  const fileInput = useRef<HTMLInputElement>(null);
  const [uploading, setUploading] = useState(false);
  const [libraryOpen, setLibraryOpen] = useState(false);
  const [files, setFiles] = useState<MediaFile[] | null>(null);

  const upload = async (file: File | undefined) => {
    if (!file) return;
    setUploading(true);
    try {
      const { url } = await uploadImage(file, folder);
      onChange(url);
      toast.success(t("uploaded"));
    } catch (error) {
      const code = (error as Error).message;
      toast.error(code === "tooLarge" ? t("tooLarge") : code === "notImage" ? t("notImage") : t("uploadFailed"));
    } finally {
      setUploading(false);
      if (fileInput.current) fileInput.current.value = "";
    }
  };

  const openLibrary = async () => {
    setLibraryOpen(true);
    setFiles(null);
    const result = await refreshMediaList("");
    if (result.ok) setFiles(result.data ?? []);
    else {
      toast.error(t("loadFailed"));
      setFiles([]);
    }
  };

  return (
    <div className="space-y-2">
      {value && (
        <div className="relative overflow-hidden rounded-lg border bg-muted">
          {/* eslint-disable-next-line @next/next/no-img-element -- preview of an arbitrary URL */}
          <img src={value} alt="" className="aspect-video w-full object-cover" />
          <Button
            type="button"
            size="icon-sm"
            variant="secondary"
            className="absolute top-2 right-2"
            onClick={() => onChange("")}
            aria-label={t("remove")}
          >
            <X aria-hidden />
          </Button>
        </div>
      )}
      <Input
        id={id}
        value={value}
        onChange={(event) => onChange(event.target.value)}
        placeholder="https://…"
        inputMode="url"
        aria-invalid={invalid || undefined}
        aria-describedby={describedBy}
      />
      <div className="flex gap-2">
        <Button type="button" variant="outline" size="sm" className="flex-1" disabled={uploading} onClick={() => fileInput.current?.click()}>
          {uploading ? <Loader2 className="animate-spin" aria-hidden /> : <ImagePlus aria-hidden />}
          {uploading ? t("uploading") : t("upload")}
        </Button>
        <Button type="button" variant="outline" size="sm" className="flex-1" onClick={openLibrary}>
          <Library aria-hidden />
          {t("library")}
        </Button>
      </div>
      <input ref={fileInput} type="file" accept={ACCEPTED_IMAGES} hidden onChange={(event) => upload(event.target.files?.[0])} />

      <Dialog open={libraryOpen} onOpenChange={setLibraryOpen}>
        <DialogContent className="max-h-[85dvh] max-w-[calc(100vw-2rem)] overflow-y-auto sm:max-w-2xl">
          <DialogHeader>
            <DialogTitle>{t("pickTitle")}</DialogTitle>
            <DialogDescription>{t("pickDescription")}</DialogDescription>
          </DialogHeader>
          {files === null ? (
            <p className="flex items-center justify-center gap-2 py-10 text-sm text-muted-foreground" role="status">
              <Loader2 className="size-4 animate-spin" aria-hidden /> {t("loading")}
            </p>
          ) : files.length === 0 ? (
            <p className="py-10 text-center text-sm text-muted-foreground">{t("empty")}</p>
          ) : (
            <ul className="grid grid-cols-2 gap-2 sm:grid-cols-3 md:grid-cols-4">
              {files.map((file) => (
                <li key={file.path}>
                  <button
                    type="button"
                    onClick={() => {
                      onChange(file.url);
                      setLibraryOpen(false);
                    }}
                    className="group block w-full overflow-hidden rounded-lg border text-left focus-visible:ring-3 focus-visible:ring-ring/50"
                  >
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img src={file.url} alt="" loading="lazy" className="aspect-square w-full bg-muted object-cover transition-opacity group-hover:opacity-80" />
                    <span className="block truncate px-2 py-1 text-xs text-muted-foreground">{file.name}</span>
                  </button>
                </li>
              ))}
            </ul>
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
}
