-- Beauty Bloom Supabase PostgreSQL Schema (Grant all schema privileges to anon, authenticated, and service_role)

create extension if not exists pgcrypto;

grant usage on schema public to anon, authenticated, service_role;
grant all privileges on all tables in schema public to anon, authenticated, service_role;
grant usage, select on all sequences in schema public to anon, authenticated, service_role;

create table if not exists public.bb_categories (
  id text primary key,
  name text not null,
  count_label text not null,
  image text not null,
  alt text not null,
  description text not null,
  sort_order integer not null default 0,
  created_at timestamptz not null default now()
);

create table if not exists public.bb_products (
  id text primary key,
  brand text not null default '',
  name text not null,
  short_name text not null,
  category text not null references public.bb_categories(id) on update cascade,
  price integer not null check (price >= 0),
  original_price integer check (original_price is null or original_price >= 0),
  rating numeric(3,2) not null default 4.8,
  review_count integer not null default 0,
  image text not null,
  alt text not null,
  badge text,
  featured boolean not null default false,
  bestseller boolean not null default false,
  new_arrival boolean not null default false,
  short_description text not null,
  full_description text not null,
  key_actives jsonb not null default '[]'::jsonb,
  skin_types jsonb not null default '[]'::jsonb,
  how_to_use text not null,
  variants jsonb not null default '[]'::jsonb,
  stock_qty integer not null default 50 check (stock_qty >= 0),
  sort_order integer not null default 0,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.bb_reviews (
  id text primary key,
  author text not null,
  location text not null,
  rating text not null,
  quote text not null,
  purchased_item text not null,
  product_id text not null references public.bb_products(id) on delete cascade,
  sort_order integer not null default 0,
  created_at timestamptz not null default now()
);

create table if not exists public.bb_faqs (
  id serial primary key,
  question text not null unique,
  answer text not null,
  sort_order integer not null default 0,
  created_at timestamptz not null default now()
);

create table if not exists public.bb_promo_codes (
  code text primary key,
  discount_percent integer not null check (discount_percent between 1 and 90),
  label text not null,
  active boolean not null default true,
  created_at timestamptz not null default now()
);

create table if not exists public.bb_users (
  id uuid primary key default gen_random_uuid(),
  email text not null unique,
  name text not null,
  phone text,
  password_hash text not null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.bb_user_states (
  user_id uuid primary key references public.bb_users(id) on delete cascade,
  cart jsonb not null default '[]'::jsonb,
  wishlist jsonb not null default '[]'::jsonb,
  updated_at timestamptz not null default now()
);

create table if not exists public.bb_orders (
  id uuid primary key default gen_random_uuid(),
  order_id text not null unique,
  user_id uuid references public.bb_users(id) on delete set null,
  customer_email text,
  customer_name text not null,
  phone text not null,
  address text not null,
  city text not null,
  pin_code text not null,
  payment_method text not null check (payment_method in ('UPI', 'Card', 'COD')),
  items jsonb not null,
  subtotal integer not null check (subtotal >= 0),
  discount integer not null default 0 check (discount >= 0),
  shipping integer not null default 0 check (shipping >= 0),
  total integer not null check (total >= 0),
  status text not null,
  tracking_number text not null,
  tracking_step integer not null default 2 check (tracking_step between 1 and 4),
  estimated_delivery text not null,
  return_info jsonb,
  cancel_info jsonb,
  created_at_label text not null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.bb_contact_messages (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  email text not null,
  message text not null,
  created_at timestamptz not null default now()
);

create table if not exists public.bb_newsletter_subscribers (
  id uuid primary key default gen_random_uuid(),
  email text not null unique,
  created_at timestamptz not null default now()
);

-- Grant privileges again after table creation
grant all privileges on all tables in schema public to anon, authenticated, service_role;
grant usage, select on all sequences in schema public to anon, authenticated, service_role;
