-- SK Barangay Bacungan: database schema, access rules, and storage.
-- Run the whole file in the Supabase SQL Editor. It is safe to run again.

-- ---------------------------------------------------------------------------
-- Profiles (one per auth user; residents and admins)
-- ---------------------------------------------------------------------------
create table if not exists public.profiles (
  id uuid primary key references auth.users (id) on delete cascade,
  email text not null default '',
  first_name text not null default '' check (char_length(first_name) <= 80),
  last_name text not null default '' check (char_length(last_name) <= 80),
  phone text check (char_length(phone) <= 40),
  address text check (char_length(address) <= 200),
  role text not null default 'resident' check (role in ('admin', 'resident')),
  status text not null default 'active' check (status in ('active', 'inactive')),
  notify_messages boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index if not exists profiles_role_idx on public.profiles (role, created_at);

-- Used by the policies below. SECURITY DEFINER avoids recursive RLS checks.
create or replace function public.is_admin()
returns boolean language sql stable security definer set search_path = '' as $$
  select exists (
    select 1 from public.profiles
    where id = auth.uid() and role = 'admin' and status = 'active'
  );
$$;

create or replace function public.is_active_user()
returns boolean language sql stable security definer set search_path = '' as $$
  select exists (
    select 1 from public.profiles
    where id = auth.uid() and status = 'active'
  );
$$;

-- Every new account is a resident. Sign-up metadata can never set the role.
create or replace function public.handle_new_user()
returns trigger language plpgsql security definer set search_path = '' as $$
begin
  insert into public.profiles (id, email, first_name, last_name)
  values (
    new.id,
    coalesce(new.email, ''),
    left(coalesce(new.raw_user_meta_data ->> 'first_name', ''), 80),
    left(coalesce(new.raw_user_meta_data ->> 'last_name', ''), 80)
  )
  on conflict (id) do nothing;
  return new;
end;
$$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function public.handle_new_user();

-- Accounts that existed before this script also get a profile.
insert into public.profiles (id, email)
select id, coalesce(email, '') from auth.users
on conflict (id) do nothing;

-- Roles only change from the SQL Editor (no signed-in API user there).
-- Account status only changes by an admin, and never their own.
create or replace function public.guard_profile()
returns trigger language plpgsql security definer set search_path = '' as $$
begin
  if auth.uid() is not null then
    if new.role is distinct from old.role then
      raise exception 'Roles can only be changed from the SQL Editor';
    end if;
    if new.status is distinct from old.status
       and (not public.is_admin() or old.id = auth.uid()) then
      raise exception 'Not allowed to change this account status';
    end if;
    new.email := old.email;
    new.id := old.id;
    new.created_at := old.created_at;
  end if;
  return new;
end;
$$;

drop trigger if exists guard_profile on public.profiles;
create trigger guard_profile before update on public.profiles
  for each row execute function public.guard_profile();

-- ---------------------------------------------------------------------------
-- Content
-- ---------------------------------------------------------------------------
create table if not exists public.categories (
  id uuid primary key default gen_random_uuid(),
  kind text not null check (kind in ('announcement', 'blog')),
  name text not null check (char_length(name) between 1 and 60),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (kind, name)
);

create table if not exists public.announcements (
  id uuid primary key default gen_random_uuid(),
  title text not null check (char_length(title) between 1 and 160),
  body text not null default '',
  category_id uuid references public.categories (id) on delete set null,
  event_date date,
  venue text,
  attachment_url text,
  status text not null default 'draft'
    check (status in ('draft', 'published', 'archived')),
  published_at timestamptz,
  created_by uuid default auth.uid() references public.profiles (id) on delete set null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index if not exists announcements_public_idx
  on public.announcements (status, published_at desc);
create index if not exists announcements_category_idx
  on public.announcements (category_id);

create table if not exists public.blogs (
  id uuid primary key default gen_random_uuid(),
  title text not null check (char_length(title) between 1 and 160),
  excerpt text not null default '',
  body text not null default '',
  image_url text,
  category_id uuid references public.categories (id) on delete set null,
  tags text[] not null default '{}',
  status text not null default 'draft'
    check (status in ('draft', 'published', 'archived')),
  published_at timestamptz,
  created_by uuid default auth.uid() references public.profiles (id) on delete set null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index if not exists blogs_public_idx on public.blogs (status, published_at desc);
create index if not exists blogs_category_idx on public.blogs (category_id);

create table if not exists public.sk_officials (
  id uuid primary key default gen_random_uuid(),
  full_name text not null check (char_length(full_name) between 1 and 120),
  position text not null check (char_length(position) between 1 and 80),
  committee text,
  image_url text,
  term_start date,
  term_end date,
  -- Anything here is shown publicly.
  contact text,
  sort_order integer not null default 0,
  status text not null default 'draft'
    check (status in ('draft', 'published', 'archived')),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  check (term_end is null or term_start is null or term_end >= term_start)
);
create index if not exists officials_public_idx on public.sk_officials (status, sort_order);

-- ---------------------------------------------------------------------------
-- Transparency
-- ---------------------------------------------------------------------------
create table if not exists public.budgets (
  id uuid primary key default gen_random_uuid(),
  fiscal_year integer not null unique check (fiscal_year between 2000 and 2100),
  total_amount numeric(14, 2) not null check (total_amount >= 0),
  notes text,
  published boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.budget_allocations (
  id uuid primary key default gen_random_uuid(),
  budget_id uuid not null references public.budgets (id) on delete cascade,
  category text not null check (char_length(category) between 1 and 120),
  amount numeric(14, 2) not null check (amount >= 0),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (budget_id, category)
);

create table if not exists public.projects (
  id uuid primary key default gen_random_uuid(),
  name text not null check (char_length(name) between 1 and 160),
  description text not null default '',
  status text not null default 'planned'
    check (status in ('planned', 'ongoing', 'completed', 'cancelled')),
  budget numeric(14, 2) not null default 0 check (budget >= 0),
  start_date date,
  end_date date,
  published boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- Money received (sources of funds) and money spent (disbursements).
create table if not exists public.financial_transactions (
  id uuid primary key default gen_random_uuid(),
  type text not null check (type in ('income', 'expense')),
  amount numeric(14, 2) not null check (amount > 0),
  occurred_on date not null,
  source text,
  description text not null check (char_length(description) between 1 and 300),
  allocation_id uuid references public.budget_allocations (id) on delete set null,
  project_id uuid references public.projects (id) on delete set null,
  attachment_url text,
  published boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index if not exists transactions_date_idx
  on public.financial_transactions (occurred_on desc);
create index if not exists transactions_allocation_idx
  on public.financial_transactions (allocation_id);
create index if not exists transactions_project_idx
  on public.financial_transactions (project_id);

create table if not exists public.documents (
  id uuid primary key default gen_random_uuid(),
  title text not null check (char_length(title) between 1 and 160),
  category text not null default 'Report',
  fiscal_year integer check (fiscal_year between 2000 and 2100),
  description text not null default '',
  file_url text,
  published boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- ---------------------------------------------------------------------------
-- Community messages (contact form), settings, activity log
-- ---------------------------------------------------------------------------
create table if not exists public.community_messages (
  id uuid primary key default gen_random_uuid(),
  user_id uuid references public.profiles (id) on delete set null,
  name text not null check (char_length(name) between 1 and 120),
  email text not null check (char_length(email) between 3 and 200),
  message text not null check (char_length(message) between 1 and 2000),
  status text not null default 'new'
    check (status in ('new', 'in_review', 'resolved', 'archived')),
  admin_note text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index if not exists messages_status_idx
  on public.community_messages (status, created_at desc);
create index if not exists messages_user_idx on public.community_messages (user_id);

-- One row only.
create table if not exists public.site_settings (
  id integer primary key default 1 check (id = 1),
  contact_email text,
  contact_phone text,
  facebook_url text check (facebook_url is null or facebook_url ~* '^https://'),
  office_address text not null default 'Barangay Bacungan, Naujan, Oriental Mindoro',
  accept_messages boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
insert into public.site_settings (id) values (1) on conflict (id) do nothing;

-- Written only by triggers, so entries cannot be forged or removed from the app.
create table if not exists public.activity_logs (
  id bigint generated always as identity primary key,
  actor_id uuid references public.profiles (id) on delete set null,
  actor_name text not null default '',
  action text not null,
  entity text not null,
  entity_id text,
  label text,
  created_at timestamptz not null default now()
);
create index if not exists activity_created_idx on public.activity_logs (created_at desc);
create index if not exists activity_actor_idx on public.activity_logs (actor_id);

create or replace function public.set_updated_at()
returns trigger language plpgsql set search_path = '' as $$
begin
  new.updated_at := now();
  return new;
end;
$$;

-- Stamps the first publication time.
create or replace function public.set_published_at()
returns trigger language plpgsql set search_path = '' as $$
begin
  if new.status = 'published' and new.published_at is null then
    new.published_at := now();
  end if;
  return new;
end;
$$;

create or replace function public.log_activity()
returns trigger language plpgsql security definer set search_path = '' as $$
declare
  row_data jsonb := to_jsonb(case when tg_op = 'DELETE' then old else new end);
  actor text;
begin
  if not public.is_admin() then
    return null;
  end if;
  select trim(first_name || ' ' || last_name) into actor
  from public.profiles where id = auth.uid();
  insert into public.activity_logs (actor_id, actor_name, action, entity, entity_id, label)
  values (
    auth.uid(),
    coalesce(nullif(actor, ''), 'Admin'),
    case tg_op when 'INSERT' then 'created' when 'UPDATE' then 'updated' else 'deleted' end,
    tg_table_name,
    row_data ->> 'id',
    coalesce(row_data ->> 'title', row_data ->> 'name', row_data ->> 'full_name',
             row_data ->> 'description', row_data ->> 'category',
             row_data ->> 'fiscal_year', row_data ->> 'email')
      || case when row_data ? 'status' then ' (' || (row_data ->> 'status') || ')' else '' end
  );
  return null;
end;
$$;

do $$
declare t text;
begin
  foreach t in array array[
    'profiles', 'categories', 'announcements', 'blogs', 'sk_officials', 'budgets',
    'budget_allocations', 'projects', 'financial_transactions', 'documents',
    'community_messages', 'site_settings'
  ] loop
    execute format('drop trigger if exists set_updated_at on public.%I', t);
    execute format('create trigger set_updated_at before update on public.%I
      for each row execute function public.set_updated_at()', t);
    execute format('drop trigger if exists log_activity on public.%I', t);
    execute format('create trigger log_activity after insert or update or delete on public.%I
      for each row execute function public.log_activity()', t);
  end loop;
  foreach t in array array['announcements', 'blogs'] loop
    execute format('drop trigger if exists set_published_at on public.%I', t);
    execute format('create trigger set_published_at before insert or update on public.%I
      for each row execute function public.set_published_at()', t);
  end loop;
end;
$$;

-- ---------------------------------------------------------------------------
-- Row Level Security
-- ---------------------------------------------------------------------------
do $$
declare t text; p record;
begin
  foreach t in array array[
    'profiles', 'categories', 'announcements', 'blogs', 'sk_officials', 'budgets',
    'budget_allocations', 'projects', 'financial_transactions', 'documents',
    'community_messages', 'site_settings', 'activity_logs'
  ] loop
    execute format('alter table public.%I enable row level security', t);
    for p in select policyname from pg_policies where schemaname = 'public' and tablename = t loop
      execute format('drop policy %I on public.%I', p.policyname, t);
    end loop;
  end loop;
  -- Admins manage all content.
  foreach t in array array[
    'categories', 'announcements', 'blogs', 'sk_officials', 'budgets',
    'budget_allocations', 'projects', 'financial_transactions', 'documents'
  ] loop
    execute format('create policy admin_all on public.%I for all to authenticated
      using (public.is_admin()) with check (public.is_admin())', t);
  end loop;
end;
$$;

create policy public_read on public.categories for select using (true);
create policy public_read on public.announcements for select using (status = 'published');
create policy public_read on public.blogs for select using (status = 'published');
create policy public_read on public.sk_officials for select using (status = 'published');
create policy public_read on public.budgets for select using (published);
create policy public_read on public.budget_allocations for select using (
  exists (select 1 from public.budgets b where b.id = budget_id and b.published)
);
create policy public_read on public.projects for select using (published);
create policy public_read on public.financial_transactions for select using (published);
create policy public_read on public.documents for select using (published);
create policy public_read on public.site_settings for select using (true);
create policy admin_write on public.site_settings for update to authenticated
  using (public.is_admin()) with check (public.is_admin());

create policy read_own_or_admin on public.profiles for select to authenticated
  using (id = auth.uid() or public.is_admin());
create policy update_own_or_admin on public.profiles for update to authenticated
  using ((id = auth.uid() and public.is_active_user()) or public.is_admin())
  with check (id = auth.uid() or public.is_admin());

-- Anyone may send a message while the form is open.
create policy send_message on public.community_messages for insert
  with check (
    status = 'new'
    and admin_note is null
    and (user_id is null or (user_id = auth.uid() and public.is_active_user()))
    and exists (select 1 from public.site_settings where id = 1 and accept_messages)
  );
create policy read_own_or_admin on public.community_messages for select to authenticated
  using (user_id = auth.uid() or public.is_admin());
create policy admin_update on public.community_messages for update to authenticated
  using (public.is_admin()) with check (public.is_admin());
create policy admin_delete on public.community_messages for delete to authenticated
  using (public.is_admin());

create policy admin_read on public.activity_logs for select to authenticated
  using (public.is_admin());

-- ---------------------------------------------------------------------------
-- API access. Newer Supabase projects do not expose new tables by themselves.
-- These grants say what each role may attempt; the policies above pick the rows.
-- ---------------------------------------------------------------------------
grant usage on schema public to anon, authenticated, service_role;
grant execute on function public.is_admin(), public.is_active_user()
  to anon, authenticated, service_role;

grant select on
  public.categories, public.announcements, public.blogs, public.sk_officials,
  public.budgets, public.budget_allocations, public.projects,
  public.financial_transactions, public.documents, public.site_settings
  to anon;
grant insert on public.community_messages to anon;

grant select, insert, update, delete on
  public.categories, public.announcements, public.blogs, public.sk_officials,
  public.budgets, public.budget_allocations, public.projects,
  public.financial_transactions, public.documents, public.community_messages
  to authenticated;
grant select, update on public.profiles, public.site_settings to authenticated;
grant select on public.activity_logs to authenticated;

grant all on
  public.profiles, public.categories, public.announcements, public.blogs,
  public.sk_officials, public.budgets, public.budget_allocations,
  public.projects, public.financial_transactions, public.documents,
  public.community_messages, public.site_settings, public.activity_logs
  to service_role;

-- ---------------------------------------------------------------------------
-- Storage: public files (images and documents), written by admins only
-- ---------------------------------------------------------------------------
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values
  ('media', 'media', true, 5242880,
   array['image/jpeg', 'image/png', 'image/webp', 'image/gif']),
  ('documents', 'documents', true, 10485760,
   array['application/pdf', 'image/jpeg', 'image/png',
         'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
         'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet'])
on conflict (id) do update
  set public = excluded.public,
      file_size_limit = excluded.file_size_limit,
      allowed_mime_types = excluded.allowed_mime_types;

drop policy if exists sk_admin_files on storage.objects;
create policy sk_admin_files on storage.objects for all to authenticated
  using (bucket_id in ('media', 'documents') and public.is_admin())
  with check (bucket_id in ('media', 'documents') and public.is_admin());

-- ---------------------------------------------------------------------------
-- Make your first admin: register on the site, then run this with your email.
--   update public.profiles set role = 'admin' where email = 'you@example.com';
-- ---------------------------------------------------------------------------
