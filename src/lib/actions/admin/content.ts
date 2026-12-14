"use server";

import { updateTag } from "next/cache";
import { AdminAuthError, assertAdmin } from "@/lib/auth/admin";
import { TABLE, TAGS } from "@/lib/data/source";
import { parseList } from "@/lib/utils/format";
import { readingMinutes } from "@/lib/utils/reading-time";
import {
  schemaFor,
  type ApplicationFormValues,
  type ArticleFormValues,
  type ContentFormValues,
  type NewsFormValues,
  type TranslationFormValues,
} from "@/lib/validations/content";
import type { ContentType, PublishStatus } from "@/types/content";
import type { Database } from "@/types/database";
import { failure, type ActionResult } from "./result";

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
const LOCALES = ["vi", "en"] as const;

function isEmptyTranslation(t: TranslationFormValues) {
  return !t.title.trim() && !t.slug.trim() && !t.excerpt.trim() && !t.content.trim() && !t.features.trim() && !t.isPublished;
}

function sharedRow(type: ContentType, values: ContentFormValues, publishedAt: string | null) {
  const base = {
    status: values.status,
    is_featured: values.isFeatured,
    category_id: values.categoryId || null,
    cover_url: values.coverUrl || null,
    published_at: publishedAt,
  };
  if (type === "application") {
    const v = values as ApplicationFormValues;
    return {
      ...base,
      icon_url: v.iconUrl || null,
      demo_url: v.demoUrl || null,
      github_url: v.githubUrl || null,
      is_internal: v.isInternal || v.demoUrl.startsWith("/"),
      technologies: parseList(v.technologies),
      dev_status: v.devStatus,
      sort_order: v.sortOrder,
    };
  }
  if (type === "news") {
    const v = values as NewsFormValues;
    return {
      ...base,
      kind: v.kind,
      source_name: v.sourceName || null,
      source_url: v.sourceUrl || null,
      tags: parseList(v.tags),
    };
  }
  return { ...base, tags: parseList((values as ArticleFormValues).tags) };
}

/** Field errors keyed by form path, e.g. "translations.en.slug". */
function issuesToFieldErrors(issues: { path: PropertyKey[]; message: string }[]) {
  const errors: Record<string, string> = {};
  for (const issue of issues) errors[issue.path.map(String).join(".")] ??= issue.message;
  return errors;
}

export async function saveContent(
  type: ContentType,
  id: string | null,
  input: unknown,
): Promise<ActionResult<{ id: string }>> {
  try {
    const { supabase } = await assertAdmin();
    if (id !== null && !UUID.test(id)) return failure("invalid");

    const parsed = schemaFor(type).safeParse(input);
    if (!parsed.success) return failure("invalid", issuesToFieldErrors(parsed.error.issues));
    const values = parsed.data;

    // Slugs must be unique per type and language. Check before writing
    // anything so a clash never leaves a half-saved item behind.
    const slugErrors: Record<string, string> = {};
    for (const locale of LOCALES) {
      const slug = values.translations[locale].slug.trim();
      if (!slug) continue;
      let query = supabase
        .from("content_translations")
        .select("content_id")
        .eq("content_type", type)
        .eq("locale", locale)
        .eq("slug", slug);
      if (id) query = query.neq("content_id", id);
      const { data, error } = await query.limit(1);
      if (error) throw new Error(error.message);
      if (data.length > 0) slugErrors[`translations.${locale}.slug`] = "slugTaken";
    }
    if (Object.keys(slugErrors).length > 0) return failure("invalid", slugErrors);

    // First publish stamps the date; an explicit (future) date schedules it.
    const publishedAt = values.publishedAt || (values.status === "published" ? new Date().toISOString() : null);
    const row = sharedRow(type, values, publishedAt);
    const table = TABLE[type];

    let itemId = id;
    if (itemId) {
      const { error } = await supabase.from(table).update(row as never).eq("id", itemId);
      if (error) throw new Error(error.message);
    } else {
      const { data, error } = await supabase.from(table).insert(row as never).select("id").single();
      if (error) throw new Error(error.message);
      itemId = (data as { id: string }).id;
    }

    for (const locale of LOCALES) {
      const t = values.translations[locale];
      if (isEmptyTranslation(t)) {
        // Nothing written in this language: make sure no stale row lingers.
        const { error } = await supabase
          .from("content_translations")
          .delete()
          .eq("content_type", type)
          .eq("content_id", itemId)
          .eq("locale", locale);
        if (error) throw new Error(error.message);
        continue;
      }
      const translation: Database["public"]["Tables"]["content_translations"]["Insert"] = {
        content_type: type,
        content_id: itemId,
        locale,
        title: t.title.trim(),
        slug: t.slug.trim() || null,
        excerpt: t.excerpt.trim() || null,
        content: t.content || null,
        features: type === "application" ? parseList(t.features.replace(/\n/g, ",")) : [],
        seo_title: t.seoTitle.trim() || null,
        seo_description: t.seoDescription.trim() || null,
        cover_url: t.coverUrl.trim() || null,
        reading_minutes: readingMinutes(t.content),
        is_published: t.isPublished,
      };
      const { error } = await supabase
        .from("content_translations")
        .upsert(translation, { onConflict: "content_type,content_id,locale" });
      if (error) {
        if (error.code === "23505") return failure("invalid", { [`translations.${locale}.slug`]: "slugTaken" });
        throw new Error(error.message);
      }
    }

    updateTag(TAGS[type]);
    return { ok: true, data: { id: itemId } };
  } catch (error) {
    return handle(error);
  }
}

export async function deleteContent(type: ContentType, id: string): Promise<ActionResult> {
  try {
    const { supabase } = await assertAdmin();
    if (!UUID.test(id)) return failure("invalid");
    const { error } = await supabase.from(TABLE[type]).delete().eq("id", id);
    if (error) throw new Error(error.message);
    updateTag(TAGS[type]);
    return { ok: true };
  } catch (error) {
    return handle(error);
  }
}

/** Quick publish / unpublish / archive from the list views. */
export async function setContentStatus(type: ContentType, id: string, status: PublishStatus): Promise<ActionResult> {
  try {
    const { supabase } = await assertAdmin();
    if (!UUID.test(id)) return failure("invalid");

    const patch: { status: PublishStatus; published_at?: string } = { status };
    if (status === "published") {
      const { data: live, error } = await supabase
        .from("content_translations")
        .select("locale")
        .eq("content_type", type)
        .eq("content_id", id)
        .eq("is_published", true);
      if (error) throw new Error(error.message);
      if (live.length === 0) return failure("needsPublishedTranslation");

      const { data: current } = await supabase.from(TABLE[type]).select("published_at").eq("id", id).maybeSingle();
      if (!(current as { published_at: string | null } | null)?.published_at) patch.published_at = new Date().toISOString();
    }
    const { error } = await supabase.from(TABLE[type]).update(patch as never).eq("id", id);
    if (error) throw new Error(error.message);
    updateTag(TAGS[type]);
    return { ok: true };
  } catch (error) {
    return handle(error);
  }
}

export async function setContentFeatured(type: ContentType, id: string, featured: boolean): Promise<ActionResult> {
  try {
    const { supabase } = await assertAdmin();
    if (!UUID.test(id)) return failure("invalid");
    const { error } = await supabase.from(TABLE[type]).update({ is_featured: featured } as never).eq("id", id);
    if (error) throw new Error(error.message);
    updateTag(TAGS[type]);
    return { ok: true };
  } catch (error) {
    return handle(error);
  }
}

function handle(error: unknown): ActionResult<never> {
  if (error instanceof AdminAuthError) return failure("unauthorized");
  console.error(error);
  return failure("server");
}
