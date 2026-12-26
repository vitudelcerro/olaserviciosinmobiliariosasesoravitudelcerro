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
  image text not null default '',
  image_path text not null default '',
  description text not null default '',
  created_at timestamptz not null default now()
);

alter table public.properties alter column image set default '';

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

create table if not exists public.customer_reviews (
  id uuid primary key default gen_random_uuid(),
  reviewer_name text not null check (char_length(trim(reviewer_name)) between 2 and 60),
  comment text not null check (char_length(trim(comment)) between 10 and 500),
  quality_rating integer not null check (quality_rating between 1 and 5),
  attention_rating integer not null check (attention_rating between 1 and 5),
  price_rating integer not null check (price_rating between 1 and 5),
  is_approved boolean not null default false,
  created_at timestamptz not null default now()
);

alter table public.customer_reviews enable row level security;
grant select on public.customer_reviews to anon, authenticated;
grant insert on public.customer_reviews to anon, authenticated;
grant update, delete on public.customer_reviews to authenticated;

drop policy if exists "Public can read approved reviews" on public.customer_reviews;
create policy "Public can read approved reviews"
  on public.customer_reviews for select
  to anon, authenticated
  using (is_approved = true);

drop policy if exists "Admins can read all reviews" on public.customer_reviews;
create policy "Admins can read all reviews"
  on public.customer_reviews for select
  to authenticated
  using ((auth.jwt() -> 'app_metadata' ->> 'role') = 'admin');

drop policy if exists "Visitors can submit pending reviews" on public.customer_reviews;
create policy "Visitors can submit pending reviews"
  on public.customer_reviews for insert
  to anon, authenticated
  with check (is_approved = false);

drop policy if exists "Admins can moderate reviews" on public.customer_reviews;
create policy "Admins can moderate reviews"
  on public.customer_reviews for update
  to authenticated
  using ((auth.jwt() -> 'app_metadata' ->> 'role') = 'admin')
  with check ((auth.jwt() -> 'app_metadata' ->> 'role') = 'admin');

drop policy if exists "Admins can delete reviews" on public.customer_reviews;
create policy "Admins can delete reviews"
  on public.customer_reviews for delete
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
