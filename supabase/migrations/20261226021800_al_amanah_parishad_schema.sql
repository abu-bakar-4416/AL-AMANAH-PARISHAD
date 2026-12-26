-- ============================================================================
-- আল-আমানাহ পরিষদ বাংলাদেশ (Al-Amanah Parishad Bangladesh)
-- Supabase PostgreSQL Schema & Row Level Security (RLS) Migration
--
-- IMPORTANT:
--   1. Only creates schema, tables, indexes, helper functions, and RLS policies.
--   2. Aligned 1-to-1 with current Prisma schema (prisma/schema.prisma):
--      - members includes pin_hash & existing roles (MEMBER/SHURA/WELFARE/CASHIER/ADMIN/SUPER_ADMIN)
--      - payments uses status ('PENDING', 'VERIFIED', 'REJECTED'), Bengali payment_type,
--        payment_method ('bkash', 'nagad', 'rocket', 'bank'), and target_months text JSON
--      - projects uses updates_json text JSON; committee_members keeps phone
--      - vouchers restricts SELECT to authenticated members ONLY (anon access blocked)
--   3. Row Level Security (RLS) enabled on EVERY table in public schema.
-- ============================================================================

begin;

-- ----------------------------------------------------------------------------
-- 1. Private helper schema (NOT exposed to PostgREST Data API)
-- ----------------------------------------------------------------------------
create schema if not exists private;
revoke all on schema private from public, anon, authenticated;

create or replace function private.set_updated_at()
returns trigger
language plpgsql
security invoker
set search_path = ''
as $$
begin
  new.updated_at := now();
  return new;
end;
$$;

-- ----------------------------------------------------------------------------
-- 2. Core Table: members (সদস্য তালিকা — ব্যক্তিগত তথ্য ও পিন সুরক্ষিত)
-- ----------------------------------------------------------------------------
create table if not exists public.members (
  id bigint generated always as identity primary key,
  auth_user_id uuid unique references auth.users(id) on delete set null,
  member_no integer not null unique check (member_no >= 0),
  name text not null,
  district text not null,
  phone text,
  shares integer not null default 1 check (shares >= 1),
  pin_hash text not null,
  must_change_pin boolean not null default true,
  token_version integer not null default 1 check (token_version >= 1),
  failed_pin_attempts integer not null default 0 check (failed_pin_attempts >= 0),
  pin_locked_until timestamptz,
  role text not null default 'MEMBER'
    check (role in ('MEMBER', 'SHURA', 'WELFARE', 'CASHIER', 'ADMIN', 'SUPER_ADMIN')),
  is_founder boolean not null default false,
  status text not null default 'ACTIVE'
    check (status in ('ACTIVE', 'INACTIVE')),
  legacy_period_note text,
  joined_year integer not null default 2026,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists members_auth_user_id_idx on public.members (auth_user_id);
create index if not exists members_role_idx on public.members (role);
create index if not exists members_district_idx on public.members (district);
create index if not exists members_status_idx on public.members (status);

create trigger members_set_updated_at
  before update on public.members
  for each row execute function private.set_updated_at();

-- ----------------------------------------------------------------------------
-- 3. Private RLS helper functions (avoid RLS recursion & protect metadata)
-- ----------------------------------------------------------------------------
create or replace function private.current_member_id()
returns bigint
language sql
stable
security definer
set search_path = ''
as $$
  select m.id
  from public.members m
  where m.auth_user_id = (select auth.uid())
    and m.status = 'ACTIVE'
  limit 1;
$$;

create or replace function private.is_admin()
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select
    (select auth.uid()) is not null
    and (
      coalesce(((select auth.jwt()) -> 'app_metadata' ->> 'role'), '') in ('ADMIN', 'SUPER_ADMIN')
      or exists (
        select 1
        from public.members m
        where m.auth_user_id = (select auth.uid())
          and m.role in ('ADMIN', 'SUPER_ADMIN')
          and m.status = 'ACTIVE'
      )
    );
$$;

create or replace function private.is_treasurer_or_admin()
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select
    (select auth.uid()) is not null
    and (
      coalesce(((select auth.jwt()) -> 'app_metadata' ->> 'role'), '') in ('CASHIER', 'ADMIN', 'SUPER_ADMIN')
      or exists (
        select 1
        from public.members m
        where m.auth_user_id = (select auth.uid())
          and m.role in ('CASHIER', 'ADMIN', 'SUPER_ADMIN')
          and m.status = 'ACTIVE'
      )
    );
$$;

revoke execute on all functions in schema private from public, anon;
grant usage on schema private to authenticated;
grant execute on function private.current_member_id() to authenticated;
grant execute on function private.is_admin() to authenticated;
grant execute on function private.is_treasurer_or_admin() to authenticated;

-- ----------------------------------------------------------------------------
-- 4. Payments & Monthly Contributions (মাসিক চাঁদার হিসাব ও পেমেন্ট রসিদ)
-- ----------------------------------------------------------------------------
create table if not exists public.payments (
  id bigint generated always as identity primary key,
  receipt_no text not null unique,
  member_id bigint not null references public.members(id) on delete cascade,
  payment_type text not null
    check (char_length(trim(payment_type)) between 2 and 120),
  payment_method text not null
    check (payment_method in ('bkash', 'nagad', 'rocket', 'bank')),
  sender_number text not null,
  trx_id text not null unique,
  amount integer not null check (amount > 0),
  target_year integer not null default 2026 check (target_year >= 2026),
  target_months text not null default '[]',
  period_label text not null,
  status text not null default 'PENDING'
    check (status in ('PENDING', 'VERIFIED', 'REJECTED')),
  rejection_reason text,
  verified_by_id bigint references public.members(id) on delete set null,
  verified_at timestamptz,
  created_at timestamptz not null default now()
);

create index if not exists payments_member_id_idx on public.payments (member_id);
create index if not exists payments_verified_by_id_idx on public.payments (verified_by_id);
create index if not exists payments_member_status_idx on public.payments (member_id, status);
create index if not exists payments_status_created_idx on public.payments (status, created_at desc);

create table if not exists public.monthly_contributions (
  id bigint generated always as identity primary key,
  member_id bigint not null references public.members(id) on delete cascade,
  year integer not null check (year >= 2026),
  month integer not null check (month between 1 and 12),
  share_count integer not null default 1 check (share_count >= 1),
  share_amount integer not null check (share_amount >= 0),
  welfare_amount integer not null default 20 check (welfare_amount >= 0),
  status text not null default 'UNPAID' check (status in ('PAID', 'UNPAID')),
  paid_at timestamptz,
  payment_id bigint references public.payments(id) on delete set null,
  unique (member_id, year, month)
);

create index if not exists monthly_contributions_member_year_idx
  on public.monthly_contributions (member_id, year);
create index if not exists monthly_contributions_year_status_idx
  on public.monthly_contributions (year, status);
create index if not exists monthly_contributions_payment_id_idx
  on public.monthly_contributions (payment_id);

-- ----------------------------------------------------------------------------
-- 5. Committee Panel (কমিটি প্যানেল)
-- ----------------------------------------------------------------------------
create table if not exists public.committee_members (
  id bigint generated always as identity primary key,
  member_id bigint references public.members(id) on delete set null,
  name text not null,
  role text not null,
  committee_type text not null check (committee_type in ('CORE', 'SHURA', 'WELFARE')),
  tag text not null,
  district text not null,
  phone text not null default '',
  term text not null default '২০২৬–২০২৭',
  sort_order integer not null default 0,
  is_active boolean not null default true,
  created_at timestamptz not null default now()
);

create index if not exists committee_members_type_sort_idx
  on public.committee_members (committee_type, sort_order);
create index if not exists committee_members_member_id_idx
  on public.committee_members (member_id);

-- ----------------------------------------------------------------------------
-- 6. Constitution (গঠনতন্ত্র ও নীতিমালা)
-- ----------------------------------------------------------------------------
create table if not exists public.constitution_articles (
  id bigint generated always as identity primary key,
  article_no text not null,
  section_key text not null default 'rules'
    check (section_key in ('intro', 'rules', 'founders', 'shura')),
  title text not null,
  content text not null,
  sort_order integer not null default 0,
  is_published boolean not null default true,
  updated_by_id bigint references public.members(id) on delete set null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists constitution_articles_section_sort_idx
  on public.constitution_articles (section_key, sort_order);
create index if not exists constitution_articles_updated_by_idx
  on public.constitution_articles (updated_by_id);

create trigger constitution_articles_set_updated_at
  before update on public.constitution_articles
  for each row execute function private.set_updated_at();

-- ----------------------------------------------------------------------------
-- 7. Notice Board (নোটিশ বোর্ড)
-- ----------------------------------------------------------------------------
create table if not exists public.notices (
  id bigint generated always as identity primary key,
  category text not null check (category in ('জরুরি', 'সভা', 'সাধারণ')),
  published_date_label text not null,
  title text not null,
  body text not null,
  is_pinned boolean not null default false,
  is_published boolean not null default true,
  created_by_id bigint references public.members(id) on delete set null,
  created_at timestamptz not null default now()
);

create index if not exists notices_published_pinned_idx
  on public.notices (is_published, is_pinned desc, created_at desc);
create index if not exists notices_created_by_idx
  on public.notices (created_by_id);

-- ----------------------------------------------------------------------------
-- 8. Vouchers / Income & Expense Ledger (আয়-ব্যয় ভাউচার — শুধু লগইনকৃত সদস্যদের জন্য)
-- ----------------------------------------------------------------------------
create table if not exists public.vouchers (
  id bigint generated always as identity primary key,
  voucher_no text not null unique,
  fund_type text not null
    check (fund_type in ('GENERAL', 'MORABAHA', 'WELFARE', 'QARD', 'OPERATIONAL')),
  direction text not null check (direction in ('INCOME', 'EXPENSE')),
  book_range text,
  category text not null,
  description text not null,
  amount integer not null check (amount > 0),
  entry_date timestamptz not null default now(),
  recorded_by_id bigint references public.members(id) on delete set null,
  is_member_visible boolean not null default true
);

create index if not exists vouchers_direction_fund_idx
  on public.vouchers (direction, fund_type);
create index if not exists vouchers_recorded_by_idx
  on public.vouchers (recorded_by_id);

-- ----------------------------------------------------------------------------
-- 9. Projects & Gallery (প্রজেক্ট ও গ্যালারি)
-- ----------------------------------------------------------------------------
create table if not exists public.projects (
  id bigint generated always as identity primary key,
  title text not null,
  category text not null default 'BUSINESS'
    check (category in ('BUSINESS', 'SOCIAL', 'HUMANITARIAN')),
  status text not null check (status in ('চলমান', 'পরিকল্পিত', 'সম্পন্ন')),
  progress integer not null default 0 check (progress between 0 and 100),
  budget_label text not null,
  invested_amount integer not null default 0 check (invested_amount >= 0),
  icon text not null default 'sprout',
  image_url text,
  published_date_label text not null default '২০ নভেম্বর, ২০২৬',
  short_desc text not null,
  full_desc text not null,
  updates_json text not null default '[]',
  sort_order integer not null default 0,
  is_published boolean not null default true,
  created_at timestamptz not null default now()
);

create index if not exists projects_category_sort_idx
  on public.projects (category, sort_order);

create table if not exists public.gallery_items (
  id bigint generated always as identity primary key,
  title text not null,
  category text not null default 'SOCIAL'
    check (category in ('BUSINESS', 'SOCIAL', 'HUMANITARIAN', 'EVENT')),
  image_url text not null,
  caption text,
  published_date_label text not null default '২০২৬',
  is_published boolean not null default true,
  created_at timestamptz not null default now()
);

create index if not exists gallery_items_category_created_idx
  on public.gallery_items (category, created_at desc);

-- ----------------------------------------------------------------------------
-- 10. Contact Messages, Site Settings & Audit Logs
-- ----------------------------------------------------------------------------
create table if not exists public.contact_messages (
  id bigint generated always as identity primary key,
  name text not null,
  phone text not null,
  email text,
  subject text not null,
  message text not null,
  status text not null default 'UNREAD'
    check (status in ('UNREAD', 'READ', 'REPLIED')),
  created_at timestamptz not null default now()
);

create index if not exists contact_messages_status_created_idx
  on public.contact_messages (status, created_at desc);

create table if not exists public.site_settings (
  key text primary key,
  label text not null,
  value text not null,
  updated_at timestamptz not null default now()
);

create trigger site_settings_set_updated_at
  before update on public.site_settings
  for each row execute function private.set_updated_at();

create table if not exists public.audit_logs (
  id bigint generated always as identity primary key,
  actor_id bigint references public.members(id) on delete set null,
  actor_name text not null,
  action text not null,
  entity_type text not null,
  entity_id text not null,
  details text,
  created_at timestamptz not null default now()
);

create index if not exists audit_logs_actor_id_idx on public.audit_logs (actor_id);
create index if not exists audit_logs_entity_created_idx
  on public.audit_logs (entity_type, created_at desc);

-- ============================================================================
-- 11. ENABLE ROW LEVEL SECURITY (RLS) ON ALL PUBLIC TABLES
-- ============================================================================
alter table public.members enable row level security;
alter table public.payments enable row level security;
alter table public.monthly_contributions enable row level security;
alter table public.committee_members enable row level security;
alter table public.constitution_articles enable row level security;
alter table public.notices enable row level security;
alter table public.vouchers enable row level security;
alter table public.projects enable row level security;
alter table public.gallery_items enable row level security;
alter table public.contact_messages enable row level security;
alter table public.site_settings enable row level security;
alter table public.audit_logs enable row level security;

-- Defense in depth: revoke anonymous access from private & financial tables
revoke all on table public.members from anon;
revoke all on table public.payments from anon;
revoke all on table public.monthly_contributions from anon;
revoke all on table public.vouchers from anon;
revoke all on table public.audit_logs from anon;

-- Explicit API role grants
grant select, insert, update, delete on table public.members to authenticated;
grant select, insert, update, delete on table public.payments to authenticated;
grant select, insert, update, delete on table public.monthly_contributions to authenticated;
grant select on table public.committee_members to anon, authenticated;
grant insert, update, delete on table public.committee_members to authenticated;
grant select on table public.constitution_articles to anon, authenticated;
grant insert, update, delete on table public.constitution_articles to authenticated;
grant select on table public.notices to anon, authenticated;
grant insert, update, delete on table public.notices to authenticated;
grant select, insert, update, delete on table public.vouchers to authenticated;
grant select on table public.projects to anon, authenticated;
grant insert, update, delete on table public.projects to authenticated;
grant select on table public.gallery_items to anon, authenticated;
grant insert, update, delete on table public.gallery_items to authenticated;
grant insert on table public.contact_messages to anon, authenticated;
grant select, update, delete on table public.contact_messages to authenticated;
grant select on table public.site_settings to anon, authenticated;
grant insert, update, delete on table public.site_settings to authenticated;
grant select, insert on table public.audit_logs to authenticated;

-- ============================================================================
-- 12. RLS POLICIES
-- ============================================================================

-- 12.1 members: anon completely blocked; authenticated reads self OR admin/cashier
create policy members_select_self_or_staff
  on public.members for select
  to authenticated
  using (
    auth_user_id = (select auth.uid())
    or (select private.is_treasurer_or_admin())
  );

create policy members_insert_admin_only
  on public.members for insert
  to authenticated
  with check ((select private.is_admin()));

create policy members_update_admin_only
  on public.members for update
  to authenticated
  using ((select private.is_admin()))
  with check ((select private.is_admin()));

create policy members_delete_admin_only
  on public.members for delete
  to authenticated
  using ((select private.is_admin()));

-- 12.2 payments: anon completely blocked; member reads own & submits PENDING; staff verifies
create policy payments_select_own_or_staff
  on public.payments for select
  to authenticated
  using (
    member_id = (select private.current_member_id())
    or (select private.is_treasurer_or_admin())
  );

create policy payments_insert_own_pending_or_staff
  on public.payments for insert
  to authenticated
  with check (
    (
      member_id = (select private.current_member_id())
      and status = 'PENDING'
      and verified_by_id is null
      and verified_at is null
    )
    or (select private.is_treasurer_or_admin())
  );

create policy payments_update_staff_only
  on public.payments for update
  to authenticated
  using ((select private.is_treasurer_or_admin()))
  with check ((select private.is_treasurer_or_admin()));

create policy payments_delete_admin_only
  on public.payments for delete
  to authenticated
  using ((select private.is_admin()));

-- 12.3 monthly_contributions: anon blocked; member reads own; staff updates
create policy contributions_select_own_or_staff
  on public.monthly_contributions for select
  to authenticated
  using (
    member_id = (select private.current_member_id())
    or (select private.is_treasurer_or_admin())
  );

create policy contributions_insert_staff_only
  on public.monthly_contributions for insert
  to authenticated
  with check ((select private.is_treasurer_or_admin()));

create policy contributions_update_staff_only
  on public.monthly_contributions for update
  to authenticated
  using ((select private.is_treasurer_or_admin()))
  with check ((select private.is_treasurer_or_admin()));

create policy contributions_delete_admin_only
  on public.monthly_contributions for delete
  to authenticated
  using ((select private.is_admin()));

-- 12.4 committee_members: public read-only for active entries; admin writes
create policy committee_select_public_anon
  on public.committee_members for select
  to anon
  using (is_active = true);

create policy committee_select_authenticated
  on public.committee_members for select
  to authenticated
  using (is_active = true or (select private.is_admin()));

create policy committee_insert_admin_only
  on public.committee_members for insert
  to authenticated
  with check ((select private.is_admin()));

create policy committee_update_admin_only
  on public.committee_members for update
  to authenticated
  using ((select private.is_admin()))
  with check ((select private.is_admin()));

create policy committee_delete_admin_only
  on public.committee_members for delete
  to authenticated
  using ((select private.is_admin()));

-- 12.5 constitution_articles: public read-only for published; admin writes
create policy constitution_select_public_anon
  on public.constitution_articles for select
  to anon
  using (is_published = true);

create policy constitution_select_authenticated
  on public.constitution_articles for select
  to authenticated
  using (is_published = true or (select private.is_admin()));

create policy constitution_insert_admin_only
  on public.constitution_articles for insert
  to authenticated
  with check ((select private.is_admin()));

create policy constitution_update_admin_only
  on public.constitution_articles for update
  to authenticated
  using ((select private.is_admin()))
  with check ((select private.is_admin()));

create policy constitution_delete_admin_only
  on public.constitution_articles for delete
  to authenticated
  using ((select private.is_admin()));

-- 12.6 notices: public read-only for published; admin writes
create policy notices_select_public_anon
  on public.notices for select
  to anon
  using (is_published = true);

create policy notices_select_authenticated
  on public.notices for select
  to authenticated
  using (is_published = true or (select private.is_admin()));

create policy notices_insert_admin_only
  on public.notices for insert
  to authenticated
  with check ((select private.is_admin()));

create policy notices_update_admin_only
  on public.notices for update
  to authenticated
  using ((select private.is_admin()))
  with check ((select private.is_admin()));

create policy notices_delete_admin_only
  on public.notices for delete
  to authenticated
  using ((select private.is_admin()));

-- 12.7 vouchers: anon COMPLETELY BLOCKED; logged-in members read visible vouchers; staff writes
create policy vouchers_select_authenticated_members
  on public.vouchers for select
  to authenticated
  using (
    is_member_visible = true
    or (select private.is_treasurer_or_admin())
  );

create policy vouchers_insert_staff_only
  on public.vouchers for insert
  to authenticated
  with check ((select private.is_treasurer_or_admin()));

create policy vouchers_update_staff_only
  on public.vouchers for update
  to authenticated
  using ((select private.is_treasurer_or_admin()))
  with check ((select private.is_treasurer_or_admin()));

create policy vouchers_delete_admin_only
  on public.vouchers for delete
  to authenticated
  using ((select private.is_admin()));

-- 12.8 projects: public read-only for published; admin writes
create policy projects_select_public_anon
  on public.projects for select
  to anon
  using (is_published = true);

create policy projects_select_authenticated
  on public.projects for select
  to authenticated
  using (is_published = true or (select private.is_admin()));

create policy projects_insert_admin_only
  on public.projects for insert
  to authenticated
  with check ((select private.is_admin()));

create policy projects_update_admin_only
  on public.projects for update
  to authenticated
  using ((select private.is_admin()))
  with check ((select private.is_admin()));

create policy projects_delete_admin_only
  on public.projects for delete
  to authenticated
  using ((select private.is_admin()));

-- 12.9 gallery_items: public read-only for published; admin writes
create policy gallery_select_public_anon
  on public.gallery_items for select
  to anon
  using (is_published = true);

create policy gallery_select_authenticated
  on public.gallery_items for select
  to authenticated
  using (is_published = true or (select private.is_admin()));

create policy gallery_insert_admin_only
  on public.gallery_items for insert
  to authenticated
  with check ((select private.is_admin()));

create policy gallery_update_admin_only
  on public.gallery_items for update
  to authenticated
  using ((select private.is_admin()))
  with check ((select private.is_admin()));

create policy gallery_delete_admin_only
  on public.gallery_items for delete
  to authenticated
  using ((select private.is_admin()));

-- 12.10 contact_messages: anyone submits UNREAD; only admin reads/manages
create policy contact_insert_public
  on public.contact_messages for insert
  to anon, authenticated
  with check (status = 'UNREAD');

create policy contact_select_admin_only
  on public.contact_messages for select
  to authenticated
  using ((select private.is_admin()));

create policy contact_update_admin_only
  on public.contact_messages for update
  to authenticated
  using ((select private.is_admin()))
  with check ((select private.is_admin()));

create policy contact_delete_admin_only
  on public.contact_messages for delete
  to authenticated
  using ((select private.is_admin()));

-- 12.11 site_settings: public read-only; admin writes
create policy settings_select_public
  on public.site_settings for select
  to anon, authenticated
  using (true);

create policy settings_insert_admin_only
  on public.site_settings for insert
  to authenticated
  with check ((select private.is_admin()));

create policy settings_update_admin_only
  on public.site_settings for update
  to authenticated
  using ((select private.is_admin()))
  with check ((select private.is_admin()));

create policy settings_delete_admin_only
  on public.site_settings for delete
  to authenticated
  using ((select private.is_admin()));

-- 12.12 audit_logs: anon blocked; staff reads & appends (immutable)
create policy audit_logs_select_staff_only
  on public.audit_logs for select
  to authenticated
  using ((select private.is_treasurer_or_admin()));

create policy audit_logs_insert_staff_only
  on public.audit_logs for insert
  to authenticated
  with check ((select private.is_treasurer_or_admin()));

commit;
