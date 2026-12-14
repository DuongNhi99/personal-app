/**
 * Runs both migrations against an in-process Postgres (PGlite) with minimal
 * stand-ins for Supabase's `auth` and `storage` schemas, then checks the Row
 * Level Security rules and constraints as the anon, authenticated and admin
 * roles. It also inserts all bundled demo content, as `npm run seed` would.
 *
 *   npm run test:db
 *
 * PGlite is real Postgres compiled to WebAssembly, so syntax, triggers,
 * constraints and policies behave as they do on Supabase. What it can't cover:
 * Supabase Auth itself (JWT issuing) and the Storage API.
 */
import { PGlite } from "@electric-sql/pglite";
import { pgcrypto } from "@electric-sql/pglite/contrib/pgcrypto";
import { readFileSync } from "node:fs";
import { applicationDefs } from "../../src/lib/data/demo/applications";
import { articleDefs } from "../../src/lib/data/demo/articles";
import { newsDefs } from "../../src/lib/data/demo/news";
import { readingMinutes } from "../../src/lib/utils/reading-time";

const SUPABASE_STUBS = `
  create role anon nologin;
  create role authenticated nologin;
  create role service_role nologin bypassrls;

  create schema auth;
  create table auth.users (
    id uuid primary key default gen_random_uuid(),
    email text,
    raw_user_meta_data jsonb not null default '{}'::jsonb
  );
  create function auth.uid() returns uuid language sql stable as $$
    select nullif(current_setting('request.jwt.claim.sub', true), '')::uuid
  $$;
  grant usage on schema auth to anon, authenticated;
  grant execute on function auth.uid() to anon, authenticated;

  create schema storage;
  create table storage.buckets (
    id text primary key, name text not null, public boolean,
    file_size_limit bigint, allowed_mime_types text[]
  );
  create table storage.objects (
    id uuid primary key default gen_random_uuid(),
    bucket_id text references storage.buckets (id), name text not null
  );
  alter table storage.objects enable row level security;
  grant usage on schema storage to anon, authenticated;
  grant select, insert, update, delete on storage.objects to anon, authenticated;
`;

const db = new PGlite({ extensions: { pgcrypto } });
let failures = 0;
let passes = 0;

function check(name: string, ok: boolean, detail = "") {
  if (ok) passes++;
  else failures++;
  console.log(`${ok ? "  ok  " : "  FAIL"} ${name}${!ok && detail ? ` — ${detail}` : ""}`);
}

/** Runs `fn` as a database role, optionally as a signed-in user. */
async function as<T>(role: "anon" | "authenticated" | "postgres", userId: string | null, fn: () => Promise<T>): Promise<T> {
  await db.exec(`reset role; select set_config('request.jwt.claim.sub', '${userId ?? ""}', false);`);
  if (role !== "postgres") await db.exec(`set role ${role}`);
  try {
    return await fn();
  } finally {
    await db.exec("reset role");
  }
}

async function rejects(sql: string, params: unknown[] = []): Promise<string | null> {
  try {
    await db.query(sql, params);
    return null;
  } catch (error) {
    return (error as Error).message;
  }
}

/** A write is blocked when it is refused outright (no privilege) or touches no rows (RLS). */
async function cannotWrite(sql: string, params: unknown[] = []): Promise<boolean> {
  try {
    return (await db.query(sql, params)).affectedRows === 0;
  } catch {
    return true;
  }
}

const count = async (sql: string, params: unknown[] = []) =>
  Number(((await db.query<{ n: string | number }>(`select count(*) as n from (${sql}) q`, params)).rows[0]!.n));

async function main() {
  console.log("Migrations");
  await db.exec(SUPABASE_STUBS);
  for (const file of ["0001_schema.sql", "0002_seed_categories.sql"]) {
    const sql = readFileSync(new URL(`../migrations/${file}`, import.meta.url), "utf8");
    const error = await db.exec(sql).then(() => null, (e: Error) => e.message);
    check(`${file} runs`, error === null, error ?? "");
    if (error) return;
  }

  // Users: one admin, one ordinary signed-in user.
  const admin = (await db.query<{ id: string }>(`insert into auth.users (email) values ('owner@example.com') returning id`)).rows[0]!.id;
  const user = (await db.query<{ id: string }>(`insert into auth.users (email) values ('someone@example.com') returning id`)).rows[0]!.id;
  check("new auth user gets a profile", (await count(`select 1 from public.profiles`)) === 2);
  await db.query(`update public.profiles set role = 'admin' where id = $1`, [admin]);

  console.log("Seed: every demo item satisfies the constraints");
  const category = async (type: string, slug: string) =>
    (await db.query<{ id: string }>(`select id from public.categories where type = $1 and slug = $2`, [type, slug])).rows[0]?.id ?? null;
  const insertTranslations = async (type: string, id: string, tr: Record<string, { title: string; slug: string; excerpt: string; content: string; features?: string[] } | undefined>) => {
    for (const [locale, t] of Object.entries(tr)) {
      if (!t) continue;
      await db.query(
        `insert into public.content_translations (content_type, content_id, locale, title, slug, excerpt, content, features, reading_minutes, is_published)
         values ($1, $2, $3, $4, $5, $6, $7, $8, $9, true)`,
        [type, id, locale, t.title, t.slug, t.excerpt, t.content, t.features ?? [], readingMinutes(t.content)],
      );
    }
  };
  const seedError = await as("authenticated", admin, async () => {
    try {
      for (const app of applicationDefs) {
        const cat = await category("application", app.category);
        if (!cat) throw new Error(`missing category application/${app.category}`);
        await db.query(
          `insert into public.applications (id, status, is_featured, category_id, published_at, technologies, dev_status, demo_url, github_url, is_internal, sort_order)
           values ($1, 'published', $2, $3, $4, $5, $6, $7, $8, $9, $10)`,
          [app.id, app.featured ?? false, cat, app.publishedAt, app.technologies, app.devStatus, app.demoUrl ?? null, app.githubUrl ?? null, app.isInternal ?? false, app.sortOrder ?? 0],
        );
        await insertTranslations("application", app.id, app.tr);
      }
      for (const a of articleDefs) {
        const cat = await category("article", a.category);
        if (!cat) throw new Error(`missing category article/${a.category}`);
        await db.query(
          `insert into public.articles (id, status, is_featured, category_id, published_at, tags, view_count) values ($1, 'published', $2, $3, $4, $5, $6)`,
          [a.id, a.featured ?? false, cat, a.publishedAt, a.tags, a.views ?? 0],
        );
        await insertTranslations("article", a.id, a.tr);
      }
      for (const n of newsDefs) {
        const cat = await category("news", n.category);
        if (!cat) throw new Error(`missing category news/${n.category}`);
        await db.query(
          `insert into public.news (id, status, is_featured, category_id, published_at, kind, source_name, source_url, tags) values ($1, 'published', $2, $3, $4, $5, $6, $7, $8)`,
          [n.id, n.featured ?? false, cat, n.publishedAt, n.kind, n.sourceName ?? null, n.sourceUrl ?? null, n.tags],
        );
        await insertTranslations("news", n.id, n.tr);
      }
      return null;
    } catch (error) {
      return (error as Error).message;
    }
  });
  check(`admin can insert all demo content (${applicationDefs.length} apps, ${articleDefs.length} articles, ${newsDefs.length} news)`, seedError === null, seedError ?? "");

  // Fixtures the public must not see.
  const draft = (await db.query<{ id: string }>(`insert into public.articles (status) values ('draft') returning id`)).rows[0]!.id;
  await db.query(
    `insert into public.content_translations (content_type, content_id, locale, title, slug, excerpt, content, is_published)
     values ('article', $1, 'vi', 'Nháp', 'nhap', 'x', 'x', true)`,
    [draft],
  );
  const scheduled = (await db.query<{ id: string }>(`insert into public.articles (status, published_at) values ('published', now() + interval '1 day') returning id`)).rows[0]!.id;
  await db.query(
    `insert into public.content_translations (content_type, content_id, locale, title, slug, excerpt, content, is_published)
     values ('article', $1, 'en', 'Soon', 'soon', 'x', 'x', true)`,
    [scheduled],
  );
  const live = articleDefs[0]!.id;
  await db.query(
    `insert into public.content_translations (content_type, content_id, locale, title, is_published)
     select 'article', $1, l, 'draft translation', false from unnest(array['vi','en']) l
     on conflict (content_type, content_id, locale) do nothing`,
    [live],
  );
  const viOnly = articleDefs.find((a) => !a.tr.en)!;
  await db.query(
    `insert into public.content_translations (content_type, content_id, locale, title, is_published) values ('article', $1, 'en', 'WIP', false)`,
    [viOnly.id],
  );

  console.log("Anonymous visitor");
  await as("anon", null, async () => {
    check("sees published articles only", (await count(`select 1 from public.articles`)) === articleDefs.length);
    check("does not see a draft article", (await count(`select 1 from public.articles where id = $1`, [draft])) === 0);
    check("does not see a scheduled article", (await count(`select 1 from public.articles where id = $1`, [scheduled])) === 0);
    check("does not see published translations of a draft parent", (await count(`select 1 from public.content_translations where content_id = $1`, [draft])) === 0);
    check("does not see unpublished translations", (await count(`select 1 from public.content_translations where content_id = $1 and locale = 'en'`, [viOnly.id])) === 0);
    check("reads categories and settings", (await count(`select 1 from public.categories`)) > 0 && (await rejects(`select * from public.site_settings`)) === null);
    check("cannot read profiles", (await rejects(`select * from public.profiles`)) !== null);
    check("cannot insert an article", (await rejects(`insert into public.articles (status) values ('draft')`)) !== null);
    check("cannot update an article", await cannotWrite(`update public.articles set is_featured = true`));
    check("can send a contact message", (await rejects(`insert into public.contact_messages (name, email, subject, message) values ('A', 'a@b.co', 'Hi', 'Hello there, long enough')`)) === null);
    check("cannot send a message pre-marked as read", (await rejects(`insert into public.contact_messages (name, email, subject, message, status) values ('A', 'a@b.co', 'Hi', 'Hello there, long enough', 'read')`)) !== null);
    check("cannot read contact messages", (await rejects(`select * from public.contact_messages`)) !== null);
    check("contact email is validated", (await rejects(`insert into public.contact_messages (name, email, subject, message) values ('A', 'not-an-email', 'Hi', 'Hello there, long enough')`)) !== null);
    check("public can read media objects", (await rejects(`select * from storage.objects`)) === null);
    check("cannot upload media", (await rejects(`insert into storage.objects (bucket_id, name) values ('media', 'general/x.png')`)) !== null);
  });

  const views = async () =>
    (await db.query<{ id: string; v: number }>(`select id, view_count v from public.articles where id in ($1, $2)`, [live, draft])).rows;
  const before = await views();
  await as("anon", null, async () => {
    await db.query(`select public.increment_article_views($1)`, [live]);
    await db.query(`select public.increment_article_views($1)`, [draft]);
  });
  const after = await views();
  const v = (rows: { id: string; v: number }[], id: string) => Number(rows.find((r) => r.id === id)!.v);
  check("view counter adds one to a published article only", v(after, live) === v(before, live) + 1 && v(after, draft) === v(before, draft));

  console.log("Signed-in, not an admin");
  await as("authenticated", user, async () => {
    check("reads only their own profile", (await count(`select 1 from public.profiles`)) === 1);
    check("cannot make themselves admin", await cannotWrite(`update public.profiles set role = 'admin' where id = $1`, [user]));
    check("cannot insert content", (await rejects(`insert into public.news (status) values ('draft')`)) !== null);
    check("cannot read contact messages", (await count(`select 1 from public.contact_messages`)) === 0);
    check("cannot change settings", (await rejects(`insert into public.site_settings (key, value) values ('general', '{}')`)) !== null);
    check("cannot upload media", (await rejects(`insert into storage.objects (bucket_id, name) values ('media', 'general/x.png')`)) !== null);
    check("sees no drafts", (await count(`select 1 from public.articles where status <> 'published'`)) === 0);
  });

  console.log("Admin");
  await as("authenticated", admin, async () => {
    check("sees drafts and scheduled items", (await count(`select 1 from public.articles where id in ($1, $2)`, [draft, scheduled])) === 2);
    check("reads contact messages", (await count(`select 1 from public.contact_messages`)) === 1);
    check("saves settings", (await rejects(`insert into public.site_settings (key, value) values ('general', '{"siteName":"X"}') on conflict (key) do update set value = excluded.value`)) === null);
    check("uploads media", (await rejects(`insert into storage.objects (bucket_id, name) values ('media', 'general/x.png')`)) === null);
    check(
      "cannot publish an incomplete translation",
      (await rejects(`update public.content_translations set is_published = true where content_id = $1 and locale = 'en'`, [viOnly.id])) !== null,
    );
    check(
      "slug is unique per type and language",
      (await rejects(
        `insert into public.content_translations (content_type, content_id, locale, title, slug) values ('article', $1, 'vi', 'dup', $2)`,
        [scheduled, articleDefs[0]!.tr.vi!.slug],
      )) !== null,
    );
    check(
      "the same slug may exist in the other language",
      (await rejects(
        `insert into public.content_translations (content_type, content_id, locale, title, slug) values ('article', $1, 'vi', 'ok', $2)`,
        [scheduled, articleDefs[0]!.tr.en!.slug],
      )) === null,
    );
    check(
      "a translation needs an existing parent",
      (await rejects(`insert into public.content_translations (content_type, content_id, locale, title) values ('news', gen_random_uuid(), 'vi', 'orphan')`)) !== null,
    );
    check(
      "curated news requires a source",
      (await rejects(`insert into public.news (kind, status) values ('curated', 'draft')`)) !== null,
    );
    check("published items need a date", (await rejects(`insert into public.news (status) values ('published')`)) !== null);
    await db.query(`delete from public.articles where id = $1`, [draft]);
    check("deleting an item deletes its translations", (await count(`select 1 from public.content_translations where content_id = $1`, [draft])) === 0);
    const updated = (await db.query(`update public.articles set is_featured = not is_featured where id = $1`, [live])).affectedRows;
    check("can update content", updated === 1);
  });

  console.log(`\n${passes} passed, ${failures} failed`);
  if (failures > 0) process.exitCode = 1;
}

main().catch((error) => {
  console.error(error);
  process.exitCode = 1;
});
