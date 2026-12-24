-- SafeSaathi family alerts.
-- Run this once in the Supabase dashboard: SQL Editor > New query > paste > Run.
--
-- Stored: who sent an invite, when the parent agreed, and each alert's result,
-- scam type and time. Messages and screenshots are never stored.

begin;

create table public.family_links (
  id uuid primary key default gen_random_uuid(),
  -- The son or daughter who signed in and sent the invite.
  owner_id uuid not null references auth.users (id) on delete cascade,
  relation text not null check (relation in ('mother', 'father', 'other')),
  -- Only fingerprints of the secrets are kept, so a leaked table can't be used to join.
  invite_hash text unique,
  invite_expires_at timestamptz not null default now() + interval '7 days',
  device_hash text,
  agreed_at timestamptz,
  ended_at timestamptz,
  created_at timestamptz not null default now()
);

create index family_links_owner on public.family_links (owner_id);
create index family_links_device on public.family_links (device_hash);

create table public.alerts (
  id uuid primary key default gen_random_uuid(),
  link_id uuid not null references public.family_links (id) on delete cascade,
  verdict text not null check (verdict in ('scam', 'suspicious')),
  scam_type text check (scam_type in (
    'digital_arrest', 'bank_kyc', 'upi', 'courier',
    'electricity', 'lottery', 'job_loan', 'family_emergency'
  )),
  created_at timestamptz not null default now()
);

create index alerts_link_time on public.alerts (link_id, created_at desc);

-- Row Level Security: a signed-in person sees only their own family.
alter table public.family_links enable row level security;
alter table public.alerts enable row level security;

create policy "See own family links" on public.family_links
  for select to authenticated using (owner_id = (select auth.uid()));

create policy "Remove own family links" on public.family_links
  for delete to authenticated using (owner_id = (select auth.uid()));

create policy "See own family alerts" on public.alerts
  for select to authenticated using (
    exists (
      select 1 from public.family_links
      where family_links.id = alerts.link_id
        and family_links.owner_id = (select auth.uid())
    )
  );

-- The fingerprint columns are left out, so the app can't read them.
revoke all on public.family_links, public.alerts from public, anon, authenticated;
grant select (id, owner_id, relation, invite_expires_at, agreed_at, ended_at, created_at)
  on public.family_links to authenticated;
grant delete on public.family_links to authenticated;
grant select on public.alerts to authenticated;

-- Every other change goes through the functions below. "security definer" lets a
-- function pass the rules above, so each one checks its caller itself.

create function public.fingerprint(secret uuid) returns text
language sql immutable set search_path = ''
as $$ select encode(sha256(convert_to(secret::text, 'UTF8')), 'hex') $$;

-- Son or daughter: makes a one-time invite and returns its secret.
create function public.create_invite(p_relation text) returns uuid
language plpgsql security definer set search_path = ''
as $$
declare
  v_owner uuid := auth.uid();
  v_secret uuid := gen_random_uuid();
begin
  if v_owner is null then
    raise exception 'not signed in' using errcode = '42501';
  end if;
  -- Unused invites that ran out are no longer needed.
  delete from public.family_links
    where owner_id = v_owner and agreed_at is null and invite_expires_at < now();
  if (select count(*) from public.family_links where owner_id = v_owner) >= 10 then
    raise exception 'too many links' using errcode = 'P0001';
  end if;
  insert into public.family_links (owner_id, relation, invite_hash)
    values (v_owner, p_relation, public.fingerprint(v_secret));
  return v_secret;
end $$;

-- Parent: who is asking? Returns null when the invite is used, old or wrong.
create function public.invite_sender(p_invite uuid) returns text
language sql stable security definer set search_path = ''
as $$
  select users.email::text
  from public.family_links links join auth.users users on users.id = links.owner_id
  where links.invite_hash = public.fingerprint(p_invite)
    and links.agreed_at is null and links.invite_expires_at > now()
$$;

-- Parent: "I agree". Returns this device's secret, or null when the invite is no good.
create function public.accept_invite(p_invite uuid, p_device uuid default null) returns uuid
language plpgsql security definer set search_path = ''
as $$
declare
  v_device uuid := p_device;
  v_link public.family_links;
begin
  -- A secret we don't know is replaced, so nobody can choose their own.
  if v_device is null or not exists (
    select 1 from public.family_links where device_hash = public.fingerprint(v_device)
  ) then
    v_device := gen_random_uuid();
  end if;

  update public.family_links
    set agreed_at = now(), invite_hash = null, device_hash = public.fingerprint(v_device)
    where invite_hash = public.fingerprint(p_invite)
      and agreed_at is null and invite_expires_at > now()
    returning * into v_link;
  if v_link.id is null then
    return null;
  end if;

  -- Joining the same person again replaces the old link, so alerts don't arrive twice.
  delete from public.family_links
    where owner_id = v_link.owner_id and device_hash = v_link.device_hash
      and id <> v_link.id;
  return v_device;
end $$;

-- Parent: who gets alerts from this device?
create function public.sharing_with(p_device uuid) returns table (link_id uuid, email text)
language sql stable security definer set search_path = ''
as $$
  select links.id, users.email::text
  from public.family_links links join auth.users users on users.id = links.owner_id
  where links.device_hash = public.fingerprint(p_device)
  order by links.agreed_at
$$;

-- Parent: stop. Deletes the alerts, but the other person can still see that it stopped.
create function public.stop_sharing(p_device uuid, p_link uuid) returns boolean
language plpgsql security definer set search_path = ''
as $$
begin
  update public.family_links set ended_at = now(), device_hash = null
    where id = p_link and device_hash = public.fingerprint(p_device);
  if not found then
    return false;
  end if;
  delete from public.alerts where link_id = p_link;
  return true;
end $$;

-- Parent's device: tells everyone it shares with. Returns how many people that was.
create function public.record_alert(p_device uuid, p_verdict text, p_scam_type text default null)
returns integer
language plpgsql security definer set search_path = ''
as $$
declare
  v_count integer;
begin
  insert into public.alerts (link_id, verdict, scam_type)
    select id, p_verdict, p_scam_type from public.family_links
    where device_hash = public.fingerprint(p_device);
  get diagnostics v_count = row_count;
  return v_count;
end $$;

-- New functions can be called by everyone until that is taken away.
revoke execute on function
  public.fingerprint(uuid), public.create_invite(text), public.invite_sender(uuid),
  public.accept_invite(uuid, uuid), public.sharing_with(uuid),
  public.stop_sharing(uuid, uuid), public.record_alert(uuid, text, text)
  from public, anon, authenticated;
grant execute on function public.create_invite(text) to authenticated;
-- Parents have no account. The secret they hold is what proves who they are.
grant execute on function
  public.invite_sender(uuid), public.accept_invite(uuid, uuid), public.sharing_with(uuid),
  public.stop_sharing(uuid, uuid), public.record_alert(uuid, text, text)
  to anon, authenticated;

commit;
