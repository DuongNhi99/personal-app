"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { CheckCircle2, Loader2, Send } from "lucide-react";
import { useLocale, useTranslations } from "next-intl";
import { useState } from "react";
import { useForm } from "react-hook-form";
import { FormError } from "@/components/common/form-error";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { sendContactMessage } from "@/lib/actions/public";
import { contactSchema, type ContactInput } from "@/lib/validations/contact";

export function ContactForm({ disabled }: { disabled?: boolean }) {
  const t = useTranslations("contact.form");
  const locale = useLocale();
  const [status, setStatus] = useState<"idle" | "sent" | "error">("idle");
  const [serverError, setServerError] = useState<string | null>(null);

  const form = useForm<ContactInput>({
    resolver: zodResolver(contactSchema),
    defaultValues: { name: "", email: "", subject: "", message: "", website: "" },
    mode: "onTouched",
  });
  const { register, handleSubmit, formState, reset, setError } = form;
  const { errors, isSubmitting } = formState;

  const onSubmit = handleSubmit(async (values) => {
    setServerError(null);
    const result = await sendContactMessage(locale, values);
    if (result.ok) {
      setStatus("sent");
      reset();
      return;
    }
    if (result.fieldErrors) {
      for (const [field, message] of Object.entries(result.fieldErrors)) setError(field as keyof ContactInput, { message });
    }
    setStatus("error");
    setServerError(t(`errors.${result.error}`));
  });

  if (status === "sent") {
    return (
      <div role="status" className="flex flex-col items-center rounded-4xl border bg-card px-6 py-14 text-center">
        <CheckCircle2 className="size-10 text-success" aria-hidden />
        <h2 className="mt-4 text-lg font-semibold">{t("successTitle")}</h2>
        <p className="mt-1 max-w-sm text-sm text-muted-foreground">{t("successText")}</p>
        <Button variant="outline" className="mt-6" onClick={() => setStatus("idle")}>
          {t("sendAnother")}
        </Button>
      </div>
    );
  }

  const field = (name: keyof ContactInput) => ({
    id: `contact-${name}`,
    "aria-invalid": errors[name] ? true : undefined,
    "aria-describedby": errors[name] ? `contact-${name}-error` : undefined,
  });

  return (
    <form onSubmit={onSubmit} noValidate className="space-y-5 rounded-4xl border bg-card p-5 shadow-lift md:p-10">
      <fieldset disabled={disabled || isSubmitting} className="space-y-5">
        <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
          <div className="space-y-2">
            <Label htmlFor="contact-name">{t("name")}</Label>
            <Input {...register("name")} {...field("name")} autoComplete="name" />
            <FormError id="contact-name-error" message={errors.name?.message} />
          </div>
          <div className="space-y-2">
            <Label htmlFor="contact-email">{t("email")}</Label>
            <Input {...register("email")} {...field("email")} type="email" inputMode="email" autoComplete="email" />
            <FormError id="contact-email-error" message={errors.email?.message} />
          </div>
        </div>
        <div className="space-y-2">
          <Label htmlFor="contact-subject">{t("subject")}</Label>
          <Input {...register("subject")} {...field("subject")} />
          <FormError id="contact-subject-error" message={errors.subject?.message} />
        </div>
        <div className="space-y-2">
          <Label htmlFor="contact-message">{t("message")}</Label>
          <Textarea {...register("message")} {...field("message")} rows={6} className="min-h-36 bg-card" />
          <FormError id="contact-message-error" message={errors.message?.message} />
        </div>
        {/* Honeypot: invisible to people and to assistive tech. */}
        <div aria-hidden className="absolute -left-[9999px] h-px w-px overflow-hidden">
          <label>
            Website
            <input type="text" tabIndex={-1} autoComplete="off" {...register("website")} />
          </label>
        </div>

        {serverError && (
          <p role="alert" className="rounded-lg border border-destructive/30 bg-destructive/10 px-3 py-2 text-sm text-destructive">
            {serverError}
          </p>
        )}

        <Button type="submit" variant="glow" size="pill" className="h-12 w-full px-7 md:w-auto">
          {isSubmitting ? <Loader2 className="animate-spin" aria-hidden /> : <Send aria-hidden />}
          {isSubmitting ? t("sending") : t("submit")}
        </Button>
      </fieldset>
    </form>
  );
}
