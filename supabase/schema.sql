-- ORENZO Production Database Schema for Supabase (PostgreSQL)
-- Includes Row Level Security (RLS) for Landlord, Tenant, and Admin isolation.
-- Do NOT store plain-text passwords, OTPs, or payment secrets in this database.

create extension if not exists "pgcrypto";

-- 1. USERS (Extends auth.users)
create table if not exists public.users (
  id uuid primary key references auth.users(id) on delete cascade,
  mobile text unique not null,
  role text check (role in ('landlord', 'tenant', 'admin')) not null default 'tenant',
  is_verified boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- 2. PROFILES
create table if not exists public.profiles (
  id uuid primary key references public.users(id) on delete cascade,
  full_name text not null,
  email text,
  mobile text not null,
  city text,
  state text,
  business_name text,
  pan_last4 text,
  updated_at timestamptz not null default now()
);

-- 3. PROPERTIES
create table if not exists public.properties (
  id uuid primary key default gen_random_uuid(),
  landlord_id uuid not null references public.users(id) on delete cascade,
  name text not null,
  address text not null,
  city text not null,
  state text not null,
  pincode text,
  property_type text check (property_type in ('apartment', 'independent_house', 'pg_hostel', 'commercial')) not null,
  floors integer not null default 1 check (floors >= 1),
  total_rooms integer not null default 0 check (total_rooms >= 0),
  description text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- 4. ROOMS
create table if not exists public.rooms (
  id uuid primary key default gen_random_uuid(),
  property_id uuid not null references public.properties(id) on delete cascade,
  landlord_id uuid not null references public.users(id) on delete cascade,
  room_number text not null,
  floor_number integer not null default 1,
  room_type text check (room_type in ('single', 'double', 'triple', 'shared', 'studio', '1bhk', '2bhk', '3bhk')) not null,
  monthly_rent numeric(12,2) not null check (monthly_rent >= 0),
  total_beds integer not null default 1 check (total_beds >= 1),
  status text check (status in ('vacant', 'partially_occupied', 'occupied', 'maintenance')) not null default 'vacant',
  amenities text[] not null default '{}',
  created_at timestamptz not null default now(),
  unique(property_id, room_number)
);

-- 5. BEDS (For PG & Hostel Owners)
create table if not exists public.beds (
  id uuid primary key default gen_random_uuid(),
  room_id uuid not null references public.rooms(id) on delete cascade,
  property_id uuid not null references public.properties(id) on delete cascade,
  landlord_id uuid not null references public.users(id) on delete cascade,
  bed_label text not null,
  monthly_rent numeric(12,2) not null check (monthly_rent >= 0),
  is_occupied boolean not null default false,
  tenant_id uuid references public.users(id) on delete set null,
  unique(room_id, bed_label)
);

-- 6. TENANTS
create table if not exists public.tenants (
  id uuid primary key default gen_random_uuid(),
  user_id uuid references public.users(id) on delete set null,
  landlord_id uuid not null references public.users(id) on delete cascade,
  property_id uuid not null references public.properties(id) on delete cascade,
  room_id uuid not null references public.rooms(id) on delete cascade,
  bed_id uuid references public.beds(id) on delete set null,
  full_name text not null,
  mobile text not null,
  email text,
  monthly_rent numeric(12,2) not null check (monthly_rent >= 0),
  due_day integer not null default 5 check (due_day between 1 and 28),
  security_deposit numeric(12,2) not null default 0 check (security_deposit >= 0),
  status text check (status in ('active', 'notice_period', 'vacated')) not null default 'active',
  created_at timestamptz not null default now()
);

-- 7. RENTAL AGREEMENTS
create table if not exists public.rental_agreements (
  id uuid primary key default gen_random_uuid(),
  landlord_id uuid not null references public.users(id) on delete cascade,
  tenant_id uuid not null references public.tenants(id) on delete cascade,
  property_id uuid not null references public.properties(id) on delete cascade,
  room_id uuid not null references public.rooms(id) on delete cascade,
  start_date date not null,
  end_date date not null,
  monthly_rent numeric(12,2) not null check (monthly_rent >= 0),
  security_deposit numeric(12,2) not null default 0 check (security_deposit >= 0),
  notice_period_days integer not null default 30,
  status text check (status in ('active', 'expiring_soon', 'terminated', 'renewed')) not null default 'active',
  document_url text,
  created_at timestamptz not null default now()
);

-- 8. RENT SCHEDULES
create table if not exists public.rent_schedules (
  id uuid primary key default gen_random_uuid(),
  landlord_id uuid not null references public.users(id) on delete cascade,
  tenant_id uuid not null references public.tenants(id) on delete cascade,
  property_id uuid not null references public.properties(id) on delete cascade,
  room_id uuid not null references public.rooms(id) on delete cascade,
  billing_month text not null, -- e.g. '2026-12'
  due_date date not null,
  amount numeric(12,2) not null check (amount >= 0),
  late_fee numeric(12,2) not null default 0 check (late_fee >= 0),
  status text check (status in ('paid', 'pending', 'overdue', 'partially_paid')) not null default 'pending',
  reminder_stage integer not null default 0,
  paid_at timestamptz,
  created_at timestamptz not null default now(),
  unique(tenant_id, billing_month)
);

-- 9. PAYMENTS (Only updated via verified Cashfree server webhooks)
create table if not exists public.payments (
  id uuid primary key default gen_random_uuid(),
  rent_schedule_id uuid not null references public.rent_schedules(id) on delete restrict,
  landlord_id uuid not null references public.users(id) on delete cascade,
  tenant_id uuid not null references public.tenants(id) on delete cascade,
  cashfree_order_id text unique,
  cashfree_payment_id text unique,
  webhook_idempotency_key text unique,
  amount numeric(12,2) not null check (amount > 0),
  currency text not null default 'INR',
  method text,
  status text check (status in ('initiated', 'verified_paid', 'failed', 'refunded')) not null default 'initiated',
  verified_at timestamptz,
  failure_reason text,
  created_at timestamptz not null default now()
);

-- 10. RECEIPTS
create table if not exists public.receipts (
  id uuid primary key default gen_random_uuid(),
  receipt_number text unique not null,
  payment_id uuid unique not null references public.payments(id) on delete restrict,
  landlord_id uuid not null references public.users(id) on delete cascade,
  tenant_id uuid not null references public.tenants(id) on delete cascade,
  billing_month text not null,
  amount numeric(12,2) not null,
  issued_at timestamptz not null default now()
);

-- 11. EXPENSES
create table if not exists public.expenses (
  id uuid primary key default gen_random_uuid(),
  landlord_id uuid not null references public.users(id) on delete cascade,
  property_id uuid not null references public.properties(id) on delete cascade,
  category text not null,
  amount numeric(12,2) not null check (amount > 0),
  expense_date date not null,
  description text not null,
  created_at timestamptz not null default now()
);

-- 12. MAINTENANCE REQUESTS
create table if not exists public.maintenance_requests (
  id uuid primary key default gen_random_uuid(),
  landlord_id uuid not null references public.users(id) on delete cascade,
  tenant_id uuid not null references public.tenants(id) on delete cascade,
  property_id uuid not null references public.properties(id) on delete cascade,
  room_id uuid not null references public.rooms(id) on delete cascade,
  title text not null,
  category text not null,
  priority text check (priority in ('low', 'medium', 'high', 'urgent')) not null default 'medium',
  description text not null,
  status text check (status in ('open', 'in_progress', 'resolved')) not null default 'open',
  resolved_at timestamptz,
  created_at timestamptz not null default now()
);

-- 13. NOTIFICATIONS (Deduplicated via idempotency_key)
create table if not exists public.notifications (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.users(id) on delete cascade,
  title text not null,
  body text not null,
  type text check (type in ('rent_reminder', 'payment_confirmed', 'maintenance_update', 'announcement', 'overdue')) not null,
  idempotency_key text unique,
  is_read boolean not null default false,
  channel text check (channel in ('in_app', 'sms', 'email')) not null default 'in_app',
  created_at timestamptz not null default now()
);

-- 14. SPONSORED ADVERTISEMENTS (Admin-managed only)
create table if not exists public.advertisements (
  id uuid primary key default gen_random_uuid(),
  sponsor_name text not null,
  category text check (category in ('furniture', 'broadband', 'cleaning', 'moving', 'home_services')) not null,
  headline text not null,
  description text not null,
  cta_label text not null,
  destination_url text not null,
  target_role text check (target_role in ('all', 'landlord', 'tenant')) not null default 'all',
  is_active boolean not null default false,
  created_at timestamptz not null default now()
);

-- 15. SUPPORT TICKETS & CONTACT INQUIRIES
create table if not exists public.support_tickets (
  id uuid primary key default gen_random_uuid(),
  user_id uuid references public.users(id) on delete set null,
  name text not null,
  email text not null,
  subject text not null,
  message text not null,
  status text check (status in ('open', 'in_review', 'resolved')) not null default 'open',
  admin_reply text,
  created_at timestamptz not null default now()
);

-- ============================================================
-- ROW LEVEL SECURITY (RLS)
-- ============================================================

alter table public.users enable row level security;
alter table public.profiles enable row level security;
alter table public.properties enable row level security;
alter table public.rooms enable row level security;
alter table public.beds enable row level security;
alter table public.tenants enable row level security;
alter table public.rental_agreements enable row level security;
alter table public.rent_schedules enable row level security;
alter table public.payments enable row level security;
alter table public.receipts enable row level security;
alter table public.expenses enable row level security;
alter table public.maintenance_requests enable row level security;
alter table public.notifications enable row level security;
alter table public.advertisements enable row level security;
alter table public.support_tickets enable row level security;

-- Helper: Check if current user is admin
create or replace function public.is_admin()
returns boolean as $$
  select exists (
    select 1 from public.users where id = auth.uid() and role = 'admin'
  );
$$ language sql security definer stable;

-- Users & Profiles: owner or admin only
create policy "users_select_own" on public.users for select using (id = auth.uid() or public.is_admin());
create policy "profiles_select_own" on public.profiles for select using (id = auth.uid() or public.is_admin());
create policy "profiles_update_own" on public.profiles for update using (id = auth.uid());

-- Properties: landlord manages own; tenant can view linked property
create policy "properties_landlord_all" on public.properties for all using (landlord_id = auth.uid() or public.is_admin());
create policy "properties_tenant_select" on public.properties for select using (
  exists (select 1 from public.tenants t where t.property_id = properties.id and t.user_id = auth.uid())
);

-- Rooms & Beds
create policy "rooms_landlord_all" on public.rooms for all using (landlord_id = auth.uid() or public.is_admin());
create policy "rooms_tenant_select" on public.rooms for select using (
  exists (select 1 from public.tenants t where t.room_id = rooms.id and t.user_id = auth.uid())
);
create policy "beds_landlord_all" on public.beds for all using (landlord_id = auth.uid() or public.is_admin());

-- Tenants & Agreements
create policy "tenants_landlord_all" on public.tenants for all using (landlord_id = auth.uid() or public.is_admin());
create policy "tenants_self_select" on public.tenants for select using (user_id = auth.uid());
create policy "agreements_landlord_all" on public.rental_agreements for all using (landlord_id = auth.uid() or public.is_admin());
create policy "agreements_tenant_select" on public.rental_agreements for select using (
  exists (select 1 from public.tenants t where t.id = rental_agreements.tenant_id and t.user_id = auth.uid())
);

-- Rent Schedules, Payments & Receipts (Payments INSERT/UPDATE locked to service role webhooks)
create policy "schedules_landlord_all" on public.rent_schedules for all using (landlord_id = auth.uid() or public.is_admin());
create policy "schedules_tenant_select" on public.rent_schedules for select using (
  exists (select 1 from public.tenants t where t.id = rent_schedules.tenant_id and t.user_id = auth.uid())
);
create policy "payments_select_party" on public.payments for select using (
  landlord_id = auth.uid() or public.is_admin() or
  exists (select 1 from public.tenants t where t.id = payments.tenant_id and t.user_id = auth.uid())
);
create policy "receipts_select_party" on public.receipts for select using (
  landlord_id = auth.uid() or public.is_admin() or
  exists (select 1 from public.tenants t where t.id = receipts.tenant_id and t.user_id = auth.uid())
);

-- Expenses: landlord only
create policy "expenses_landlord_all" on public.expenses for all using (landlord_id = auth.uid() or public.is_admin());

-- Maintenance: landlord manages; tenant reads & inserts own
create policy "maintenance_landlord_all" on public.maintenance_requests for all using (landlord_id = auth.uid() or public.is_admin());
create policy "maintenance_tenant_select" on public.maintenance_requests for select using (
  exists (select 1 from public.tenants t where t.id = maintenance_requests.tenant_id and t.user_id = auth.uid())
);
create policy "maintenance_tenant_insert" on public.maintenance_requests for insert with check (
  exists (select 1 from public.tenants t where t.id = tenant_id and t.user_id = auth.uid())
);

-- Notifications: user only
create policy "notifications_user_select" on public.notifications for select using (user_id = auth.uid() or public.is_admin());
create policy "notifications_user_update" on public.notifications for update using (user_id = auth.uid());

-- Ads: active ads readable by signed-in users; managed by admin
create policy "ads_public_read_active" on public.advertisements for select using (is_active = true or public.is_admin());
create policy "ads_admin_all" on public.advertisements for all using (public.is_admin());

-- Support Tickets: owner & admin
create policy "tickets_insert_any" on public.support_tickets for insert with check (true);
create policy "tickets_select_own_or_admin" on public.support_tickets for select using (user_id = auth.uid() or public.is_admin());
create policy "tickets_admin_update" on public.support_tickets for update using (public.is_admin());
