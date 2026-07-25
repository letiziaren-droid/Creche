-- Run this entire file once in Supabase > SQL Editor.
create extension if not exists pgcrypto;

create table if not exists public.content_items (
  id uuid primary key default gen_random_uuid(),
  kind text not null check (kind in ('output','resource','bibliography')),
  original_language text not null default 'zh' check (original_language in ('zh','en','it')),
  date text, source_url text, file_url text, file_name text, file_path text,
  title_zh text, title_en text, title_it text,
  category_zh text, category_en text, category_it text,
  field_zh text, field_en text, field_it text,
  course_zh text, course_en text, course_it text,
  fields_zh text[] not null default '{}', fields_en text[] not null default '{}', fields_it text[] not null default '{}',
  summary_zh text, summary_en text, summary_it text,
  body_zh text, body_en text, body_it text,
  tags_zh text[] not null default '{}', tags_en text[] not null default '{}', tags_it text[] not null default '{}',
  keywords_zh text[] not null default '{}', keywords_en text[] not null default '{}', keywords_it text[] not null default '{}',
  created_at timestamptz not null default now(), updated_at timestamptz not null default now()
);

create or replace function public.set_updated_at() returns trigger language plpgsql as $$begin new.updated_at=now(); return new; end$$;
drop trigger if exists content_items_updated_at on public.content_items;
create trigger content_items_updated_at before update on public.content_items for each row execute function public.set_updated_at();

alter table public.content_items enable row level security;
drop policy if exists "Public can read content" on public.content_items;
create policy "Public can read content" on public.content_items for select using (true);
drop policy if exists "Authenticated users can insert" on public.content_items;
create policy "Authenticated users can insert" on public.content_items for insert to authenticated with check (true);
drop policy if exists "Authenticated users can update" on public.content_items;
create policy "Authenticated users can update" on public.content_items for update to authenticated using (true) with check (true);
drop policy if exists "Authenticated users can delete" on public.content_items;
create policy "Authenticated users can delete" on public.content_items for delete to authenticated using (true);

insert into storage.buckets (id,name,public) values ('creche-files','creche-files',true) on conflict (id) do update set public=true;
drop policy if exists "Public can read creche files" on storage.objects;
create policy "Public can read creche files" on storage.objects for select using (bucket_id='creche-files');
drop policy if exists "Authenticated users can upload creche files" on storage.objects;
create policy "Authenticated users can upload creche files" on storage.objects for insert to authenticated with check (bucket_id='creche-files');
drop policy if exists "Authenticated users can delete creche files" on storage.objects;
create policy "Authenticated users can delete creche files" on storage.objects for delete to authenticated using (bucket_id='creche-files');
