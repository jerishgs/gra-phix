-- Page-block CMS. Additive: the version of the site that is live before this release keeps
-- working, because nothing it reads or writes is removed or renamed.

-- Unpublished changes, and the published content of pages and site settings. The editor writes
-- "draft"; visitors only ever see "published". "version" goes up with every save, so two open
-- editors cannot silently overwrite each other.
--   page/home, global/header ...    pages and site settings
--   service-page/<id>               the page of one service
--   services|projects|posts/<id>    changes to a record that are not live yet
create table public.documents (
  key text primary key check (key ~ '^(page|global)/[a-z0-9-]{1,60}$' or key ~ '^(service-page|services|projects|posts)/[0-9a-f-]{36}$'),
  draft jsonb not null check (jsonb_typeof(draft) = 'object'),
  published jsonb check (jsonb_typeof(published) = 'object'),
  has_changes boolean generated always as (published is null or draft <> published) stored,
  version int not null default 1,
  updated_at timestamptz not null default now(),
  updated_by uuid references public.admin_users(id) on delete set null,
  published_at timestamptz
);

-- Files in the "media" storage bucket. Alt text here is the default offered when the file is used.
create table public.media (
  id uuid primary key default gen_random_uuid(),
  path text not null unique,
  kind text not null check (kind in ('image', 'video')),
  name text not null,
  alt text not null default '',
  mime text not null,
  size bigint not null,
  width int not null,
  height int not null,
  created_by uuid references public.admin_users(id) on delete set null,
  created_at timestamptz not null default now()
);
create index media_created_idx on public.media (created_at desc);

-- Old addresses of services, projects and articles whose slug was changed.
create table public.redirects (
  from_path text primary key check (from_path ~ '^/[^/]'),
  to_path text not null check (to_path ~ '^/[^/]' and to_path <> from_path),
  created_at timestamptz not null default now()
);

-- New content fields on existing records.
alter table public.services
  add column image jsonb,
  add column capabilities jsonb not null default '[]'::jsonb;
alter table public.projects
  add column industry text not null default '',
  add column overview text not null default '',
  add column cover jsonb,
  add column video jsonb,
  add column gallery jsonb not null default '[]'::jsonb,
  add column seo jsonb not null default '{}'::jsonb;
alter table public.posts
  add column author text not null default '',
  add column cover jsonb,
  add column seo jsonb not null default '{}'::jsonb;
alter table public.enquiries
  add column website text not null default '';

-- Categories become editable, so the fixed lists are replaced by a length check. A record that is
-- not published yet may have none.
alter table public.projects drop constraint projects_category_check;
alter table public.projects add constraint projects_category_check check (char_length(category) <= 60);
alter table public.posts drop constraint posts_category_check;
alter table public.posts add constraint posts_category_check check (char_length(category) <= 60);

-- Row-level security with no policies: only the server's service-role key can read these.
alter table public.documents enable row level security;
alter table public.media enable row level security;
alter table public.redirects enable row level security;
revoke all on public.documents, public.media, public.redirects from anon, authenticated;

-- Public bucket: anyone can view a file by its address. Uploads need a link signed by the server.
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('media', 'media', true, 52428800, array['image/jpeg', 'image/png', 'image/webp', 'image/avif', 'image/gif', 'image/svg+xml', 'video/mp4', 'video/webm'])
on conflict (id) do nothing;
