create table if not exists public.khesh_execution_audit (
  id uuid primary key default gen_random_uuid(),
  request_id uuid not null,
  actor_id uuid not null references auth.users(id) on delete restrict,
  action text not null check (char_length(action) between 1 and 100),
  event_type text not null check (event_type in ('requested','completed','failed')),
  status text not null check (status in ('requested','completed','failed')),
  evidence_kind text not null check (evidence_kind in ('authoritative','stored','generated','demo')),
  source text not null,
  result jsonb,
  error text,
  created_at timestamptz not null default now()
);

create index if not exists khesh_execution_audit_actor_created_idx
  on public.khesh_execution_audit (actor_id, created_at desc);
create index if not exists khesh_execution_audit_request_idx
  on public.khesh_execution_audit (request_id, created_at);

alter table public.khesh_execution_audit enable row level security;

drop policy if exists "Users can read their own KHESH audit events" on public.khesh_execution_audit;
create policy "Users can read their own KHESH audit events"
  on public.khesh_execution_audit for select
  to authenticated using (auth.uid() = actor_id);

drop policy if exists "Users can append their own KHESH audit events" on public.khesh_execution_audit;
create policy "Users can append their own KHESH audit events"
  on public.khesh_execution_audit for insert
  to authenticated with check (auth.uid() = actor_id);

revoke update, delete on public.khesh_execution_audit from anon, authenticated;
grant select, insert on public.khesh_execution_audit to authenticated;
