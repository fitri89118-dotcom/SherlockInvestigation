-- Sherlock Investigation 3.0 cloud foundation
create extension if not exists pgcrypto;

create table if not exists public.sherlock_workspaces (
  id uuid primary key default gen_random_uuid(),
  access_code_hash text not null unique,
  payload jsonb not null default '{"cases":[],"chats":{}}'::jsonb,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.sherlock_sessions (
  id uuid primary key default gen_random_uuid(),
  workspace_id uuid not null references public.sherlock_workspaces(id) on delete cascade,
  token_hash text not null unique,
  expires_at timestamptz not null,
  created_at timestamptz not null default now()
);

create index if not exists sherlock_sessions_workspace_idx on public.sherlock_sessions(workspace_id);
create index if not exists sherlock_sessions_expiry_idx on public.sherlock_sessions(expires_at);

alter table public.sherlock_workspaces enable row level security;
alter table public.sherlock_sessions enable row level security;

-- Browser clients must never access these tables directly.
revoke all on public.sherlock_workspaces from anon, authenticated;
revoke all on public.sherlock_sessions from anon, authenticated;
