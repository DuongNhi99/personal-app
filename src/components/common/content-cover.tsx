import Image from "next/image";
import { AppArtwork } from "@/components/artwork/app-artwork";
import { EditorialArt } from "@/components/artwork/editorial-art";
import type { ContentType } from "@/types/content";
import { cn } from "@/lib/utils";
import { toneClass } from "@/lib/tone";

interface ContentCoverProps {
  src: string | null;
  alt: string;
  seed: string;
  type: ContentType;
  categorySlug?: string;
  /** The item's name: the app artwork sets it as a typographic layer. */
  name?: string;
  className?: string;
  /** Above-the-fold image: load eagerly with high fetch priority. */
  priority?: boolean;
  sizes?: string;
  /** Small thumbnail: drop the artwork's finer layers. */
  quiet?: boolean;
  /** @deprecated Every placeholder is now generated artwork. */
  art?: boolean;
}

/**
 * Cover image with a fixed aspect ratio (no layout shift). Without an upload
 * it draws generated artwork in the item's colour identity: a 3D product
 * scene for apps, a 2D editorial composition for articles and news.
 */
export function ContentCover({ src, alt, seed, type, categorySlug, name, className, priority, sizes, quiet }: ContentCoverProps) {
  if (src) {
    return (
      <div className={cn("relative aspect-[16/10] overflow-hidden bg-surface-2", toneClass(seed), className)}>
        <Image
          src={src}
          alt={alt}
          fill
          {...(priority ? { loading: "eager" as const, fetchPriority: "high" as const } : {})}
          sizes={sizes ?? "(min-width: 1024px) 33vw, (min-width: 744px) 50vw, 100vw"}
          className="object-cover transition-transform duration-700 ease-(--ease-soft) group-hover:scale-[1.04]"
          unoptimized={src.endsWith(".svg")}
        />
      </div>
    );
  }

  if (type === "application") {
    return <AppArtwork seed={seed} name={name ?? ""} categorySlug={categorySlug} quiet={quiet || !name} className={cn("aspect-[16/10]", className)} />;
  }
  return <EditorialArt seed={seed} type={type} categorySlug={categorySlug} className={cn("aspect-[16/10]", className)} />;
}
