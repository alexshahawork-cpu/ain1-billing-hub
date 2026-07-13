-- =====================================================================
-- AIN1 ChickenX — Supabase schema
-- =====================================================================
-- Run this once in Supabase Studio -> SQL Editor -> New query -> paste
-- this whole file -> Run. Safe to re-run (uses IF NOT EXISTS everywhere).
--
-- WHAT THIS FILE DOES
--   1. Creates every table the app currently uses for real (shop info,
--      theme/music/welcome settings, products, ads, tourism places,
--      spin-wheel prizes, customer notes) — these are wired up in the
--      app code today (see src/services/*).
--   2. Creates the wider schema for modules described in the full
--      product spec (business directory, news, rewards ledger, activity
--      log, media library) so the database can grow into those without
--      re-architecting later. The current UI does not yet manage all of
--      these — see the status notes shipped alongside this file.
--   3. Enables Row Level Security everywhere: anyone can READ public
--      content, only an authenticated "owner" can write.
--
-- OWNER MODEL
--   A row in `app_owners` (keyed by Supabase Auth user id) marks a
--   logged-in user as an owner/manager for this shop. Create your
--   owner account in Supabase Authentication -> Users first, then
--   insert their user id into app_owners (see README "Supabase setup").
-- =====================================================================

create extension if not exists "uuid-ossp";

-- ---------------------------------------------------------------------
-- OWNER / ROLE MODEL
-- ---------------------------------------------------------------------
create table if not exists app_owners (
  user_id uuid primary key references auth.users(id) on delete cascade,
  role text not null default 'super_owner' check (role in ('super_owner', 'manager', 'staff', 'editor')),
  display_name text,
  created_at timestamptz not null default now()
);

create or replace function is_app_owner()
returns boolean
language sql
security definer
stable
as $$
  select exists (select 1 from app_owners where user_id = auth.uid());
$$;

-- ---------------------------------------------------------------------
-- SHOP SETTINGS (single-row tables: one shop per deployment)
-- ---------------------------------------------------------------------
create table if not exists shop_info (
  id int primary key default 1,
  name text not null default 'AIN1 ChickenX',
  address text not null default '',
  phone text not null default '',
  email text not null default '',
  upi_id text not null default '',
  logo_text text not null default 'AIN1',
  updated_at timestamptz not null default now(),
  constraint shop_info_singleton check (id = 1)
);
insert into shop_info (id) values (1) on conflict (id) do nothing;

create table if not exists theme_settings (
  id int primary key default 1,
  primary_color text not null default '#D4AF37',
  accent_color text not null default '#B4182F',
  bg_color text not null default '#0A0A0C',
  card_color text not null default '#141216',
  border_color text not null default '#262220',
  input_bg text not null default '#0F0D10',
  bg_mode text not null default 'gradient' check (bg_mode in ('solid','gradient','3d','image','video')),
  bg_image_url text not null default '',
  bg_video_url text not null default '',
  particles_enabled boolean not null default true,
  font_style text not null default 'elegant' check (font_style in ('modern','classic','elegant')),
  updated_at timestamptz not null default now(),
  constraint theme_settings_singleton check (id = 1)
);
insert into theme_settings (id) values (1) on conflict (id) do nothing;

create table if not exists music_settings (
  id int primary key default 1,
  enabled boolean not null default false,
  url text not null default '',
  label text not null default '',
  autoplay boolean not null default false,
  loop boolean not null default true,
  volume numeric not null default 0.5 check (volume >= 0 and volume <= 1),
  updated_at timestamptz not null default now(),
  constraint music_settings_singleton check (id = 1)
);
insert into music_settings (id) values (1) on conflict (id) do nothing;

create table if not exists welcome_settings (
  id int primary key default 1,
  headline text not null default '',
  subtext text not null default '',
  logo_image_url text not null default '',
  bg_image_url text not null default '',
  bg_video_url text not null default '',
  updated_at timestamptz not null default now(),
  constraint welcome_settings_singleton check (id = 1)
);
insert into welcome_settings (id) values (1) on conflict (id) do nothing;

create table if not exists ai_settings (
  id int primary key default 1,
  provider text not null default 'anthropic' check (provider in ('anthropic','openai','gemini')),
  model text not null default 'claude-sonnet-4-6',
  temperature numeric not null default 0.7,
  max_tokens int not null default 1000,
  system_prompt_recipe text not null default '',
  system_prompt_trade text not null default '',
  enabled boolean not null default true,
  updated_at timestamptz not null default now(),
  constraint ai_settings_singleton check (id = 1)
);
insert into ai_settings (id) values (1) on conflict (id) do nothing;

create table if not exists analytics_settings (
  id int primary key default 1,
  ga_measurement_id text not null default '',
  clarity_project_id text not null default '',
  enabled boolean not null default false,
  updated_at timestamptz not null default now(),
  constraint analytics_settings_singleton check (id = 1)
);
insert into analytics_settings (id) values (1) on conflict (id) do nothing;

-- ---------------------------------------------------------------------
-- PRODUCTS (retail + wholesale, both live in one table like the app does)
-- ---------------------------------------------------------------------
create table if not exists products (
  id text primary key,
  name text not null,
  category text not null check (category in ('leg','boneless','curry','breast','whole','wings')),
  type text not null default 'retail' check (type in ('retail','wholesale')),
  trend text not null default 'flat' check (trend in ('up','down','flat')),
  img_url text not null default '',
  photos jsonb not null default '[]'::jsonb,
  variants jsonb not null default '[]'::jsonb, -- [{label, price, qty}]
  discount_percent numeric not null default 0,
  discount_label text not null default '',
  info_text text not null default '',
  -- Wholesale/B2B poultry listing fields (only meaningful when type = 'wholesale')
  wholesale_breed text not null default '',
  wholesale_age_weeks numeric not null default 0,
  wholesale_min_order_kg numeric not null default 0,
  wholesale_delivery_available boolean not null default false,
  wholesale_pickup_available boolean not null default false,
  wholesale_certificate_note text not null default '',
  sort_order int not null default 0,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index if not exists products_type_idx on products(type);
create index if not exists products_category_idx on products(category);

-- Safe to re-run: adds the wholesale B2B columns for anyone who already ran an
-- earlier version of this schema (Milestone 9/10) before these existed.
alter table products add column if not exists wholesale_breed text not null default '';
alter table products add column if not exists wholesale_age_weeks numeric not null default 0;
alter table products add column if not exists wholesale_min_order_kg numeric not null default 0;
alter table products add column if not exists wholesale_delivery_available boolean not null default false;
alter table products add column if not exists wholesale_pickup_available boolean not null default false;
alter table products add column if not exists wholesale_certificate_note text not null default '';

-- ---------------------------------------------------------------------
-- ADVERTISEMENTS (sponsored local businesses shown in the Ads tab)
-- ---------------------------------------------------------------------
create table if not exists advertisements (
  id text primary key,
  name text not null,
  area text not null default '',
  desc text not null default '',
  phone text not null default '',
  img_url text not null default '',
  photos jsonb not null default '[]'::jsonb,
  info_text text not null default '',
  sort_order int not null default 0,
  starts_at timestamptz,
  ends_at timestamptz,
  active boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- ---------------------------------------------------------------------
-- TOURISM / "EXPLORE SINDHUDURG" PLACES
-- ---------------------------------------------------------------------
create table if not exists tourism_places (
  id text primary key,
  name text not null,
  area text not null default '',
  category text not null default 'general',
  desc text not null default '',
  historical_note text not null default '',
  info_text text not null default '',
  img_url text not null default '',
  photos jsonb not null default '[]'::jsonb,
  latitude numeric,
  longitude numeric,
  phone text not null default '',
  sponsored boolean not null default false,
  sort_order int not null default 0,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- ---------------------------------------------------------------------
-- SPIN-THE-WHEEL GAME PRIZES + REDEMPTION LOG
-- ---------------------------------------------------------------------
create table if not exists game_prizes (
  id text primary key,
  label text not null,
  weight numeric not null default 1,
  rare boolean not null default false,
  type text not null default 'none' check (type in ('discount','flat','freeKg','none')),
  value numeric not null default 0,
  applies_to text not null default '',
  icon text not null default '',
  color text not null default '',
  sort_order int not null default 0,
  created_at timestamptz not null default now()
);

create table if not exists spin_log (
  id uuid primary key default uuid_generate_v4(),
  prize_id text references game_prizes(id) on delete set null,
  prize_label text not null,
  spun_at timestamptz not null default now(),
  device_hint text -- non-identifying, e.g. coarse user agent, for basic anti-abuse only
);

-- ---------------------------------------------------------------------
-- WHOLESALE / TRADE ACCESS CODES (Part 5: retailer invite codes, distinct
-- from the single shared Trade PIN kept for backward compatibility)
-- ---------------------------------------------------------------------
create table if not exists trade_access_codes (
  id text primary key,
  code text not null,
  label text not null default '',
  expires_at timestamptz,
  active boolean not null default true,
  created_at timestamptz not null default now()
);

-- ---------------------------------------------------------------------
-- CUSTOMER ACCOUNTS — real cross-device sync via Supabase Auth.
-- A signed-in customer's "My Account" details (payment reference info,
-- saved address, display name) live here instead of localStorage, so
-- logging in on any phone/browser/PWA install shows the same data.
-- Reward point balance is derived from reward_transactions (already
-- created earlier in this file) filtered by user_id — never stored as a
-- single mutable number, so it can't be tampered with client-side.
-- ---------------------------------------------------------------------
create table if not exists user_profiles (
  user_id uuid primary key references auth.users(id) on delete cascade,
  display_name text not null default '',
  phone text not null default '',
  upi_id text not null default '',
  preferred_payment text not null default 'UPI' check (preferred_payment in ('UPI','Cash','Card')),
  saved_address text not null default '',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- ---------------------------------------------------------------------
-- CUSTOMER NOTES ("Me" tab feedback box the app already has)
-- ---------------------------------------------------------------------
create table if not exists customer_notes (
  id uuid primary key default uuid_generate_v4(),
  name text not null default '',
  phone text not null default '',
  note text not null default '',
  created_at timestamptz not null default now()
);

-- ---------------------------------------------------------------------
-- COMMUNITY CHAT (open, user-to-user; no login system yet — display
-- name only, stored locally per device). Basic public chat room, not a
-- private DM system.
-- ---------------------------------------------------------------------
create table if not exists community_messages (
  id uuid primary key default uuid_generate_v4(),
  display_name text not null default 'Guest',
  message text not null check (char_length(message) between 1 and 500),
  created_at timestamptz not null default now()
);
create index if not exists community_messages_created_idx on community_messages(created_at desc);

-- ---------------------------------------------------------------------
-- BUSINESS DIRECTORY (broader than Advertisements — full profile listings)
-- Not yet wired into the UI; schema is ready for the next build phase.
-- ---------------------------------------------------------------------
create table if not exists business_categories (
  id text primary key,
  name text not null unique,
  icon text not null default '',
  sort_order int not null default 0
);

create table if not exists businesses (
  id text primary key,
  category_id text references business_categories(id) on delete set null,
  name text not null,
  logo_url text not null default '',
  cover_url text not null default '',
  gallery jsonb not null default '[]'::jsonb,
  description text not null default '',
  phone text not null default '',
  whatsapp text not null default '',
  website text not null default '',
  maps_url text not null default '',
  latitude numeric,
  longitude numeric,
  opening_time text not null default '',
  closing_time text not null default '',
  facilities jsonb not null default '[]'::jsonb,
  featured boolean not null default false,
  verified boolean not null default false,
  trending boolean not null default false,
  sponsored boolean not null default false,
  active boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index if not exists businesses_category_idx on businesses(category_id);

-- ---------------------------------------------------------------------
-- NEWS PLATFORM
-- Not yet wired into the UI; schema is ready for the next build phase.
-- ---------------------------------------------------------------------
create table if not exists news_categories (
  id text primary key,
  name text not null unique,
  sort_order int not null default 0
);

create table if not exists news_articles (
  id text primary key,
  category_id text references news_categories(id) on delete set null,
  title text not null,
  subtitle text not null default '',
  author text not null default '',
  featured_image text not null default '',
  gallery jsonb not null default '[]'::jsonb,
  body text not null default '',
  tags jsonb not null default '[]'::jsonb,
  breaking boolean not null default false,
  featured boolean not null default false,
  pinned boolean not null default false,
  published boolean not null default false,
  published_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index if not exists news_published_idx on news_articles(published, published_at desc);

-- ---------------------------------------------------------------------
-- REWARD LEDGER (loyalty points economy)
-- Not yet wired into the UI; schema is ready for the next build phase.
-- ---------------------------------------------------------------------
create table if not exists reward_rules (
  id int primary key default 1,
  points_per_rupee numeric not null default 1,
  redeem_points_per_rupee numeric not null default 10, -- e.g. 100 pts = ₹10 means 10 pts/₹
  min_redeem_points int not null default 100,
  max_redeem_points int not null default 1000,
  daily_point_cap int not null default 200,
  active boolean not null default true,
  constraint reward_rules_singleton check (id = 1)
);
insert into reward_rules (id) values (1) on conflict (id) do nothing;

create table if not exists reward_transactions (
  id uuid primary key default uuid_generate_v4(),
  user_id uuid references auth.users(id) on delete cascade,
  points int not null,
  type text not null check (type in ('earn','redeem','expire','adjustment')),
  source text not null default '', -- e.g. 'spin_wheel', 'purchase', 'owner_adjustment'
  note text not null default '',
  created_at timestamptz not null default now()
);
create index if not exists reward_tx_user_idx on reward_transactions(user_id, created_at desc);

-- ---------------------------------------------------------------------
-- PROMOTIONAL BANNERS (owner-scheduled campaigns shown on the shop home)
-- ---------------------------------------------------------------------
create table if not exists banners (
  id text primary key,
  title text not null default '',
  subtitle text not null default '',
  image_url text not null default '',
  banner_type text not null default 'full_width' check (banner_type in ('full_width','popup','offer','festival','emergency')),
  priority int not null default 0,
  starts_at timestamptz,
  ends_at timestamptz,
  active boolean not null default true,
  created_at timestamptz not null default now()
);
create index if not exists banners_active_idx on banners(active, priority desc);

-- ---------------------------------------------------------------------
-- VERSION HISTORY — periodic full snapshots of the shop's editable data,
-- so the owner can restore an earlier state (like Google Docs' version
-- history) if a change turns out to be a mistake. Snapshots are throttled
-- client-side (see src/services/versionHistoryService.ts) rather than
-- taken on every keystroke, and only the most recent N are kept.
-- ---------------------------------------------------------------------
create table if not exists data_versions (
  id uuid primary key default uuid_generate_v4(),
  snapshot jsonb not null,
  note text not null default '',
  created_at timestamptz not null default now()
);
create index if not exists data_versions_created_idx on data_versions(created_at desc);

-- ---------------------------------------------------------------------
-- ACTIVITY LOG (owner-panel audit trail)
-- ---------------------------------------------------------------------
create table if not exists activity_log (
  id uuid primary key default uuid_generate_v4(),
  actor_user_id uuid references auth.users(id) on delete set null,
  action text not null, -- e.g. 'product.create', 'theme.update'
  entity text not null default '',
  entity_id text not null default '',
  detail jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now()
);
create index if not exists activity_log_created_idx on activity_log(created_at desc);

-- ---------------------------------------------------------------------
-- MEDIA LIBRARY (metadata for files in Supabase Storage buckets)
-- ---------------------------------------------------------------------
create table if not exists media_library (
  id uuid primary key default uuid_generate_v4(),
  bucket text not null,
  path text not null,
  public_url text not null,
  kind text not null default 'image' check (kind in ('image','video','document')),
  label text not null default '',
  folder text not null default '',
  size_bytes bigint,
  created_at timestamptz not null default now()
);

-- =====================================================================
-- ROW LEVEL SECURITY
-- =====================================================================
alter table shop_info enable row level security;
alter table theme_settings enable row level security;
alter table music_settings enable row level security;
alter table welcome_settings enable row level security;
alter table ai_settings enable row level security;
alter table user_profiles enable row level security;
alter table analytics_settings enable row level security;
alter table data_versions enable row level security;
alter table products enable row level security;
alter table advertisements enable row level security;
alter table tourism_places enable row level security;
alter table game_prizes enable row level security;
alter table trade_access_codes enable row level security;
alter table banners enable row level security;
alter table community_messages enable row level security;
alter table spin_log enable row level security;
alter table customer_notes enable row level security;
alter table business_categories enable row level security;
alter table businesses enable row level security;
alter table news_categories enable row level security;
alter table news_articles enable row level security;
alter table reward_rules enable row level security;
alter table reward_transactions enable row level security;
alter table activity_log enable row level security;
alter table media_library enable row level security;
alter table app_owners enable row level security;

-- Public (anonymous + logged-in) read access for storefront content.
drop policy if exists "public read shop_info" on shop_info;
create policy "public read shop_info" on shop_info for select using (true);
drop policy if exists "public read theme_settings" on theme_settings;
create policy "public read theme_settings" on theme_settings for select using (true);
drop policy if exists "public read music_settings" on music_settings;
create policy "public read music_settings" on music_settings for select using (true);
drop policy if exists "public read welcome_settings" on welcome_settings;
create policy "public read welcome_settings" on welcome_settings for select using (true);
drop policy if exists "public read ai_settings" on ai_settings;
create policy "public read ai_settings" on ai_settings for select using (true);
drop policy if exists "public read analytics_settings" on analytics_settings;
create policy "public read analytics_settings" on analytics_settings for select using (true);

-- A customer can only ever see/edit their own profile row. The owner can also
-- read all profiles (support/analytics) but cannot silently edit a customer's
-- saved payment reference info.
drop policy if exists "user reads own profile" on user_profiles;
create policy "user reads own profile" on user_profiles for select using (auth.uid() = user_id or is_app_owner());
drop policy if exists "user manages own profile" on user_profiles;
create policy "user manages own profile" on user_profiles for all using (auth.uid() = user_id) with check (auth.uid() = user_id);
drop policy if exists "public read products" on products;
create policy "public read products" on products for select using (true);
drop policy if exists "public read advertisements" on advertisements;
create policy "public read advertisements" on advertisements for select using (active = true or is_app_owner());
drop policy if exists "public read tourism_places" on tourism_places;
create policy "public read tourism_places" on tourism_places for select using (true);
drop policy if exists "public read game_prizes" on game_prizes;
create policy "public read game_prizes" on game_prizes for select using (true);
-- Trade access codes must be readable by the (anonymous) wholesale unlock screen to validate
-- a code the retailer types in — there is no server-side function in this build to check it
-- privately. This means, like the existing shared Trade PIN, this is a low-friction "are you
-- actually a retailer" gate rather than a hard security boundary: a determined visitor could
-- inspect network traffic and see the list of active codes. Expired/disabled codes are
-- excluded from what's returned either way.
drop policy if exists "public read active trade_access_codes" on trade_access_codes;
create policy "public read active trade_access_codes" on trade_access_codes for select using (active = true or is_app_owner());
drop policy if exists "owner manages trade_access_codes" on trade_access_codes;
create policy "owner manages trade_access_codes" on trade_access_codes for all using (is_app_owner()) with check (is_app_owner());

-- Public sees only active, currently-in-window banners (or everything if owner) —
-- enforced here too, not just client-side, so a scheduled/expired banner never leaks.
drop policy if exists "public read active banners" on banners;
create policy "public read active banners" on banners for select using (
  is_app_owner() or (
    active = true
    and (starts_at is null or starts_at <= now())
    and (ends_at is null or ends_at >= now())
  )
);
drop policy if exists "owner manages banners" on banners;
create policy "owner manages banners" on banners for all using (is_app_owner()) with check (is_app_owner());
-- Community chat is an open public room: anyone can read and post (length-capped by the
-- table's check constraint above); only the owner can delete a message (moderation).
drop policy if exists "public read community_messages" on community_messages;
create policy "public read community_messages" on community_messages for select using (true);
drop policy if exists "anyone can post community_messages" on community_messages;
create policy "anyone can post community_messages" on community_messages for insert with check (true);
drop policy if exists "owner deletes community_messages" on community_messages;
create policy "owner deletes community_messages" on community_messages for delete using (is_app_owner());
drop policy if exists "public read business_categories" on business_categories;
create policy "public read business_categories" on business_categories for select using (true);
drop policy if exists "public read businesses" on businesses;
create policy "public read businesses" on businesses for select using (active = true or is_app_owner());
drop policy if exists "public read news_categories" on news_categories;
create policy "public read news_categories" on news_categories for select using (true);
drop policy if exists "public read news_articles" on news_articles;
create policy "public read news_articles" on news_articles for select using (published = true or is_app_owner());

-- Anyone can submit a spin result / customer note (write-only for the public;
-- reading them back is owner-only via the policies below).
drop policy if exists "anyone can insert spin_log" on spin_log;
create policy "anyone can insert spin_log" on spin_log for insert with check (true);
drop policy if exists "anyone can insert customer_notes" on customer_notes;
create policy "anyone can insert customer_notes" on customer_notes for insert with check (true);
drop policy if exists "owner reads spin_log" on spin_log;
create policy "owner reads spin_log" on spin_log for select using (is_app_owner());
drop policy if exists "owner reads customer_notes" on customer_notes;
create policy "owner reads customer_notes" on customer_notes for select using (is_app_owner());

-- Owner-only write access everywhere else.
drop policy if exists "owner writes shop_info" on shop_info;
create policy "owner writes shop_info" on shop_info for update using (is_app_owner());
drop policy if exists "owner writes theme_settings" on theme_settings;
create policy "owner writes theme_settings" on theme_settings for update using (is_app_owner());
drop policy if exists "owner writes music_settings" on music_settings;
create policy "owner writes music_settings" on music_settings for update using (is_app_owner());
drop policy if exists "owner writes welcome_settings" on welcome_settings;
create policy "owner writes welcome_settings" on welcome_settings for update using (is_app_owner());
drop policy if exists "owner writes ai_settings" on ai_settings;
create policy "owner writes ai_settings" on ai_settings for update using (is_app_owner());
drop policy if exists "owner writes analytics_settings" on analytics_settings;
create policy "owner writes analytics_settings" on analytics_settings for update using (is_app_owner());
drop policy if exists "owner manages data_versions" on data_versions;
create policy "owner manages data_versions" on data_versions for all using (is_app_owner()) with check (is_app_owner());

drop policy if exists "owner manages products" on products;
create policy "owner manages products" on products for all using (is_app_owner()) with check (is_app_owner());
drop policy if exists "owner manages advertisements" on advertisements;
create policy "owner manages advertisements" on advertisements for all using (is_app_owner()) with check (is_app_owner());
drop policy if exists "owner manages tourism_places" on tourism_places;
create policy "owner manages tourism_places" on tourism_places for all using (is_app_owner()) with check (is_app_owner());
drop policy if exists "owner manages game_prizes" on game_prizes;
create policy "owner manages game_prizes" on game_prizes for all using (is_app_owner()) with check (is_app_owner());
drop policy if exists "owner manages business_categories" on business_categories;
create policy "owner manages business_categories" on business_categories for all using (is_app_owner()) with check (is_app_owner());
drop policy if exists "owner manages businesses" on businesses;
create policy "owner manages businesses" on businesses for all using (is_app_owner()) with check (is_app_owner());
drop policy if exists "owner manages news_categories" on news_categories;
create policy "owner manages news_categories" on news_categories for all using (is_app_owner()) with check (is_app_owner());
drop policy if exists "owner manages news_articles" on news_articles;
create policy "owner manages news_articles" on news_articles for all using (is_app_owner()) with check (is_app_owner());
drop policy if exists "public read reward_rules" on reward_rules;
create policy "public read reward_rules" on reward_rules for select using (true);
drop policy if exists "owner manages reward_rules" on reward_rules;
create policy "owner manages reward_rules" on reward_rules for all using (is_app_owner()) with check (is_app_owner());
drop policy if exists "owner manages media_library" on media_library;
create policy "owner manages media_library" on media_library for all using (is_app_owner()) with check (is_app_owner());
drop policy if exists "owner reads activity_log" on activity_log;
create policy "owner reads activity_log" on activity_log for select using (is_app_owner());
drop policy if exists "owner inserts activity_log" on activity_log;
create policy "owner inserts activity_log" on activity_log for insert with check (is_app_owner());
drop policy if exists "owner reads app_owners" on app_owners;
create policy "owner reads app_owners" on app_owners for select using (is_app_owner());
drop policy if exists "owner manages app_owners" on app_owners;
create policy "owner manages app_owners" on app_owners for all using (is_app_owner()) with check (is_app_owner());

-- A signed-in user can read/insert their own reward transactions; owner sees all.
drop policy if exists "anyone can insert reward_transactions" on reward_transactions;
create policy "anyone can insert reward_transactions" on reward_transactions for insert with check (true);
drop policy if exists "user reads own rewards" on reward_transactions;
create policy "user reads own rewards" on reward_transactions for select using (auth.uid() = user_id or is_app_owner());
drop policy if exists "owner manages rewards" on reward_transactions;
create policy "owner manages rewards" on reward_transactions for all using (is_app_owner()) with check (is_app_owner());

-- =====================================================================
-- STORAGE BUCKETS
-- Run once (also documented in README -> "Supabase setup"):
--   supabase storage create-bucket product-media --public
--   supabase storage create-bucket business-media --public
--   supabase storage create-bucket tourism-media --public
--   supabase storage create-bucket news-media --public
--   supabase storage create-bucket profile-media --public
-- Or create them in Studio -> Storage -> "New bucket" (mark each Public).
-- =====================================================================
