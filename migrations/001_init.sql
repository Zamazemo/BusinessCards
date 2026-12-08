create table if not exists clients (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  phone text not null unique,
  birthday date,
  loyalty_stamps integer not null default 0 check (loyalty_stamps >= 0),
  notes text not null default '',
  created_at timestamptz not null default now()
);

create table if not exists bookings (
  id uuid primary key default gen_random_uuid(),
  client_id uuid not null references clients(id) on delete cascade,
  service text not null,
  slot_at timestamptz not null,
  status text not null default 'confirmed' check (status in ('confirmed', 'completed', 'cancelled', 'no_show')),
  reminded boolean not null default false,
  created_at timestamptz not null default now()
);

create index if not exists bookings_slot_at_idx on bookings (slot_at);
create index if not exists bookings_client_id_idx on bookings (client_id);

create table if not exists campaigns (
  id uuid primary key default gen_random_uuid(),
  title text not null,
  body text not null,
  discount_pct integer not null default 0 check (discount_pct >= 0 and discount_pct <= 100),
  occasion text not null default 'عام',
  audience_count integer not null default 0,
  created_at timestamptz not null default now()
);

create table if not exists messages (
  id uuid primary key default gen_random_uuid(),
  client_id uuid references clients(id) on delete set null,
  kind text not null check (kind in ('birthday', 'reminder', 'offer', 'loyalty')),
  title text not null,
  body text not null,
  status text not null default 'queued' check (status in ('queued', 'sent', 'failed')),
  scheduled_for timestamptz,
  sent_at timestamptz,
  created_at timestamptz not null default now()
);

create index if not exists messages_kind_idx on messages (kind);
create index if not exists messages_status_idx on messages (status);
