-- ════════════════════════════════════════════════════════════════════
--  Rattache au compte les commandes passées « en invitée » avec le même email.
--  Seulement si l'email du compte a été CONFIRMÉ (preuve que c'est bien la cliente).
-- ════════════════════════════════════════════════════════════════════
create or replace function public.claim_guest_orders()
returns integer
language plpgsql
security definer
set search_path = ''
as $$
declare
  uid uuid := auth.uid();
  user_email text;
  n integer;
begin
  if uid is null then
    return 0;
  end if;
  select lower(email) into user_email from auth.users where id = uid and email_confirmed_at is not null;
  if user_email is null then
    return 0;
  end if;
  update public.orders set user_id = uid
    where user_id is null and lower(email) = user_email;
  get diagnostics n = row_count;
  return n;
end;
$$;

revoke all on function public.claim_guest_orders() from public, anon;
grant execute on function public.claim_guest_orders() to authenticated;
