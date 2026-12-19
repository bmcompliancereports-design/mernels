-- Mer-Nel's online shop schema (Postgres / Neon). Safe to run more than once.
create table if not exists branches (
  id text primary key,
  name text not null,
  address text not null default '',
  active boolean not null default true,
  daily_capacity int not null check (daily_capacity >= 0),
  slot_capacity int not null check (slot_capacity >= 0)
);

create table if not exists products (
  id text primary key,
  name text not null,
  available boolean not null default true
);

create table if not exists variants (
  product_id text not null references products(id) on delete cascade,
  id text not null,
  label text not null,
  price_centavos int not null check (price_centavos > 0),
  primary key (product_id, id)
);

create table if not exists orders (
  ref text primary key,
  view_token text not null,
  created_at timestamptz not null default now(),
  status text not null check (status in ('pending_payment','confirmed','preparing','ready','claimed','cancelled','expired')),
  branch_id text not null references branches(id),
  pickup_date date not null,
  pickup_time text not null,
  customer_name text not null,
  customer_mobile text not null,
  customer_email text not null default '',
  total_centavos int not null check (total_centavos > 0),
  payment_provider text not null default 'paymongo',
  checkout_session_id text,
  paid_at timestamptz,
  claim_code text unique,
  claimed_at timestamptz,
  livemode boolean not null default false
);
create index if not exists orders_slot_idx on orders (branch_id, pickup_date, pickup_time);

create table if not exists order_items (
  order_ref text not null references orders(ref) on delete cascade,
  line_no int not null,
  product_id text not null,
  variant_id text not null,
  name text not null,
  variant_label text not null,
  unit_centavos int not null,
  qty int not null check (qty between 1 and 10),
  occasion text not null default '',
  greeting text not null default '',
  primary key (order_ref, line_no)
);

create table if not exists payment_events (
  id text primary key,
  received_at timestamptz not null default now(),
  type text not null,
  order_ref text,
  payload jsonb not null
);

create table if not exists staff_users (
  email text primary key,
  name text not null,
  role text not null check (role in ('staff','owner')),
  branch_id text references branches(id),        -- null = all branches
  password_hash text not null,
  active boolean not null default true,
  created_at timestamptz not null default now()
);

create table if not exists order_events (
  id bigserial primary key,
  order_ref text not null references orders(ref) on delete cascade,
  at timestamptz not null default now(),
  actor text not null,
  from_status text,
  to_status text not null,
  note text not null default ''
);
create index if not exists order_events_ref_idx on order_events (order_ref);

create table if not exists login_failures (
  email text not null,
  at timestamptz not null default now()
);
create index if not exists login_failures_idx on login_failures (email, at);
