import { createElement } from "react";
import {
  AppWindow,
  BookOpen,
  Bot,
  Braces,
  Code2,
  Coins,
  FlaskConical,
  Gamepad2,
  Globe,
  GraduationCap,
  Layout,
  Lightbulb,
  Lock,
  Megaphone,
  Newspaper,
  Rocket,
  Server,
  Sparkles,
  Wrench,
  Zap,
  type LucideIcon,
  type LucideProps,
} from "lucide-react";
import type { ContentType } from "@/types/content";

const BY_SLUG: Record<string, LucideIcon> = {
  productivity: Zap,
  "developer-tools": Wrench,
  "ai-tools": Bot,
  entertainment: Gamepad2,
  education: GraduationCap,
  finance: Coins,
  utilities: Wrench,
  experiments: FlaskConical,
  programming: Code2,
  "frontend-development": Layout,
  "backend-development": Server,
  "ai-machine-learning": Sparkles,
  "web-development": Globe,
  tutorials: BookOpen,
  technology: Braces,
  "personal-thoughts": Lightbulb,
  "news-updates": Megaphone,
  ai: Sparkles,
  "web-platform": Globe,
  "open-source": Code2,
  security: Lock,
  industry: Rocket,
};

const BY_TYPE: Record<ContentType, LucideIcon> = {
  application: AppWindow,
  article: BookOpen,
  news: Newspaper,
};

export function categoryIcon(slug: string | undefined, type: ContentType): LucideIcon {
  return (slug && BY_SLUG[slug]) || BY_TYPE[type];
}

/** Renders the icon for a category (or the content type when there's none). */
export function CategoryIcon({ slug, type, ...props }: { slug: string | undefined; type: ContentType } & LucideProps) {
  return createElement(categoryIcon(slug, type), props);
}
