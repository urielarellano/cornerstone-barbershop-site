-- Gives a login full control of the admin.
-- First create the user: Authentication > Users > Add user.
-- Then put that email below and run this. It should return one row.

insert into public.staff (user_id, email, role)
select u.id, u.email, 'owner'
from auth.users u
where lower(u.email) = lower('REPLACE_WITH_EMAIL@example.com')
on conflict (user_id) do update set role = 'owner'
returning email, role;
