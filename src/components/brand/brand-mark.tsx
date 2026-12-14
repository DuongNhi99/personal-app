import { cn } from "@/lib/utils";

/**
 * The hub mark: one centre node joined to four satellites, on the brand
 * gradient. The same drawing is rendered into the PWA icons by
 * `scripts/generate-icons.mjs`. The gradient is CSS, so the mark needs no SVG
 * ids and renders correctly however many times it appears on a page.
 */
export function BrandMark({ className }: { className?: string }) {
  return (
    <span
      aria-hidden
      className={cn(
        "relative grid size-8 shrink-0 place-items-center overflow-hidden rounded-[30%] bg-[linear-gradient(135deg,var(--color-brand-blue-soft)_0%,var(--color-brand-blue)_45%,var(--color-brand-violet)_100%)] shadow-[inset_0_1px_0_rgb(255_255_255/0.25),0_1px_2px_rgb(23_25_35/0.15)]",
        className,
      )}
    >
      <svg viewBox="0 0 24 24" className="size-[68%]" fill="none">
        <g stroke="#fff" strokeWidth="1.7" strokeLinecap="round">
          <path d="M12 12V5.6M12 12h6.4M12 12v6.4M12 12H5.6" />
        </g>
        <g fill="#fff">
          <circle cx="12" cy="5.2" r="2" />
          <circle cx="18.8" cy="12" r="2" />
          <circle cx="12" cy="18.8" r="2" />
          <circle cx="5.2" cy="12" r="2" />
          <circle cx="12" cy="12" r="3.4" />
        </g>
        <circle cx="12" cy="12" r="1.5" fill="var(--color-brand-blue)" />
      </svg>
    </span>
  );
}
