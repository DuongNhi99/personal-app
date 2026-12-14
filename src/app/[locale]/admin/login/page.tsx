import type { Metadata } from "next";
import { getTranslations } from "next-intl/server";
import { Suspense } from "react";
import { LoginForm } from "@/components/admin/login-form";
import { SiteLogo } from "@/components/layout/site-logo";
import { Link } from "@/i18n/navigation";
import type { Locale } from "@/i18n/routing";
import { getSiteSettings } from "@/lib/data/settings";
import { isSupabaseConfigured } from "@/lib/supabase/env";

export async function generateMetadata({ params }: PageProps<"/[locale]/admin/login">): Promise<Metadata> {
  const { locale } = (await params) as { locale: Locale };
  const t = await getTranslations({ locale, namespace: "admin.login" });
  return { title: t("title") };
}

export default async function LoginPage({ searchParams }: PageProps<"/[locale]/admin/login">) {
  const [t, settings] = await Promise.all([getTranslations("admin.login"), getSiteSettings()]);

  return (
    <main className="flex min-h-dvh items-center justify-center px-4 py-10 pb-safe">
      <div className="w-full max-w-sm">
        <Link href="/" className="mx-auto mb-8 flex w-fit items-center gap-2 font-semibold">
          <SiteLogo siteName={settings.general.siteName} logoUrl={settings.general.logoUrl} />
          {settings.general.siteName}
        </Link>
        <div className="panel rounded-2xl p-6 shadow-lift sm:p-8">
          <h1 className="text-xl font-semibold">{t("title")}</h1>
          <p className="mt-1 text-sm text-muted-foreground">{t("description")}</p>

          {isSupabaseConfigured ? (
            <Suspense fallback={<div className="mt-6 h-56" aria-hidden />}>
              <LoginForm searchParams={searchParams} />
            </Suspense>
          ) : (
            <div role="note" className="mt-6 space-y-3 rounded-lg border border-warning/30 bg-warning/10 p-4 text-sm">
              <p className="font-medium">{t("notConfigured.title")}</p>
              <ol className="list-decimal space-y-1 pl-4 text-muted-foreground">
                <li>{t("notConfigured.step1")}</li>
                <li>{t("notConfigured.step2")}</li>
                <li>{t("notConfigured.step3")}</li>
                <li>{t("notConfigured.step4")}</li>
              </ol>
            </div>
          )}
        </div>
        <p className="mt-6 text-center text-sm">
          <Link href="/" className="text-muted-foreground hover:text-foreground">
            ← {t("backToSite")}
          </Link>
        </p>
      </div>
    </main>
  );
}
