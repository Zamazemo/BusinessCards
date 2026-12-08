alter table clients add column if not exists owner_id text not null default '';
alter table bookings add column if not exists owner_id text not null default '';
alter table campaigns add column if not exists owner_id text not null default '';
alter table messages add column if not exists owner_id text not null default '';

create index if not exists clients_owner_id_idx on clients (owner_id);
create index if not exists bookings_owner_id_idx on bookings (owner_id);
create index if not exists campaigns_owner_id_idx on campaigns (owner_id);
create index if not exists messages_owner_id_idx on messages (owner_id);
