import { ArrowRight } from "lucide-react";
import type { ComponentProps, ReactNode } from "react";
import { Link } from "@/i18n/navigation";
import { cn } from "@/lib/utils";

/** Title block at the top of every listing and static page. */
export function PageHeader({
  eyebrow,
  title,
  description,
  children,
  className,
}: {
  eyebrow?: string;
  title: string;
  description?: string;
  children?: ReactNode;
  className?: string;
}) {
  return (
    <header className={cn("container-page pt-10 pb-8 md:pt-16 md:pb-12", className)}>
      <div className="animate-enter max-w-3xl">
        {eyebrow && <p className="text-eyebrow mb-3">{eyebrow}</p>}
        <h1 className="text-title font-semibold">{title}</h1>
        {description && <p className="mt-4 max-w-2xl text-base text-muted-foreground md:text-lg">{description}</p>}
      </div>
      {children}
    </header>
  );
}

/** Heading row for a page section, with an optional action on the right. */
export function SectionHeading({
  id,
  title,
  description,
  action,
  className,
}: {
  id: string;
  title: string;
  description?: string;
  action?: ReactNode;
  className?: string;
}) {
  return (
    <div className={cn("mb-6 flex flex-col gap-2 sm:flex-row sm:items-end sm:justify-between sm:gap-6 md:mb-8", className)}>
      <div className="min-w-0">
        <h2 id={id} className="text-section font-semibold">
          {title}
        </h2>
        {description && <p className="mt-2 max-w-xl text-sm text-muted-foreground md:text-base">{description}</p>}
      </div>
      {action && <div className="shrink-0">{action}</div>}
    </div>
  );
}

/** "See all" style text link with a nudging arrow. */
export function ArrowLink({ className, children, ...props }: ComponentProps<typeof Link>) {
  return (
    <Link
      {...props}
      className={cn(
        "group -mx-1 inline-flex min-h-11 items-center gap-1.5 rounded-md px-1 text-sm font-medium text-primary transition-colors hover:text-foreground",
        className,
      )}
    >
      {children}
      <ArrowRight className="size-4 transition-transform duration-150 group-hover:translate-x-0.5" aria-hidden />
    </Link>
  );
}
