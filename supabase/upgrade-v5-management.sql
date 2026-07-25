-- Run once in Supabase > SQL Editor before uploading the management upgrade.
-- Keeps all existing content. Adds drafts, publishing, pinning, trash and safer public access.

alter table public.content_items add column if not exists status text not null default 'published';
alter table public.content_items drop constraint if exists content_items_status_check;
alter table public.content_items add constraint content_items_status_check check (status in ('draft','published'));
alter table public.content_items add column if not exists pinned boolean not null default false;
alter table public.content_items add column if not exists deleted_at timestamptz;
alter table public.content_items add column if not exists duplicated_from uuid references public.content_items(id) on delete set null;

create or replace function public.set_updated_at() returns trigger language plpgsql as $$
begin new.updated_at=now(); return new; end
$$;
drop trigger if exists content_items_updated_at on public.content_items;
create trigger content_items_updated_at before update on public.content_items for each row execute function public.set_updated_at();

alter table public.content_items enable row level security;
drop policy if exists "Public can read content" on public.content_items;
drop policy if exists "Public can read published content" on public.content_items;
drop policy if exists "Authenticated users can read all content" on public.content_items;
create policy "Public can read published content" on public.content_items
  for select to anon using (status='published' and deleted_at is null);
create policy "Authenticated users can read all content" on public.content_items
  for select to authenticated using (true);
