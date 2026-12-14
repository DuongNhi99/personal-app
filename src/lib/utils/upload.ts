"use client";

import type { MediaFolder } from "@/constants/content";
import { createBrowserSupabase } from "@/lib/supabase/client";
import { slugify } from "./slug";

const MAX_DIMENSION = 2000;
const RESIZABLE = ["image/jpeg", "image/png", "image/webp"];
export const ACCEPTED_IMAGES = "image/png,image/jpeg,image/webp,image/avif,image/gif,image/svg+xml,image/x-icon";
export const MAX_UPLOAD_BYTES = 10 * 1024 * 1024;

/**
 * Shrinks large photos before upload: at most 2000px on the long edge,
 * re-encoded as WebP. SVG, GIF and icons are uploaded untouched.
 */
async function optimise(file: File): Promise<{ blob: Blob; ext: string; type: string }> {
  const original = { blob: file as Blob, ext: file.name.split(".").pop()?.toLowerCase() || "bin", type: file.type };
  if (!RESIZABLE.includes(file.type)) return original;

  try {
    const bitmap = await createImageBitmap(file);
    const scale = Math.min(1, MAX_DIMENSION / Math.max(bitmap.width, bitmap.height));
    const width = Math.round(bitmap.width * scale);
    const height = Math.round(bitmap.height * scale);
    const canvas = document.createElement("canvas");
    canvas.width = width;
    canvas.height = height;
    canvas.getContext("2d")!.drawImage(bitmap, 0, 0, width, height);
    bitmap.close();
    const blob = await new Promise<Blob | null>((resolve) => canvas.toBlob(resolve, "image/webp", 0.85));
    if (!blob || (blob.size >= file.size && scale === 1)) return original;
    return { blob, ext: "webp", type: "image/webp" };
  } catch {
    return original;
  }
}

export async function uploadImage(file: File, folder: MediaFolder): Promise<{ url: string; path: string }> {
  if (!file.type.startsWith("image/")) throw new Error("notImage");
  if (file.size > MAX_UPLOAD_BYTES) throw new Error("tooLarge");

  const { blob, ext, type } = await optimise(file);
  const base = slugify(file.name.replace(/\.[^.]+$/, "")) || "image";
  const path = `${folder}/${Date.now().toString(36)}-${base}.${ext}`;

  const supabase = createBrowserSupabase();
  const { error } = await supabase.storage.from("media").upload(path, blob, {
    contentType: type,
    cacheControl: "31536000",
    upsert: false,
  });
  if (error) throw new Error(error.message);
  return { url: supabase.storage.from("media").getPublicUrl(path).data.publicUrl, path };
}
