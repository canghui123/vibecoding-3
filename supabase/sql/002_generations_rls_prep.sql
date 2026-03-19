-- Historical prep note only.
-- The formal executable migration now lives in:
--   supabase/sql/003_generations_rls_enable.sql
-- Keep this file for design traceability only.

alter table public.generations enable row level security;

-- Draft select policy:
-- Allow authenticated users to read only their own rows.
create policy "generations_select_own_rows"
on public.generations
for select
to authenticated
using (user_id = auth.uid());

-- Draft insert policy:
-- This assumes the future write path attaches the authenticated user ID on insert.
-- Adjust if writes remain fully server-side through a trusted backend role.
create policy "generations_insert_own_rows"
on public.generations
for insert
to authenticated
with check (user_id = auth.uid());

-- Optional future extension for workspace-scoped data:
-- create policy "generations_select_workspace_rows"
-- on public.generations
-- for select
-- to authenticated
-- using (
--   workspace_id is not null
--   and workspace_id in (
--     select workspace_id
--     from public.workspace_memberships
--     where user_id = auth.uid()
--   )
-- );
