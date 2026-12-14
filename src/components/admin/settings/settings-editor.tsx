"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { ArrowDown, ArrowUp, Loader2, Plus, Save, Trash2 } from "lucide-react";
import { useTranslations } from "next-intl";
import { useCallback, useEffect, useState } from "react";
import {
  Controller,
  FormProvider,
  get,
  useFieldArray,
  useForm,
  useFormContext,
  type FieldValues,
  type Resolver,
} from "react-hook-form";
import { toast } from "sonner";
import { FormError } from "@/components/common/form-error";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Textarea } from "@/components/ui/textarea";
import { useUnsavedChanges } from "@/hooks/use-unsaved-changes";
import { useRouter } from "@/i18n/navigation";
import { localeLabels, routing } from "@/i18n/routing";
import { saveSettings } from "@/lib/actions/admin/other";
import { settingsSections, siteSettingsSchema, type SettingsSection, type SiteSettings } from "@/lib/validations/settings";
import { MediaPicker } from "../media/media-picker";
import { describedBy, EditorField } from "../editor/field";
import { SETTINGS_FIELDS, type FieldSpec } from "./fields";

export function SettingsEditor({ settings }: { settings: SiteSettings }) {
  const t = useTranslations("admin.settings");
  const [section, setSection] = useState<SettingsSection>("general");
  const [dirty, setDirty] = useState<Partial<Record<SettingsSection, boolean>>>({});
  const anyDirty = Object.values(dirty).some(Boolean);
  useUnsavedChanges(anyDirty, t("unsavedWarning"));

  const reportDirty = useCallback((s: SettingsSection, value: boolean) => {
    setDirty((current) => (current[s] === value ? current : { ...current, [s]: value }));
  }, []);

  return (
    <Tabs value={section} onValueChange={(value) => setSection(value as SettingsSection)}>
      <div className="-mx-4 overflow-x-auto px-4 pb-1 md:mx-0 md:px-0">
        <TabsList className="h-auto w-max">
          {settingsSections.map((s) => (
            <TabsTrigger key={s} value={s} className="min-h-9 px-3 pointer-coarse:min-h-11">
              {t(`sections.${s}.title`)}
              {dirty[s] && (
                <span className="size-1.5 rounded-full bg-warning" aria-label={t("unsavedSection")} role="img" />
              )}
            </TabsTrigger>
          ))}
        </TabsList>
      </div>
      {settingsSections.map((s) => (
        <TabsContent key={s} value={s} keepMounted className="mt-4 data-[hidden]:hidden">
          <SectionForm section={s} initial={settings[s]} onDirtyChange={reportDirty} />
        </TabsContent>
      ))}
    </Tabs>
  );
}

function SectionForm({
  section,
  initial,
  onDirtyChange,
}: {
  section: SettingsSection;
  initial: SiteSettings[SettingsSection];
  onDirtyChange: (section: SettingsSection, dirty: boolean) => void;
}) {
  const t = useTranslations("admin.settings");
  const ta = useTranslations("admin");
  const router = useRouter();
  const form = useForm<FieldValues>({
    defaultValues: initial as FieldValues,
    resolver: zodResolver(siteSettingsSchema.shape[section]) as unknown as Resolver<FieldValues>,
  });
  const { handleSubmit, reset, setError, formState } = form;

  const isDirty = formState.isDirty;
  useEffect(() => onDirtyChange(section, isDirty), [section, isDirty, onDirtyChange]);

  const onSubmit = handleSubmit(
    async (values) => {
      const result = await saveSettings(section, values);
      if (!result.ok) {
        for (const [path, message] of Object.entries(result.fieldErrors ?? {})) setError(path, { message });
        toast.error(ta(`errors.${result.error}`));
        return;
      }
      reset(values);
      toast.success(t("saved"));
      router.refresh();
    },
    () => toast.error(t("fixErrors")),
  );

  return (
    <FormProvider {...form}>
      <form onSubmit={onSubmit} noValidate>
        <Card>
          <CardHeader>
            <CardTitle className="text-base">{t(`sections.${section}.title`)}</CardTitle>
            <p className="text-sm text-muted-foreground">{t(`sections.${section}.description`)}</p>
          </CardHeader>
          <CardContent className="space-y-6">
            {SETTINGS_FIELDS[section].map((spec) => (
              <SettingsField key={spec.name} section={section} spec={spec} />
            ))}
            <div className="flex justify-end border-t pt-4">
              <Button type="submit" disabled={formState.isSubmitting || !isDirty}>
                {formState.isSubmitting ? <Loader2 className="animate-spin" aria-hidden /> : <Save aria-hidden />}
                {t("save")}
              </Button>
            </div>
          </CardContent>
        </Card>
      </form>
    </FormProvider>
  );
}

function SettingsField({ section, spec }: { section: SettingsSection; spec: FieldSpec }) {
  const t = useTranslations("admin.settings");
  const { register, control, formState } = useFormContext();
  const id = `${section}-${spec.name}`;
  const label = t(`fields.${section}.${spec.name}` as "fields.general.siteName");
  const hint = spec.hint ? t(`hints.${section}.${spec.name}` as "hints.general.logoUrl") : undefined;
  const error = (path: string) => messageAt(formState.errors, path);

  switch (spec.kind) {
    case "text":
    case "url":
    case "email":
    case "number":
      return (
        <EditorField id={id} label={label} hint={hint} error={error(spec.name)}>
          <Input
            id={id}
            type={spec.kind === "number" ? "number" : spec.kind === "email" ? "email" : spec.kind === "url" ? "url" : "text"}
            inputMode={spec.kind === "url" ? "url" : spec.kind === "number" ? "numeric" : undefined}
            {...register(spec.name, spec.kind === "number" ? { valueAsNumber: true } : undefined)}
            aria-invalid={Boolean(error(spec.name)) || undefined}
            aria-describedby={describedBy(id, error(spec.name), hint)}
          />
        </EditorField>
      );
    case "image":
      return (
        <EditorField id={id} label={label} hint={hint} error={error(spec.name)}>
          <Controller
            control={control}
            name={spec.name}
            render={({ field }) => (
              <MediaPicker
                id={id}
                value={field.value ?? ""}
                onChange={field.onChange}
                folder="branding"
                invalid={Boolean(error(spec.name))}
                describedBy={describedBy(id, error(spec.name), hint)}
              />
            )}
          />
        </EditorField>
      );
    case "localized":
    case "localizedLong":
      return (
        <fieldset className="space-y-3">
          <legend className="text-sm font-medium">{label}</legend>
          {hint && <p className="text-xs text-muted-foreground">{hint}</p>}
          <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
            {routing.locales.map((locale) => {
              const path = `${spec.name}.${locale}`;
              const fieldId = `${id}-${locale}`;
              return (
                <div key={locale} className="space-y-1.5">
                  <label htmlFor={fieldId} className="text-xs font-medium text-muted-foreground">
                    {localeLabels[locale].native}
                  </label>
                  {spec.kind === "localized" ? (
                    <Input id={fieldId} lang={locale} {...register(path)} aria-invalid={Boolean(error(path)) || undefined} aria-describedby={describedBy(fieldId, error(path))} />
                  ) : (
                    <Textarea
                      id={fieldId}
                      lang={locale}
                      rows={spec.max > 1000 ? 8 : 3}
                      {...register(path)}
                      aria-invalid={Boolean(error(path)) || undefined}
                      aria-describedby={describedBy(fieldId, error(path))}
                    />
                  )}
                  <FieldError id={fieldId} message={error(path)} />
                </div>
              );
            })}
          </div>
        </fieldset>
      );
    case "list":
      return (
        <EditorField id={id} label={label} hint={hint} error={firstArrayError(formState.errors, spec.name)}>
          <Controller
            control={control}
            name={spec.name}
            render={({ field }) => <ListTextarea id={id} value={field.value ?? []} onChange={field.onChange} describedBy={describedBy(id, undefined, hint)} />}
          />
        </EditorField>
      );
    case "localizedList":
      return (
        <fieldset className="space-y-3">
          <legend className="text-sm font-medium">{label}</legend>
          {hint && <p className="text-xs text-muted-foreground">{hint}</p>}
          <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
            {routing.locales.map((locale) => {
              const fieldId = `${id}-${locale}`;
              return (
                <div key={locale} className="space-y-1.5">
                  <label htmlFor={fieldId} className="text-xs font-medium text-muted-foreground">
                    {localeLabels[locale].native}
                  </label>
                  <Controller
                    control={control}
                    name={`${spec.name}.${locale}`}
                    render={({ field }) => <ListTextarea id={fieldId} lang={locale} value={field.value ?? []} onChange={field.onChange} />}
                  />
                  <FieldError id={fieldId} message={firstArrayError(formState.errors, `${spec.name}.${locale}`)} />
                </div>
              );
            })}
          </div>
        </fieldset>
      );
    case "career":
      return <CareerField label={label} />;
  }
}

function FieldError({ id, message }: { id: string; message?: string }) {
  return <FormError id={`${id}-error`} message={message} />;
}

/** The error message stored at a dotted path, if any. */
function messageAt(errors: FieldValues, path: string): string | undefined {
  const value = get(errors, path) as { message?: unknown } | undefined;
  return typeof value?.message === "string" ? value.message : undefined;
}

/** The first error inside an array field (the list itself or any item). */
function firstArrayError(errors: FieldValues, path: string): string | undefined {
  const own = messageAt(errors, path);
  if (own) return own;
  const value: unknown = get(errors, path);
  if (!Array.isArray(value)) return undefined;
  for (const item of value) {
    const message = (item as { message?: unknown } | undefined)?.message;
    if (typeof message === "string") return message;
  }
  return undefined;
}

/**
 * Edits a string[] as one item per line (commas also split). The raw text is
 * kept locally so a newline being typed isn't swallowed by the parse; the form
 * only ever resets to what was typed, so it never needs re-syncing.
 */
function ListTextarea({
  id,
  value,
  onChange,
  lang,
  describedBy: described,
}: {
  id: string;
  value: string[];
  onChange: (value: string[]) => void;
  lang?: string;
  describedBy?: string;
}) {
  const [text, setText] = useState(() => value.join("\n"));
  return (
    <Textarea
      id={id}
      lang={lang}
      rows={5}
      value={text}
      aria-describedby={described}
      onChange={(event) => {
        setText(event.target.value);
        onChange(parse(event.target.value));
      }}
    />
  );
}

function parse(text: string): string[] {
  return text
    .split(/[\n,]/)
    .map((item) => item.trim())
    .filter(Boolean);
}

function CareerField({ label }: { label: string }) {
  const t = useTranslations("admin.settings.career");
  const { control, register, formState } = useFormContext();
  const { fields, append, remove, move } = useFieldArray({ control, name: "career" });
  const error = (path: string) => messageAt(formState.errors, path);

  return (
    <fieldset className="space-y-3">
      <legend className="text-sm font-medium">{label}</legend>
      {fields.length === 0 && <p className="text-sm text-muted-foreground">{t("empty")}</p>}
      <ol className="space-y-3">
        {fields.map((field, index) => {
          const base = `career.${index}`;
          const fid = (name: string) => `career-${index}-${name}`;
          return (
            <li key={field.id} className="space-y-3 rounded-lg border p-4">
              <div className="flex items-center justify-between gap-2">
                <span className="text-sm font-medium">{t("entry", { number: index + 1 })}</span>
                <div className="flex gap-1">
                  <Button type="button" variant="ghost" size="icon-sm" disabled={index === 0} onClick={() => move(index, index - 1)} aria-label={t("moveUp")}>
                    <ArrowUp aria-hidden />
                  </Button>
                  <Button
                    type="button"
                    variant="ghost"
                    size="icon-sm"
                    disabled={index === fields.length - 1}
                    onClick={() => move(index, index + 1)}
                    aria-label={t("moveDown")}
                  >
                    <ArrowDown aria-hidden />
                  </Button>
                  <Button type="button" variant="ghost" size="icon-sm" className="text-destructive" onClick={() => remove(index)} aria-label={t("remove")}>
                    <Trash2 aria-hidden />
                  </Button>
                </div>
              </div>
              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                <EditorField id={fid("period")} label={t("period")} error={error(`${base}.period`)}>
                  <Input id={fid("period")} placeholder="2022 – 2024" {...register(`${base}.period`)} aria-invalid={Boolean(error(`${base}.period`)) || undefined} />
                </EditorField>
                <EditorField id={fid("organization")} label={t("organization")} error={error(`${base}.organization`)}>
                  <Input id={fid("organization")} {...register(`${base}.organization`)} />
                </EditorField>
                {routing.locales.map((locale) => (
                  <EditorField
                    key={`role-${locale}`}
                    id={fid(`role-${locale}`)}
                    label={t("role", { language: localeLabels[locale].native })}
                    error={error(`${base}.role.${locale}`)}
                  >
                    <Input id={fid(`role-${locale}`)} lang={locale} {...register(`${base}.role.${locale}`)} />
                  </EditorField>
                ))}
                {routing.locales.map((locale) => (
                  <EditorField
                    key={`description-${locale}`}
                    id={fid(`description-${locale}`)}
                    label={t("description", { language: localeLabels[locale].native })}
                    error={error(`${base}.description.${locale}`)}
                  >
                    <Textarea id={fid(`description-${locale}`)} lang={locale} rows={3} {...register(`${base}.description.${locale}`)} />
                  </EditorField>
                ))}
              </div>
            </li>
          );
        })}
      </ol>
      <Button
        type="button"
        variant="outline"
        disabled={fields.length >= 20}
        onClick={() => append({ period: "", organization: "", role: { vi: "", en: "" }, description: { vi: "", en: "" } })}
      >
        <Plus aria-hidden />
        {t("add")}
      </Button>
    </fieldset>
  );
}
