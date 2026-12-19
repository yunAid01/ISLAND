-- Run only on the dedicated private staging database.
-- Progress is stored as one atomic checkpoint; no player emails, credentials or chat logs.
begin;

create table if not exists public.kkuik_checkpoints (
  island_id text primary key check (island_id = 'main'),
  revision bigint not null check (revision > 0),
  state jsonb not null check (
    jsonb_typeof(state) = 'object'
    and state ? 'schemaVersion'
    and jsonb_typeof(state -> 'schemaVersion') = 'number'
  ),
  saved_at timestamptz not null default now()
);

alter table public.kkuik_checkpoints enable row level security;
revoke all privileges on table public.kkuik_checkpoints from public, anon, authenticated, service_role;
grant select, insert, update on table public.kkuik_checkpoints to service_role;

-- No anonymous/authenticated policies. Only the server-side deployment credential
-- reads or writes checkpoints. Do not expose that credential to browser clients.
-- An adapter must compare the expected revision, reject stale writes, and validate
-- that only the intended gameplay fields are stored. Do not seed over an existing save.

commit;
