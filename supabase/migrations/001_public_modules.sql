-- SK Barangay Bacungan: public information modules (Transparency, Announcements,
-- Blogs, Officials) and Trash.
--
-- Run this AFTER schema.sql, in the Supabase SQL Editor. It is additive and safe
-- to run again: it adds columns, constraints, indexes, policies, and a storage
-- bucket. It never drops or renames a column and never deletes a row.

-- ---------------------------------------------------------------------------
-- 1. Trash: soft delete on the eight managed record types
-- ---------------------------------------------------------------------------
alter table public.budgets add column if not exists deleted_at timestamptz;
alter table public.budget_allocations add column if not exists deleted_at timestamptz;
alter table public.financial_transactions add column if not exists deleted_at timestamptz;
alter table public.projects add column if not exists deleted_at timestamptz;
alter table public.documents add column if not exists deleted_at timestamptz;
alter table public.announcements add column if not exists deleted_at timestamptz;
alter table public.blogs add column if not exists deleted_at timestamptz;
alter table public.sk_officials add column if not exists deleted_at timestamptz;

create index if not exists budgets_trash_idx on public.budgets (deleted_at);
create index if not exists allocations_trash_idx on public.budget_allocations (deleted_at);
create index if not exists transactions_trash_idx on public.financial_transactions (deleted_at);
create index if not exists projects_trash_idx on public.projects (deleted_at);
create index if not exists documents_trash_idx on public.documents (deleted_at);
create index if not exists announcements_trash_idx on public.announcements (deleted_at);
create index if not exists blogs_trash_idx on public.blogs (deleted_at);
create index if not exists officials_trash_idx on public.sk_officials (deleted_at);

-- ---------------------------------------------------------------------------
-- 2. Transparency fields
-- ---------------------------------------------------------------------------
alter table public.budgets
  add column if not exists source_of_funds text check (char_length(source_of_funds) <= 300),
  add column if not exists approval_date date,
  add column if not exists resolution_url text;

alter table public.budget_allocations
  add column if not exists expected_result text check (char_length(expected_result) <= 500),
  add column if not exists abyip_reference text check (char_length(abyip_reference) <= 200);

alter table public.financial_transactions
  add column if not exists payee text check (char_length(payee) <= 200);

alter table public.projects
  add column if not exists objectives text,
  add column if not exists location text check (char_length(location) <= 200),
  add column if not exists beneficiaries text check (char_length(beneficiaries) <= 300),
  add column if not exists expected_output text,
  add column if not exists actual_output text,
  add column if not exists actual_expenditure numeric(14, 2)
    check (actual_expenditure is null or actual_expenditure >= 0),
  add column if not exists allocation_id uuid
    references public.budget_allocations (id) on delete set null,
  add column if not exists image_url text,
  add column if not exists document_url text;
create index if not exists projects_allocation_idx on public.projects (allocation_id);

alter table public.documents
  add column if not exists reporting_period text,
  add column if not exists reference_no text check (char_length(reference_no) <= 120);

alter table public.documents drop constraint if exists documents_reporting_period_check;
alter table public.documents add constraint documents_reporting_period_check
  check (reporting_period is null
         or reporting_period in ('Q1', 'Q2', 'Q3', 'Q4', 'Annual'));

-- Controlled document types. The older labels stay valid so saved rows survive.
alter table public.documents drop constraint if exists documents_category_check;
alter table public.documents add constraint documents_category_check
  check (category in (
    'CBYDP', 'ABYIP', 'Annual SK budget', 'Supplemental budget',
    'Quarterly statement of receipts and expenditures', 'Annual financial report',
    'Project accomplishment report', 'SK resolution', 'Other',
    'Budget', 'Plan', 'Report', 'Resolution', 'Record', 'Supporting document'
  )) not valid;
create index if not exists documents_year_idx on public.documents (fiscal_year, category);

-- ---------------------------------------------------------------------------
-- 3. Announcements and events
-- ---------------------------------------------------------------------------
alter table public.announcements
  add column if not exists is_event boolean not null default false,
  add column if not exists event_start_time time,
  add column if not exists event_end_time time,
  add column if not exists organizer text check (char_length(organizer) <= 160),
  add column if not exists registration_info text check (char_length(registration_info) <= 600),
  add column if not exists registration_url text,
  add column if not exists contact_info text check (char_length(contact_info) <= 300),
  add column if not exists author text check (char_length(author) <= 160),
  add column if not exists image_url text,
  add column if not exists expires_at date,
  add column if not exists event_status text not null default 'scheduled';

-- Rows saved before this change that have an event date are events.
update public.announcements set is_event = true
where event_date is not null and not is_event;

alter table public.announcements drop constraint if exists announcements_event_status_check;
alter table public.announcements add constraint announcements_event_status_check
  check (event_status in ('scheduled', 'cancelled'));

alter table public.announcements drop constraint if exists announcements_event_time_check;
alter table public.announcements add constraint announcements_event_time_check
  check (event_end_time is null or event_start_time is null
         or event_end_time >= event_start_time);

alter table public.announcements drop constraint if exists announcements_registration_url_check;
alter table public.announcements add constraint announcements_registration_url_check
  check (registration_url is null or registration_url ~* '^https?://');

-- Event details belong to events only.
alter table public.announcements drop constraint if exists announcements_event_only_check;
alter table public.announcements add constraint announcements_event_only_check
  check (is_event or (event_date is null and event_start_time is null
         and event_end_time is null and registration_url is null
         and registration_info is null and event_status = 'scheduled'));

alter table public.announcements drop constraint if exists announcements_publish_content_check;
alter table public.announcements add constraint announcements_publish_content_check
  check (status <> 'published' or char_length(btrim(body)) > 0) not valid;

create index if not exists announcements_event_idx
  on public.announcements (is_event, event_date);
create index if not exists announcements_expiry_idx on public.announcements (expires_at);

-- Suggested announcement categories (existing names are kept).
insert into public.categories (kind, name) values
  ('announcement', 'General Announcement'),
  ('announcement', 'Youth Programs'),
  ('announcement', 'Sports and Recreation'),
  ('announcement', 'Education and Scholarship'),
  ('announcement', 'Health and Wellness'),
  ('announcement', 'Community Activities'),
  ('announcement', 'Public Consultation'),
  ('announcement', 'Registration and Applications'),
  ('announcement', 'Emergency and Important Notice'),
  ('blog', 'Youth Development'),
  ('blog', 'Community Stories'),
  ('blog', 'Project Accomplishments'),
  ('blog', 'Sports and Recreation'),
  ('blog', 'Education'),
  ('blog', 'Environment'),
  ('blog', 'Health and Wellness'),
  ('blog', 'Leadership and Governance'),
  ('blog', 'Volunteer Activities'),
  ('blog', 'Event Highlights')
on conflict (kind, name) do nothing;

-- ---------------------------------------------------------------------------
-- 4. Blogs
-- ---------------------------------------------------------------------------
alter table public.blogs
  add column if not exists slug text,
  add column if not exists author_name text check (char_length(author_name) <= 160),
  add column if not exists author_role text check (char_length(author_role) <= 160),
  add column if not exists image_alt text check (char_length(image_alt) <= 300),
  add column if not exists image_caption text check (char_length(image_caption) <= 300),
  add column if not exists image_credit text check (char_length(image_credit) <= 200),
  add column if not exists seo_description text check (char_length(seo_description) <= 300),
  add column if not exists featured boolean not null default false,
  add column if not exists related_project_id uuid
    references public.projects (id) on delete set null,
  add column if not exists related_announcement_id uuid
    references public.announcements (id) on delete set null;

-- Slugs: lower-case words joined by hyphens. Blank slugs are made from the title.
create or replace function public.set_blog_slug()
returns trigger language plpgsql set search_path = '' as $$
declare
  base text;
  candidate text;
  counter integer := 1;
begin
  base := lower(btrim(coalesce(new.slug, '')));
  if base = '' then
    base := lower(coalesce(new.title, ''));
  end if;
  base := regexp_replace(base, '[^a-z0-9]+', '-', 'g');
  base := btrim(left(base, 80), '-');
  if base = '' then
    base := 'article';
  end if;
  candidate := base;
  -- A slug the editor typed that is already taken is an error, not a rename.
  if coalesce(new.slug, '') <> '' and exists (
    select 1 from public.blogs where slug = candidate and id <> new.id
  ) then
    raise exception 'Another article already uses the slug "%".', candidate;
  end if;
  while exists (
    select 1 from public.blogs where slug = candidate and id <> new.id
  ) loop
    counter := counter + 1;
    candidate := base || '-' || counter;
  end loop;
  new.slug := candidate;
  return new;
end;
$$;

drop trigger if exists set_blog_slug on public.blogs;
create trigger set_blog_slug before insert or update on public.blogs
  for each row execute function public.set_blog_slug();

-- Give the rows saved before this change a slug.
update public.blogs set slug = '' where slug is null;

create unique index if not exists blogs_slug_key on public.blogs (slug);
alter table public.blogs drop constraint if exists blogs_slug_format_check;
alter table public.blogs add constraint blogs_slug_format_check
  check (slug is null or slug ~ '^[a-z0-9]+(-[a-z0-9]+)*$');

alter table public.blogs drop constraint if exists blogs_publish_content_check;
alter table public.blogs add constraint blogs_publish_content_check
  check (status <> 'published'
         or (char_length(btrim(body)) > 0 and char_length(btrim(title)) > 0))
  not valid;
create index if not exists blogs_featured_idx on public.blogs (featured, published_at desc);

-- ---------------------------------------------------------------------------
-- 5. Officials
-- ---------------------------------------------------------------------------
alter table public.sk_officials
  add column if not exists role text,
  add column if not exists bio text check (char_length(bio) <= 2000),
  add column if not exists responsibilities text check (char_length(responsibilities) <= 2000),
  add column if not exists public_email text,
  add column if not exists profile_url text;

alter table public.sk_officials drop constraint if exists officials_role_check;
alter table public.sk_officials add constraint officials_role_check
  check (role is null or role in ('chairperson', 'member', 'secretary', 'treasurer'));

alter table public.sk_officials drop constraint if exists officials_email_check;
alter table public.sk_officials add constraint officials_email_check
  check (public_email is null or public_email ~* '^[^@[:space:]]+@[^@[:space:]]+\.[^@[:space:]]+$');

alter table public.sk_officials drop constraint if exists officials_profile_url_check;
alter table public.sk_officials add constraint officials_profile_url_check
  check (profile_url is null or profile_url ~* '^https://');

-- Work out the role of rows saved before this change from their position text.
update public.sk_officials set role = case
  when position ilike '%chair%' then 'chairperson'
  when position ilike '%secretar%' then 'secretary'
  when position ilike '%treasur%' then 'treasurer'
  else 'member'
end
where role is null;

-- One published seat each for chairperson, secretary, treasurer; at most seven
-- published members. Archived and trashed records do not count.
drop index if exists public.officials_single_seat_idx;
create unique index officials_single_seat_idx on public.sk_officials (role)
  where role in ('chairperson', 'secretary', 'treasurer')
    and status = 'published' and deleted_at is null;

create or replace function public.check_official()
returns trigger language plpgsql set search_path = '' as $$
begin
  if coalesce(btrim(new.position), '') = '' then
    new.position := case new.role
      when 'chairperson' then 'SK Chairperson'
      when 'secretary' then 'SK Secretary'
      when 'treasurer' then 'SK Treasurer'
      else 'SK Member'
    end;
  end if;
  if new.role = 'member' and new.status = 'published' and new.deleted_at is null
     and (select count(*) from public.sk_officials
          where role = 'member' and status = 'published'
            and deleted_at is null and id <> new.id) >= 7 then
    raise exception 'Only seven SK members can be published at the same time.';
  end if;
  return new;
end;
$$;

drop trigger if exists check_official on public.sk_officials;
create trigger check_official before insert or update on public.sk_officials
  for each row execute function public.check_official();

create index if not exists officials_role_idx on public.sk_officials (role, sort_order);

-- ---------------------------------------------------------------------------
-- 6. Activity log: say when a record is trashed, restored, or erased
-- ---------------------------------------------------------------------------
create or replace function public.log_activity()
returns trigger language plpgsql security definer set search_path = '' as $$
declare
  row_data jsonb := to_jsonb(case when tg_op = 'DELETE' then old else new end);
  before_data jsonb;
  actor text;
  what text;
begin
  if not public.is_admin() then
    return null;
  end if;
  select trim(first_name || ' ' || last_name) into actor
  from public.profiles where id = auth.uid();
  if tg_op = 'INSERT' then
    what := 'created';
  elsif tg_op = 'DELETE' then
    what := 'deleted permanently';
  else
    before_data := to_jsonb(old);
    what := case
      when before_data ->> 'deleted_at' is null and row_data ->> 'deleted_at' is not null
        then 'moved to trash'
      when before_data ->> 'deleted_at' is not null and row_data ->> 'deleted_at' is null
        then 'restored'
      else 'updated'
    end;
  end if;
  insert into public.activity_logs (actor_id, actor_name, action, entity, entity_id, label)
  values (
    auth.uid(),
    coalesce(nullif(actor, ''), 'Admin'),
    what,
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

-- ---------------------------------------------------------------------------
-- 7. Row Level Security
--    Public readers never see trashed, unpublished, or expired records.
--    Admins read and write everything, but can erase a row only after it is in
--    Trash, so a single request can never skip the Trash step.
-- ---------------------------------------------------------------------------
do $$
declare t text;
begin
  foreach t in array array[
    'announcements', 'blogs', 'sk_officials', 'budgets', 'budget_allocations',
    'projects', 'financial_transactions', 'documents'
  ] loop
    execute format('drop policy if exists admin_all on public.%I', t);
    execute format('drop policy if exists admin_select on public.%I', t);
    execute format('drop policy if exists admin_insert on public.%I', t);
    execute format('drop policy if exists admin_update on public.%I', t);
    execute format('drop policy if exists admin_delete_trashed on public.%I', t);
    execute format('create policy admin_select on public.%I for select to authenticated
      using (public.is_admin())', t);
    execute format('create policy admin_insert on public.%I for insert to authenticated
      with check (public.is_admin())', t);
    execute format('create policy admin_update on public.%I for update to authenticated
      using (public.is_admin()) with check (public.is_admin())', t);
    execute format('create policy admin_delete_trashed on public.%I for delete to authenticated
      using (public.is_admin() and deleted_at is not null)', t);
  end loop;
end;
$$;

drop policy if exists public_read on public.announcements;
create policy public_read on public.announcements for select using (
  status = 'published' and deleted_at is null
  and (expires_at is null or expires_at >= (now() at time zone 'Asia/Manila')::date)
);

drop policy if exists public_read on public.blogs;
create policy public_read on public.blogs for select
  using (status = 'published' and deleted_at is null);

drop policy if exists public_read on public.sk_officials;
create policy public_read on public.sk_officials for select
  using (status = 'published' and deleted_at is null);

drop policy if exists public_read on public.budgets;
create policy public_read on public.budgets for select
  using (published and deleted_at is null);

drop policy if exists public_read on public.budget_allocations;
create policy public_read on public.budget_allocations for select using (
  deleted_at is null and exists (
    select 1 from public.budgets b
    where b.id = budget_id and b.published and b.deleted_at is null
  )
);

drop policy if exists public_read on public.projects;
create policy public_read on public.projects for select
  using (published and deleted_at is null);

drop policy if exists public_read on public.financial_transactions;
create policy public_read on public.financial_transactions for select
  using (published and deleted_at is null);

drop policy if exists public_read on public.documents;
create policy public_read on public.documents for select
  using (published and deleted_at is null);

-- ---------------------------------------------------------------------------
-- 8. Storage: a private bucket for receipts, vouchers, and other records that
--    are not meant for the public. Only admins can read it, through signed links.
-- ---------------------------------------------------------------------------
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values
  ('records', 'records', false, 10485760,
   array['application/pdf', 'image/jpeg', 'image/png',
         'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
         'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet'])
on conflict (id) do update
  set public = excluded.public,
      file_size_limit = excluded.file_size_limit,
      allowed_mime_types = excluded.allowed_mime_types;

drop policy if exists sk_admin_files on storage.objects;
create policy sk_admin_files on storage.objects for all to authenticated
  using (bucket_id in ('media', 'documents', 'records') and public.is_admin())
  with check (bucket_id in ('media', 'documents', 'records') and public.is_admin());
