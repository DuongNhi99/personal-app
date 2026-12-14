"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { ArrowLeft, Eye, Loader2, Save, Send, Trash2 } from "lucide-react";
import { useFormatter, useLocale, useTranslations } from "next-intl";
import { useMemo, useState } from "react";
import {
  Controller,
  FormProvider,
  useForm,
  useFormContext,
  useWatch,
  type FieldErrors,
  type FieldPath,
  type Resolver,
} from "react-hook-form";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { NativeSelect } from "@/components/ui/native-select";
import { Switch } from "@/components/ui/switch";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Textarea } from "@/components/ui/textarea";
import { APP_DEV_STATUSES, NEWS_KINDS, PUBLISH_STATUSES, type MediaFolder } from "@/constants/content";
import { useUnsavedChanges } from "@/hooks/use-unsaved-changes";
import { Link, useRouter } from "@/i18n/navigation";
import { localeLabels, routing, type Locale } from "@/i18n/routing";
import { deleteContent, saveContent } from "@/lib/actions/admin/content";
import { cn } from "@/lib/utils";
import { slugify } from "@/lib/utils/slug";
import { SECTION_PATH } from "@/lib/utils/url";
import { missingTranslationFields, schemaFor, translationState } from "@/lib/validations/content";
import type { Category, ContentType } from "@/types/content";
import { TranslationPills } from "../admin-ui";
import { ConfirmDialog } from "../confirm-dialog";
import { MediaPicker } from "../media/media-picker";
import { DateTimeField } from "./datetime-field";
import type { EditorValues } from "./defaults";
import { describedBy, EditorField } from "./field";
import { MarkdownField } from "./markdown-field";

const BASE: Record<ContentType, string> = { application: "/admin/apps", article: "/admin/articles", news: "/admin/news" };
const FOLDER: Record<ContentType, MediaFolder> = { application: "apps", article: "articles", news: "news" };
const LOCALES = routing.locales;

export function ContentEditor({
  type,
  id,
  initialValues,
  categories,
}: {
  type: ContentType;
  id: string | null;
  initialValues: EditorValues;
  categories: Category[];
}) {
  const t = useTranslations("admin.editor");
  const ta = useTranslations("admin");
  const router = useRouter();
  const [tab, setTab] = useState<Locale>("vi");
  const [pending, setPending] = useState<"save" | "publish" | null>(null);

  const form = useForm<EditorValues>({
    defaultValues: initialValues,
    resolver: zodResolver(schemaFor(type)) as unknown as Resolver<EditorValues>,
    shouldFocusError: false,
    mode: "onTouched",
  });
  const { control, handleSubmit, setError, reset, getValues, formState } = form;
  const { isDirty, errors } = formState;

  useUnsavedChanges(isDirty && pending === null, t("unsavedWarning"));

  const translations = useWatch({ control, name: "translations" });
  const states = { vi: translationState(translations.vi), en: translationState(translations.en) };

  /** Show the language tab that holds the first error, then focus that field. */
  const revealErrors = (fieldErrors: FieldErrors<EditorValues>) => {
    const locale = LOCALES.find((l) => fieldErrors.translations?.[l]);
    if (locale) setTab(locale);
    requestAnimationFrame(() => {
      document.querySelector<HTMLElement>("[aria-invalid='true']")?.focus();
    });
    toast.error(t("fixErrors"));
  };

  const submit = (publish: boolean) =>
    handleSubmit(async (parsed) => {
      const current = getValues();
      const status = publish ? "published" : current.status;
      if (status === "published" && !current.translations.vi.isPublished && !current.translations.en.isPublished) {
        setError("status", { message: "needsPublishedTranslation" });
        toast.error(ta("errors.needsPublishedTranslation"));
        return;
      }
      // The first publish is stamped now; a date already set (or scheduled) is kept.
      const publishedAt = parsed.publishedAt || (status === "published" ? new Date().toISOString() : "");

      setPending(publish ? "publish" : "save");
      try {
        const result = await saveContent(type, id, { ...parsed, status, publishedAt });
        if (!result.ok) {
          const fieldErrors = Object.entries(result.fieldErrors ?? {});
          for (const [path, message] of fieldErrors) {
            setError(path as FieldPath<EditorValues>, { message });
          }
          const locale = LOCALES.find((l) => fieldErrors.some(([path]) => path.startsWith(`translations.${l}.`)));
          if (locale) setTab(locale);
          toast.error(ta(`errors.${result.error}`));
          return;
        }
        reset({ ...current, status, publishedAt });
        toast.success(publish ? t("published") : t("saved"));
        if (!id && result.data) router.replace(`${BASE[type]}/${result.data.id}`);
        else router.refresh();
      } finally {
        setPending(null);
      }
    }, revealErrors);

  const remove = async () => {
    if (!id) return;
    const result = await deleteContent(type, id);
    if (!result.ok) {
      toast.error(ta(`errors.${result.error}`));
      return;
    }
    reset(getValues());
    toast.success(t("deleted"));
    router.replace(BASE[type]);
  };

  const status = useWatch({ control, name: "status" });
  const busy = pending !== null;

  return (
    <FormProvider {...form}>
      <form
        noValidate
        onSubmit={(event) => {
          event.preventDefault();
          void submit(false)();
        }}
        className="pb-24"
      >
        <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
          <Button variant="ghost" size="sm" render={<Link href={BASE[type]} />} nativeButton={false} className="-ml-2">
            <ArrowLeft aria-hidden />
            {t("backToList")}
          </Button>
          <div className="flex items-center gap-3">
            <TranslationPills states={states} />
            {id && (
              <ConfirmDialog
                trigger={
                  <Button type="button" variant="ghost" size="sm" className="text-destructive">
                    <Trash2 aria-hidden />
                    {t("delete")}
                  </Button>
                }
                title={t("deleteTitle")}
                description={t("deleteDescription")}
                onConfirm={remove}
              />
            )}
          </div>
        </div>

        <div className="grid grid-cols-1 gap-6 lg:grid-cols-[minmax(0,1fr)_20rem] xl:grid-cols-[minmax(0,1fr)_22rem]">
          <Tabs value={tab} onValueChange={(value) => setTab(value as Locale)} className="min-w-0">
            <TabsList className="h-auto w-full sm:w-fit">
              {LOCALES.map((locale) => (
                <TabsTrigger key={locale} value={locale} className="min-h-9 gap-2 px-3 pointer-coarse:min-h-11">
                  <span aria-hidden>{localeLabels[locale].flag}</span>
                  {localeLabels[locale].native}
                  <TabStatus state={states[locale]} hasError={Boolean(errors.translations?.[locale])} />
                </TabsTrigger>
              ))}
            </TabsList>
            {LOCALES.map((locale) => (
              <TabsContent key={locale} value={locale} keepMounted className="data-[hidden]:hidden">
                <TranslationFields type={type} locale={locale} />
              </TabsContent>
            ))}
          </Tabs>

          <aside className="space-y-4" aria-label={t("settings")}>
            <PublishingCard type={type} categories={categories} />
            <DetailsCard type={type} />
            {id && <PreviewCard type={type} id={id} />}
          </aside>
        </div>

        <div className="fixed inset-x-0 bottom-0 z-30 border-t bg-background/95 pb-safe backdrop-blur supports-[backdrop-filter]:bg-background/80 lg:left-60">
          <div className="mx-auto flex w-full max-w-6xl items-center justify-end gap-2 px-4 py-3 md:px-6 lg:px-8">
            <span className="mr-auto min-w-0 truncate text-sm text-muted-foreground" aria-live="polite">
              {isDirty ? t("unsaved") : t("allSaved")}
            </span>
            <Button type="submit" variant="outline" disabled={busy}>
              {pending === "save" ? <Loader2 className="animate-spin" aria-hidden /> : <Save aria-hidden />}
              {pending === "save" ? t("saving") : status === "published" ? t("update") : t("saveDraft")}
            </Button>
            {status !== "published" && (
              <Button type="button" disabled={busy} onClick={() => void submit(true)()}>
                {pending === "publish" ? <Loader2 className="animate-spin" aria-hidden /> : <Send aria-hidden />}
                {t("publish")}
              </Button>
            )}
          </div>
        </div>
      </form>
    </FormProvider>
  );
}

function TabStatus({ state, hasError }: { state: ReturnType<typeof translationState>; hasError: boolean }) {
  const t = useTranslations("admin.translation");
  const te = useTranslations("admin.editor");
  return (
    <>
      <span
        className={cn(
          "size-2 rounded-full",
          hasError ? "bg-destructive" : state === "published" ? "bg-success" : state === "draft" ? "bg-warning" : "bg-muted-foreground/40",
        )}
        aria-hidden
      />
      <span className="sr-only">
        {t(state)}
        {hasError && `, ${te("hasErrors")}`}
      </span>
    </>
  );
}

function TranslationFields({ type, locale }: { type: ContentType; locale: Locale }) {
  const t = useTranslations("admin.editor");
  const { register, control, setValue, getValues, formState } = useFormContext<EditorValues>();
  const errors = formState.errors.translations?.[locale];
  const prefix = `translations.${locale}` as const;
  const fid = (name: string) => `${locale}-${name}`;

  // The slug follows the title until it is edited by hand (or was already set).
  const [slugLocked, setSlugLocked] = useState(() => getValues(`${prefix}.slug`) !== "");
  const titleField = register(`${prefix}.title`);
  const slugField = register(`${prefix}.slug`);

  const values = useWatch({ control, name: prefix });
  const missing = missingTranslationFields(type, values);

  return (
    <div className="mt-4 space-y-6" lang={locale}>
      <Card>
        <CardContent className="space-y-5">
          <EditorField id={fid("title")} label={t("fields.title")} error={errors?.title?.message} counter={{ value: values.title.length, max: 200 }}>
            <Input
              id={fid("title")}
              {...titleField}
              onChange={(event) => {
                void titleField.onChange(event);
                if (!slugLocked) setValue(`${prefix}.slug`, slugify(event.target.value), { shouldDirty: true });
              }}
              aria-invalid={Boolean(errors?.title) || undefined}
              aria-describedby={describedBy(fid("title"), errors?.title?.message)}
              className="text-base font-medium md:text-base"
            />
          </EditorField>

          <EditorField
            id={fid("slug")}
            label={t("fields.slug")}
            hint={t("fields.slugHint", { path: `/${locale}${SECTION_PATH[type]}/${values.slug || "…"}` })}
            error={errors?.slug?.message}
          >
            <div className="flex gap-2">
              <Input
                id={fid("slug")}
                {...slugField}
                onChange={(event) => {
                  void slugField.onChange(event);
                  setSlugLocked(event.target.value !== "");
                }}
                inputMode="url"
                autoCapitalize="none"
                spellCheck={false}
                className="font-mono text-sm"
                aria-invalid={Boolean(errors?.slug) || undefined}
                aria-describedby={describedBy(fid("slug"), errors?.slug?.message, "hint")}
              />
              <Button
                type="button"
                variant="outline"
                onClick={() => {
                  setValue(`${prefix}.slug`, slugify(getValues(`${prefix}.title`)), { shouldDirty: true, shouldValidate: true });
                  setSlugLocked(false);
                }}
              >
                {t("fields.regenerateSlug")}
              </Button>
            </div>
          </EditorField>

          <EditorField
            id={fid("excerpt")}
            label={t(`fields.excerpt.${type}`)}
            hint={t("fields.excerptHint")}
            error={errors?.excerpt?.message}
            counter={{ value: values.excerpt.length, max: 500 }}
          >
            <Textarea
              id={fid("excerpt")}
              rows={3}
              {...register(`${prefix}.excerpt`)}
              aria-invalid={Boolean(errors?.excerpt) || undefined}
              aria-describedby={describedBy(fid("excerpt"), errors?.excerpt?.message, "hint")}
            />
          </EditorField>

          {type === "application" && (
            <EditorField id={fid("features")} label={t("fields.features")} hint={t("fields.featuresHint")} error={errors?.features?.message}>
              <Textarea
                id={fid("features")}
                rows={5}
                {...register(`${prefix}.features`)}
                aria-invalid={Boolean(errors?.features) || undefined}
                aria-describedby={describedBy(fid("features"), errors?.features?.message, "hint")}
              />
            </EditorField>
          )}

          <EditorField id={fid("content")} label={t(`fields.content.${type}`)} error={errors?.content?.message}>
            <Controller
              control={control}
              name={`${prefix}.content`}
              render={({ field }) => (
                <MarkdownField
                  id={fid("content")}
                  lang={locale}
                  value={field.value}
                  onChange={field.onChange}
                  invalid={Boolean(errors?.content)}
                  describedBy={describedBy(fid("content"), errors?.content?.message)}
                />
              )}
            />
          </EditorField>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle className="text-base">{t("seo.title")}</CardTitle>
        </CardHeader>
        <CardContent className="space-y-5">
          <EditorField
            id={fid("seoTitle")}
            label={t("seo.metaTitle")}
            hint={t("seo.metaTitleHint")}
            error={errors?.seoTitle?.message}
            counter={{ value: values.seoTitle.length, max: 70 }}
          >
            <Input id={fid("seoTitle")} {...register(`${prefix}.seoTitle`)} placeholder={values.title} aria-invalid={Boolean(errors?.seoTitle) || undefined} />
          </EditorField>
          <EditorField
            id={fid("seoDescription")}
            label={t("seo.metaDescription")}
            hint={t("seo.metaDescriptionHint")}
            error={errors?.seoDescription?.message}
            counter={{ value: values.seoDescription.length, max: 170 }}
          >
            <Textarea
              id={fid("seoDescription")}
              rows={3}
              {...register(`${prefix}.seoDescription`)}
              placeholder={values.excerpt}
              aria-invalid={Boolean(errors?.seoDescription) || undefined}
            />
          </EditorField>
          <EditorField id={fid("coverUrl")} label={t("seo.cover")} hint={t("seo.coverHint")} error={errors?.coverUrl?.message}>
            <Controller
              control={control}
              name={`${prefix}.coverUrl`}
              render={({ field }) => (
                <MediaPicker
                  id={fid("coverUrl")}
                  value={field.value}
                  onChange={field.onChange}
                  folder={FOLDER[type]}
                  invalid={Boolean(errors?.coverUrl)}
                  describedBy={describedBy(fid("coverUrl"), errors?.coverUrl?.message, "hint")}
                />
              )}
            />
          </EditorField>
        </CardContent>
      </Card>

      <Card>
        <CardContent className="space-y-3">
          <div className="flex items-start justify-between gap-4">
            <div>
              <Label htmlFor={fid("isPublished")}>{t("publishLanguage", { language: localeLabels[locale].native })}</Label>
              <p className="mt-1 text-sm text-muted-foreground">{t("publishLanguageHint")}</p>
            </div>
            <Controller
              control={control}
              name={`${prefix}.isPublished`}
              render={({ field }) => (
                <Switch id={fid("isPublished")} checked={field.value} onCheckedChange={(checked) => field.onChange(checked)} className="mt-1" />
              )}
            />
          </div>
          {missing.length > 0 && (
            <p className={cn("text-sm", values.isPublished ? "text-destructive" : "text-muted-foreground")}>
              {t("missingFields", { fields: missing.map((field) => t(`missing.${field}`)).join(", ") })}
            </p>
          )}
        </CardContent>
      </Card>
    </div>
  );
}

function PublishingCard({ type, categories }: { type: ContentType; categories: Category[] }) {
  const t = useTranslations("admin.editor");
  const ts = useTranslations("admin.status");
  const uiLocale = useLocale() as Locale;
  const format = useFormatter();
  const { register, control, formState } = useFormContext<EditorValues>();
  const errors = formState.errors;
  const publishedAt = useWatch({ control, name: "publishedAt" });
  const status = useWatch({ control, name: "status" });
  const [now] = useState(() => Date.now());
  const scheduled = status === "published" && publishedAt !== "" && Date.parse(publishedAt) > now;

  return (
    <Card>
      <CardHeader>
        <CardTitle className="text-base">{t("publishing")}</CardTitle>
      </CardHeader>
      <CardContent className="space-y-5">
        <EditorField id="status" label={t("fields.status")} error={errors.status?.message}>
          <NativeSelect id="status" {...register("status")} aria-invalid={Boolean(errors.status) || undefined} aria-describedby={describedBy("status", errors.status?.message)}>
            {PUBLISH_STATUSES.map((s) => (
              <option key={s} value={s}>
                {ts(s)}
              </option>
            ))}
          </NativeSelect>
        </EditorField>

        <EditorField
          id="publishedAt"
          label={t("fields.publishedAt")}
          hint={scheduled ? t("scheduledFor", { date: format.dateTime(new Date(publishedAt), { dateStyle: "medium", timeStyle: "short" }) }) : t("fields.publishedAtHint")}
          error={errors.publishedAt?.message}
        >
          <Controller
            control={control}
            name="publishedAt"
            render={({ field }) => (
              <DateTimeField id="publishedAt" value={field.value} onChange={field.onChange} describedBy={describedBy("publishedAt", errors.publishedAt?.message, "hint")} />
            )}
          />
        </EditorField>

        <div className="flex items-center justify-between gap-4">
          <Label htmlFor="isFeatured">{t("fields.featured")}</Label>
          <Controller
            control={control}
            name="isFeatured"
            render={({ field }) => <Switch id="isFeatured" checked={field.value} onCheckedChange={(checked) => field.onChange(checked)} />}
          />
        </div>

        <EditorField id="categoryId" label={t("fields.category")}>
          <NativeSelect id="categoryId" {...register("categoryId")}>
            <option value="">{t("fields.noCategory")}</option>
            {categories.map((category) => (
              <option key={category.id} value={category.id}>
                {category.name[uiLocale] || category.name.vi}
              </option>
            ))}
          </NativeSelect>
        </EditorField>

        <EditorField id="coverUrl" label={t("fields.cover")} hint={t("fields.coverHint")} error={errors.coverUrl?.message}>
          <Controller
            control={control}
            name="coverUrl"
            render={({ field }) => (
              <MediaPicker
                id="coverUrl"
                value={field.value}
                onChange={field.onChange}
                folder={FOLDER[type]}
                invalid={Boolean(errors.coverUrl)}
                describedBy={describedBy("coverUrl", errors.coverUrl?.message, "hint")}
              />
            )}
          />
        </EditorField>
      </CardContent>
    </Card>
  );
}

function DetailsCard({ type }: { type: ContentType }) {
  const t = useTranslations("admin.editor");
  const tDev = useTranslations("apps.devStatus");
  const tKind = useTranslations("news.kind");
  const { register, control, formState } = useFormContext<EditorValues>();
  const errors = formState.errors;
  const kind = useWatch({ control, name: "kind" });

  const text = (name: "demoUrl" | "githubUrl" | "technologies" | "tags" | "sourceName" | "sourceUrl", options: { hint?: string; url?: boolean } = {}) => (
    <EditorField id={name} label={t(`fields.${name}`)} hint={options.hint} error={errors[name]?.message}>
      <Input
        id={name}
        {...register(name)}
        inputMode={options.url ? "url" : undefined}
        autoCapitalize={options.url ? "none" : undefined}
        aria-invalid={Boolean(errors[name]) || undefined}
        aria-describedby={describedBy(name, errors[name]?.message, options.hint)}
      />
    </EditorField>
  );

  return (
    <Card>
      <CardHeader>
        <CardTitle className="text-base">{t(`details.${type}`)}</CardTitle>
      </CardHeader>
      <CardContent className="space-y-5">
        {type === "application" && (
          <>
            <EditorField id="iconUrl" label={t("fields.iconUrl")} hint={t("fields.iconUrlHint")} error={errors.iconUrl?.message}>
              <Controller
                control={control}
                name="iconUrl"
                render={({ field }) => (
                  <MediaPicker id="iconUrl" value={field.value} onChange={field.onChange} folder="apps" invalid={Boolean(errors.iconUrl)} />
                )}
              />
            </EditorField>
            {text("demoUrl", { hint: t("fields.demoUrlHint"), url: true })}
            {text("githubUrl", { url: true })}
            <div className="flex items-center justify-between gap-4">
              <div>
                <Label htmlFor="isInternal">{t("fields.isInternal")}</Label>
                <p className="mt-1 text-xs text-muted-foreground">{t("fields.isInternalHint")}</p>
              </div>
              <Controller
                control={control}
                name="isInternal"
                render={({ field }) => <Switch id="isInternal" checked={field.value} onCheckedChange={(checked) => field.onChange(checked)} />}
              />
            </div>
            {text("technologies", { hint: t("fields.listHint") })}
            <EditorField id="devStatus" label={t("fields.devStatus")}>
              <NativeSelect id="devStatus" {...register("devStatus")}>
                {APP_DEV_STATUSES.map((s) => (
                  <option key={s} value={s}>
                    {tDev(s)}
                  </option>
                ))}
              </NativeSelect>
            </EditorField>
            <EditorField id="sortOrder" label={t("fields.sortOrder")} hint={t("fields.sortOrderHint")} error={errors.sortOrder?.message}>
              <Input
                id="sortOrder"
                type="number"
                min={0}
                max={9999}
                inputMode="numeric"
                {...register("sortOrder", { valueAsNumber: true })}
                aria-invalid={Boolean(errors.sortOrder) || undefined}
              />
            </EditorField>
          </>
        )}

        {type === "news" && (
          <>
            <EditorField id="kind" label={t("fields.kind")} hint={t(`kindHint.${kind}`)}>
              <NativeSelect id="kind" {...register("kind")} aria-describedby="kind-hint">
                {NEWS_KINDS.map((k) => (
                  <option key={k} value={k}>
                    {tKind(k)}
                  </option>
                ))}
              </NativeSelect>
            </EditorField>
            {kind !== "original" && (
              <>
                {text("sourceName")}
                {text("sourceUrl", { url: true })}
              </>
            )}
          </>
        )}

        {type !== "application" && text("tags", { hint: t("fields.listHint") })}
      </CardContent>
    </Card>
  );
}

function PreviewCard({ type, id }: { type: ContentType; id: string }) {
  const t = useTranslations("admin.editor");
  const links = useMemo(() => LOCALES.map((locale) => ({ locale, href: { pathname: `/admin/preview/${type}/${id}`, query: { lang: locale } } })), [type, id]);
  return (
    <Card>
      <CardHeader>
        <CardTitle className="text-base">{t("preview")}</CardTitle>
      </CardHeader>
      <CardContent className="space-y-3">
        <p className="text-sm text-muted-foreground">{t("previewHint")}</p>
        <div className="flex gap-2">
          {links.map(({ locale, href }) => (
            <Button key={locale} variant="outline" size="sm" className="flex-1" render={<Link href={href} target="_blank" />} nativeButton={false}>
              <Eye aria-hidden />
              {localeLabels[locale].native}
            </Button>
          ))}
        </div>
      </CardContent>
    </Card>
  );
}
