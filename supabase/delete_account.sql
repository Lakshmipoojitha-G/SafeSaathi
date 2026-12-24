-- Lets a signed-in son or daughter delete their own account.
-- Run this once in the Supabase dashboard, after family_alerts.sql.

begin;

-- Deleting the account also deletes its family links and alerts, because those
-- tables were created with "on delete cascade".
create function public.delete_account() returns void
language plpgsql security definer set search_path = ''
as $$
begin
  if auth.uid() is null then
    raise exception 'not signed in' using errcode = '42501';
  end if;
  delete from auth.users where id = auth.uid();
end $$;

revoke execute on function public.delete_account() from public, anon, authenticated;
grant execute on function public.delete_account() to authenticated;

commit;
