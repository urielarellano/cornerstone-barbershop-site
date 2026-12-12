-- Lets a barber manage their own photos and prices, as well as their hours.
-- Run once, after 03-barber-prices.sql. Safe to run again.

begin;

-- Rows marked with their name. They can't touch anyone else's, or hand theirs over.
drop policy if exists "barber manages own photos" on public.photos;
create policy "barber manages own photos" on public.photos
  for all to authenticated
  using (barber_id = (select private.my_barber_id()))
  with check (barber_id = (select private.my_barber_id()));

drop policy if exists "barber manages own services" on public.services;
create policy "barber manages own services" on public.services
  for all to authenticated
  using (barber_id = (select private.my_barber_id()))
  with check (barber_id = (select private.my_barber_id()));

-- Picture files: a barber can add new ones, and see or remove ones they uploaded.
drop policy if exists "barber adds photo files" on storage.objects;
create policy "barber adds photo files" on storage.objects
  for insert to authenticated
  with check (bucket_id = 'photos' and (select private.my_barber_id()) is not null);

drop policy if exists "barber sees own photo files" on storage.objects;
create policy "barber sees own photo files" on storage.objects
  for select to authenticated
  using (
    bucket_id = 'photos' and owner_id = (select auth.uid())::text
    and (select private.my_barber_id()) is not null
  );

drop policy if exists "barber removes own photo files" on storage.objects;
create policy "barber removes own photo files" on storage.objects
  for delete to authenticated
  using (
    bucket_id = 'photos' and owner_id = (select auth.uid())::text
    and (select private.my_barber_id()) is not null
  );

-- The owner sees the whole list, so it is simply renumbered. A barber sees only
-- their own items, so those swap places among the spots they already hold and
-- everyone else's stay put.
create or replace function public.reorder_items(p_table text, p_ids uuid[]) returns void
language plpgsql security invoker set search_path = '' as $$
begin
  if p_table not in ('barbers', 'services', 'photos', 'testimonials', 'faqs') then
    raise exception 'unknown list';
  end if;
  if private.is_owner() then
    execute format(
      'update public.%I t set sort_order = o.n
       from unnest($1) with ordinality as o(id, n) where t.id = o.id', p_table
    ) using p_ids;
  else
    execute format(
      'update public.%1$I t set sort_order = spot.sort_order
       from unnest($1) with ordinality as o(id, n)
       join (
         select sort_order, row_number() over (order by sort_order, id) as n
         from public.%1$I where id = any($1)
       ) spot on spot.n = o.n
       where t.id = o.id', p_table
    ) using p_ids;
  end if;
end;
$$;

commit;
