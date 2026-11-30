-- BUK Bridal — core schema v2
-- Deliberately stores only the WEDDING's numbers (budget lines, vendor payments).
-- No personal finances: no incomes, savings, family contributions or bank details.
-- Multi-tenant: every customer row carries wedding_id, and Row Level Security
-- decides access in the database itself. The app's permission checks are a
-- convenience; these policies are the real gate.
--
-- Roles inside a wedding: owner, partner, planner, family, bridal_party, viewer.
-- Platform admins (profiles.is_admin) can see account/billing metadata but NOT
-- private planning data unless the couple grants a time-limited support grant.

-- gen_random_uuid() is built in (Postgres 13+)

-- ---------- profiles ----------
create table public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  full_name text,
  is_admin boolean not null default false,
  created_at timestamptz not null default now()
);

-- Users may never grant themselves admin.
create or replace function public.protect_admin_flag() returns trigger
language plpgsql security definer set search_path = public as $$
begin
  if new.is_admin is distinct from old.is_admin
     and not coalesce((select is_admin from public.profiles where id = auth.uid()), false) then
    raise exception 'only admins can change admin status';
  end if;
  return new;
end $$;
create trigger profiles_protect_admin before update on public.profiles
  for each row execute function public.protect_admin_flag();

-- ---------- catalog (prices are null until approved) ----------
create table public.packages (
  slug text primary key,
  name text not null,
  description text,
  price_cents integer check (price_cents is null or price_cents >= 0),
  price_approved boolean not null default false,
  hosting_months integer,            -- disclosed hosting period
  renewal_cents integer,              -- disclosed renewal charge (optional)
  stripe_price_id text,
  active boolean not null default true,
  sort integer not null default 0
);

-- ---------- weddings (tenants) ----------
create table public.weddings (
  id uuid primary key default gen_random_uuid(),
  display_name text not null,                    -- "Brenna & ___"
  wedding_date date,
  venue_capacity integer check (venue_capacity is null or venue_capacity >= 0),
  package_slug text references public.packages(slug),
  collection text not null default 'old-money',
  status text not null default 'active' check (status in ('active','archived','deleted')),
  hosting_until date,
  public_slug text unique,                        -- guest website path
  public_site_enabled boolean not null default false,
  created_by uuid not null references auth.users(id),
  created_at timestamptz not null default now()
);

create table public.wedding_members (
  wedding_id uuid not null references public.weddings(id) on delete cascade,
  user_id uuid not null references auth.users(id) on delete cascade,
  role text not null check (role in ('owner','partner','planner','family','bridal_party','viewer')),
  invited_by uuid references auth.users(id),
  created_at timestamptz not null default now(),
  primary key (wedding_id, user_id)
);
create index on public.wedding_members(user_id);

-- Time-limited admin access the COUPLE grants for support.
create table public.support_grants (
  id uuid primary key default gen_random_uuid(),
  wedding_id uuid not null references public.weddings(id) on delete cascade,
  granted_by uuid not null references auth.users(id),
  reason text not null,
  expires_at timestamptz not null,
  created_at timestamptz not null default now()
);

-- ---------- helper functions (security definer, avoid RLS recursion) ----------
create or replace function public.is_admin() returns boolean
language sql stable security definer set search_path = public as $$
  select coalesce((select is_admin from public.profiles where id = auth.uid()), false)
$$;

create or replace function public.member_role(w uuid) returns text
language sql stable security definer set search_path = public as $$
  select role from public.wedding_members where wedding_id = w and user_id = auth.uid()
$$;

create or replace function public.has_support_grant(w uuid) returns boolean
language sql stable security definer set search_path = public as $$
  select public.is_admin() and exists (
    select 1 from public.support_grants where wedding_id = w and expires_at > now())
$$;

-- area-level checks; keep in sync with src/lib/permissions.ts
create or replace function public.can_read(w uuid, area text) returns boolean
language sql stable security definer set search_path = public as $$
  select case public.member_role(w)
    when 'owner' then true
    when 'partner' then true
    when 'planner' then area in ('dashboard','checklist','budget','guests','guest_addresses','vendors','contracts','vision','seating','timeline','decisions')
    when 'family' then area in ('dashboard','checklist','guests','vision','timeline')
    when 'bridal_party' then area in ('timeline','vision')
    when 'viewer' then area in ('dashboard','vision','timeline')
    else public.has_support_grant(w)
  end
$$;

create or replace function public.can_edit(w uuid, area text) returns boolean
language sql stable security definer set search_path = public as $$
  select case public.member_role(w)
    when 'owner' then true
    when 'partner' then area not in ('members','billing')
    when 'planner' then area in ('checklist','guests','vendors','vision','seating','timeline','decisions')
    else false
  end
$$;

-- ---------- planning data ----------
create table public.budget_lines (
  id uuid primary key default gen_random_uuid(),
  wedding_id uuid not null references public.weddings(id) on delete cascade,
  category text not null,
  item text not null,
  base_cents integer not null default 0 check (base_cents >= 0),
  tax_pct numeric(5,2) default 0, gratuity_pct numeric(5,2) default 0, service_fee_pct numeric(5,2) default 0,
  delivery_fee_cents integer default 0, other_fees_cents integer default 0,
  tax_on_service_fee boolean default false,
  status text not null default 'estimate' check (status in ('estimate','quoted','contracted','paid')),
  vendor_id uuid,
  position integer not null default 0,
  updated_at timestamptz not null default now()
);
create table public.payments (
  id uuid primary key default gen_random_uuid(),
  wedding_id uuid not null references public.weddings(id) on delete cascade,
  budget_line_id uuid not null references public.budget_lines(id) on delete cascade,
  amount_cents integer not null check (amount_cents > 0),
  due date, paid_on date, method text, note text
);
create table public.finance_settings (
  wedding_id uuid primary key references public.weddings(id) on delete cascade,
  budget_target_cents integer not null default 0,
  cushion_pct numeric(5,2) not null default 5  -- buffer for surprise wedding costs
);

create table public.households (
  id uuid primary key default gen_random_uuid(),
  wedding_id uuid not null references public.weddings(id) on delete cascade,
  label text
);
create table public.guests (
  id uuid primary key default gen_random_uuid(),
  wedding_id uuid not null references public.weddings(id) on delete cascade,
  household_id uuid references public.households(id) on delete set null,
  first_name text not null, last_name text not null default '',
  relationship text, tier text not null default 'A' check (tier in ('A','B','C')),
  priority integer, plus_one_allowed boolean default false, plus_one_name text, is_child boolean default false,
  meal text, rsvp text not null default 'not_invited' check (rsvp in ('not_invited','invited','attending','declined','no_response')),
  wave integer, events text[] default '{}', thank_you_sent boolean default false, gift_received text
);
-- Contact details live apart so roles that may see the list can't see addresses.
create table public.guest_contacts (
  guest_id uuid primary key references public.guests(id) on delete cascade,
  wedding_id uuid not null references public.weddings(id) on delete cascade,
  email text, phone text, address text, dietary text, accessibility text
);

create table public.tasks (
  id uuid primary key default gen_random_uuid(),
  wedding_id uuid not null references public.weddings(id) on delete cascade,
  title text not null, due date, done boolean not null default false,
  category text, owner text, depends_on uuid[] default '{}', notes text, position integer default 0
);
create table public.decisions (
  id uuid primary key default gen_random_uuid(),
  wedding_id uuid not null references public.weddings(id) on delete cascade,
  question text not null, options text[] default '{}', decide_by date, decided text, notes text
);
create table public.vendors (
  id uuid primary key default gen_random_uuid(),
  wedding_id uuid not null references public.weddings(id) on delete cascade,
  category text not null, name text not null,
  stage text not null default 'researching' check (stage in ('researching','contacted','meeting','proposal','booked','declined')),
  contact_name text, email text, phone text, website text,
  quote_cents integer, rating smallint check (rating between 1 and 5), notes text, meeting_notes jsonb default '{}'
);
create table public.documents (
  id uuid primary key default gen_random_uuid(),
  wedding_id uuid not null references public.weddings(id) on delete cascade,
  vendor_id uuid references public.vendors(id) on delete set null,
  kind text not null default 'contract',
  storage_path text not null,           -- wedding-files/<wedding_id>/...
  title text not null,
  extracted jsonb,                       -- AI extraction, UNVERIFIED until verified_at is set
  verified_at timestamptz, verified_by uuid references auth.users(id),
  created_at timestamptz not null default now(),
  check (storage_path like wedding_id::text || '/%')
);
create table public.planner_items (     -- flexible modules (vision, music, notes, etc.)
  id uuid primary key default gen_random_uuid(),
  wedding_id uuid not null references public.weddings(id) on delete cascade,
  module text not null, position integer not null default 0, data jsonb not null default '{}'
);
create table public.dashboard_layouts (
  wedding_id uuid not null references public.weddings(id) on delete cascade,
  user_id uuid not null references auth.users(id) on delete cascade,
  widgets jsonb not null default '[]',
  primary key (wedding_id, user_id)
);
create table public.activity (
  id bigserial primary key,
  wedding_id uuid not null references public.weddings(id) on delete cascade,
  actor uuid references auth.users(id), summary text not null,
  created_at timestamptz not null default now()
);

-- ---------- business ----------
create table public.orders (
  id uuid primary key default gen_random_uuid(),
  user_id uuid references auth.users(id),
  wedding_id uuid references public.weddings(id) on delete set null,
  package_slug text references public.packages(slug),
  stripe_session_id text unique,
  amount_cents integer, status text not null default 'pending' check (status in ('pending','paid','refunded','failed')),
  created_at timestamptz not null default now()
);
create table public.admin_audit_log (       -- append-only
  id bigserial primary key,
  admin_id uuid not null, action text not null, target text, detail jsonb,
  created_at timestamptz not null default now()
);

-- ---------- RLS ----------
alter table public.profiles enable row level security;
alter table public.packages enable row level security;
alter table public.weddings enable row level security;
alter table public.wedding_members enable row level security;
alter table public.support_grants enable row level security;
alter table public.budget_lines enable row level security;
alter table public.payments enable row level security;
alter table public.finance_settings enable row level security;
alter table public.households enable row level security;
alter table public.guests enable row level security;
alter table public.guest_contacts enable row level security;
alter table public.tasks enable row level security;
alter table public.decisions enable row level security;
alter table public.vendors enable row level security;
alter table public.documents enable row level security;
alter table public.planner_items enable row level security;
alter table public.dashboard_layouts enable row level security;
alter table public.activity enable row level security;
alter table public.orders enable row level security;
alter table public.admin_audit_log enable row level security;

create policy "own profile" on public.profiles for select using (id = auth.uid() or public.is_admin());
create policy "update own profile" on public.profiles for update using (id = auth.uid());
create policy "insert own profile" on public.profiles for insert with check (id = auth.uid() and is_admin = false);

create policy "packages public read" on public.packages for select using (active or public.is_admin());
create policy "packages admin write" on public.packages for all using (public.is_admin()) with check (public.is_admin());

create policy "weddings read" on public.weddings for select
  using (public.member_role(id) is not null or created_by = auth.uid() or public.is_admin());
create policy "weddings create" on public.weddings for insert with check (created_by = auth.uid());
create policy "weddings update" on public.weddings for update using (public.can_edit(id, 'settings'));
create policy "weddings delete" on public.weddings for delete using (public.member_role(id) = 'owner');

create policy "members read" on public.wedding_members for select
  using (public.member_role(wedding_id) is not null or public.is_admin());
create policy "members manage" on public.wedding_members for all
  using (public.member_role(wedding_id) = 'owner')
  with check (public.member_role(wedding_id) = 'owner');
-- The creator becomes the first owner (wedding has no members yet).
create policy "creator becomes owner" on public.wedding_members for insert with check (
  user_id = auth.uid() and role = 'owner'
  and exists (select 1 from public.weddings w where w.id = wedding_id and w.created_by = auth.uid())
  and not exists (select 1 from public.wedding_members m where m.wedding_id = wedding_members.wedding_id));

create policy "grants owner" on public.support_grants for all
  using (public.member_role(wedding_id) = 'owner') with check (public.member_role(wedding_id) = 'owner' and granted_by = auth.uid());
create policy "grants admin read" on public.support_grants for select using (public.is_admin());

-- Area-scoped policies for each planning table
do $$
declare t record;
begin
  for t in select * from (values
    ('budget_lines','budget'), ('payments','budget'), ('finance_settings','budget'),
    ('households','guests'), ('guests','guests'), ('guest_contacts','guest_addresses'),
    ('tasks','checklist'), ('decisions','decisions'), ('vendors','vendors'), ('documents','contracts'),
    ('planner_items','vision'), ('activity','dashboard')
  ) as x(tbl, area) loop
    execute format('create policy "read %1$s" on public.%1$I for select using (public.can_read(wedding_id, %2$L))', t.tbl, t.area);
    execute format('create policy "insert %1$s" on public.%1$I for insert with check (public.can_edit(wedding_id, %2$L))', t.tbl, t.area);
    execute format('create policy "update %1$s" on public.%1$I for update using (public.can_edit(wedding_id, %2$L)) with check (public.can_edit(wedding_id, %2$L))', t.tbl, t.area);
    execute format('create policy "delete %1$s" on public.%1$I for delete using (public.can_edit(wedding_id, %2$L))', t.tbl, t.area);
  end loop;
end $$;

-- Payments must belong to a budget line of the SAME wedding.
create or replace function public.check_payment_tenant() returns trigger language plpgsql as $$
begin
  if not exists (select 1 from public.budget_lines b where b.id = new.budget_line_id and b.wedding_id = new.wedding_id) then
    raise exception 'payment wedding mismatch';
  end if;
  return new;
end $$;
create trigger payments_tenant before insert or update on public.payments for each row execute function public.check_payment_tenant();

create or replace function public.check_contact_tenant() returns trigger language plpgsql as $$
begin
  if not exists (select 1 from public.guests g where g.id = new.guest_id and g.wedding_id = new.wedding_id) then
    raise exception 'guest contact wedding mismatch';
  end if;
  return new;
end $$;
create trigger contacts_tenant before insert or update on public.guest_contacts for each row execute function public.check_contact_tenant();

create policy "own layout" on public.dashboard_layouts for all
  using (user_id = auth.uid() and public.member_role(wedding_id) is not null)
  with check (user_id = auth.uid() and public.member_role(wedding_id) is not null);

create policy "own orders" on public.orders for select using (user_id = auth.uid() or public.is_admin());
-- orders are written only by the server (Stripe webhook, service role) — no client insert policy.

create policy "audit admin read" on public.admin_audit_log for select using (public.is_admin());
create policy "audit admin insert" on public.admin_audit_log for insert with check (public.is_admin() and admin_id = auth.uid());
-- no update/delete policies: the log is append-only for everyone except the service role.

-- Log sensitive admin actions automatically.
create or replace function public.log_support_grant() returns trigger language plpgsql security definer set search_path = public as $$
begin
  insert into public.admin_audit_log(admin_id, action, target, detail)
  values (coalesce(auth.uid(), '00000000-0000-0000-0000-000000000000'), 'support_grant_created', new.wedding_id::text,
          jsonb_build_object('reason', new.reason, 'expires_at', new.expires_at));
  return new;
end $$;
create trigger support_grant_log after insert on public.support_grants for each row execute function public.log_support_grant();

-- Seed catalog with NULL prices (owner approval required before launch).
insert into public.packages(slug, name, description, sort) values
  ('essential', 'The Essential BUK', 'Your private planner with the core tools.', 1),
  ('signature', 'The Signature BUK', 'Everything in Essential plus advanced planning and a guest website.', 2),
  ('bespoke', 'The Bespoke BUK', 'A fully personalized BUK designed with you.', 3);
