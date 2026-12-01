create table if not exists public.sherlock_auth_rate_limits (
 key_hash text primary key,
 window_started_at timestamptz not null default now(),
 attempts integer not null default 0,
 updated_at timestamptz not null default now()
);
alter table public.sherlock_auth_rate_limits enable row level security;
revoke all on table public.sherlock_auth_rate_limits from anon, authenticated;
grant all on table public.sherlock_auth_rate_limits to service_role;
create or replace function public.sherlock_rate_limit(p_key_hash text,p_window_seconds integer default 900,p_max_attempts integer default 5)
returns boolean language plpgsql security definer set search_path=public as $$
declare v_attempts integer;
begin
 if p_key_hash is null or length(p_key_hash)<>64 or p_window_seconds<1 or p_window_seconds>86400 or p_max_attempts<1 or p_max_attempts>100 then raise exception 'Invalid rate limit parameters'; end if;
 insert into public.sherlock_auth_rate_limits(key_hash,window_started_at,attempts,updated_at) values(p_key_hash,now(),1,now())
 on conflict(key_hash) do update set
 attempts=case when public.sherlock_auth_rate_limits.window_started_at<=now()-make_interval(secs=>p_window_seconds) then 1 else public.sherlock_auth_rate_limits.attempts+1 end,
 window_started_at=case when public.sherlock_auth_rate_limits.window_started_at<=now()-make_interval(secs=>p_window_seconds) then now() else public.sherlock_auth_rate_limits.window_started_at end,
 updated_at=now()
 returning attempts into v_attempts;
 return v_attempts<=p_max_attempts;
end; $$;
revoke all on function public.sherlock_rate_limit(text,integer,integer) from public,anon,authenticated;
grant execute on function public.sherlock_rate_limit(text,integer,integer) to service_role;
