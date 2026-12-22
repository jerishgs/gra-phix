-- Applied to Supabase project graphix-website (eunvczcffwmczvbzctlv) as migration "initial_schema",
-- followed by a seed of the initial services and insights.
-- Schema: admin accounts and sessions, enquiries, services, projects, posts, audit log.
-- Row-level security is on for every table. Public reads are limited to published rows.

create table public.admin_users (
  id uuid primary key default gen_random_uuid(),
  email text not null unique check (email = lower(email)),
  name text not null default '',
  password_hash text not null,
  must_change_password boolean not null default false,
  failed_logins int not null default 0,
  locked_until timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table public.admin_sessions (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.admin_users(id) on delete cascade,
  token_hash text not null unique,
  expires_at timestamptz not null,
  created_at timestamptz not null default now()
);
create index admin_sessions_user_idx on public.admin_sessions(user_id);
create index admin_sessions_expires_idx on public.admin_sessions(expires_at);

create table public.enquiries (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  email text not null,
  phone text not null,
  company text not null default '',
  service text not null,
  budget text not null default '',
  message text not null,
  status text not null default 'new' check (status in ('new','contacted','in_progress','completed','archived')),
  internal_notes text not null default '',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index enquiries_status_idx on public.enquiries(status, created_at desc);

create table public.services (
  id uuid primary key default gen_random_uuid(),
  slug text not null unique check (slug ~ '^[a-z0-9]+(-[a-z0-9]+)*$'),
  title text not null,
  summary text not null,
  intro text not null,
  sections jsonb not null default '[]'::jsonb,
  published boolean not null default false,
  sort_order int not null default 0,
  updated_at timestamptz not null default now()
);

create table public.projects (
  id uuid primary key default gen_random_uuid(),
  slug text not null unique check (slug ~ '^[a-z0-9]+(-[a-z0-9]+)*$'),
  title text not null,
  category text not null check (category in ('Branding','Graphic Design','Websites','Digital Marketing')),
  client text not null default '',
  project_date date,
  summary text not null,
  challenge text not null default '',
  strategy text not null default '',
  execution text not null default '',
  outcome text not null default '',
  featured boolean not null default false,
  published boolean not null default false,
  updated_at timestamptz not null default now()
);

create table public.posts (
  id uuid primary key default gen_random_uuid(),
  slug text not null unique check (slug ~ '^[a-z0-9]+(-[a-z0-9]+)*$'),
  title text not null,
  category text not null check (category in ('Design','Branding','SEO','Marketing','Technology')),
  excerpt text not null,
  body text not null default '',
  published boolean not null default false,
  published_at date,
  updated_at timestamptz not null default now()
);

create table public.admin_activity_logs (
  id bigint generated always as identity primary key,
  user_id uuid references public.admin_users(id) on delete set null,
  action text not null,
  target text not null default '',
  created_at timestamptz not null default now()
);

alter table public.admin_users enable row level security;
alter table public.admin_sessions enable row level security;
alter table public.enquiries enable row level security;
alter table public.services enable row level security;
alter table public.projects enable row level security;
alter table public.posts enable row level security;
alter table public.admin_activity_logs enable row level security;

create policy "published services are public" on public.services for select to anon, authenticated using (published);
create policy "published projects are public" on public.projects for select to anon, authenticated using (published);
create policy "published posts are public" on public.posts for select to anon, authenticated using (published);
