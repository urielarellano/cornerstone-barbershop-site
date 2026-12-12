-- Gives each barber their own Booksy rating, and fills in Jon Angulo's details.
-- Run once, after 04-barber-access.sql. Safe to run again: it won't add anything
-- twice or overwrite text that was changed in the admin.
-- Jon's details are from his public Booksy page, Dec 2026.

begin;

-- Each barber's rating. These replace the review_stats table, which is no longer used.
alter table public.barbers
  add column if not exists rating numeric(2,1) check (rating between 0 and 5),
  add column if not exists review_count int check (review_count >= 0),
  add column if not exists synced_at timestamptz;

update public.barbers b
set rating = s.rating, review_count = s.review_count, synced_at = s.synced_at
from public.review_stats s
where b.name = 'Emiliano Arteaga' and b.rating is null;

do $$
declare
  jon uuid;
  emiliano uuid := (select id from public.barbers where name = 'Emiliano Arteaga' order by sort_order limit 1);
begin
  -- Only the untouched placeholder is filled in, so a second run skips all of this.
  update public.barbers set
    name = 'Jon Angulo',
    bio = 'Jon cuts hair and beards by appointment. He doesn''t take walk-ins, so book ahead on Booksy.',
    booking_url = 'https://booksy.com/en-us/433571_jon-angulo_barber-shop_120944_mendota',
    rating = 5.0,
    review_count = 157,
    synced_at = now()
  where id = (select id from public.barbers where name = 'Second barber' order by sort_order limit 1)
  returning id into jon;

  if jon is null then
    raise notice 'No "Second barber" placeholder found, so Jon was not added.';
    return;
  end if;

  insert into public.barber_hours (barber_id, hours) values
    (jon, '{"1":[["08:00","16:00"]],"4":[["08:00","18:00"]],"5":[["08:00","18:00"]]}')
  on conflict (barber_id) do update set hours = excluded.hours
  where barber_hours.hours = '{}'::jsonb;

  if not exists (select 1 from public.services where barber_id = jon) then
    insert into public.services (name, price_cents, price_is_from, duration_min, barber_id, sort_order) values
      ('Haircut', 4000, true, 45, jon, 101),
      ('Haircut and beard', 6000, true, 60, jon, 102);
  end if;

  -- The reviews already on the site came from Emiliano's page.
  update public.testimonials set barber_id = emiliano
  where barber_id is null and author in ('Oziel', 'Curtis', 'Manny');

  insert into public.testimonials (author, quote, barber_id, sort_order) values
    ('Mike', 'Great cut! Professional service! Fair price!', jon, 101),
    ('Jose', 'Jon doesn''t miss with the cuts!', jon, 102);

  -- Answers that were only true with one barber.
  update public.faqs
  set answer = 'Press any Book button and pick your barber. Then choose a service and a time on their Booksy page.'
  where answer = 'Pick a service and a time on Booksy. The Book buttons on this page take you straight there.';

  update public.faqs
  set answer = 'Yes. Emiliano has a kids haircut for ages 13 and younger.'
  where answer = 'Yes. There is a kids haircut for ages 13 and younger.';

  -- Still hidden: Emiliano's half is missing.
  update public.faqs
  set answer = 'DRAFT: Jon is by appointment only. Add Emiliano''s walk-in policy, then make this visible.'
  where answer = 'DRAFT: add the walk-in policy, then make this visible.';
end $$;

-- A word in [brackets] links to Instagram.
update public.services
set description = 'Message Emiliano directly [here] to set it up'
where description = 'Message Emiliano directly to set it up';

update public.faqs
set answer = 'Sometimes. Message Emiliano directly [here] to ask about an after-hours appointment.'
where answer = 'Sometimes. Message Emiliano directly to ask about an after-hours appointment.';

commit;

-- Tells the API about the new columns right away.
notify pgrst, 'reload schema';

-- Shows the result: each barber, their rating and how many prices they have.
select b.name, b.rating, b.review_count, b.booking_url,
  (select count(*) from public.services s where s.barber_id = b.id) as prices
from public.barbers b order by b.sort_order;
