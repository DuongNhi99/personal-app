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
        <Link href={contentPath(type, previous.slug)} rel="prev" className="group rounded-3xl border bg-card p-5 transition-colors hover:border-foreground/40 md:p-6">
          <span className="text-kicker flex items-center gap-1.5 text-[0.65rem] text-muted-foreground">
            <ArrowLeft className="size-3.5" aria-hidden /> {t("older")}
          </span>
          <span className="mt-2 block font-display text-lg leading-snug font-bold tracking-tight transition-colors group-hover:text-primary">{previous.title}</span>
        </Link>
      ) : (
        <span className="hidden sm:block" />
      )}
      {next && (
        <Link href={contentPath(type, next.slug)} rel="next" className="group rounded-3xl border bg-card p-5 text-right transition-colors hover:border-foreground/40 md:p-6">
          <span className="text-kicker flex items-center justify-end gap-1.5 text-[0.65rem] text-muted-foreground">
            {t("newer")} <ArrowRight className="size-3.5" aria-hidden />
          </span>
          <span className="mt-2 block font-display text-lg leading-snug font-bold tracking-tight transition-colors group-hover:text-primary">{next.title}</span>
        </Link>
      )}
    </nav>
  );
}
