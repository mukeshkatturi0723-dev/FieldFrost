-- ==============================================================================
-- CareerForge — Stage 4 Migration 0003: Analyzer & Optimization Schema + RLS
-- Tables: resume_analyses, optimization_sessions, optimization_suggestions,
--         optimization_versions, optimization_entitlements
-- ==============================================================================

-- 1. resume_analyses (Free basic resume analysis history)
create table if not exists public.resume_analyses (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  resume_id uuid references public.resumes(id) on delete set null,
  source_name text not null default 'Uploaded Resume' check (char_length(source_name) <= 180),
  source_type text not null check (source_type in ('saved_resume', 'pdf', 'docx')),
  overall_score integer not null check (overall_score >= 0 and overall_score <= 100),
  analysis_mode text not null default 'deterministic' check (analysis_mode in ('deterministic', 'ai_enhanced')),
  report jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now()
);

create index if not exists idx_resume_analyses_user on public.resume_analyses (user_id, created_at desc);

-- 2. optimization_entitlements (Server-verified ₹9 single / ₹199 unlimited)
create table if not exists public.optimization_entitlements (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  plan text not null check (plan in ('single', 'unlimited')),
  razorpay_order_id text not null unique,
  razorpay_payment_id text unique,
  amount_paise integer not null check (amount_paise in (900, 19900)),
  currency text not null default 'INR' check (currency = 'INR'),
  status text not null default 'verified' check (status in ('pending', 'verified', 'failed', 'refunded')),
  credits_remaining integer check (credits_remaining is null or credits_remaining >= 0),
  granted_at timestamptz not null default now(),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists idx_opt_entitlements_user on public.optimization_entitlements (user_id, plan, status);

drop trigger if exists trg_opt_entitlements_updated_at on public.optimization_entitlements;
create trigger trg_opt_entitlements_updated_at
  before update on public.optimization_entitlements
  for each row execute function public.set_updated_at();

-- 3. optimization_sessions (Each resume vs JD comparison)
create table if not exists public.optimization_sessions (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  resume_id uuid references public.resumes(id) on delete set null,
  entitlement_id uuid references public.optimization_entitlements(id) on delete set null,
  job_title text not null default 'Target Role' check (char_length(job_title) <= 180),
  company text not null default '' check (char_length(company) <= 160),
  jd_source text not null check (jd_source in ('paste', 'pdf', 'url')),
  jd_url text check (jd_url is null or char_length(jd_url) <= 500),
  match_summary jsonb not null default '{}'::jsonb,
  status text not null default 'analyzed' check (status in ('analyzed', 'reviewed', 'saved', 'exported')),
  analysis_mode text not null default 'deterministic' check (analysis_mode in ('deterministic', 'ai_enhanced')),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists idx_opt_sessions_user on public.optimization_sessions (user_id, created_at desc);

drop trigger if exists trg_opt_sessions_updated_at on public.optimization_sessions;
create trigger trg_opt_sessions_updated_at
  before update on public.optimization_sessions
  for each row execute function public.set_updated_at();

-- 4. optimization_suggestions (Each proposed change; requires explicit student decision)
create table if not exists public.optimization_suggestions (
  id uuid primary key default gen_random_uuid(),
  session_id uuid not null references public.optimization_sessions(id) on delete cascade,
  user_id uuid not null references auth.users(id) on delete cascade,
  category text not null check (category in ('summary', 'project', 'experience', 'keyword', 'formatting', 'bullet')),
  section_label text not null check (char_length(section_label) <= 120),
  original_text text not null default '',
  suggested_text text not null,
  edited_text text,
  rationale text not null default '',
  decision text not null default 'pending' check (decision in ('pending', 'accepted', 'rejected')),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists idx_opt_suggestions_session on public.optimization_suggestions (session_id, created_at asc);
create index if not exists idx_opt_suggestions_user on public.optimization_suggestions (user_id);

drop trigger if exists trg_opt_suggestions_updated_at on public.optimization_suggestions;
create trigger trg_opt_suggestions_updated_at
  before update on public.optimization_suggestions
  for each row execute function public.set_updated_at();

-- 5. optimization_versions (Approved job-specific snapshots; original resume stays untouched)
create table if not exists public.optimization_versions (
  id uuid primary key default gen_random_uuid(),
  session_id uuid not null references public.optimization_sessions(id) on delete cascade,
  user_id uuid not null references auth.users(id) on delete cascade,
  base_resume_id uuid references public.resumes(id) on delete set null,
  version_label text not null check (char_length(version_label) <= 160),
  approved_changes jsonb not null default '[]'::jsonb,
  optimized_text text not null default '',
  created_at timestamptz not null default now()
);

create index if not exists idx_opt_versions_user on public.optimization_versions (user_id, created_at desc);
create index if not exists idx_opt_versions_session on public.optimization_versions (session_id);

-- ==============================================================================
-- ROW LEVEL SECURITY (Strictly owner-only; entitlements are READ-ONLY to clients)
-- ==============================================================================
alter table public.resume_analyses enable row level security;
alter table public.optimization_entitlements enable row level security;
alter table public.optimization_sessions enable row level security;
alter table public.optimization_suggestions enable row level security;
alter table public.optimization_versions enable row level security;

-- resume_analyses
drop policy if exists "resume_analyses_select_own" on public.resume_analyses;
create policy "resume_analyses_select_own" on public.resume_analyses for select to authenticated using (auth.uid() = user_id);
drop policy if exists "resume_analyses_insert_own" on public.resume_analyses;
create policy "resume_analyses_insert_own" on public.resume_analyses for insert to authenticated with check (auth.uid() = user_id);
drop policy if exists "resume_analyses_delete_own" on public.resume_analyses;
create policy "resume_analyses_delete_own" on public.resume_analyses for delete to authenticated using (auth.uid() = user_id);

-- optimization_entitlements (READ-ONLY for clients; writes strictly via server service role!)
drop policy if exists "opt_entitlements_select_own" on public.optimization_entitlements;
create policy "opt_entitlements_select_own" on public.optimization_entitlements for select to authenticated using (auth.uid() = user_id);

-- optimization_sessions
drop policy if exists "opt_sessions_select_own" on public.optimization_sessions;
create policy "opt_sessions_select_own" on public.optimization_sessions for select to authenticated using (auth.uid() = user_id);
drop policy if exists "opt_sessions_insert_own" on public.optimization_sessions;
create policy "opt_sessions_insert_own" on public.optimization_sessions for insert to authenticated with check (auth.uid() = user_id);
drop policy if exists "opt_sessions_update_own" on public.optimization_sessions;
create policy "opt_sessions_update_own" on public.optimization_sessions for update to authenticated using (auth.uid() = user_id) with check (auth.uid() = user_id);
drop policy if exists "opt_sessions_delete_own" on public.optimization_sessions;
create policy "opt_sessions_delete_own" on public.optimization_sessions for delete to authenticated using (auth.uid() = user_id);

-- optimization_suggestions
drop policy if exists "opt_suggestions_select_own" on public.optimization_suggestions;
create policy "opt_suggestions_select_own" on public.optimization_suggestions for select to authenticated using (auth.uid() = user_id);
drop policy if exists "opt_suggestions_insert_own" on public.optimization_suggestions;
create policy "opt_suggestions_insert_own" on public.optimization_suggestions for insert to authenticated with check (
  auth.uid() = user_id and exists (select 1 from public.optimization_sessions s where s.id = session_id and s.user_id = auth.uid())
);
drop policy if exists "opt_suggestions_update_own" on public.optimization_suggestions;
create policy "opt_suggestions_update_own" on public.optimization_suggestions for update to authenticated using (auth.uid() = user_id) with check (auth.uid() = user_id);
drop policy if exists "opt_suggestions_delete_own" on public.optimization_suggestions;
create policy "opt_suggestions_delete_own" on public.optimization_suggestions for delete to authenticated using (auth.uid() = user_id);

-- optimization_versions
drop policy if exists "opt_versions_select_own" on public.optimization_versions;
create policy "opt_versions_select_own" on public.optimization_versions for select to authenticated using (auth.uid() = user_id);
drop policy if exists "opt_versions_insert_own" on public.optimization_versions;
create policy "opt_versions_insert_own" on public.optimization_versions for insert to authenticated with check (
  auth.uid() = user_id and exists (select 1 from public.optimization_sessions s where s.id = session_id and s.user_id = auth.uid())
);
drop policy if exists "opt_versions_delete_own" on public.optimization_versions;
create policy "opt_versions_delete_own" on public.optimization_versions for delete to authenticated using (auth.uid() = user_id);
