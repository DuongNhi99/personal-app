# Personal Hub

A bilingual (Vietnamese / English) personal site: portfolio, web-apps directory, blog, tech news and a small CMS.

- **Stack:** Next.js 16 (App Router, Cache Components, Turbopack), React 19, TypeScript, Tailwind CSS 4, shadcn/ui on Base UI, Lucide, Motion, next-intl, Supabase (Auth, Postgres, Storage), React Hook Form + Zod, Markdown with syntax highlighting.
- **Languages:** every URL carries its locale (`/vi/...`, `/en/...`). Vietnamese is the default. Each content item has its own translation per language; nothing is machine-translated, and a page that has no version in the visitor's language says so instead of showing the other language.

## Quick start (demo mode)

```bash
npm install
npm run dev        # http://localhost:3000
```

Without Supabase credentials the site runs in **demo mode**:

- It shows the bundled sample content from `src/lib/data/demo`.
- The contact form is disabled, with a notice.
- `/admin` shows the setup steps below instead of a login form.

The profile details (bio, career, skills) and all sample posts are placeholders. Replace them via **Admin → Settings** once Supabase is connected, or edit `src/config/site.ts` for demo mode.

## Connecting Supabase

1. Create a Supabase project.
2. Copy `.env.example` to `.env.local` and fill in:
   - `NEXT_PUBLIC_SUPABASE_URL` and `NEXT_PUBLIC_SUPABASE_ANON_KEY`;
   - `SUPABASE_SERVICE_ROLE_KEY` (used only by the local scripts below);
   - `NEXT_PUBLIC_SITE_URL`.
3. Create the schema. Either:
   - run `npm run db:push -- "<connection string>"`, using the connection string from **Connect → Session pooler**; or
   - paste `supabase/migrations/0001_schema.sql`, then `0002_seed_categories.sql`, into the SQL editor.

   This creates the tables, triggers, Row Level Security policies, the `is_admin()` helper and the public `media` storage bucket.
4. Create your admin account: `npm run admin:create -- you@example.com "a long password"`. This also promotes an existing user. To do it by hand instead, create the user in **Authentication → Users**, then run:

   ```sql
   update public.profiles set role = 'admin' where email = 'you@example.com';
   ```

5. Disable public sign-ups (**Authentication → Sign In / Providers → Allow new users to sign up: off**). Only admins can write anything, but there is no reason to let strangers create accounts.
6. Optional: load the demo content with `npm run seed`.

`SUPABASE_SERVICE_ROLE_KEY` bypasses Row Level Security. Only the local scripts read it. Never prefix it with `NEXT_PUBLIC_` and never set it in your hosting environment.

### How access is enforced

- **Row Level Security does the real enforcement.** Anonymous visitors can read only published items, and only their published translations whose publish date has passed. Admins (`profiles.role = 'admin'`) can do everything. Visitors can also insert contact messages.
- **The app checks again on the server.**
  - The proxy (`src/proxy.ts`) refreshes the session on `/admin` URLs and sends signed-out visitors to the login page.
  - Every admin page calls `requireAdmin()`.
  - Every admin Server Action calls `assertAdmin()`, because Server Actions are public endpoints.
- Admin responses are sent with `Cache-Control: private, no-store` and `X-Robots-Tag: noindex`.

## Content model

| Table | Holds |
| --- | --- |
| `applications`, `articles`, `news` | Language-independent fields: status, publish date, category, cover, tags, links… |
| `content_translations` | One row per item and language: title, slug, excerpt, Markdown body, SEO fields, `is_published`. Unique on (type, id, locale) and on (type, locale, slug). |
| `categories` | Names and descriptions in both languages. |
| `contact_messages`, `site_settings`, `profiles` | Inbox, site-wide settings, user roles. |

An item is public when its status is `published`, its publish date has passed (a future date schedules it), and the requested language's translation is published.

Public pages read through cached loaders (`'use cache'`, revalidated every 15 minutes). Saving in the admin calls `updateTag(...)`, so changes show up immediately.

News items are `original`, `curated` or `analysis`. The last two require a source name and URL. They are meant for a short summary in your own words plus a link, never a copy of the article.

## Admin

`/vi/admin` or `/en/admin` (the admin UI follows the URL's language):

- **Dashboard:** counts, recent changes, published items missing a translation, quick actions.
- **Apps / Articles / News:** search and filters (status, missing language), quick publish/archive/feature, and an editor with:
  - VI/EN tabs showing each language's state;
  - slugs generated from the title;
  - Markdown write/preview;
  - a per-language publish switch that lists missing fields;
  - scheduling, covers (upload or pick from the library), and a preview of drafts in either language;
  - a warning before leaving with unsaved changes.
- **Categories, Media** (upload, used/unused, copy URL, delete), **Messages** (read/archive/reply by email), **Settings** (general, profile and career, social, home, SEO, footer).

## PWA

- Manifest at `/manifest.webmanifest` (name, short name, standalone, icons including maskable).
- A hand-written service worker (`src/sw/sw.template.js`, stamped into `public/sw.js` by `predev`/`prebuild`):
  - pages are network-first, falling back to the cached copy or the offline page;
  - build assets are cache-first;
  - images and fonts are stale-while-revalidate;
  - admin pages, API calls and RSC requests are never cached.
- **Install prompt:** offered after some engagement rather than on first load, with manual instructions for iOS Safari.
- **Updates:** a new version shows a toast and never reloads unexpectedly; only the tab where you press "Reload" reloads.
- **Push:** handlers are in the worker but nothing subscribes; the site never asks for notification permission.

**What works offline, honestly:** pages and assets you have already visited, and a localized offline page. Search, the contact form, the admin and anything not yet visited need a connection.

The worker registers in production builds. To try it in development, set `NEXT_PUBLIC_ENABLE_SW=true`.

## Scripts

| Command | What it does |
| --- | --- |
| `npm run dev` / `build` / `start` | Next.js. `build` also stamps the service worker and checks translations. |
| `npm run typecheck` | Generates route types, then runs `tsc --noEmit`. Message keys are typed from `messages/en.json`, so a missing key is a type error. |
| `npm run lint` | ESLint. |
| `npm run check:i18n` | `messages/vi.json` and `en.json` must have the same keys and the same `{placeholders}`. |
| `npm run seed` | Upserts the demo content into Supabase (service role key required). |
| `npm run db:push -- "<connection string>"` | Applies `supabase/migrations` to a Supabase database (Supabase CLI). |
| `npm run admin:create -- <email> ["password"]` | Creates or promotes the admin account (service role key required). |
| `npm run test:db` | Runs both migrations in an in-process Postgres (PGlite) and checks the RLS rules as anon, signed-in and admin users, plus constraints, triggers and the full demo seed. No Supabase needed. |
| `npm run test:e2e` | Runs the CMS end to end against a running server connected to Supabase: sign in, create/publish/unpublish/delete an article, contact inbox, settings, media, categories. Needs `E2E_ADMIN_EMAIL` and `E2E_ADMIN_PASSWORD`; uses the installed Edge (`E2E_BROWSER=chrome` for Chrome). |
| `npm run icons` | Regenerates the app icons in `public/icons`. |

## Translations

UI strings live in `messages/vi.json` and `messages/en.json`, grouped by feature (`home`, `blog`, `admin.editor`, …). There are no hard-coded UI strings in components. To add a language:

1. add it to `src/i18n/routing.ts`;
2. add a messages file;
3. extend the `locale` check constraint in the migration.
