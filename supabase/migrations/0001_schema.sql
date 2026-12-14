-- Personal Hub — core schema
-- Run once, in order, in the Supabase SQL editor (or `supabase db push`).
--
-- Design notes
-- * Shared, language-independent fields live on the content tables
--   (applications, articles, news). Everything a reader sees in a given
--   language lives in `content_translations`, one row per (item, locale).
-- * A content item is visible to the public in a locale only when BOTH the
--   item is published (status = 'published' and published_at <= now()) AND
--   that locale's translation is marked is_published. That is what lets an
--   article go live in Vietnamese while its English draft is still in work.
-- * Admin rights come from `profiles.role = 'admin'`, checked by is_admin().

create extension if not exists pgcrypto;

-- ---------------------------------------------------------------------------
-- Helpers
-- ---------------------------------------------------------------------------

create or replace function public.set_updated_at()
returns trigger
language plpgsql
as $$
begin
  new.updated_at := now();
  return new;
end;
$$;

-- ---------------------------------------------------------------------------
-- profiles
-- ---------------------------------------------------------------------------

create table public.profiles (
  id           uuid primary key references auth.users (id) on delete cascade,
  full_name    text,
  username     text unique,
  avatar_url   text,
  bio          text,
  profession   text,
  email        text,
  social_links jsonb not null default '{}'::jsonb,
  role         text not null default 'user' check (role in ('user', 'admin')),
  created_at   timestamptz not null default now(),
  updated_at   timestamptz not null default now()
);

create trigger profiles_updated_at before update on public.profiles
  for each row execute function public.set_updated_at();

-- Defined after `profiles` because a SQL-language function body is checked
-- against the tables it reads when it is created.
create or replace function public.is_admin()
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select exists (
    select 1 from public.profiles
    where id = (select auth.uid()) and role = 'admin'
  );
$$;

-- Every new auth user gets a profile with the default, non-admin role.
-- Promote the owner manually:  update public.profiles set role = 'admin' where email = '...';
create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  insert into public.profiles (id, email, full_name)
  values (new.id, new.email, coalesce(new.raw_user_meta_data ->> 'full_name', split_part(new.email, '@', 1)))
  on conflict (id) do nothing;
  return new;
end;
$$;

create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function public.handle_new_user();

-- ---------------------------------------------------------------------------
-- categories
-- ---------------------------------------------------------------------------

create table public.categories (
  id             uuid primary key default gen_random_uuid(),
  type           text not null check (type in ('application', 'article', 'news')),
  slug           text not null check (slug ~ '^[a-z0-9]+(-[a-z0-9]+)*$'),
  name_vi        text not null check (length(trim(name_vi)) > 0),
  name_en        text not null check (length(trim(name_en)) > 0),
  description_vi text,
  description_en text,
  sort_order     integer not null default 0,
  created_at     timestamptz not null default now(),
  unique (type, slug)
);

create index categories_type_idx on public.categories (type, sort_order);

-- ---------------------------------------------------------------------------
-- applications / articles / news — shared, language-independent fields
-- ---------------------------------------------------------------------------

create table public.applications (
  id           uuid primary key default gen_random_uuid(),
  icon_url     text,
  cover_url    text,
  demo_url     text,
  github_url   text,
  is_internal  boolean not null default false,
  category_id  uuid references public.categories (id) on delete set null,
  technologies text[] not null default '{}',
  dev_status   text not null default 'development'
               check (dev_status in ('production', 'development', 'experimental', 'archived')),
  status       text not null default 'draft' check (status in ('draft', 'published', 'archived')),
  is_featured  boolean not null default false,
  sort_order   integer not null default 0,
  published_at timestamptz,
  created_at   timestamptz not null default now(),
  updated_at   timestamptz not null default now(),
  constraint applications_published_has_date check (status <> 'published' or published_at is not null)
);

create table public.articles (
  id           uuid primary key default gen_random_uuid(),
  cover_url    text,
  category_id  uuid references public.categories (id) on delete set null,
  tags         text[] not null default '{}',
  status       text not null default 'draft' check (status in ('draft', 'published', 'archived')),
  is_featured  boolean not null default false,
  view_count   integer not null default 0 check (view_count >= 0),
  author_id    uuid references public.profiles (id) on delete set null,
  published_at timestamptz,
  created_at   timestamptz not null default now(),
  updated_at   timestamptz not null default now(),
  constraint articles_published_has_date check (status <> 'published' or published_at is not null)
);

create table public.news (
  id           uuid primary key default gen_random_uuid(),
  cover_url    text,
  -- original: written here; curated: summary of an external story;
  -- analysis: commentary on an external story. Only `original` may omit a source.
  kind         text not null default 'original' check (kind in ('original', 'curated', 'analysis')),
  source_name  text,
  source_url   text,
  category_id  uuid references public.categories (id) on delete set null,
  tags         text[] not null default '{}',
  status       text not null default 'draft' check (status in ('draft', 'published', 'archived')),
  is_featured  boolean not null default false,
  published_at timestamptz,
  created_at   timestamptz not null default now(),
  updated_at   timestamptz not null default now(),
  constraint news_published_has_date check (status <> 'published' or published_at is not null),
  constraint news_external_has_source check (
    kind = 'original'
    or (length(trim(coalesce(source_name, ''))) > 0 and source_url ~ '^https?://')
  )
);

create trigger applications_updated_at before update on public.applications
  for each row execute function public.set_updated_at();
create trigger articles_updated_at before update on public.articles
  for each row execute function public.set_updated_at();
create trigger news_updated_at before update on public.news
  for each row execute function public.set_updated_at();

create index applications_public_idx on public.applications (status, published_at desc);
create index applications_featured_idx on public.applications (is_featured, sort_order) where status = 'published';
create index applications_category_idx on public.applications (category_id);
create index articles_public_idx on public.articles (status, published_at desc);
create index articles_featured_idx on public.articles (is_featured) where status = 'published';
create index articles_category_idx on public.articles (category_id);
create index articles_tags_idx on public.articles using gin (tags);
create index news_public_idx on public.news (status, published_at desc);
create index news_category_idx on public.news (category_id);
create index news_tags_idx on public.news using gin (tags);

-- ---------------------------------------------------------------------------
-- content_translations — everything a reader sees, per locale
-- ---------------------------------------------------------------------------

create table public.content_translations (
  id              uuid primary key default gen_random_uuid(),
  content_type    text not null check (content_type in ('application', 'article', 'news')),
  content_id      uuid not null,
  locale          text not null check (locale in ('vi', 'en')),
  title           text not null default '',
  slug            text check (slug ~ '^[a-z0-9]+(-[a-z0-9]+)*$'),
  excerpt         text,
  content         text,
  features        text[] not null default '{}',
  seo_title       text,
  seo_description text,
  cover_url       text,
  reading_minutes integer not null default 1 check (reading_minutes > 0),
  is_published    boolean not null default false,
  created_at      timestamptz not null default now(),
  updated_at      timestamptz not null default now(),
  unique (content_type, content_id, locale),
  -- A translation can be saved half-finished as a draft, but it can only be
  -- published once the fields a reader needs are filled in.
  constraint content_translations_publishable check (
    not is_published
    or (
      length(trim(title)) > 0
      and slug is not null
      and length(trim(coalesce(excerpt, ''))) > 0
      and (content_type = 'application' or length(trim(coalesce(content, ''))) > 0)
    )
  )
);

-- Slugs are unique per type and language, so /vi/blog/x and /en/blog/x can
-- point at different articles while each URL stays unambiguous.
create unique index content_translations_slug_key
  on public.content_translations (content_type, locale, slug)
  where slug is not null;
create index content_translations_parent_idx on public.content_translations (content_type, content_id);
create index content_translations_public_idx on public.content_translations (content_type, locale) where is_published;

create trigger content_translations_updated_at before update on public.content_translations
  for each row execute function public.set_updated_at();

-- `content_id` points at one of three tables, so a plain foreign key cannot
-- express it. These triggers give the same guarantees: a translation must
-- belong to an existing item, and goes away with it.
create or replace function public.check_translation_parent()
returns trigger
language plpgsql
as $$
declare
  found boolean;
begin
  if new.content_type = 'application' then
    select exists (select 1 from public.applications where id = new.content_id) into found;
  elsif new.content_type = 'article' then
    select exists (select 1 from public.articles where id = new.content_id) into found;
  else
    select exists (select 1 from public.news where id = new.content_id) into found;
  end if;
  if not found then
    raise exception 'content_translations: % % does not exist', new.content_type, new.content_id
      using errcode = 'foreign_key_violation';
  end if;
  return new;
end;
$$;

create trigger content_translations_parent_check
  before insert or update of content_type, content_id on public.content_translations
  for each row execute function public.check_translation_parent();

create or replace function public.delete_translations()
returns trigger
language plpgsql
as $$
begin
  delete from public.content_translations
  where content_type = tg_argv[0] and content_id = old.id;
  return old;
end;
$$;

create trigger applications_delete_translations after delete on public.applications
  for each row execute function public.delete_translations('application');
create trigger articles_delete_translations after delete on public.articles
  for each row execute function public.delete_translations('article');
create trigger news_delete_translations after delete on public.news
  for each row execute function public.delete_translations('news');

-- True when the parent item of a translation is live for the public.
create or replace function public.is_content_public(p_type text, p_id uuid)
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select case p_type
    when 'application' then exists (
      select 1 from public.applications
      where id = p_id and status = 'published' and published_at <= now())
    when 'article' then exists (
      select 1 from public.articles
      where id = p_id and status = 'published' and published_at <= now())
    when 'news' then exists (
      select 1 from public.news
      where id = p_id and status = 'published' and published_at <= now())
    else false
  end;
$$;

-- Counts a read. Callable by anyone, but it can only ever add one to a
-- published article — there is no way to set or lower the number.
create or replace function public.increment_article_views(p_article_id uuid)
returns void
language sql
volatile
security definer
set search_path = ''
as $$
  update public.articles
  set view_count = view_count + 1
  where id = p_article_id and status = 'published' and published_at <= now();
$$;

-- ---------------------------------------------------------------------------
-- contact_messages / site_settings
-- ---------------------------------------------------------------------------

create table public.contact_messages (
  id         uuid primary key default gen_random_uuid(),
  name       text not null check (length(trim(name)) between 1 and 100),
  email      text not null check (email ~* '^[^@\s]+@[^@\s]+\.[^@\s]+$' and length(email) <= 254),
  subject    text not null check (length(trim(subject)) between 1 and 150),
  message    text not null check (length(trim(message)) between 10 and 5000),
  locale     text not null default 'vi' check (locale in ('vi', 'en')),
  status     text not null default 'new' check (status in ('new', 'read', 'archived')),
  created_at timestamptz not null default now()
);

create index contact_messages_status_idx on public.contact_messages (status, created_at desc);

create table public.site_settings (
  id         uuid primary key default gen_random_uuid(),
  key        text not null unique,
  value      jsonb not null default '{}'::jsonb,
  updated_at timestamptz not null default now()
);

create trigger site_settings_updated_at before update on public.site_settings
  for each row execute function public.set_updated_at();

-- ---------------------------------------------------------------------------
-- Row Level Security
-- ---------------------------------------------------------------------------

alter table public.profiles             enable row level security;
alter table public.categories           enable row level security;
alter table public.applications         enable row level security;
alter table public.articles             enable row level security;
alter table public.news                 enable row level security;
alter table public.content_translations enable row level security;
alter table public.contact_messages     enable row level security;
alter table public.site_settings        enable row level security;

-- profiles: you can read your own row; only admins can change anything.
-- (Public author details come from site settings, so no email leaks here.)
create policy "profiles: read own or admin" on public.profiles
  for select to authenticated using (id = (select auth.uid()) or (select public.is_admin()));
create policy "profiles: admin update" on public.profiles
  for update to authenticated using ((select public.is_admin())) with check ((select public.is_admin()));

-- categories and settings: public read, admin write.
create policy "categories: public read" on public.categories for select using (true);
create policy "categories: admin insert" on public.categories for insert to authenticated with check ((select public.is_admin()));
create policy "categories: admin update" on public.categories for update to authenticated using ((select public.is_admin())) with check ((select public.is_admin()));
create policy "categories: admin delete" on public.categories for delete to authenticated using ((select public.is_admin()));

create policy "site_settings: public read" on public.site_settings for select using (true);
create policy "site_settings: admin insert" on public.site_settings for insert to authenticated with check ((select public.is_admin()));
create policy "site_settings: admin update" on public.site_settings for update to authenticated using ((select public.is_admin())) with check ((select public.is_admin()));
create policy "site_settings: admin delete" on public.site_settings for delete to authenticated using ((select public.is_admin()));

-- content: the public sees published items only; admins see and edit all.
create policy "applications: read published" on public.applications for select
  using ((status = 'published' and published_at <= now()) or (select public.is_admin()));
create policy "applications: admin insert" on public.applications for insert to authenticated with check ((select public.is_admin()));
create policy "applications: admin update" on public.applications for update to authenticated using ((select public.is_admin())) with check ((select public.is_admin()));
create policy "applications: admin delete" on public.applications for delete to authenticated using ((select public.is_admin()));

create policy "articles: read published" on public.articles for select
  using ((status = 'published' and published_at <= now()) or (select public.is_admin()));
create policy "articles: admin insert" on public.articles for insert to authenticated with check ((select public.is_admin()));
create policy "articles: admin update" on public.articles for update to authenticated using ((select public.is_admin())) with check ((select public.is_admin()));
create policy "articles: admin delete" on public.articles for delete to authenticated using ((select public.is_admin()));

create policy "news: read published" on public.news for select
  using ((status = 'published' and published_at <= now()) or (select public.is_admin()));
create policy "news: admin insert" on public.news for insert to authenticated with check ((select public.is_admin()));
create policy "news: admin update" on public.news for update to authenticated using ((select public.is_admin())) with check ((select public.is_admin()));
create policy "news: admin delete" on public.news for delete to authenticated using ((select public.is_admin()));

create policy "translations: read published" on public.content_translations for select
  using ((is_published and public.is_content_public(content_type, content_id)) or (select public.is_admin()));
create policy "translations: admin insert" on public.content_translations for insert to authenticated with check ((select public.is_admin()));
create policy "translations: admin update" on public.content_translations for update to authenticated using ((select public.is_admin())) with check ((select public.is_admin()));
create policy "translations: admin delete" on public.content_translations for delete to authenticated using ((select public.is_admin()));

-- contact messages: anyone may send one; only admins can read or manage them.
create policy "contact: anyone can send" on public.contact_messages for insert
  to anon, authenticated with check (status = 'new');
create policy "contact: admin read" on public.contact_messages for select to authenticated using ((select public.is_admin()));
create policy "contact: admin update" on public.contact_messages for update to authenticated using ((select public.is_admin())) with check ((select public.is_admin()));
create policy "contact: admin delete" on public.contact_messages for delete to authenticated using ((select public.is_admin()));

-- Table privileges. Supabase has historically granted these by default, but
-- that default is a project setting; granting explicitly means the schema
-- works either way. RLS above still decides which rows each role can touch.
grant usage on schema public to anon, authenticated;
grant select on public.categories, public.site_settings, public.applications, public.articles,
  public.news, public.content_translations to anon, authenticated;
grant insert, update, delete on public.categories, public.site_settings, public.applications,
  public.articles, public.news, public.content_translations to authenticated;
grant select, update on public.profiles to authenticated;
grant insert on public.contact_messages to anon, authenticated;
grant select, update, delete on public.contact_messages to authenticated;

grant execute on function public.increment_article_views(uuid) to anon, authenticated;
grant execute on function public.is_content_public(text, uuid) to anon, authenticated;
grant execute on function public.is_admin() to anon, authenticated;

-- ---------------------------------------------------------------------------
-- Storage: one public `media` bucket, writable by admins only
-- ---------------------------------------------------------------------------

insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values (
  'media', 'media', true, 10485760,
  array['image/png', 'image/jpeg', 'image/webp', 'image/avif', 'image/gif', 'image/svg+xml', 'image/x-icon', 'image/vnd.microsoft.icon']
)
on conflict (id) do nothing;

create policy "media: public read" on storage.objects for select using (bucket_id = 'media');
create policy "media: admin upload" on storage.objects for insert to authenticated
  with check (bucket_id = 'media' and (select public.is_admin()));
create policy "media: admin update" on storage.objects for update to authenticated
  using (bucket_id = 'media' and (select public.is_admin()));
create policy "media: admin delete" on storage.objects for delete to authenticated
  using (bucket_id = 'media' and (select public.is_admin()));
