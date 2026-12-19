-- ==============================================================================
-- CareerForge — Stage 3 Migration 0002: Row Level Security & Private Storage
-- Strictly isolates every student's records & files by auth.uid().
-- Service-role key bypasses RLS only inside trusted server-side route handlers.
-- ==============================================================================

-- Enable RLS on every table
alter table public.profiles enable row level security;
alter table public.resumes enable row level security;
alter table public.resume_versions enable row level security;
alter table public.resume_purchases enable row level security;
alter table public.optimization_orders enable row level security;
alter table public.saved_jobs enable row level security;
alter table public.job_applications enable row level security;
alter table public.notifications enable row level security;
alter table public.audit_logs enable row level security;

-- ------------------------------------------------------------------------------
-- profiles: owner can read/update own profile, CANNOT escalate role to 'admin'
-- ------------------------------------------------------------------------------
drop policy if exists "profiles_select_own" on public.profiles;
create policy "profiles_select_own"
  on public.profiles for select
  to authenticated
  using (auth.uid() = id);

drop policy if exists "profiles_update_own" on public.profiles;
create policy "profiles_update_own"
  on public.profiles for update
  to authenticated
  using (auth.uid() = id)
  with check (
    auth.uid() = id
    and role = (select p.role from public.profiles p where p.id = auth.uid())
  );

-- ------------------------------------------------------------------------------
-- resumes: full owner-only CRUD
-- ------------------------------------------------------------------------------
drop policy if exists "resumes_select_own" on public.resumes;
create policy "resumes_select_own"
  on public.resumes for select
  to authenticated
  using (auth.uid() = user_id);

drop policy if exists "resumes_insert_own" on public.resumes;
create policy "resumes_insert_own"
  on public.resumes for insert
  to authenticated
  with check (auth.uid() = user_id);

drop policy if exists "resumes_update_own" on public.resumes;
create policy "resumes_update_own"
  on public.resumes for update
  to authenticated
  using (auth.uid() = user_id)
  with check (auth.uid() = user_id);

drop policy if exists "resumes_delete_own" on public.resumes;
create policy "resumes_delete_own"
  on public.resumes for delete
  to authenticated
  using (auth.uid() = user_id);

-- ------------------------------------------------------------------------------
-- resume_versions: owner can read/insert/delete own versions
-- (ensures linked resume belongs to same user)
-- ------------------------------------------------------------------------------
drop policy if exists "resume_versions_select_own" on public.resume_versions;
create policy "resume_versions_select_own"
  on public.resume_versions for select
  to authenticated
  using (auth.uid() = user_id);

drop policy if exists "resume_versions_insert_own" on public.resume_versions;
create policy "resume_versions_insert_own"
  on public.resume_versions for insert
  to authenticated
  with check (
    auth.uid() = user_id
    and exists (
      select 1 from public.resumes r
      where r.id = resume_id and r.user_id = auth.uid()
    )
  );

drop policy if exists "resume_versions_delete_own" on public.resume_versions;
create policy "resume_versions_delete_own"
  on public.resume_versions for delete
  to authenticated
  using (auth.uid() = user_id);

-- ------------------------------------------------------------------------------
-- resume_purchases: owner READ ONLY (writes strictly via server service role!)
-- Prevents any client from inserting or forging a 'verified' purchase row.
-- ------------------------------------------------------------------------------
drop policy if exists "resume_purchases_select_own" on public.resume_purchases;
create policy "resume_purchases_select_own"
  on public.resume_purchases for select
  to authenticated
  using (auth.uid() = user_id);

-- ------------------------------------------------------------------------------
-- optimization_orders: owner READ ONLY (writes strictly via server service role!)
-- ------------------------------------------------------------------------------
drop policy if exists "optimization_orders_select_own" on public.optimization_orders;
create policy "optimization_orders_select_own"
  on public.optimization_orders for select
  to authenticated
  using (auth.uid() = user_id);

-- ------------------------------------------------------------------------------
-- saved_jobs: owner-only CRUD
-- ------------------------------------------------------------------------------
drop policy if exists "saved_jobs_select_own" on public.saved_jobs;
create policy "saved_jobs_select_own"
  on public.saved_jobs for select
  to authenticated
  using (auth.uid() = user_id);

drop policy if exists "saved_jobs_insert_own" on public.saved_jobs;
create policy "saved_jobs_insert_own"
  on public.saved_jobs for insert
  to authenticated
  with check (auth.uid() = user_id);

drop policy if exists "saved_jobs_delete_own" on public.saved_jobs;
create policy "saved_jobs_delete_own"
  on public.saved_jobs for delete
  to authenticated
  using (auth.uid() = user_id);

-- ------------------------------------------------------------------------------
-- job_applications: owner-only CRUD
-- ------------------------------------------------------------------------------
drop policy if exists "job_applications_select_own" on public.job_applications;
create policy "job_applications_select_own"
  on public.job_applications for select
  to authenticated
  using (auth.uid() = user_id);

drop policy if exists "job_applications_insert_own" on public.job_applications;
create policy "job_applications_insert_own"
  on public.job_applications for insert
  to authenticated
  with check (auth.uid() = user_id);

drop policy if exists "job_applications_update_own" on public.job_applications;
create policy "job_applications_update_own"
  on public.job_applications for update
  to authenticated
  using (auth.uid() = user_id)
  with check (auth.uid() = user_id);

drop policy if exists "job_applications_delete_own" on public.job_applications;
create policy "job_applications_delete_own"
  on public.job_applications for delete
  to authenticated
  using (auth.uid() = user_id);

-- ------------------------------------------------------------------------------
-- notifications: owner can read, mark read (update), or delete own notifications
-- ------------------------------------------------------------------------------
drop policy if exists "notifications_select_own" on public.notifications;
create policy "notifications_select_own"
  on public.notifications for select
  to authenticated
  using (auth.uid() = user_id);

drop policy if exists "notifications_update_own" on public.notifications;
create policy "notifications_update_own"
  on public.notifications for update
  to authenticated
  using (auth.uid() = user_id)
  with check (auth.uid() = user_id);

drop policy if exists "notifications_delete_own" on public.notifications;
create policy "notifications_delete_own"
  on public.notifications for delete
  to authenticated
  using (auth.uid() = user_id);

-- ------------------------------------------------------------------------------
-- audit_logs: append-only (owner can insert & read own; NO update/delete!)
-- ------------------------------------------------------------------------------
drop policy if exists "audit_logs_select_own" on public.audit_logs;
create policy "audit_logs_select_own"
  on public.audit_logs for select
  to authenticated
  using (auth.uid() = user_id);

drop policy if exists "audit_logs_insert_own" on public.audit_logs;
create policy "audit_logs_insert_own"
  on public.audit_logs for insert
  to authenticated
  with check (auth.uid() = user_id);

-- ------------------------------------------------------------------------------
-- PRIVATE SUPABASE STORAGE BUCKETS & POLICIES
-- Bucket paths MUST start with "<auth.uid()>/..."
-- ------------------------------------------------------------------------------
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values (
  'resumes-private',
  'resumes-private',
  false,
  5242880,
  array[
    'application/pdf',
    'application/vnd.openxmlformats-officedocument.wordprocessingml.document'
  ]
)
on conflict (id) do update set
  public = false,
  file_size_limit = 5242880,
  allowed_mime_types = array[
    'application/pdf',
    'application/vnd.openxmlformats-officedocument.wordprocessingml.document'
  ];

insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values (
  'uploads-private',
  'uploads-private',
  false,
  5242880,
  array[
    'application/pdf',
    'application/vnd.openxmlformats-officedocument.wordprocessingml.document'
  ]
)
on conflict (id) do update set
  public = false,
  file_size_limit = 5242880,
  allowed_mime_types = array[
    'application/pdf',
    'application/vnd.openxmlformats-officedocument.wordprocessingml.document'
  ];

drop policy if exists "resumes_private_select_own" on storage.objects;
create policy "resumes_private_select_own"
  on storage.objects for select
  to authenticated
  using (
    bucket_id in ('resumes-private', 'uploads-private')
    and (storage.foldername(name))[1] = auth.uid()::text
  );

drop policy if exists "resumes_private_insert_own" on storage.objects;
create policy "resumes_private_insert_own"
  on storage.objects for insert
  to authenticated
  with check (
    bucket_id in ('resumes-private', 'uploads-private')
    and (storage.foldername(name))[1] = auth.uid()::text
  );

drop policy if exists "resumes_private_update_own" on storage.objects;
create policy "resumes_private_update_own"
  on storage.objects for update
  to authenticated
  using (
    bucket_id in ('resumes-private', 'uploads-private')
    and (storage.foldername(name))[1] = auth.uid()::text
  )
  with check (
    bucket_id in ('resumes-private', 'uploads-private')
    and (storage.foldername(name))[1] = auth.uid()::text
  );

drop policy if exists "resumes_private_delete_own" on storage.objects;
create policy "resumes_private_delete_own"
  on storage.objects for delete
  to authenticated
  using (
    bucket_id in ('resumes-private', 'uploads-private')
    and (storage.foldername(name))[1] = auth.uid()::text
  );
