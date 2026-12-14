import {
  emptyTranslation,
  type ApplicationFormValues,
  type ArticleFormValues,
  type ContentFormValues,
  type NewsFormValues,
} from "@/lib/validations/content";

/**
 * The editor works on a superset of all three content shapes so one form can
 * serve every type. The per-type Zod schema strips the fields that don't apply
 * before anything reaches the server.
 */
export type EditorValues = ApplicationFormValues & Omit<NewsFormValues, keyof ArticleFormValues> & ArticleFormValues;

export function editorDefaults(values: ContentFormValues | null): EditorValues {
  const empty: EditorValues = {
    status: "draft",
    isFeatured: false,
    categoryId: "",
    coverUrl: "",
    publishedAt: "",
    translations: { vi: { ...emptyTranslation }, en: { ...emptyTranslation } },
    iconUrl: "",
    demoUrl: "",
    githubUrl: "",
    isInternal: false,
    technologies: "",
    devStatus: "development",
    sortOrder: 0,
    tags: "",
    kind: "original",
    sourceName: "",
    sourceUrl: "",
  };
  return values ? { ...empty, ...values } : empty;
}
