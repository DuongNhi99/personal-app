import { z } from "zod";
import { SLUG_PATTERN } from "@/lib/utils/slug";
import type { ContentType } from "@/types/content";
import { v } from "./messages";

/** Empty, an absolute http(s) URL, or (when allowed) a path on this site. */
const urlField = (allowPath = false) =>
  z
    .string()
    .trim()
    .max(500, v.tooLong(500))
    .refine((value) => value === "" || /^https?:\/\/\S+$/i.test(value) || (allowPath && /^\/\S*$/.test(value)), v.url);

export const translationFormSchema = z.object({
  title: z.string().trim().max(200, v.tooLong(200)),
  slug: z
    .string()
    .trim()
    .max(96, v.tooLong(96))
    .refine((value) => value === "" || SLUG_PATTERN.test(value), v.slug),
  excerpt: z.string().trim().max(500, v.tooLong(500)),
  content: z.string().max(100_000, v.tooLong(100_000)),
  /** One feature per line (applications only). */
  features: z.string().max(4000, v.tooLong(4000)),
  seoTitle: z.string().trim().max(70, v.tooLong(70)),
  seoDescription: z.string().trim().max(170, v.tooLong(170)),
  coverUrl: urlField(),
  isPublished: z.boolean(),
});

export type TranslationFormValues = z.infer<typeof translationFormSchema>;

const baseShape = {
  status: z.enum(["draft", "published", "archived"]),
  isFeatured: z.boolean(),
  categoryId: z.string(),
  coverUrl: urlField(),
  /** ISO timestamp or "" (set automatically on first publish). A future date schedules the post. */
  publishedAt: z.string().refine((value) => value === "" || !Number.isNaN(Date.parse(value)), v.required),
  translations: z.object({ vi: translationFormSchema, en: translationFormSchema }),
};

export const applicationFormSchema = z.object({
  ...baseShape,
  iconUrl: urlField(),
  demoUrl: urlField(true),
  githubUrl: urlField(),
  isInternal: z.boolean(),
  /** Comma separated. */
  technologies: z.string().max(500, v.tooLong(500)),
  devStatus: z.enum(["production", "development", "experimental", "archived"]),
  sortOrder: z.number().int().min(0).max(9999),
});

export const articleFormSchema = z.object({
  ...baseShape,
  /** Comma separated. */
  tags: z.string().max(500, v.tooLong(500)),
});

export const newsFormSchema = z.object({
  ...baseShape,
  kind: z.enum(["original", "curated", "analysis"]),
  sourceName: z.string().trim().max(120, v.tooLong(120)),
  sourceUrl: urlField(),
  tags: z.string().max(500, v.tooLong(500)),
});

export type ApplicationFormValues = z.infer<typeof applicationFormSchema>;
export type ArticleFormValues = z.infer<typeof articleFormSchema>;
export type NewsFormValues = z.infer<typeof newsFormSchema>;
export type ContentFormValues = ApplicationFormValues | ArticleFormValues | NewsFormValues;

/** Which fields a translation still needs before it can be published. */
export function missingTranslationFields(type: ContentType, t: TranslationFormValues): ("title" | "slug" | "excerpt" | "content")[] {
  const missing: ("title" | "slug" | "excerpt" | "content")[] = [];
  if (!t.title.trim()) missing.push("title");
  if (!t.slug.trim()) missing.push("slug");
  if (!t.excerpt.trim()) missing.push("excerpt");
  if (type !== "application" && !t.content.trim()) missing.push("content");
  return missing;
}

export type TranslationState = "published" | "draft" | "missing";

export function translationState(t: Pick<TranslationFormValues, "title" | "isPublished">): TranslationState {
  if (t.isPublished) return "published";
  return t.title.trim() ? "draft" : "missing";
}

/**
 * Rules that span fields. Applied on top of the per-type schema in both the
 * editor and the Server Action.
 */
export function refineContent(type: ContentType) {
  return (values: ContentFormValues, ctx: z.RefinementCtx) => {
    for (const locale of ["vi", "en"] as const) {
      const t = values.translations[locale];
      if (!t.isPublished) continue;
      for (const field of missingTranslationFields(type, t)) {
        ctx.addIssue({ code: "custom", path: ["translations", locale, field], message: v.required });
      }
    }
    if (values.status === "published" && !values.translations.vi.isPublished && !values.translations.en.isPublished) {
      ctx.addIssue({ code: "custom", path: ["status"], message: "needsPublishedTranslation" });
    }
    if ("kind" in values && values.kind !== "original") {
      if (!values.sourceName.trim()) ctx.addIssue({ code: "custom", path: ["sourceName"], message: v.required });
      if (!values.sourceUrl.trim()) ctx.addIssue({ code: "custom", path: ["sourceUrl"], message: v.required });
    }
  };
}

export function schemaFor(type: ContentType) {
  const base = type === "application" ? applicationFormSchema : type === "article" ? articleFormSchema : newsFormSchema;
  return (base as unknown as z.ZodType<ContentFormValues, ContentFormValues>).superRefine(refineContent(type));
}

export const emptyTranslation: TranslationFormValues = {
  title: "",
  slug: "",
  excerpt: "",
  content: "",
  features: "",
  seoTitle: "",
  seoDescription: "",
  coverUrl: "",
  isPublished: false,
};

export const categoryFormSchema = z.object({
  type: z.enum(["application", "article", "news"]),
  slug: z
    .string()
    .trim()
    .min(1, v.required)
    .max(60, v.tooLong(60))
    .refine((value) => SLUG_PATTERN.test(value), v.slug),
  nameVi: z.string().trim().min(1, v.required).max(80, v.tooLong(80)),
  nameEn: z.string().trim().min(1, v.required).max(80, v.tooLong(80)),
  descriptionVi: z.string().trim().max(300, v.tooLong(300)),
  descriptionEn: z.string().trim().max(300, v.tooLong(300)),
  sortOrder: z.number().int().min(0).max(9999),
});

export type CategoryFormValues = z.infer<typeof categoryFormSchema>;
