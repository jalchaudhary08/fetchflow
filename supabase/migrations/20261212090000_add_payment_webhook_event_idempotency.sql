create table if not exists public.webhook_events (
  id uuid primary key default gen_random_uuid(),
  provider text not null check (provider in ('stripe', 'razorpay')),
  event_id text not null,
  event_type text not null,
  status text not null default 'received' check (status in ('received', 'processed', 'failed')),
  attempts integer not null default 1 check (attempts >= 1),
  payload_sha256 text,
  last_error text,
  received_at timestamptz not null default now(),
  processed_at timestamptz,
  unique (provider, event_id)
);

create index if not exists webhook_events_status_received_idx
  on public.webhook_events (status, received_at);

alter table public.webhook_events enable row level security;
revoke all on table public.webhook_events from anon, authenticated;
grant select, insert, update on table public.webhook_events to service_role;
