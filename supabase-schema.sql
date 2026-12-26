create table if not exists public.properties (
  id uuid primary key default gen_random_uuid(),
  title text not null,
  operation text not null check (operation in ('Comprar', 'Alquilar')),
  location text not null,
  type text not null check (type in ('Casa', 'Departamento', 'Casa de campo')),
  price text not null,
  beds integer not null default 0 check (beds between 0 and 30),
  baths integer not null default 0 check (baths between 0 and 30),
  area numeric not null default 0 check (area between 0 and 100000),
  image text not null default 'assets/house-coast.svg',
  image_path text not null default '',
  description text not null default '',
  created_at timestamptz not null default now()
);

alter table public.properties enable row level security;
grant select on public.properties to anon, authenticated;
grant insert, delete on public.properties to authenticated;

drop policy if exists "Public can read properties" on public.properties;
create policy "Public can read properties"
  on public.properties for select
  to anon, authenticated
  using (true);

drop policy if exists "Admins can insert properties" on public.properties;
create policy "Admins can insert properties"
  on public.properties for insert
  to authenticated
  with check ((auth.jwt() -> 'app_metadata' ->> 'role') = 'admin');

drop policy if exists "Admins can delete properties" on public.properties;
create policy "Admins can delete properties"
  on public.properties for delete
  to authenticated
  using ((auth.jwt() -> 'app_metadata' ->> 'role') = 'admin');

insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values (
  'property-images',
  'property-images',
  true,
  8388608,
  array['image/jpeg', 'image/png', 'image/webp']
)
on conflict (id) do update
set public = excluded.public,
    file_size_limit = excluded.file_size_limit,
    allowed_mime_types = excluded.allowed_mime_types;

drop policy if exists "Public can read property images" on storage.objects;
create policy "Public can read property images"
  on storage.objects for select
  to public
  using (bucket_id = 'property-images');

drop policy if exists "Admins can upload property images" on storage.objects;
create policy "Admins can upload property images"
  on storage.objects for insert
  to authenticated
  with check (
    bucket_id = 'property-images'
    and (auth.jwt() -> 'app_metadata' ->> 'role') = 'admin'
  );

drop policy if exists "Admins can delete property images" on storage.objects;
create policy "Admins can delete property images"
  on storage.objects for delete
  to authenticated
  using (
    bucket_id = 'property-images'
    and (auth.jwt() -> 'app_metadata' ->> 'role') = 'admin'
  );
