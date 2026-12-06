-- NAVO project: aakhu run karo.
-- JUNO project (table pehla thi chhe): fakt niche na "ALTER" ane "GRANT" wali lines run karo.
create table if not exists public.lectures (
  id bigint generated always as identity primary key,
  title text not null,
  description text not null default '',
  published_at date not null default current_date,
  pdf_url text, video_url text, audio_url text,
  pdf_name text, video_name text, audio_name text,
  created_at timestamptz not null default now()
);
alter table public.lectures add column if not exists pdf_name text, add column if not exists video_name text, add column if not exists audio_name text;

alter table public.lectures enable row level security;
drop policy if exists "public read" on public.lectures;
drop policy if exists "admin write" on public.lectures;
create policy "public read" on public.lectures for select using (true);
create policy "admin write" on public.lectures for all to authenticated using (true) with check (true);

grant usage on schema public to anon, authenticated;
grant select on public.lectures to anon, authenticated;
grant insert, update, delete on public.lectures to authenticated;

insert into storage.buckets (id, name, public) values ('lectures','lectures',true) on conflict do nothing;
drop policy if exists "files public read" on storage.objects;
drop policy if exists "files admin insert" on storage.objects;
drop policy if exists "files admin delete" on storage.objects;
create policy "files public read" on storage.objects for select using (bucket_id = 'lectures');
create policy "files admin insert" on storage.objects for insert to authenticated with check (bucket_id = 'lectures');
create policy "files admin delete" on storage.objects for delete to authenticated using (bucket_id = 'lectures');

-- Live update (realtime) mate
do $$ begin
  alter publication supabase_realtime add table public.lectures;
exception when duplicate_object then null; end $$;
