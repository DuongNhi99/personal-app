import { Mail } from "lucide-react";
import { FacebookIcon, GithubIcon, LinkedinIcon, XIcon } from "./brand-icons";
import { getTranslations } from "next-intl/server";
import type { SiteSettings } from "@/lib/validations/settings";
import { cn } from "@/lib/utils";

const ICONS = { github: GithubIcon, linkedin: LinkedinIcon, facebook: FacebookIcon, x: XIcon, email: Mail } as const;
type Network = keyof typeof ICONS;

/** Only networks with a configured URL are shown; nothing renders as a dead link. */
export async function SocialLinks({
  social,
  className,
  size = "md",
}: {
  social: SiteSettings["social"];
  className?: string;
  size?: "sm" | "md";
}) {
  const t = await getTranslations("common.social");
  const entries = (Object.keys(ICONS) as Network[]).filter((network) => social[network]);
  if (entries.length === 0) return null;

  return (
    <ul className={cn("flex flex-wrap items-center gap-1", className)}>
      {entries.map((network) => {
        const Icon = ICONS[network];
        const value = social[network];
        const href = network === "email" ? `mailto:${value}` : value;
        return (
          <li key={network}>
            <a
              href={href}
              target={network === "email" ? undefined : "_blank"}
              rel={network === "email" ? undefined : "noopener noreferrer me"}
              aria-label={t(network)}
              className={cn(
                "grid place-items-center rounded-md text-muted-foreground transition-colors hover:bg-surface-2 hover:text-foreground",
                size === "sm" ? "size-9 pointer-coarse:size-11" : "size-11",
              )}
            >
              <Icon className="size-[1.15rem]" aria-hidden />
            </a>
          </li>
        );
      })}
    </ul>
  );
}
