-- Production migration: enable user-private access control for public.generations.
--
-- Anonymous product usage remains available at the application layer, but anonymous
-- generations are intentionally not persisted into private history. This keeps the
-- ownership model simple: every persisted private row must belong to a real user.
--
-- Service role / secret-key writes may still exist in trusted maintenance or backfill
-- scripts, but they must not become the default read path for user history. Normal
-- history/detail access should flow through authenticated clients and these policies.

alter table public.generations enable row level security;

revoke all on public.generations from anon;
revoke all on public.generations from authenticated;
grant select, insert, update, delete on public.generations to authenticated;

drop policy if exists "generations_select_own_rows" on public.generations;
drop policy if exists "generations_insert_own_rows" on public.generations;
drop policy if exists "generations_update_own_rows" on public.generations;
drop policy if exists "generations_delete_own_rows" on public.generations;

create policy "generations_select_own_rows"
on public.generations
for select
to authenticated
using (user_id = auth.uid());

create policy "generations_insert_own_rows"
on public.generations
for insert
to authenticated
with check (
  user_id = auth.uid()
  and user_id is not null
);

create policy "generations_update_own_rows"
on public.generations
for update
to authenticated
using (user_id = auth.uid())
with check (user_id = auth.uid());

create policy "generations_delete_own_rows"
on public.generations
for delete
to authenticated
using (user_id = auth.uid());
