import { Fragment } from "react";
import { cn } from "@/lib/utils";

/**
 * A tilted band of skills scrolling sideways between two sections: a bold 2D
 * graphic accent that still says something. The first copy is the real list;
 * the second only completes the loop and is hidden from assistive tech.
 * Under reduced motion the band stands still.
 */
export function SkillTape({ items, label, className }: { items: string[]; label: string; className?: string }) {
  if (items.length === 0) return null;
  const row = (hidden: boolean) => (
    <ul aria-hidden={hidden || undefined} aria-label={hidden ? undefined : label} className="flex shrink-0 items-center">
      {items.map((item) => (
        <Fragment key={item}>
          <li className="px-5 md:px-8">{item}</li>
          <li aria-hidden className="text-[0.6em]">
            ✦
          </li>
        </Fragment>
      ))}
    </ul>
  );

  return (
    <div className={cn("relative z-10 overflow-hidden py-5 md:py-8", className)}>
      <div className="-mx-[5%] flex w-[110%] -rotate-2 overflow-hidden bg-brand-orange py-3 font-display text-2xl font-bold tracking-tight whitespace-nowrap text-ink shadow-[0_20px_40px_-20px_rgb(255_120_73/0.7)] md:py-4 md:text-4xl">
        <div className="flex animate-[marquee_38s_linear_infinite] hover:[animation-play-state:paused]">
          {row(false)}
          {row(true)}
        </div>
      </div>
    </div>
  );
}
