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
}: {
  href: string;
  children: ReactNode;
  className?: string;
  size?: "sm" | "default" | "lg";
}) {
  const external = isExternalUrl(href);
  return (
    <Button
      size={size}
      className={className}
      nativeButton={false}
      render={<a href={href} target={external ? "_blank" : undefined} rel={external ? "noopener noreferrer" : undefined} />}
    >
      {children}
    </Button>
  );
}
