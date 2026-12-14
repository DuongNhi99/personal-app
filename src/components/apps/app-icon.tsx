import Image from "next/image";
import { TINTS } from "@/components/illustrations/iso-block";
import { hashString } from "@/lib/utils/format";
import { cn } from "@/lib/utils";

/** The app's uploaded icon, or a soft gradient tile with its initial. */
export function AppIcon({ name, src, className }: { name: string; src: string | null; className?: string }) {
  if (src) {
    return (
      <span className={cn("relative block size-12 shrink-0 overflow-hidden rounded-xl border bg-card shadow-soft", className)}>
        <Image src={src} alt="" fill sizes="64px" className="object-cover" unoptimized={src.endsWith(".svg")} />
      </span>
    );
  }
  const tint = TINTS[hashString(name) % TINTS.length];
  return (
    <span
      aria-hidden
      className={cn(
        "grid size-12 shrink-0 place-items-center rounded-xl text-lg font-semibold text-white shadow-[inset_0_1px_0_rgb(255_255_255/0.3),0_1px_2px_rgb(23_25_35/0.12)]",
        className,
      )}
      style={{ backgroundImage: `linear-gradient(140deg, var(--art-${tint}-1), var(--art-${tint}-2))` }}
    >
      {name.trim().charAt(0).toUpperCase()}
    </span>
  );
}
