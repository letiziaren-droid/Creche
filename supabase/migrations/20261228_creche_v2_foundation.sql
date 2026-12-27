-- CRECHE 2.0 foundation migration
-- ADDITIVE ONLY: preserves content_items and all existing rows/files.
-- Run only after exporting a database backup and downloading Storage backups.

begin;

-- 1) Extend existing records. Existing rows remain in Unsorted until the owner assigns a space.
alter table public.content_items
  add column if not exists space text not null default 'unassigned',
  add column if not exists category_id uuid,
  add column if not exists visibility text not null default 'public',
  add column if not exists metadata jsonb not null default '{}'::jsonb;

alter table public.content_items drop constraint if exists content_items_space_check;
alter table public.content_items add constraint content_items_space_check
  check (space in ('morrowind','university','personal','unassigned'));

alter table public.content_items drop constraint if exists content_items_visibility_check;
alter table public.content_items add constraint content_items_visibility_check
  check (visibility in ('public','private','unlisted'));

create index if not exists content_items_space_idx on public.content_items(space);
create index if not exists content_items_category_id_idx on public.content_items(category_id);
create index if not exists content_items_visibility_status_idx on public.content_items(visibility,status,deleted_at);

-- 2) Structured category tree shared by all archive spaces.
create table if not exists public.categories (
  id uuid primary key default gen_random_uuid(),
  space text not null check (space in ('morrowind','university','personal')),
  parent_id uuid references public.categories(id) on delete set null,
  slug text not null,
  name_zh text not null,
  name_en text not null,
  name_it text,
  description_zh text,
  description_en text,
  description_it text,
  icon text,
  sort_order integer not null default 0,
  is_active boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique(space,slug)
);

alter table public.content_items drop constraint if exists content_items_category_id_fkey;
alter table public.content_items add constraint content_items_category_id_fkey
  foreign key (category_id) references public.categories(id) on delete set null;

-- 3) Multiple files per record. Existing file_url/file_path/file_name columns are retained.
create table if not exists public.content_files (
  id uuid primary key default gen_random_uuid(),
  content_id uuid not null references public.content_items(id) on delete cascade,
  bucket_id text not null,
  storage_path text not null,
  file_name text not null,
  mime_type text,
  size_bytes bigint,
  sort_order integer not null default 0,
  created_at timestamptz not null default now(),
  unique(bucket_id,storage_path)
);
create index if not exists content_files_content_id_idx on public.content_files(content_id);

-- 4) Relations between records (for example: a paper linked to a map and a course note).
create table if not exists public.related_items (
  id uuid primary key default gen_random_uuid(),
  source_id uuid not null references public.content_items(id) on delete cascade,
  target_id uuid not null references public.content_items(id) on delete cascade,
  relation_type text not null default 'related',
  note text,
  created_at timestamptz not null default now(),
  check (source_id <> target_id),
  unique(source_id,target_id,relation_type)
);
create index if not exists related_items_source_idx on public.related_items(source_id);
create index if not exists related_items_target_idx on public.related_items(target_id);

-- 5) Visual settings are JSON so the Studio can evolve without repeated schema changes.
create table if not exists public.site_settings (
  scope text primary key check (scope in ('global','morrowind','university')),
  settings_json jsonb not null default '{}'::jsonb,
  updated_at timestamptz not null default now()
);

insert into public.site_settings(scope,settings_json) values
('global','{"background":"#F1F1E9","surface":"#FFFFFF","accent":"#5D8065","accentSoft":"#DFEBDD","text":"#26372F","muted":"#718078","glassOpacity":76,"blur":18,"radius":22,"layout":"masonry","motion":"gentle","backgroundStyle":"gradient","homeModules":["morrowind","university","recent"]}'::jsonb),
('morrowind','{"background":"#E9EEE5","surface":"#FFFFFF","accent":"#557D59","accentSoft":"#DDE9D9","text":"#2E4436","muted":"#718373","glassOpacity":73,"blur":20,"radius":24,"layout":"masonry","motion":"gentle","backgroundStyle":"gradient"}'::jsonb),
('university','{"background":"#F0EDF5","surface":"#FFFFFF","accent":"#806C9D","accentSoft":"#E7DFF0","text":"#3F354C","muted":"#81778E","glassOpacity":80,"blur":16,"radius":18,"layout":"editorial","motion":"gentle","backgroundStyle":"gradient"}'::jsonb)
on conflict (scope) do nothing;

-- 6) Seed starter categories. Old records are deliberately NOT auto-assigned.
insert into public.categories(space,slug,name_zh,name_en,name_it,icon,sort_order) values
('morrowind','flora','植物','Flora','Flora','flower-2',10),
('morrowind','fauna','动物','Fauna','Fauna','paw-print',20),
('morrowind','mythology','神话与宗教','Mythology & Religion','Mitologia e religione','moon-star',30),
('morrowind','geography','地理与地点','Geography & Places','Geografia e luoghi','map',40),
('morrowind','artifacts','文物与神器','Artifacts','Manufatti','gem',50),
('morrowind','game-files','游戏文件','Game Files','File di gioco','file-archive',60),
('university','courses','课程','Courses','Corsi','graduation-cap',10),
('university','bibliography','参考文献','Bibliography','Bibliografia','book-open',20),
('university','reading-notes','阅读笔记','Reading Notes','Appunti di lettura','notebook-pen',30),
('university','research-projects','研究项目','Research Projects','Progetti di ricerca','microscope',40),
('university','essays-papers','课程论文与成果','Essays & Papers','Saggi ed elaborati','file-text',50),
('university','thesis-archive','学位论文档案','Thesis Archive','Archivio tesi','library',60)
on conflict(space,slug) do nothing;

-- 7) Create an explicit administrator allowlist. Do not trust every authenticated user.
create table if not exists public.creche_admins (
  user_id uuid primary key references auth.users(id) on delete cascade,
  created_at timestamptz not null default now()
);
alter table public.creche_admins enable row level security;
revoke all on public.creche_admins from anon, authenticated;
grant select on public.creche_admins to authenticated;
drop policy if exists "Admins can read own admin row" on public.creche_admins;
create policy "Admins can read own admin row" on public.creche_admins
  for select to authenticated using (user_id = auth.uid());

create or replace function public.is_creche_admin()
returns boolean
language sql
stable
security definer
set search_path = public, auth
as $$
  select exists (select 1 from public.creche_admins where user_id = auth.uid());
$$;
revoke all on function public.is_creche_admin() from public;
grant execute on function public.is_creche_admin() to authenticated;

-- 8) Public visitors can read published public/unlisted records; only allowlisted admins can manage records.
alter table public.content_items enable row level security;
drop policy if exists "Public can read content" on public.content_items;
drop policy if exists "Public can read published content" on public.content_items;
drop policy if exists "Authenticated users can read all content" on public.content_items;
drop policy if exists "Public can read public archive records" on public.content_items;
drop policy if exists "Authenticated can read all archive records" on public.content_items;
drop policy if exists "Authenticated users can insert" on public.content_items;
drop policy if exists "Authenticated users can update" on public.content_items;
drop policy if exists "Authenticated users can delete" on public.content_items;
drop policy if exists "Creche admins can read all records" on public.content_items;
drop policy if exists "Creche admins can insert records" on public.content_items;
drop policy if exists "Creche admins can update records" on public.content_items;
drop policy if exists "Creche admins can delete records" on public.content_items;
create policy "Public can read public archive records" on public.content_items
  for select to anon using (status='published' and deleted_at is null and visibility in ('public','unlisted'));
create policy "Creche admins can read all records" on public.content_items
  for select to authenticated using (public.is_creche_admin());
create policy "Creche admins can insert records" on public.content_items
  for insert to authenticated with check (public.is_creche_admin());
create policy "Creche admins can update records" on public.content_items
  for update to authenticated using (public.is_creche_admin()) with check (public.is_creche_admin());
create policy "Creche admins can delete records" on public.content_items
  for delete to authenticated using (public.is_creche_admin());

-- 9) RLS for supporting tables. Admin mutations are allowlist-controlled.
alter table public.categories enable row level security;
drop policy if exists "Public can read active categories" on public.categories;
drop policy if exists "Authenticated can manage categories" on public.categories;
drop policy if exists "Creche admins can manage categories" on public.categories;
create policy "Public can read active categories" on public.categories
  for select to anon using (is_active=true);
create policy "Creche admins can manage categories" on public.categories
  for all to authenticated using (public.is_creche_admin()) with check (public.is_creche_admin());

alter table public.content_files enable row level security;
drop policy if exists "Public can read public record files" on public.content_files;
drop policy if exists "Authenticated can manage record files" on public.content_files;
drop policy if exists "Creche admins can manage record files" on public.content_files;
create policy "Public can read public record files" on public.content_files
  for select to anon using (
    bucket_id in ('creche-public','creche-files') and exists (
      select 1 from public.content_items i where i.id=content_files.content_id
      and i.status='published' and i.deleted_at is null and i.visibility in ('public','unlisted')
    )
  );
create policy "Creche admins can manage record files" on public.content_files
  for all to authenticated using (public.is_creche_admin()) with check (public.is_creche_admin());

alter table public.related_items enable row level security;
drop policy if exists "Public can read public record relations" on public.related_items;
drop policy if exists "Authenticated can manage record relations" on public.related_items;
drop policy if exists "Creche admins can manage record relations" on public.related_items;
create policy "Public can read public record relations" on public.related_items
  for select to anon using (
    exists (select 1 from public.content_items a where a.id=source_id and a.status='published' and a.deleted_at is null and a.visibility in ('public','unlisted'))
    and exists (select 1 from public.content_items b where b.id=target_id and b.status='published' and b.deleted_at is null and b.visibility in ('public','unlisted'))
  );
create policy "Creche admins can manage record relations" on public.related_items
  for all to authenticated using (public.is_creche_admin()) with check (public.is_creche_admin());

alter table public.site_settings enable row level security;
drop policy if exists "Public can read site design settings" on public.site_settings;
drop policy if exists "Authenticated can manage site design settings" on public.site_settings;
drop policy if exists "Creche admins can manage site design settings" on public.site_settings;
create policy "Public can read site design settings" on public.site_settings
  for select to anon using (scope in ('global','morrowind','university'));
create policy "Creche admins can manage site design settings" on public.site_settings
  for all to authenticated using (public.is_creche_admin()) with check (public.is_creche_admin());

-- Explicit table grants complement RLS; the policies above remain the actual row-level gate.
grant usage on schema public to anon, authenticated;
grant select on public.content_items, public.categories, public.content_files, public.related_items, public.site_settings to anon, authenticated;
grant insert, update, delete on public.content_items, public.categories, public.content_files, public.related_items, public.site_settings to authenticated;

-- 10) Create separate public and private buckets. Keep the existing creche-files bucket untouched.
insert into storage.buckets(id,name,public) values
  ('creche-public','creche-public',true),
  ('creche-private','creche-private',false)
on conflict (id) do update set public=excluded.public;

-- Public bucket reads are limited to objects intentionally uploaded there.
drop policy if exists "Public can read creche public objects" on storage.objects;
create policy "Public can read creche public objects" on storage.objects
  for select to anon using (bucket_id='creche-public');
drop policy if exists "Authenticated can read creche public objects" on storage.objects;
create policy "Authenticated can read creche public objects" on storage.objects
  for select to authenticated using (bucket_id='creche-public');

-- Private bucket objects require an authenticated session.
drop policy if exists "Authenticated can read creche private objects" on storage.objects;
create policy "Authenticated can read creche private objects" on storage.objects
  for select to authenticated using (bucket_id='creche-private' and public.is_creche_admin());
drop policy if exists "Authenticated can upload creche v2 objects" on storage.objects;
create policy "Authenticated can upload creche v2 objects" on storage.objects
  for insert to authenticated with check (bucket_id in ('creche-public','creche-private') and public.is_creche_admin());
drop policy if exists "Authenticated can update creche v2 objects" on storage.objects;
create policy "Authenticated can update creche v2 objects" on storage.objects
  for update to authenticated using (bucket_id in ('creche-public','creche-private') and public.is_creche_admin()) with check (bucket_id in ('creche-public','creche-private') and public.is_creche_admin());
drop policy if exists "Authenticated can delete creche v2 objects" on storage.objects;
create policy "Authenticated can delete creche v2 objects" on storage.objects
  for delete to authenticated using (bucket_id in ('creche-public','creche-private') and public.is_creche_admin());

-- Tighten the legacy bucket's old upload/delete policies too. Its public reads remain compatible.
drop policy if exists "Authenticated users can upload creche files" on storage.objects;
drop policy if exists "Authenticated users can delete creche files" on storage.objects;
drop policy if exists "Creche admins can manage legacy files" on storage.objects;
create policy "Creche admins can manage legacy files" on storage.objects
  for all to authenticated using (bucket_id='creche-files' and public.is_creche_admin())
  with check (bucket_id='creche-files' and public.is_creche_admin());

commit;
