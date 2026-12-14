import { BrandMark } from "@/components/brand/brand-mark";
import { cn } from "@/lib/utils";

/** The owner's uploaded logo, or the hub brand mark. */
export function SiteLogo({ logoUrl, className }: { siteName?: string; logoUrl?: string; className?: string }) {
  if (logoUrl) {
    // eslint-disable-next-line @next/next/no-img-element -- admin-provided URL, any host
    return <img src={logoUrl} alt="" width={32} height={32} className={cn("size-8 rounded-lg object-contain", className)} />;
  }
  return <BrandMark className={className} />;
}
