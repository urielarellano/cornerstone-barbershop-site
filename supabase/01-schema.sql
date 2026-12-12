-- The Cornerstone Barbershop: tables, permissions, photo storage, starter content.
-- Run once in a new Supabase project: SQL Editor > New query > paste > Run.
-- It runs as one transaction, so if anything fails nothing is left half-made.

begin;

-- ---------------------------------------------------------------- tables

-- Every editable piece of site text and contact info, as one JSON document.
-- The list of fields lives in src/lib/admin-fields.ts, so adding one needs no SQL.
create table public.site_content (
  id int primary key default 1 check (id = 1),
  content jsonb not null default '{}' check (jsonb_typeof(content) = 'object')
);

create table public.barbers (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  title text not null default '',
  bio text not null default '',
  photo_path text,
  booking_url text,
  instagram_url text,
  is_visible boolean not null default true,
  sort_order int not null default 0
);

-- Separate from barbers so a barber can be allowed to edit hours and nothing else.
-- Shape: {"1": [["09:00","14:00"],["15:00","19:00"]]}; keys are days, 0 = Sunday.
create table public.barber_hours (
  barber_id uuid primary key references public.barbers on delete cascade,
  hours jsonb not null default '{}'
    check (jsonb_typeof(hours) = 'object' and length(hours::text) < 2000)
);

create table public.services (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  description text not null default '',
  price_cents int not null check (price_cents >= 0),
  price_is_from boolean not null default false,
  duration_min int check (duration_min > 0),
  is_visible boolean not null default true,
  sort_order int not null default 0
);

create table public.photos (
  id uuid primary key default gen_random_uuid(),
  image_path text not null,
  caption text not null default '',
  style text not null default '',
  barber_id uuid references public.barbers on delete set null,
  is_visible boolean not null default true,
  sort_order int not null default 0
);

create table public.testimonials (
  id uuid primary key default gen_random_uuid(),
  author text not null,
  quote text not null,
  barber_id uuid references public.barbers on delete set null,
  is_featured boolean not null default false,
  is_visible boolean not null default true,
  sort_order int not null default 0
);

create table public.faqs (
  id uuid primary key default gen_random_uuid(),
  question text not null,
  answer text not null,
  is_visible boolean not null default true,
  sort_order int not null default 0
);

-- Booksy rating and review count, refreshed by the daily sync.
create table public.review_stats (
  id int primary key default 1 check (id = 1),
  rating numeric(2,1) not null check (rating between 0 and 5),
  review_count int not null check (review_count >= 0),
  synced_at timestamptz not null default now()
);

-- Who may sign in to /admin, and as what.
create table public.staff (
  user_id uuid primary key references auth.users on delete cascade,
  email text not null,
  role text not null check (role in ('owner', 'barber')),
  barber_id uuid unique references public.barbers on delete cascade,
  check (role = 'owner' or barber_id is not null)
);

-- ---------------------------------------------------------------- helpers

create schema private;
grant usage on schema private to authenticated;

create function private.is_owner() returns boolean
language sql stable security definer set search_path = '' as $$
  select exists (
    select 1 from public.staff
    where user_id = (select auth.uid()) and role = 'owner'
  );
$$;

create function private.my_barber_id() returns uuid
language sql stable security definer set search_path = '' as $$
  select barber_id from public.staff where user_id = (select auth.uid());
$$;

revoke execute on all functions in schema private from public;
grant execute on all functions in schema private to authenticated;

-- Saves a drag-and-drop order in one step. Runs with the caller's own
-- permissions, so only the owner's call changes anything.
create function public.reorder_items(p_table text, p_ids uuid[]) returns void
language plpgsql security invoker set search_path = '' as $$
begin
  if p_table not in ('barbers', 'services', 'photos', 'testimonials', 'faqs') then
    raise exception 'unknown list';
  end if;
  execute format(
    'update public.%I t set sort_order = o.n
     from unnest($1) with ordinality as o(id, n) where t.id = o.id', p_table
  ) using p_ids;
end;
$$;

revoke execute on function public.reorder_items from public, anon;
grant execute on function public.reorder_items to authenticated;

-- ---------------------------------------------------------------- permissions

revoke all on all tables in schema public from anon, authenticated;
grant all on all tables in schema public to service_role;

do $$
declare t text;
begin
  -- Visitors see visible rows. The owner sees and changes everything.
  foreach t in array array['barbers','services','photos','testimonials','faqs'] loop
    execute format('alter table public.%I enable row level security', t);
    execute format('grant select on public.%I to anon, authenticated', t);
    execute format('grant insert, update, delete on public.%I to authenticated', t);
    execute format('create policy "public reads visible" on public.%I for select to anon, authenticated using (is_visible)', t);
    execute format('create policy "owner does everything" on public.%I for all to authenticated using ((select private.is_owner())) with check ((select private.is_owner()))', t);
  end loop;

  foreach t in array array['site_content','review_stats'] loop
    execute format('alter table public.%I enable row level security', t);
    execute format('grant select on public.%I to anon, authenticated', t);
    execute format('grant update on public.%I to authenticated', t);
    execute format('create policy "public reads" on public.%I for select to anon, authenticated using (true)', t);
    execute format('create policy "owner updates" on public.%I for update to authenticated using ((select private.is_owner())) with check ((select private.is_owner()))', t);
  end loop;
end $$;

create policy "barber reads own profile" on public.barbers
  for select to authenticated using (id = (select private.my_barber_id()));

alter table public.barber_hours enable row level security;
grant select on public.barber_hours to anon, authenticated;
grant insert, update on public.barber_hours to authenticated;
create policy "public reads" on public.barber_hours
  for select to anon, authenticated using (true);
create policy "owner or that barber adds" on public.barber_hours
  for insert to authenticated
  with check ((select private.is_owner()) or barber_id = (select private.my_barber_id()));
create policy "owner or that barber updates" on public.barber_hours
  for update to authenticated
  using ((select private.is_owner()) or barber_id = (select private.my_barber_id()))
  with check ((select private.is_owner()) or barber_id = (select private.my_barber_id()));

-- Read-only from the app. Logins are created on the server with the secret key,
-- so nobody can promote themselves.
alter table public.staff enable row level security;
grant select on public.staff to authenticated;
create policy "read own row, owner reads all" on public.staff
  for select to authenticated
  using (user_id = (select auth.uid()) or (select private.is_owner()));

-- ---------------------------------------------------------------- photo storage

insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('photos', 'photos', true, 5242880, array['image/jpeg', 'image/png', 'image/webp']);

create policy "owner manages photos" on storage.objects
  for all to authenticated
  using (bucket_id = 'photos' and (select private.is_owner()))
  with check (bucket_id = 'photos' and (select private.is_owner()));

-- ---------------------------------------------------------------- starter content
-- Services, hours, rating and quotes are from Emiliano's Booksy page, Dec 2026.

insert into public.site_content (id, content) values (1, '{}');
insert into public.review_stats (id, rating, review_count) values (1, 5.0, 64);

with b as (
  insert into public.barbers (name, title, bio, booking_url, sort_order) values
    ('Emiliano Arteaga', 'Owner and barber',
     'Placeholder bio. Two or three sentences in Emiliano''s own words: how he started cutting, what he likes doing most, and what a first visit is like.',
     'https://booksy.com/en-us/1728394_emilianos_barber-shop_120944_mendota', 1),
    ('Second barber', 'Barber',
     'Placeholder bio. Name, photo, booking link and Instagram to come.', null, 2)
  returning id, sort_order
)
insert into public.barber_hours (barber_id, hours)
select id, case when sort_order = 1 then
  '{"1":[["09:00","14:00"],["15:00","19:00"]],"2":[["08:00","18:30"]],"3":[["08:00","18:30"]],"4":[["08:00","18:30"]],"5":[["08:00","18:30"]]}'::jsonb
  else '{}'::jsonb end
from b;

insert into public.services (name, description, price_cents, price_is_from, duration_min, sort_order) values
  ('Men''s haircut', '', 2500, false, 50, 1),
  ('Haircut and beard', '', 3000, false, 65, 2),
  ('Kids haircut', '13 and younger', 2000, false, 50, 3),
  ('Beard or lining', '', 1500, false, 30, 4),
  ('After-hours haircut', 'Message Emiliano directly to set it up', 3500, true, 30, 5);

insert into public.testimonials (author, quote, is_featured, sort_order) values
  ('Oziel', 'Great cut, really happy with how it turned out!', true, 1),
  ('Curtis', 'extremely professional and detailed highly recommended.', false, 2),
  ('Manny', '100% recommend', false, 3);

insert into public.faqs (question, answer, is_visible, sort_order) values
  ('How do I book?', 'Pick a service and a time on Booksy. The Book buttons on this page take you straight there.', true, 1),
  ('Do you cut kids'' hair?', 'Yes. There is a kids haircut for ages 13 and younger.', true, 2),
  ('Can I get a cut after hours?', 'Sometimes. Message Emiliano directly to ask about an after-hours appointment.', true, 3),
  ('What if I''m running late or need to cancel?', 'DRAFT: add the shop''s late and cancellation policy, then make this visible.', false, 4),
  ('Do you take walk-ins?', 'DRAFT: add the walk-in policy, then make this visible.', false, 5);

commit;
