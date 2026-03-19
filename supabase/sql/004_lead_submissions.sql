create extension if not exists "pgcrypto";

create table if not exists public.lead_submissions (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  contact text not null,
  problem text not null,
  source text not null default 'website',
  status text not null default 'new',
  created_at timestamptz not null default timezone('utc', now())
);

create index if not exists lead_submissions_created_at_idx
  on public.lead_submissions (created_at desc);

alter table public.lead_submissions enable row level security;

revoke all on public.lead_submissions from anon;
revoke all on public.lead_submissions from authenticated;
grant insert on public.lead_submissions to anon, authenticated;

drop policy if exists "lead_submissions_public_insert" on public.lead_submissions;

create policy "lead_submissions_public_insert"
on public.lead_submissions
for insert
to anon, authenticated
with check (
  char_length(trim(name)) > 0
  and char_length(trim(contact)) > 1
  and char_length(trim(problem)) > 7
  and char_length(source) > 0
);
