/**
 * Copies the bundled demo content into a Supabase project.
 *
 *   npm run seed
 *
 * Needs NEXT_PUBLIC_SUPABASE_URL and SUPABASE_SERVICE_ROLE_KEY in .env.local.
 * The service role key bypasses Row Level Security, so it is only read here,
 * on your machine. It is never imported by the app and never sent to a browser.
 *
 * Safe to re-run: rows use fixed ids and are upserted. Run the SQL migrations
 * (including 0002_seed_categories.sql) first.
 */
import { createClient } from "@supabase/supabase-js";
import { applicationDefs } from "../src/lib/data/demo/applications";
import { articleDefs } from "../src/lib/data/demo/articles";
import { newsDefs } from "../src/lib/data/demo/news";
import type { DemoTranslations } from "../src/lib/data/demo/types";
import { readingMinutes } from "../src/lib/utils/reading-time";
import type { Database } from "../src/types/database";

process.loadEnvFile?.(".env.local");

const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
const serviceKey = process.env.SUPABASE_SERVICE_ROLE_KEY;
if (!url || !serviceKey) {
  console.error("Set NEXT_PUBLIC_SUPABASE_URL and SUPABASE_SERVICE_ROLE_KEY in .env.local first.");
  process.exit(1);
}

const supabase = createClient<Database>(url, serviceKey, { auth: { persistSession: false } });
type ContentType = "application" | "article" | "news";

async function main() {
  const { data: categories, error } = await supabase.from("categories").select("id, type, slug");
  if (error) throw error;
  const categoryId = (type: ContentType, slug: string) => {
    const found = categories.find((c) => c.type === type && c.slug === slug);
    if (!found) console.warn(`  ! category ${type}/${slug} not found (run 0002_seed_categories.sql)`);
    return found?.id ?? null;
  };

  const translationRows = (type: ContentType, id: string, tr: DemoTranslations) =>
    Object.entries(tr).map(([locale, t]) => ({
      content_type: type,
      content_id: id,
      locale: locale as "vi" | "en",
      title: t!.title,
      slug: t!.slug,
      excerpt: t!.excerpt,
      content: t!.content,
      features: t!.features ?? [],
      seo_title: t!.seoTitle ?? null,
      seo_description: t!.seoDescription ?? null,
      reading_minutes: readingMinutes(t!.content),
      is_published: true,
    }));

  console.log(`Applications: ${applicationDefs.length}`);
  for (const app of applicationDefs) {
    const { error: e } = await supabase.from("applications").upsert({
      id: app.id,
      status: "published",
      is_featured: app.featured ?? false,
      category_id: categoryId("application", app.category),
      published_at: app.publishedAt,
      technologies: app.technologies,
      dev_status: app.devStatus,
      demo_url: app.demoUrl ?? null,
      github_url: app.githubUrl ?? null,
      is_internal: app.isInternal ?? false,
      sort_order: app.sortOrder ?? 0,
    });
    if (e) throw e;
    await upsertTranslations(translationRows("application", app.id, app.tr));
  }

  console.log(`Articles: ${articleDefs.length}`);
  for (const article of articleDefs) {
    const { error: e } = await supabase.from("articles").upsert({
      id: article.id,
      status: "published",
      is_featured: article.featured ?? false,
      category_id: categoryId("article", article.category),
      published_at: article.publishedAt,
      tags: article.tags,
      view_count: article.views ?? 0,
    });
    if (e) throw e;
    await upsertTranslations(translationRows("article", article.id, article.tr));
  }

  console.log(`News: ${newsDefs.length}`);
  for (const item of newsDefs) {
    const { error: e } = await supabase.from("news").upsert({
      id: item.id,
      status: "published",
      is_featured: item.featured ?? false,
      category_id: categoryId("news", item.category),
      published_at: item.publishedAt,
      kind: item.kind,
      source_name: item.sourceName ?? null,
      source_url: item.sourceUrl ?? null,
      tags: item.tags,
    });
    if (e) throw e;
    await upsertTranslations(translationRows("news", item.id, item.tr));
  }

  console.log("Done. Content tags are cached for up to 15 minutes; restart the dev server to see changes immediately.");
}

async function upsertTranslations(rows: Database["public"]["Tables"]["content_translations"]["Insert"][]) {
  if (rows.length === 0) return;
  const { error } = await supabase.from("content_translations").upsert(rows, { onConflict: "content_type,content_id,locale" });
  if (error) throw error;
}

main().catch((error) => {
  console.error(error);
  process.exit(1);
});
