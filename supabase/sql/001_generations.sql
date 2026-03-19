-- Minimal persistence schema for anonymous-friendly generation history.
-- This version does not require Auth and keeps user_id / workspace_id nullable.
-- When Auth is introduced later, add RLS policies keyed by auth.uid() and workspace membership.

create extension if not exists "pgcrypto";

create table if not exists public.generations (
  id uuid primary key default gen_random_uuid(),
  type text not null check (type in ('prd', 'debug', 'checklist')),
  title text not null,
  summary text not null,
  preview text not null,
  tags text[] not null default '{}',
  input_payload jsonb not null,
  output_payload jsonb not null,
  created_at timestamptz not null default timezone('utc', now()),
  user_id uuid null,
  workspace_id uuid null
);

create index if not exists generations_created_at_idx
  on public.generations (created_at desc);

create index if not exists generations_type_idx
  on public.generations (type);

-- Optional future step:
-- 1. Enable RLS on public.generations
-- 2. Add INSERT/SELECT policies bound to auth.uid() and workspace_id
-- 3. Move anonymous writes behind a signed server-only workflow if needed
