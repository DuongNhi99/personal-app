/**
 * Hand-maintained mirror of supabase/migrations. Keep it in step with the SQL,
 * or regenerate with `npx supabase gen types typescript` once a project is
 * linked and replace this file.
 */

export type Json = string | number | boolean | null | { [key: string]: Json | undefined } | Json[];

type Timestamps = { created_at: string; updated_at: string };

type Table<Row, Required extends keyof Row = never> = {
  Row: Row;
  Insert: Partial<Row> & Pick<Row, Required>;
  Update: Partial<Row>;
  Relationships: [];
};

export type ProfileRow = Timestamps & {
  id: string;
  full_name: string | null;
  username: string | null;
  avatar_url: string | null;
  bio: string | null;
  profession: string | null;
  email: string | null;
  social_links: Json;
  role: "user" | "admin";
};

export type CategoryRow = {
  id: string;
  type: "application" | "article" | "news";
  slug: string;
  name_vi: string;
  name_en: string;
  description_vi: string | null;
  description_en: string | null;
  sort_order: number;
  created_at: string;
};

export type PublishStatus = "draft" | "published" | "archived";

export type ApplicationRow = Timestamps & {
  id: string;
  icon_url: string | null;
  cover_url: string | null;
  demo_url: string | null;
  github_url: string | null;
  is_internal: boolean;
  category_id: string | null;
  technologies: string[];
  dev_status: "production" | "development" | "experimental" | "archived";
  status: PublishStatus;
  is_featured: boolean;
  sort_order: number;
  published_at: string | null;
};

export type ArticleRow = Timestamps & {
  id: string;
  cover_url: string | null;
  category_id: string | null;
  tags: string[];
  status: PublishStatus;
  is_featured: boolean;
  view_count: number;
  author_id: string | null;
  published_at: string | null;
};

export type NewsRow = Timestamps & {
  id: string;
  cover_url: string | null;
  kind: "original" | "curated" | "analysis";
  source_name: string | null;
  source_url: string | null;
  category_id: string | null;
  tags: string[];
  status: PublishStatus;
  is_featured: boolean;
  published_at: string | null;
};

export type TranslationRow = Timestamps & {
  id: string;
  content_type: "application" | "article" | "news";
  content_id: string;
  locale: "vi" | "en";
  title: string;
  slug: string | null;
  excerpt: string | null;
  content: string | null;
  features: string[];
  seo_title: string | null;
  seo_description: string | null;
  cover_url: string | null;
  reading_minutes: number;
  is_published: boolean;
};

export type ContactMessageRow = {
  id: string;
  name: string;
  email: string;
  subject: string;
  message: string;
  locale: "vi" | "en";
  status: "new" | "read" | "archived";
  created_at: string;
};

export type SiteSettingRow = {
  id: string;
  key: string;
  value: Json;
  updated_at: string;
};

export type Database = {
  public: {
    Tables: {
      profiles: Table<ProfileRow, "id">;
      categories: Table<CategoryRow, "type" | "slug" | "name_vi" | "name_en">;
      applications: Table<ApplicationRow>;
      articles: Table<ArticleRow>;
      news: Table<NewsRow>;
      content_translations: Table<TranslationRow, "content_type" | "content_id" | "locale">;
      contact_messages: Table<ContactMessageRow, "name" | "email" | "subject" | "message">;
      site_settings: Table<SiteSettingRow, "key">;
    };
    Views: Record<string, never>;
    Functions: {
      is_admin: { Args: Record<string, never>; Returns: boolean };
      increment_article_views: { Args: { p_article_id: string }; Returns: undefined };
      is_content_public: { Args: { p_type: string; p_id: string }; Returns: boolean };
    };
    Enums: Record<string, never>;
    CompositeTypes: Record<string, never>;
  };
};
