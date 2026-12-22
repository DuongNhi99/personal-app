import Image from "next/image";
import { cn } from "@/lib/utils";
import { toneClass } from "@/lib/tone";

/**
 * The app's uploaded icon, or a dimensional tile in its colour identity with
 * its initial: gradient body, a lit top edge and a soft tone-coloured shadow.
 * `seed` should be the same one its artwork uses (the app id), so icon and
 * cover always match.
 */
export function AppIcon({ name, src, seed, className }: { name: string; src: string | null; seed?: string; className?: string }) {
  if (src) {
    return (
      <span className={cn("relative block size-12 shrink-0 overflow-hidden rounded-[28%] border bg-card shadow-lift", className)}>
        <Image src={src} alt="" fill sizes="96px" className="object-cover" unoptimized={src.endsWith(".svg")} />
      </span>
    );
  }
  return (
    <span
      aria-hidden
      className={cn(
        "grid size-12 shrink-0 place-items-center rounded-[28%] font-display text-xl font-extrabold tracking-tight text-tone-ink",
        toneClass(seed ?? name),
        className,
      )}
      style={{
        backgroundImage:
          "radial-gradient(120% 90% at 20% 0%, color-mix(in oklab, var(--tone-3) 70%, transparent), transparent 60%), linear-gradient(150deg, var(--tone), var(--tone-2))",
        boxShadow:
          "inset 0 1px 0 rgb(255 255 255 / 0.45), inset 0 -3px 6px rgb(10 12 30 / 0.18), 0 10px 22px -10px color-mix(in oklab, var(--tone) 80%, transparent)",
      }}
    >
      {name.trim().charAt(0).toUpperCase()}
    </span>
  );
}
