-- Run once in Supabase > SQL Editor before uploading this version.
-- This migration keeps existing content and adds Bibliography + four-layer metadata.

alter table public.content_items drop constraint if exists content_items_kind_check;
alter table public.content_items add constraint content_items_kind_check check (kind in ('output','resource','bibliography'));

alter table public.content_items add column if not exists course_zh text;
alter table public.content_items add column if not exists course_en text;
alter table public.content_items add column if not exists course_it text;

alter table public.content_items add column if not exists fields_zh text[] not null default '{}';
alter table public.content_items add column if not exists fields_en text[] not null default '{}';
alter table public.content_items add column if not exists fields_it text[] not null default '{}';

alter table public.content_items add column if not exists keywords_zh text[] not null default '{}';
alter table public.content_items add column if not exists keywords_en text[] not null default '{}';
alter table public.content_items add column if not exists keywords_it text[] not null default '{}';

update public.content_items set
  fields_zh = case when cardinality(fields_zh)=0 and coalesce(field_zh,'')<>'' then array[field_zh] else fields_zh end,
  fields_en = case when cardinality(fields_en)=0 and coalesce(field_en,'')<>'' then array[field_en] else fields_en end,
  fields_it = case when cardinality(fields_it)=0 and coalesce(field_it,'')<>'' then array[field_it] else fields_it end,
  keywords_zh = case when cardinality(keywords_zh)=0 then coalesce(tags_zh,'{}') else keywords_zh end,
  keywords_en = case when cardinality(keywords_en)=0 then coalesce(tags_en,'{}') else keywords_en end,
  keywords_it = case when cardinality(keywords_it)=0 then coalesce(tags_it,'{}') else keywords_it end;
