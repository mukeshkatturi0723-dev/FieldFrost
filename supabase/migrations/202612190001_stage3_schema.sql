-- ==============================================================================
-- CareerForge — Stage 3 Migration 0001: Normalized Database Schema
-- Compatible with Supabase PostgreSQL (Free Tier)
-- All student-owned tables reference auth.users(id) with UUID primary keys.
-- ==============================================================================

create extension if not exists "pgcrypto";

-- Shared updated_at trigger function
create or replace function public.set_updated_at()
returns trigger
language plpgsql
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

-- ------------------------------------------------------------------------------
-- 1. profiles (1:1 with auth.users)
-- ------------------------------------------------------------------------------
create table if not exists public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  email text not null,
  full_name text not null check (char_length(trim(full_name)) >= 2 and char_length(full_name) <= 120),
  college text not null default '' check (char_length(college) <= 180),
  degree text not null default '' check (char_length(degree) <= 120),
  branch text not null default '' check (char_length(branch) <= 120),
  graduation_year integer check (graduation_year is null or (graduation_year >= 1980 and graduation_year <= 2035)),
  role text not null default 'student' check (role in ('student', 'admin')),
  email_verified_at timestamptz,
  name_change_requested_at timestamptz,
  notification_preferences jsonb not null default '{"job_alerts": true, "deadline_reminders": true, "security_alerts": true}'::jsonb,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists idx_profiles_email on public.profiles (lower(email));
create index if not exists idx_profiles_role on public.profiles (role);

drop trigger if exists trg_profiles_updated_at on public.profiles;
create trigger trg_profiles_updated_at
  before update on public.profiles
  for each row execute function public.set_updated_at();

-- Automatically provision student profile on auth.users signup (role ALWAYS forced to 'student')
create or replace function public.handle_new_auth_user()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
declare
  v_full_name text;
  v_college text;
  v_degree text;
  v_branch text;
  v_grad_year integer;
begin
  v_full_name := coalesce(
    nullif(trim(new.raw_user_meta_data ->> 'full_name'), ''),
    nullif(trim(new.raw_user_meta_data ->> 'name'), ''),
    split_part(coalesce(new.email, 'Student'), '@', 1)
  );
  if char_length(v_full_name) < 2 then
    v_full_name := 'Student';
  end if;

  v_college := coalesce(trim(new.raw_user_meta_data ->> 'college'), '');
  v_degree := coalesce(trim(new.raw_user_meta_data ->> 'degree'), '');
  v_branch := coalesce(trim(new.raw_user_meta_data ->> 'branch'), '');

  begin
    v_grad_year := nullif(trim(new.raw_user_meta_data ->> 'graduation_year'), '')::integer;
    if v_grad_year < 1980 or v_grad_year > 2035 then
      v_grad_year := null;
    end if;
  exception when others then
    v_grad_year := null;
  end;

  insert into public.profiles (
    id, email, full_name, college, degree, branch, graduation_year, role, email_verified_at
  ) values (
    new.id,
    coalesce(new.email, ''),
    left(v_full_name, 120),
    left(v_college, 180),
    left(v_degree, 120),
    left(v_branch, 120),
    v_grad_year,
    'student',
    new.email_confirmed_at
  )
  on conflict (id) do update set
    email = excluded.email,
    email_verified_at = coalesce(public.profiles.email_verified_at, excluded.email_verified_at);

  return new;
end;
$$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function public.handle_new_auth_user();

-- ------------------------------------------------------------------------------
-- 2. resumes (one workspace per ₹49 purchase)
-- ------------------------------------------------------------------------------
create table if not exists public.resumes (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  workspace_id text not null check (char_length(trim(workspace_id)) >= 4 and char_length(workspace_id) <= 80),
  title text not null default 'My Resume' check (char_length(trim(title)) >= 1 and char_length(title) <= 140),
  selected_template text not null default 'minimal' check (selected_template in ('minimal', 'modern', 'professional', 'compact', 'elegant')),
  resume_data jsonb not null default '{}'::jsonb,
  last_exported_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (user_id, workspace_id)
);

create index if not exists idx_resumes_user_id on public.resumes (user_id);
create index if not exists idx_resumes_workspace_id on public.resumes (workspace_id);
create index if not exists idx_resumes_updated_at on public.resumes (user_id, updated_at desc);

drop trigger if exists trg_resumes_updated_at on public.resumes;
create trigger trg_resumes_updated_at
  before update on public.resumes
  for each row execute function public.set_updated_at();

-- ------------------------------------------------------------------------------
-- 3. resume_versions (draft snapshots + private storage file metadata)
-- ------------------------------------------------------------------------------
create table if not exists public.resume_versions (
  id uuid primary key default gen_random_uuid(),
  resume_id uuid not null references public.resumes(id) on delete cascade,
  user_id uuid not null references auth.users(id) on delete cascade,
  version_number integer not null check (version_number >= 1),
  template text not null check (template in ('minimal', 'modern', 'professional', 'compact', 'elegant')),
  format text not null default 'draft' check (format in ('draft', 'pdf', 'docx')),
  snapshot_data jsonb not null default '{}'::jsonb,
  storage_path text check (storage_path is null or char_length(storage_path) <= 400),
  file_size_bytes integer check (file_size_bytes is null or (file_size_bytes >= 0 and file_size_bytes <= 5242880)),
  is_watermarked boolean not null default true,
  created_at timestamptz not null default now(),
  unique (resume_id, version_number)
);

create index if not exists idx_resume_versions_user on public.resume_versions (user_id, created_at desc);
create index if not exists idx_resume_versions_resume on public.resume_versions (resume_id, version_number desc);

-- ------------------------------------------------------------------------------
-- 4. resume_purchases (₹49 one-time per workspace; server-side writes only)
-- ------------------------------------------------------------------------------
create table if not exists public.resume_purchases (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  resume_id uuid references public.resumes(id) on delete set null,
  workspace_id text not null check (char_length(trim(workspace_id)) >= 4 and char_length(workspace_id) <= 80),
  razorpay_order_id text not null unique,
  razorpay_payment_id text unique,
  amount_paise integer not null check (amount_paise = 4900),
  currency text not null default 'INR' check (currency = 'INR'),
  status text not null default 'pending' check (status in ('pending', 'verified', 'failed', 'refunded')),
  paid_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists idx_resume_purchases_user on public.resume_purchases (user_id, created_at desc);
create index if not exists idx_resume_purchases_workspace on public.resume_purchases (user_id, workspace_id, status);

drop trigger if exists trg_resume_purchases_updated_at on public.resume_purchases;
create trigger trg_resume_purchases_updated_at
  before update on public.resume_purchases
  for each row execute function public.set_updated_at();

-- ------------------------------------------------------------------------------
-- 5. optimization_orders (future-compatible — Stage 4 / Stage 6)
-- ------------------------------------------------------------------------------
create table if not exists public.optimization_orders (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  resume_id uuid references public.resumes(id) on delete set null,
  plan text not null check (plan in ('single', 'unlimited')),
  job_title text,
  company text,
  source_url text,
  amount_paise integer not null check (amount_paise in (900, 19900)),
  currency text not null default 'INR' check (currency = 'INR'),
  razorpay_order_id text unique,
  razorpay_payment_id text unique,
  status text not null default 'pending' check (status in ('pending', 'verified', 'failed', 'refunded')),
  paid_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists idx_optimization_orders_user on public.optimization_orders (user_id, created_at desc);

drop trigger if exists trg_optimization_orders_updated_at on public.optimization_orders;
create trigger trg_optimization_orders_updated_at
  before update on public.optimization_orders
  for each row execute function public.set_updated_at();

-- ------------------------------------------------------------------------------
-- 6. saved_jobs (future-compatible — Stage 5)
-- ------------------------------------------------------------------------------
create table if not exists public.saved_jobs (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  external_source text not null check (char_length(trim(external_source)) >= 2 and char_length(external_source) <= 60),
  external_job_id text not null check (char_length(trim(external_job_id)) >= 1 and char_length(external_job_id) <= 160),
  title text not null check (char_length(trim(title)) >= 2 and char_length(title) <= 200),
  company text not null check (char_length(trim(company)) >= 1 and char_length(company) <= 160),
  location text,
  work_mode text check (work_mode is null or work_mode in ('remote', 'hybrid', 'onsite')),
  category text not null default 'job' check (category in ('internship', 'job', 'get', 'entry-level')),
  apply_url text not null,
  deadline timestamptz,
  saved_at timestamptz not null default now(),
  unique (user_id, external_source, external_job_id)
);

create index if not exists idx_saved_jobs_user on public.saved_jobs (user_id, saved_at desc);

-- ------------------------------------------------------------------------------
-- 7. job_applications (future-compatible — Stage 5)
-- ------------------------------------------------------------------------------
create table if not exists public.job_applications (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  saved_job_id uuid references public.saved_jobs(id) on delete set null,
  title text not null check (char_length(trim(title)) >= 2 and char_length(title) <= 200),
  company text not null check (char_length(trim(company)) >= 1 and char_length(company) <= 160),
  apply_url text,
  status text not null default 'applied' check (status in ('saved', 'applied', 'assessment', 'interview', 'offer', 'rejected', 'withdrawn')),
  applied_at timestamptz,
  reminder_at timestamptz,
  notes text check (notes is null or char_length(notes) <= 2000),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists idx_job_applications_user on public.job_applications (user_id, created_at desc);

drop trigger if exists trg_job_applications_updated_at on public.job_applications;
create trigger trg_job_applications_updated_at
  before update on public.job_applications
  for each row execute function public.set_updated_at();

-- ------------------------------------------------------------------------------
-- 8. notifications
-- ------------------------------------------------------------------------------
create table if not exists public.notifications (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  category text not null default 'account' check (category in ('account', 'security', 'order', 'job_match', 'deadline', 'resume', 'system')),
  title text not null check (char_length(trim(title)) >= 2 and char_length(title) <= 160),
  message text not null check (char_length(trim(message)) >= 2 and char_length(message) <= 1000),
  link_href text,
  read_at timestamptz,
  created_at timestamptz not null default now()
);

create index if not exists idx_notifications_user_unread on public.notifications (user_id, read_at, created_at desc);

-- ------------------------------------------------------------------------------
-- 9. audit_logs (append-only security & operational log)
-- ------------------------------------------------------------------------------
create table if not exists public.audit_logs (
  id uuid primary key default gen_random_uuid(),
  user_id uuid references auth.users(id) on delete set null,
  event_type text not null check (char_length(trim(event_type)) >= 2 and char_length(event_type) <= 100),
  entity_type text not null default 'account' check (char_length(entity_type) <= 60),
  entity_id text,
  metadata jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now()
);

create index if not exists idx_audit_logs_user on public.audit_logs (user_id, created_at desc);
create index if not exists idx_audit_logs_event on public.audit_logs (event_type, created_at desc);
