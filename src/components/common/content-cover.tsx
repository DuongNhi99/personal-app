import Image from "next/image";
import { IsoBlock, TINTS } from "@/components/illustrations/iso-block";
import type { ContentType } from "@/types/content";
import { hashString } from "@/lib/utils/format";
import { cn } from "@/lib/utils";
import { categoryIcon } from "./category-icon";

interface ContentCoverProps {
  src: string | null;
  alt: string;
  seed: string;
  type: ContentType;
  categorySlug?: string;
  className?: string;
  /** Above-the-fold image: load eagerly with high fetch priority. */
  priority?: boolean;
  sizes?: string;
}

/**
 * Cover image with a fixed aspect ratio (no layout shift). Without an upload
 * it draws a quiet, deterministic soft-3D placeholder from the category
 * instead of a broken image or a stock photo.
 */
export function ContentCover({ src, alt, seed, type, categorySlug, className, priority, sizes }: ContentCoverProps) {
  if (src) {
    return (
      <div className={cn("relative aspect-[16/10] overflow-hidden bg-surface-2", className)}>
        <Image
          src={src}
          alt={alt}
          fill
          {...(priority ? { loading: "eager" as const, fetchPriority: "high" as const } : {})}
          sizes={sizes ?? "(min-width: 1024px) 33vw, (min-width: 744px) 50vw, 100vw"}
          className="object-cover"
          unoptimized={src.endsWith(".svg")}
        />
      </div>
    );
  }

  const tint = TINTS[hashString(seed) % TINTS.length];
  return (
    <div
      aria-hidden
      className={cn("relative grid aspect-[16/10] place-items-center overflow-hidden bg-surface-2", className)}
      style={{
        backgroundImage: `radial-gradient(120% 90% at 50% 100%, color-mix(in oklab, var(--art-${tint}-1) 26%, transparent), transparent 70%), radial-gradient(color-mix(in oklab, var(--art-${tint}-2) 14%, transparent) 1px, transparent 1px)`,
        backgroundSize: "100% 100%, 16px 16px",
      }}
    >
      <IsoBlock icon={categoryIcon(categorySlug, type)} tint={tint} className="w-[34%] max-w-36 min-w-10" />
    </div>
  );
}
