create extension if not exists pgcrypto;

create table if not exists public.cms_admins (
  user_id uuid primary key,
  display_name text not null,
  active boolean not null default true,
  created_at timestamptz not null default now()
);

create table if not exists public.categories (
  id uuid primary key default gen_random_uuid(),
  name text not null unique,
  slug text not null unique,
  display_order integer not null default 0,
  created_at timestamptz not null default now()
);

create table if not exists public.projects (
  id uuid primary key default gen_random_uuid(),
  title text not null,
  slug text not null unique,
  category_id uuid references public.categories(id) on delete set null,
  description text not null default '',
  client_name text not null default '',
  project_date date,
  tags text[] not null default '{}',
  featured boolean not null default false,
  display_order integer not null default 0,
  status text not null default 'draft' check (status in ('draft','published')),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.project_images (
  id uuid primary key default gen_random_uuid(),
  project_id uuid not null references public.projects(id) on delete cascade,
  storage_path text not null,
  public_url text not null,
  alt_text text not null default '',
  display_order integer not null default 0,
  sha256 text,
  created_at timestamptz not null default now()
);

create table if not exists public.documents (
  id uuid primary key default gen_random_uuid(),
  title text not null,
  slug text not null unique,
  description text not null default '',
  category text not null default 'Resume',
  tags text[] not null default '{}',
  cover_url text,
  pdf_url text not null,
  storage_path text not null,
  cover_storage_path text,
  file_size bigint,
  page_count integer,
  featured boolean not null default false,
  display_order integer not null default 0,
  status text not null default 'draft' check (status in ('draft','published')),
  sha256 text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.media (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  mime_type text not null,
  size_bytes bigint not null,
  storage_path text not null,
  public_url text not null,
  sha256 text,
  created_at timestamptz not null default now()
);

alter table public.cms_admins enable row level security;
alter table public.categories enable row level security;
alter table public.projects enable row level security;
alter table public.project_images enable row level security;
alter table public.documents enable row level security;
alter table public.media enable row level security;

create or replace function public.is_cms_admin()
returns boolean language sql security definer set search_path = public as $$
  select exists (
    select 1 from public.cms_admins
    where user_id = auth.uid() and active = true
  );
$$;

create policy "categories_public_read" on public.categories for select using (true);
create policy "categories_admin_all" on public.categories for all using (public.is_cms_admin()) with check (public.is_cms_admin());

create policy "projects_public_read" on public.projects for select using (status='published');
create policy "projects_admin_all" on public.projects for all using (public.is_cms_admin()) with check (public.is_cms_admin());

create policy "project_images_public_read" on public.project_images for select using (
  exists (select 1 from public.projects p where p.id=project_id and p.status='published')
);
create policy "project_images_admin_all" on public.project_images for all using (public.is_cms_admin()) with check (public.is_cms_admin());

create policy "documents_public_read" on public.documents for select using (status='published');
create policy "documents_admin_all" on public.documents for all using (public.is_cms_admin()) with check (public.is_cms_admin());

create policy "media_admin_all" on public.media for all using (public.is_cms_admin()) with check (public.is_cms_admin());

insert into public.categories(name,slug,display_order) values
('Branding','branding',10),
('Social Media Design','social-media-design',20),
('Advertising','advertising',30),
('Educational Design','educational-design',40),
('Print Design','print-design',50),
('Posters','posters',60),
('Digital Content','digital-content',70),
('Motion Graphics','motion-graphics',80)
on conflict(name) do nothing;

insert into storage.buckets(id,name,public,file_size_limit,allowed_mime_types)
values ('portfolio-media','portfolio-media',true,52428800,array[
  'image/jpeg','image/png','image/webp','application/pdf'
])
on conflict(id) do update set public=excluded.public,file_size_limit=excluded.file_size_limit,allowed_mime_types=excluded.allowed_mime_types;

create policy "portfolio_media_public_read" on storage.objects for select using (bucket_id='portfolio-media');
create policy "portfolio_media_admin_insert" on storage.objects for insert with check (bucket_id='portfolio-media' and public.is_cms_admin());
create policy "portfolio_media_admin_update" on storage.objects for update using (bucket_id='portfolio-media' and public.is_cms_admin()) with check (bucket_id='portfolio-media' and public.is_cms_admin());
create policy "portfolio_media_admin_delete" on storage.objects for delete using (bucket_id='portfolio-media' and public.is_cms_admin());
