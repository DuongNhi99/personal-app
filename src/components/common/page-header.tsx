import { ArrowRight } from "lucide-react";
import type { ComponentProps, ReactNode } from "react";
import { StageLights } from "@/components/artwork/stage-lights";
import { Link } from "@/i18n/navigation";
import { cn } from "@/lib/utils";

/**
 * Title block at the top of listing and static pages, in two treatments:
 * - `stage`    — a lit night band with an oversized title (apps, about, contact);
 *                `aside` holds artwork or figures on the right;
 * - `masthead` — a magazine masthead on paper: a ruled top line with the
 *                section number and `meta`, then a giant title (blog, news).
 */
export function PageHeader({
  eyebrow,
  title,
  description,
  children,
  className,
  variant = "masthead",
  index,
  meta,
  aside,
}: {
  eyebrow?: string;
  title: ReactNode;
  description?: string;
  children?: ReactNode;
  className?: string;
  variant?: "stage" | "masthead";
  /** Section number, e.g. "02". */
  index?: string;
  meta?: ReactNode;
  aside?: ReactNode;
}) {
  if (variant === "stage") {
    return (
      <header className={cn("stage dark relative isolate overflow-hidden", className)}>
        <StageLights />
        <div className="container-page grid items-end gap-10 pt-14 pb-14 md:pt-24 md:pb-20 lg:grid-cols-[minmax(0,1fr)_auto] lg:gap-16 lg:pt-28 lg:pb-24">
          <div className="animate-enter min-w-0 max-w-4xl">
            {(eyebrow || index) && (
              <p className="text-kicker flex items-center gap-3 text-brand-cyan">
                {index && <span>{index}</span>}
                {index && eyebrow && <span aria-hidden className="h-px w-8 bg-current" />}
                {eyebrow && <span>{eyebrow}</span>}
              </p>
            )}
            <h1 className="text-display mt-5 md:mt-7">{title}</h1>
            {description && <p className="mt-6 max-w-xl text-base leading-relaxed text-muted-foreground md:mt-8 md:text-lg">{description}</p>}
            {children}
          </div>
          {aside && <div className="animate-enter [--enter-delay:150ms]">{aside}</div>}
        </div>
      </header>
    );
  }

  return (
    <header className={cn("container-page pt-10 pb-10 md:pt-16 md:pb-14", className)}>
      <div className="text-kicker flex items-center justify-between gap-4 border-b-2 border-foreground pb-3 text-[0.7rem]">
        <span className="flex items-center gap-3">
          {index && <span className="text-primary">{index}</span>}
          {eyebrow}
        </span>
        {meta && <span className="text-muted-foreground">{meta}</span>}
      </div>
      <div className="animate-enter">
        <h1 className="text-mega mt-6 md:mt-10">{title}</h1>
        {description && <p className="mt-6 max-w-2xl text-base leading-relaxed text-muted-foreground md:mt-8 md:text-xl md:leading-relaxed">{description}</p>}
      </div>
      {children}
    </header>
  );
}

/**
 * Heading for a page section: a numbered rule, then an oversized title with
 * the description and "view all" action beside it on wide screens (under it
 * on phones, still close to the title).
 */
export function SectionHeading({
  id,
  title,
  description,
  action,
  index,
  kicker,
  className,
}: {
  id: string;
  title: ReactNode;
  description?: string;
  action?: ReactNode;
  index?: number;
  kicker?: string;
  className?: string;
}) {
  return (
    <div className={cn("mb-10 md:mb-14 lg:mb-16", className)}>
      {(index !== undefined || kicker) && (
        <p className="text-kicker flex items-center gap-4 text-muted-foreground" aria-hidden>
          {index !== undefined && <span className="text-foreground tabular-nums">{String(index).padStart(2, "0")}</span>}
          <span className="h-px flex-1 bg-border" />
          {kicker && <span>{kicker}</span>}
        </p>
      )}
      <div className="mt-6 flex flex-col gap-5 md:mt-8 md:flex-row md:items-end md:justify-between md:gap-12">
        <h2 id={id} className="text-section max-w-3xl">
          {title}
        </h2>
        {(description || action) && (
          <div className="flex flex-col gap-4 md:max-w-xs md:shrink-0 md:items-end md:text-right">
            {description && <p className="text-[0.9375rem] leading-relaxed text-muted-foreground">{description}</p>}
            {action}
          </div>
        )}
      </div>
    </div>
  );
}

/** "See all" link: label plus an arrow disc that fills on hover. */
export function ArrowLink({ className, children, ...props }: ComponentProps<typeof Link>) {
  return (
    <Link
      {...props}
      className={cn(
        "group inline-flex min-h-11 items-center gap-3 rounded-full text-[0.9375rem] font-semibold whitespace-nowrap text-foreground",
        className,
      )}
    >
      {children}
      <span className="grid size-10 place-items-center rounded-full border border-foreground/20 transition-[background-color,border-color,color] duration-300 group-hover:border-primary-solid group-hover:bg-primary-solid group-hover:text-white">
        <ArrowRight className="size-4 transition-transform duration-300 group-hover:-rotate-45" aria-hidden />
      </span>
    </Link>
  );
}
