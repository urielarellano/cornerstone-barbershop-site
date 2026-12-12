-- Lets each barber have their own prices. Run once, after 01-schema.sql.
-- Existing services become Emiliano's, since they came from his Booksy page.
-- A service with no barber set is shown for everyone.
-- Safe to run again: the second time it changes nothing.

do $$
begin
  if not exists (
    select 1 from information_schema.columns
    where table_schema = 'public' and table_name = 'services' and column_name = 'barber_id'
  ) then
    alter table public.services
      add column barber_id uuid references public.barbers on delete cascade;

    update public.services set barber_id = (
      select id from public.barbers where name ilike 'emiliano%' order by sort_order limit 1
    );
  end if;
end $$;

-- Tells the API about the new column right away.
notify pgrst, 'reload schema';

-- Shows the result: every service and whose it is.
select s.name, s.price_cents / 100.0 as price, coalesce(b.name, 'Everyone') as barber
from public.services s left join public.barbers b on b.id = s.barber_id
order by s.sort_order;
