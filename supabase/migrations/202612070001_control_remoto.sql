create table public.device_states (
  device_id text primary key check (device_id in (
    'entry-light', 'living-light', 'fan', 'dining-light',
    'kitchen-light', 'bathroom-light', 'garage-light', 'garage-gate'
  )),
  state boolean not null default false,
  updated_at timestamptz not null default now()
);

insert into public.device_states (device_id) values
  ('entry-light'), ('living-light'), ('fan'), ('dining-light'),
  ('kitchen-light'), ('bathroom-light'), ('garage-light'), ('garage-gate');

create table public.bridge_status (
  id smallint primary key default 1 check (id = 1),
  last_seen timestamptz,
  serial_connected boolean not null default false,
  last_public_command_at timestamptz
);

insert into public.bridge_status (id) values (1);

create table public.device_commands (
  id uuid primary key default gen_random_uuid(),
  device_id text not null references public.device_states(device_id),
  desired_state boolean not null,
  status text not null default 'queued' check (status in ('queued', 'processing', 'confirmed', 'failed', 'expired')),
  error text,
  created_at timestamptz not null default now(),
  expires_at timestamptz not null default (now() + interval '15 seconds'),
  claimed_at timestamptz,
  completed_at timestamptz
);

create index device_commands_queue_idx on public.device_commands (created_at)
  where status in ('queued', 'processing');

alter table public.device_states enable row level security;
alter table public.bridge_status enable row level security;
alter table public.device_commands enable row level security;

revoke all on public.device_states, public.bridge_status, public.device_commands from anon, authenticated;
grant select on public.device_states, public.bridge_status to anon, authenticated;

create or replace function public.submit_device_command(p_device_id text, p_state boolean)
returns uuid
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_command_id uuid;
  v_bridge public.bridge_status%rowtype;
begin
  perform pg_advisory_xact_lock(hashtextextended(p_device_id, 0));

  if not exists (select 1 from public.device_states where device_id = p_device_id) then
    raise exception 'invalid_device';
  end if;

  select * into v_bridge from public.bridge_status where id = 1 for update;
  if v_bridge.last_seen is null
    or v_bridge.last_seen < now() - interval '45 seconds'
    or not v_bridge.serial_connected then
    raise exception 'bridge_offline';
  end if;

  if v_bridge.last_public_command_at is not null
    and v_bridge.last_public_command_at > now() - interval '500 milliseconds' then
    raise exception 'rate_limited';
  end if;

  update public.device_commands
  set status = 'expired', completed_at = now()
  where status in ('queued', 'processing') and expires_at <= now();

  if exists (
    select 1 from public.device_commands
    where device_id = p_device_id and status in ('queued', 'processing')
  ) then
    raise exception 'command_pending';
  end if;

  insert into public.device_commands (device_id, desired_state)
  values (p_device_id, p_state)
  returning id into v_command_id;

  update public.bridge_status set last_public_command_at = now() where id = 1;
  return v_command_id;
end;
$$;

create or replace function public.claim_device_command()
returns table(id uuid, device_id text, desired_state boolean, expires_at timestamptz)
language plpgsql
security definer
set search_path = ''
as $$
begin
  update public.device_commands c
  set status = 'expired', completed_at = now()
  where c.status in ('queued', 'processing') and c.expires_at <= now();

  return query
  with candidate as (
    select c.id
    from public.device_commands c
    where c.expires_at > now()
      and (c.status = 'queued' or (c.status = 'processing' and c.claimed_at < now() - interval '8 seconds'))
    order by c.created_at
    for update skip locked
    limit 1
  )
  update public.device_commands c
  set status = 'processing', claimed_at = now()
  from candidate
  where c.id = candidate.id
  returning c.id, c.device_id, c.desired_state, c.expires_at;
end;
$$;

create or replace function public.report_device_state(
  p_device_id text,
  p_state boolean,
  p_command_id uuid default null,
  p_ok boolean default true,
  p_error text default null
)
returns void
language plpgsql
security definer
set search_path = ''
as $$
begin
  update public.device_states
  set state = p_state, updated_at = now()
  where device_id = p_device_id;

  if not found then raise exception 'invalid_device'; end if;

  if p_command_id is not null then
    update public.device_commands
    set status = case when p_ok and desired_state = p_state then 'confirmed' else 'failed' end,
        error = case when p_ok and desired_state = p_state then null else left(coalesce(p_error, 'state_mismatch'), 200) end,
        completed_at = now()
    where id = p_command_id and device_id = p_device_id and status = 'processing';
  end if;
end;
$$;

create or replace function public.set_bridge_status(p_serial_connected boolean)
returns void
language sql
security definer
set search_path = ''
as $$
  insert into public.bridge_status (id, last_seen, serial_connected)
  values (1, now(), p_serial_connected)
  on conflict (id) do update
    set last_seen = now(), serial_connected = excluded.serial_connected;
$$;

revoke all on function public.submit_device_command(text, boolean) from public, anon, authenticated;
revoke all on function public.claim_device_command() from public, anon, authenticated;
revoke all on function public.report_device_state(text, boolean, uuid, boolean, text) from public, anon, authenticated;
revoke all on function public.set_bridge_status(boolean) from public, anon, authenticated;
grant execute on function public.submit_device_command(text, boolean) to service_role;
grant execute on function public.claim_device_command() to service_role;
grant execute on function public.report_device_state(text, boolean, uuid, boolean, text) to service_role;
grant execute on function public.set_bridge_status(boolean) to service_role;
