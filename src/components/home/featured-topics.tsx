import { ArrowUpRight, BookOpen, Code2, Layout, Rocket, Sparkles, Zap } from "lucide-react";
import { getTranslations } from "next-intl/server";
import { Link } from "@/i18n/navigation";
import { FEATURED_TOPICS } from "@/constants/content";
import { SectionHeading } from "@/components/common/page-header";
import { cn } from "@/lib/utils";

const ICONS = { code: Code2, layout: Layout, sparkles: Sparkles, rocket: Rocket, zap: Zap, book: BookOpen };
const TINT = ["text-brand-blue", "text-brand-violet", "text-brand-cyan"];

/** Shortcuts into filtered listings. Stacks in one column beside the news feed on desktop. */
export async function FeaturedTopics({ className }: { className?: string }) {
  const t = await getTranslations("home.topics");
  return (
    <section aria-labelledby="topics-title" className={className}>
      <SectionHeading id="topics-title" title={t("title")} description={t("description")} />
      <ul className="grid grid-cols-1 gap-2 sm:grid-cols-2 lg:grid-cols-1">
        {FEATURED_TOPICS.map((topic, index) => {
          const Icon = ICONS[topic.icon];
          return (
            <li key={topic.key}>
              <Link
                href={topic.href}
                className="group flex min-h-16 items-center gap-3.5 rounded-xl border bg-card px-3.5 py-3 transition-[border-color,box-shadow] duration-200 hover:border-foreground/15 hover:shadow-lift"
              >
                <span className={cn("grid size-10 shrink-0 place-items-center rounded-lg bg-surface-2", TINT[index % TINT.length])}>
                  <Icon className="size-[1.15rem]" aria-hidden />
                </span>
                <span className="min-w-0 flex-1">
                  <span className="block text-sm font-semibold">{t(`items.${topic.key}.title`)}</span>
                  <span className="mt-0.5 block truncate text-xs text-muted-foreground">{t(`items.${topic.key}.description`)}</span>
                </span>
                <ArrowUpRight
                  className="size-4 shrink-0 text-muted-foreground/60 transition-transform duration-150 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:text-foreground"
                  aria-hidden
                />
              </Link>
            </li>
          );
        })}
      </ul>
    </section>
  );
}
