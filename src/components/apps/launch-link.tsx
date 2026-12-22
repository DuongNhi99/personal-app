import type { ReactNode } from "react";
import { Button } from "@/components/ui/button";
import { isExternalUrl } from "@/lib/utils/url";

/**
 * Opens an app: external URLs in a new tab, internal ones (a path on this
 * site) in place. Internal paths are absolute, e.g. "/" or "/vi/tools/x".
 */
export function LaunchLink({
  href,
  children,
  className,
  size = "default",
  variant = "default",
  label,
}: {
  href: string;
  children: ReactNode;
  className?: string;
  size?: "sm" | "default" | "lg" | "pill" | "xl";
  variant?: "default" | "light" | "glow" | "glass" | "outline";
  /** Accessible name when the visible text alone is ambiguous (e.g. several "Open" buttons). */
  label?: string;
}) {
  const external = isExternalUrl(href);
  return (
    <Button
      size={size}
      variant={variant}
      className={className}
      nativeButton={false}
      aria-label={label}
      render={<a href={href} target={external ? "_blank" : undefined} rel={external ? "noopener noreferrer" : undefined} />}
    >
      {children}
    </Button>
  );
}
