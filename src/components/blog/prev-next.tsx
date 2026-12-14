import { ArrowLeft, ArrowRight } from "lucide-react";
import { getTranslations } from "next-intl/server";
import { Link } from "@/i18n/navigation";
import type { ContentType } from "@/types/content";
import { contentPath } from "@/lib/utils/url";

type Neighbour = { slug: string; title: string } | null;

export async function PrevNext({ type, previous, next }: { type: ContentType; previous: Neighbour; next: Neighbour }) {
  if (!previous && !next) return null;
  const t = await getTranslations("common.pagination");
  return (
    <nav aria-label={t("adjacent")} className="grid grid-cols-1 gap-3 sm:grid-cols-2">
      {previous ? (
        <Link href={contentPath(type, previous.slug)} rel="prev" className="group panel lift p-4 md:p-5">
          <span className="flex items-center gap-1 text-xs text-muted-foreground">
            <ArrowLeft className="size-3.5" aria-hidden /> {t("older")}
          </span>
          <span className="mt-1.5 block text-sm font-semibold leading-snug transition-colors group-hover:text-primary">{previous.title}</span>
        </Link>
      ) : (
        <span className="hidden sm:block" />
      )}
      {next && (
        <Link href={contentPath(type, next.slug)} rel="next" className="group panel lift p-4 text-right md:p-5">
          <span className="flex items-center justify-end gap-1 text-xs text-muted-foreground">
            {t("newer")} <ArrowRight className="size-3.5" aria-hidden />
          </span>
          <span className="mt-1.5 block text-sm font-semibold leading-snug transition-colors group-hover:text-primary">{next.title}</span>
        </Link>
      )}
    </nav>
  );
}
