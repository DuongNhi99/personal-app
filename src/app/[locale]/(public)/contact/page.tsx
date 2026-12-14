import { Mail } from "lucide-react";
import type { Metadata } from "next";
import { getTranslations } from "next-intl/server";
import { SocialLinks } from "@/components/common/social-links";
import { PageHeader } from "@/components/common/page-header";
import { ContactForm } from "@/components/contact/contact-form";
import type { Locale } from "@/i18n/routing";
import { getSiteSettings } from "@/lib/data/settings";
import { isSupabaseConfigured } from "@/lib/supabase/env";
import { pageMetadata } from "@/lib/seo";

export async function generateMetadata({ params }: PageProps<"/[locale]/contact">): Promise<Metadata> {
  const { locale } = (await params) as { locale: Locale };
  const t = await getTranslations({ locale, namespace: "contact" });
  return pageMetadata({ locale, title: t("title"), description: t("description"), pathFor: () => "/contact" });
}

export default async function ContactPage() {
  const [t, settings] = await Promise.all([getTranslations("contact"), getSiteSettings()]);
  const email = settings.footer.contactEmail || settings.social.email;

  return (
    <>
      <PageHeader eyebrow={t("eyebrow")} title={t("title")} description={t("description")} />
      <div className="container-page grid grid-cols-1 gap-10 lg:grid-cols-[minmax(0,1fr)_18rem]">
        <div className="min-w-0 space-y-4">
          {!isSupabaseConfigured && (
            <p role="note" className="rounded-lg border border-warning/30 bg-warning/10 px-4 py-3 text-sm">
              {t("notConnected")}
            </p>
          )}
          <ContactForm disabled={!isSupabaseConfigured} />
        </div>
        <aside className="space-y-6">
          {email && (
            <section aria-labelledby="contact-email-title" className="panel p-5">
              <h2 id="contact-email-title" className="flex items-center gap-2 text-sm font-semibold">
                <Mail className="size-4" aria-hidden />
                {t("emailTitle")}
              </h2>
              <a href={`mailto:${email}`} className="mt-2 block break-all text-sm text-primary hover:underline">
                {email}
              </a>
            </section>
          )}
          <section aria-labelledby="contact-social-title" className="panel p-5">
            <h2 id="contact-social-title" className="text-sm font-semibold">
              {t("socialTitle")}
            </h2>
            <p className="mt-1 text-sm text-muted-foreground">{t("socialText")}</p>
            <SocialLinks social={settings.social} className="mt-3 -ml-2.5" />
          </section>
          <p className="text-xs text-muted-foreground">{t("privacy")}</p>
        </aside>
      </div>
    </>
  );
}
