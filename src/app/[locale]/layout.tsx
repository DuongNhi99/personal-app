import type { Metadata, Viewport } from "next";
import { Bricolage_Grotesque, Inter, JetBrains_Mono } from "next/font/google";
import { notFound } from "next/navigation";
import { hasLocale, NextIntlClientProvider } from "next-intl";
import { getTranslations } from "next-intl/server";
import { routing, type Locale } from "@/i18n/routing";
import { Providers } from "@/components/layout/providers";
import { PwaProvider } from "@/components/pwa/pwa-provider";
import { getSiteSettings } from "@/lib/data/settings";
import { siteOrigin } from "@/config/site";
import { localeAlternates } from "@/lib/seo";
import "../globals.css";

const inter = Inter({
  subsets: ["latin", "vietnamese"],
  variable: "--font-inter",
  display: "swap",
});

// Display face: oversized headlines. Variable, with the optical-size axis so
// huge sizes get tighter, sharper letterforms. Has Vietnamese glyphs.
const bricolage = Bricolage_Grotesque({
  subsets: ["latin", "vietnamese"],
  variable: "--font-bricolage",
  axes: ["opsz"],
  display: "swap",
});

const jetbrains = JetBrains_Mono({
  subsets: ["latin", "vietnamese"],
  variable: "--font-jetbrains",
  display: "swap",
});

export function generateStaticParams() {
  return routing.locales.map((locale) => ({ locale }));
}

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: "#101326" },
    { media: "(prefers-color-scheme: dark)", color: "#101326" },
  ],
};

export async function generateMetadata({ params }: LayoutProps<"/[locale]">): Promise<Metadata> {
  const { locale } = (await params) as { locale: Locale };
  const settings = await getSiteSettings();
  const t = await getTranslations({ locale, namespace: "pwa" });
  const siteName = settings.general.siteName;

  return {
    metadataBase: new URL(siteOrigin()),
    title: { default: settings.seo.title[locale], template: `%s · ${siteName}` },
    description: settings.seo.description[locale],
    applicationName: siteName,
    authors: [{ name: settings.profile.fullName }],
    creator: settings.profile.fullName,
    alternates: localeAlternates(locale, () => "/"),
    openGraph: {
      type: "website",
      siteName,
      locale: locale === "vi" ? "vi_VN" : "en_US",
      alternateLocale: locale === "vi" ? ["en_US"] : ["vi_VN"],
      images: settings.seo.ogImageUrl ? [settings.seo.ogImageUrl] : undefined,
    },
    twitter: {
      card: "summary_large_image",
      site: settings.seo.twitterHandle || undefined,
      creator: settings.seo.twitterHandle || undefined,
    },
    appleWebApp: { capable: true, title: t("shortName"), statusBarStyle: "default" },
    formatDetection: { telephone: false },
    icons: settings.general.faviconUrl
      ? { icon: settings.general.faviconUrl, apple: "/icons/apple-touch-icon.png" }
      : {
          icon: [
            { url: "/icons/favicon.svg", type: "image/svg+xml" },
            { url: "/icons/icon-192.png", sizes: "192x192", type: "image/png" },
          ],
          apple: "/icons/apple-touch-icon.png",
        },
  };
}

export default async function LocaleLayout({ children, params }: LayoutProps<"/[locale]">) {
  const { locale } = await params;
  if (!hasLocale(routing.locales, locale)) notFound();

  return (
    <html lang={locale} suppressHydrationWarning className={`${inter.variable} ${bricolage.variable} ${jetbrains.variable}`}>
      <body className="min-h-dvh">
        <NextIntlClientProvider>
          <Providers>
            {children}
            <PwaProvider locale={locale} />
          </Providers>
        </NextIntlClientProvider>
      </body>
    </html>
  );
}
