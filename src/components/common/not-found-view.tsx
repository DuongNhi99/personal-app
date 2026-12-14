import { Compass } from "lucide-react";
import { IsoBlock } from "@/components/illustrations/iso-block";
import { getTranslations } from "next-intl/server";
import { Button } from "@/components/ui/button";
import { Link } from "@/i18n/navigation";

export async function NotFoundView() {
  const t = await getTranslations("errors.notFound");
  const tn = await getTranslations("navigation");
  return (
    <div className="container-page flex flex-col items-center py-20 text-center md:py-28">
      <IsoBlock icon={Compass} tint="violet" className="w-32 md:w-40" />
      <p className="mt-4 font-mono text-sm font-medium text-primary">404</p>
      <h1 className="text-title mt-2 font-semibold">{t("title")}</h1>
      <p className="mt-3 max-w-md text-muted-foreground">{t("description")}</p>
      <div className="mt-8 flex flex-col gap-2 xs:flex-row">
        <Button render={<Link href="/" />} nativeButton={false}>
          {t("home")}
        </Button>
        <Button variant="outline" render={<Link href="/blog" />} nativeButton={false}>
          {tn("blog")}
        </Button>
        <Button variant="outline" render={<Link href="/apps" />} nativeButton={false}>
          {tn("apps")}
        </Button>
      </div>
    </div>
  );
}
