-- Run this AFTER the foundation migration. Replace the email with the exact
-- email of the existing Supabase Auth account you use to sign in to CRECHE.
-- This does not create a new account and does not change its password.

insert into public.creche_admins (user_id)
select id
from auth.users
where lower(email) = lower('REPLACE_WITH_YOUR_SUPABASE_LOGIN_EMAIL')
on conflict (user_id) do nothing;

-- Verify that exactly the intended account has been allowlisted:
select u.email, a.created_at
from public.creche_admins a
join auth.users u on u.id = a.user_id;
