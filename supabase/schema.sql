-- ============================================================================
-- Justin Idoine Real Estate — Production PostgreSQL / Supabase Schema
-- ============================================================================

create extension if not exists "pgcrypto";

-- 1. Strapi-style CMS Document Store (Single Types + Collections)
create table if not exists public.cms_documents (
  id text primary key,
  payload jsonb not null,
  updated_at timestamptz not null default now()
);

-- 2. CRM Leads Table (Indexed for Google Ads Attribution & Category Filtering)
create table if not exists public.leads (
  id text primary key,
  category text not null,
  status text not null default 'new',
  email text not null,
  gclid text,
  utm_campaign text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  payload jsonb not null
);

create index if not exists idx_leads_created_at on public.leads (created_at desc);
create index if not exists idx_leads_category on public.leads (category);
create index if not exists idx_leads_status on public.leads (status);
create index if not exists idx_leads_gclid on public.leads (gclid) where gclid is not null;

-- 3. Conversion & Engagement Tracking Events
create table if not exists public.tracking_events (
  id text primary key,
  event_name text not null,
  lead_id text references public.leads(id) on delete set null,
  created_at timestamptz not null default now(),
  payload jsonb not null
);

create index if not exists idx_tracking_events_created_at on public.tracking_events (created_at desc);
create index if not exists idx_tracking_events_name on public.tracking_events (event_name);

-- 4. Property Email Alert Subscriptions
create table if not exists public.property_alerts (
  id text primary key,
  email text not null,
  created_at timestamptz not null default now(),
  payload jsonb not null
);

create index if not exists idx_property_alerts_email on public.property_alerts (email);

-- 5. Enable Row Level Security (Server-Side Service Role Only)
alter table public.cms_documents enable row level security;
alter table public.leads enable row level security;
alter table public.tracking_events enable row level security;
alter table public.property_alerts enable row level security;

-- Lock down direct anon access; all reads/writes go through Next.js API routes
create policy "Deny anon cms_documents" on public.cms_documents for all using (false);
create policy "Deny anon leads" on public.leads for all using (false);
create policy "Deny anon tracking_events" on public.tracking_events for all using (false);
create policy "Deny anon property_alerts" on public.property_alerts for all using (false);
