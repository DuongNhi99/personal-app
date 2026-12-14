"use server";

import { updateTag } from "next/cache";
import { AdminAuthError, assertAdmin } from "@/lib/auth/admin";
import { TAGS } from "@/lib/data/source";
import { categoryFormSchema } from "@/lib/validations/content";
import { siteSettingsSchema, type SettingsSection } from "@/lib/validations/settings";
import { MEDIA_FOLDERS } from "@/constants/content";
import type { ContactMessageRow } from "@/types/database";
import { failure, type ActionResult } from "./result";

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

function handle(error: unknown): ActionResult<never> {
  if (error instanceof AdminAuthError) return failure("unauthorized");
  console.error(error);
  return failure("server");
}

// ---------------------------------------------------------------- categories

export async function saveCategory(id: string | null, input: unknown): Promise<ActionResult> {
  try {
    const { supabase } = await assertAdmin();
    if (id !== null && !UUID.test(id)) return failure("invalid");
    const parsed = categoryFormSchema.safeParse(input);
    if (!parsed.success) {
      const fieldErrors: Record<string, string> = {};
      for (const issue of parsed.error.issues) fieldErrors[issue.path.join(".")] ??= issue.message;
      return failure("invalid", fieldErrors);
    }
    const v = parsed.data;
    const row = {
      type: v.type,
      slug: v.slug,
      name_vi: v.nameVi,
      name_en: v.nameEn,
      description_vi: v.descriptionVi || null,
      description_en: v.descriptionEn || null,
      sort_order: v.sortOrder,
    };
    const { error } = id
      ? await supabase.from("categories").update(row).eq("id", id)
      : await supabase.from("categories").insert(row);
    if (error) {
      if (error.code === "23505") return failure("invalid", { slug: "slugTaken" });
      throw new Error(error.message);
    }
    updateTag(TAGS.categories);
    return { ok: true };
  } catch (error) {
    return handle(error);
  }
}

/** Items in a deleted category become uncategorized (ON DELETE SET NULL). */
export async function deleteCategory(id: string): Promise<ActionResult> {
  try {
    const { supabase } = await assertAdmin();
    if (!UUID.test(id)) return failure("invalid");
    const { error } = await supabase.from("categories").delete().eq("id", id);
    if (error) throw new Error(error.message);
    updateTag(TAGS.categories);
    return { ok: true };
  } catch (error) {
    return handle(error);
  }
}

// ---------------------------------------------------------------- messages

export async function setMessageStatus(id: string, status: ContactMessageRow["status"]): Promise<ActionResult> {
  try {
    const { supabase } = await assertAdmin();
    if (!UUID.test(id) || !["new", "read", "archived"].includes(status)) return failure("invalid");
    const { error } = await supabase.from("contact_messages").update({ status }).eq("id", id);
    if (error) throw new Error(error.message);
    return { ok: true };
  } catch (error) {
    return handle(error);
  }
}

export async function deleteMessage(id: string): Promise<ActionResult> {
  try {
    const { supabase } = await assertAdmin();
    if (!UUID.test(id)) return failure("invalid");
    const { error } = await supabase.from("contact_messages").delete().eq("id", id);
    if (error) throw new Error(error.message);
    return { ok: true };
  } catch (error) {
    return handle(error);
  }
}

// ---------------------------------------------------------------- settings

export async function saveSettings(section: SettingsSection, input: unknown): Promise<ActionResult> {
  try {
    const { supabase } = await assertAdmin();
    const schema = siteSettingsSchema.shape[section];
    if (!schema) return failure("invalid");
    const parsed = schema.safeParse(input);
    if (!parsed.success) {
      const fieldErrors: Record<string, string> = {};
      for (const issue of parsed.error.issues) fieldErrors[issue.path.join(".")] ??= issue.message;
      return failure("invalid", fieldErrors);
    }
    const { error } = await supabase
      .from("site_settings")
      .upsert({ key: section, value: parsed.data }, { onConflict: "key" });
    if (error) throw new Error(error.message);
    updateTag(TAGS.settings);
    return { ok: true };
  } catch (error) {
    return handle(error);
  }
}

// ---------------------------------------------------------------- media

const SAFE_PATH = new RegExp(`^(${MEDIA_FOLDERS.join("|")})/[A-Za-z0-9._-]+$`);

export async function deleteMedia(paths: string[]): Promise<ActionResult> {
  try {
    const { supabase } = await assertAdmin();
    if (paths.length === 0 || paths.length > 100 || !paths.every((p) => SAFE_PATH.test(p))) return failure("invalid");
    const { error } = await supabase.storage.from("media").remove(paths);
    if (error) throw new Error(error.message);
    return { ok: true };
  } catch (error) {
    return handle(error);
  }
}

export async function refreshMediaList(folder: string) {
  // Media listing is read through a Server Action so the picker dialog can
  // load it on demand without a dedicated API route.
  const { listMedia } = await import("@/lib/data/admin");
  try {
    const valid = (MEDIA_FOLDERS as readonly string[]).includes(folder) ? (folder as (typeof MEDIA_FOLDERS)[number]) : undefined;
    return { ok: true as const, data: await listMedia(valid) };
  } catch (error) {
    if (error instanceof AdminAuthError) return failure("unauthorized");
    console.error(error);
    return failure("server");
  }
}

// ---------------------------------------------------------------- session

export async function signOut(): Promise<void> {
  const { createServerSupabase } = await import("@/lib/supabase/server");
  const supabase = await createServerSupabase();
  await supabase.auth.signOut();
}
