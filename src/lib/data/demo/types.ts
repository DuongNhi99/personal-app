import type { Locale } from "@/i18n/routing";
import type { AppDevStatus, NewsKind } from "@/types/content";

export interface DemoTranslation {
  title: string;
  slug: string;
  excerpt: string;
  content: string;
  features?: string[];
  seoTitle?: string;
  seoDescription?: string;
}

export type DemoTranslations = Partial<Record<Locale, DemoTranslation>>;

interface DemoBase {
  /** Fixed UUIDs so `npm run seed` can be re-run without duplicating rows. */
  id: string;
  category: string;
  publishedAt: string;
  updatedAt?: string;
  featured?: boolean;
  tr: DemoTranslations;
}

export interface DemoApplication extends DemoBase {
  technologies: string[];
  devStatus: AppDevStatus;
  demoUrl?: string;
  githubUrl?: string;
  isInternal?: boolean;
  sortOrder?: number;
}

export interface DemoArticle extends DemoBase {
  tags: string[];
  views?: number;
}

export interface DemoNews extends DemoBase {
  kind: NewsKind;
  tags: string[];
  sourceName?: string;
  sourceUrl?: string;
}
