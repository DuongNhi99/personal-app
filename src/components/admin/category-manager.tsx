"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { Loader2, Pencil, Plus, Trash2 } from "lucide-react";
import { useTranslations } from "next-intl";
import { useState } from "react";
import { useForm, type FieldPath } from "react-hook-form";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { NativeSelect } from "@/components/ui/native-select";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Textarea } from "@/components/ui/textarea";
import { useRouter } from "@/i18n/navigation";
import { deleteCategory, saveCategory } from "@/lib/actions/admin/other";
import { slugify } from "@/lib/utils/slug";
import { categoryFormSchema, type CategoryFormValues } from "@/lib/validations/content";
import type { Category, CategoryType } from "@/types/content";
import { ConfirmDialog } from "./confirm-dialog";
import { describedBy, EditorField } from "./editor/field";

const TYPES: CategoryType[] = ["article", "application", "news"];

export function CategoryManager({ categories }: { categories: Category[] }) {
  const t = useTranslations("admin.categories");
  const ta = useTranslations("admin");
  const router = useRouter();
  const [type, setType] = useState<CategoryType>("article");
  const [editing, setEditing] = useState<Category | "new" | null>(null);

  const visible = categories.filter((c) => c.type === type);

  const remove = async (category: Category) => {
    const result = await deleteCategory(category.id);
    if (!result.ok) {
      toast.error(ta(`errors.${result.error}`));
      return;
    }
    toast.success(t("deleted"));
    router.refresh();
  };

  return (
    <div className="space-y-4">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <Tabs value={type} onValueChange={(value) => setType(value as CategoryType)}>
          <TabsList className="h-auto w-full sm:w-fit">
            {TYPES.map((ct) => (
              <TabsTrigger key={ct} value={ct} className="min-h-9 px-3 pointer-coarse:min-h-11">
                {ta(`types.${ct}`)}
                <span className="text-xs text-muted-foreground">{categories.filter((c) => c.type === ct).length}</span>
              </TabsTrigger>
            ))}
          </TabsList>
        </Tabs>
        <Button onClick={() => setEditing("new")}>
          <Plus aria-hidden />
          {t("new")}
        </Button>
      </div>

      {visible.length === 0 ? (
        <p className="rounded-xl border border-dashed p-10 text-center text-sm text-muted-foreground">{t("empty")}</p>
      ) : (
        <ul className="divide-y panel">
          {visible.map((category) => (
            <li key={category.id} className="flex items-center gap-3 p-4">
              <div className="min-w-0 flex-1">
                <p className="font-medium">
                  {category.name.vi}
                  <span className="text-muted-foreground"> / {category.name.en}</span>
                </p>
                <p className="truncate font-mono text-xs text-muted-foreground">
                  {category.slug} · {t("order", { order: category.sortOrder })}
                </p>
              </div>
              <Button variant="ghost" size="icon" onClick={() => setEditing(category)} aria-label={t("editNamed", { name: category.name.vi })}>
                <Pencil aria-hidden />
              </Button>
              <ConfirmDialog
                trigger={
                  <Button variant="ghost" size="icon" className="text-destructive" aria-label={t("deleteNamed", { name: category.name.vi })}>
                    <Trash2 aria-hidden />
                  </Button>
                }
                title={t("deleteTitle")}
                description={t("deleteDescription", { name: category.name.vi })}
                onConfirm={() => remove(category)}
              />
            </li>
          ))}
        </ul>
      )}

      <Dialog open={editing !== null} onOpenChange={(open) => !open && setEditing(null)}>
        <DialogContent className="max-h-[90dvh] max-w-[calc(100vw-2rem)] overflow-y-auto sm:max-w-lg">
          {editing !== null && (
            <CategoryForm
              key={editing === "new" ? `new-${type}` : editing.id}
              category={editing === "new" ? null : editing}
              type={type}
              onDone={() => {
                setEditing(null);
                router.refresh();
              }}
            />
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
}

function CategoryForm({ category, type, onDone }: { category: Category | null; type: CategoryType; onDone: () => void }) {
  const t = useTranslations("admin.categories");
  const ta = useTranslations("admin");
  const [slugLocked, setSlugLocked] = useState(Boolean(category));
  const {
    register,
    handleSubmit,
    setValue,
    setError,
    formState: { errors, isSubmitting },
  } = useForm<CategoryFormValues>({
    resolver: zodResolver(categoryFormSchema),
    defaultValues: {
      type: category?.type ?? type,
      slug: category?.slug ?? "",
      nameVi: category?.name.vi ?? "",
      nameEn: category?.name.en ?? "",
      descriptionVi: category?.description.vi ?? "",
      descriptionEn: category?.description.en ?? "",
      sortOrder: category?.sortOrder ?? 0,
    },
  });

  const onSubmit = handleSubmit(async (values) => {
    const result = await saveCategory(category?.id ?? null, values);
    if (!result.ok) {
      for (const [path, message] of Object.entries(result.fieldErrors ?? {})) setError(path as FieldPath<CategoryFormValues>, { message });
      toast.error(ta(`errors.${result.error}`));
      return;
    }
    toast.success(t("saved"));
    onDone();
  });

  const nameEn = register("nameEn");
  const slug = register("slug");
  const field = (name: keyof CategoryFormValues) => ({
    "aria-invalid": Boolean(errors[name]) || undefined,
    "aria-describedby": describedBy(`category-${name}`, errors[name]?.message),
  });

  return (
    <form onSubmit={onSubmit} noValidate className="space-y-4">
      <DialogHeader>
        <DialogTitle>{category ? t("edit") : t("new")}</DialogTitle>
        <DialogDescription>{t("formDescription")}</DialogDescription>
      </DialogHeader>

      <EditorField id="category-type" label={t("type")}>
        <NativeSelect id="category-type" {...register("type")}>
          {TYPES.map((ct) => (
            <option key={ct} value={ct}>
              {ta(`types.${ct}`)}
            </option>
          ))}
        </NativeSelect>
      </EditorField>
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <EditorField id="category-nameVi" label={t("nameVi")} error={errors.nameVi?.message}>
          <Input id="category-nameVi" lang="vi" {...register("nameVi")} {...field("nameVi")} />
        </EditorField>
        <EditorField id="category-nameEn" label={t("nameEn")} error={errors.nameEn?.message}>
          <Input
            id="category-nameEn"
            lang="en"
            {...nameEn}
            onChange={(event) => {
              void nameEn.onChange(event);
              if (!slugLocked) setValue("slug", slugify(event.target.value));
            }}
            {...field("nameEn")}
          />
        </EditorField>
      </div>
      <EditorField id="category-slug" label={t("slug")} hint={t("slugHint")} error={errors.slug?.message}>
        <Input
          id="category-slug"
          className="font-mono text-sm"
          autoCapitalize="none"
          spellCheck={false}
          {...slug}
          onChange={(event) => {
            void slug.onChange(event);
            setSlugLocked(event.target.value !== "");
          }}
          {...field("slug")}
        />
      </EditorField>
      <EditorField id="category-descriptionVi" label={t("descriptionVi")} error={errors.descriptionVi?.message}>
        <Textarea id="category-descriptionVi" lang="vi" rows={2} {...register("descriptionVi")} {...field("descriptionVi")} />
      </EditorField>
      <EditorField id="category-descriptionEn" label={t("descriptionEn")} error={errors.descriptionEn?.message}>
        <Textarea id="category-descriptionEn" lang="en" rows={2} {...register("descriptionEn")} {...field("descriptionEn")} />
      </EditorField>
      <EditorField id="category-sortOrder" label={t("sortOrder")} error={errors.sortOrder?.message}>
        <Input id="category-sortOrder" type="number" min={0} max={9999} inputMode="numeric" {...register("sortOrder", { valueAsNumber: true })} {...field("sortOrder")} />
      </EditorField>

      <DialogFooter>
        <Button type="submit" disabled={isSubmitting}>
          {isSubmitting && <Loader2 className="animate-spin" aria-hidden />}
          {t("save")}
        </Button>
      </DialogFooter>
    </form>
  );
}
