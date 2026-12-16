-- Checks for the public information modules and Trash.
-- Run after schema.sql and migrations/001_public_modules.sql, on a throwaway
-- database. Everything is rolled back at the end.
\set ON_ERROR_STOP on
begin;

create function pg_temp.act_as(uid uuid) returns void language plpgsql as $$
begin
  perform set_config('request.jwt.claims',
    case when uid is null then '' else json_build_object('sub', uid)::text end, true);
end $$;

create function pg_temp.expect(ok boolean, label text) returns void language plpgsql as $$
begin
  if ok is not true then raise exception 'FAILED: %', label; end if;
  raise notice 'ok - %', label;
end $$;

-- Passes when the statement is refused or changes no row.
create function pg_temp.denied(statement text, label text) returns void language plpgsql as $$
declare n bigint;
begin
  begin
    execute statement;
    get diagnostics n = row_count;
  exception when others then n := 0;
  end;
  perform pg_temp.expect(n = 0, label);
end $$;

insert into auth.users (id, email, raw_user_meta_data) values
  ('00000000-0000-0000-0000-000000000001', 'admin@test.local', '{"first_name":"Ada"}'),
  ('00000000-0000-0000-0000-000000000002', 'res@test.local', '{"first_name":"Rey"}');
update public.profiles set role = 'admin' where email = 'admin@test.local';

-- ---------------------------------------------------------------------------
-- Admin writes
-- ---------------------------------------------------------------------------
set local role authenticated;
select pg_temp.act_as('00000000-0000-0000-0000-000000000001');

insert into public.announcements
  (title, body, status, is_event, event_date, event_start_time, event_end_time, event_status, expires_at)
values
  ('Upcoming', 'b', 'published', true, '2999-01-01', '09:00', '12:00', 'scheduled', null),
  ('Cancelled', 'b', 'published', true, '2999-02-01', null, null, 'cancelled', null),
  ('Expired', 'b', 'published', false, null, null, null, 'scheduled', '2000-01-01'),
  ('Draft', 'b', 'draft', false, null, null, null, 'scheduled', null),
  ('Plain', 'b', 'published', false, null, null, null, 'scheduled', null),
  ('Trashed', 'b', 'published', false, null, null, null, 'scheduled', null);
update public.announcements set deleted_at = now() where title = 'Trashed';

select pg_temp.denied($q$insert into public.announcements (title, body, is_event, event_date)
  values ('x', 'b', false, '2999-01-01')$q$, 'event date needs the event flag');
select pg_temp.denied($q$insert into public.announcements
  (title, body, is_event, event_date, event_start_time, event_end_time)
  values ('x', 'b', true, '2999-01-01', '10:00', '09:00')$q$, 'event cannot end before it starts');
select pg_temp.denied($q$insert into public.announcements (title, body, is_event, event_date, registration_url)
  values ('x', 'b', true, '2999-01-01', 'javascript:alert(1)')$q$, 'registration link must be http(s)');
select pg_temp.denied($q$insert into public.announcements (title, body, status) values ('x', '  ', 'published')$q$,
  'published announcement needs content');

insert into public.blogs (title, body, status) values
  ('Hello World!', 'b', 'published'), ('Hello World!', 'b', 'published'), ('Draft post', 'b', 'draft');
select pg_temp.expect((select slug = 'hello-world' from public.blogs where title = 'Hello World!' order by created_at, id limit 1)
  or (select count(*) = 2 from public.blogs where slug in ('hello-world', 'hello-world-2')), 'slugs are made from titles and kept unique');
select pg_temp.denied($q$insert into public.blogs (title, body, slug) values ('x', 'b', 'hello-world')$q$,
  'a typed slug that is taken is refused');
insert into public.blogs (title, body, slug) values ('Typed', 'b', 'Bad Slug!');
select pg_temp.expect((select slug = 'bad-slug' from public.blogs where title = 'Typed'), 'a typed slug is cleaned up');
select pg_temp.denied($q$insert into public.blogs (title, body, status) values ('Empty', '', 'published')$q$,
  'published article needs content');

insert into public.sk_officials (full_name, position, role, status, sort_order) values
  ('Treasurer T', '', 'treasurer', 'published', 1),
  ('Chair C', '', 'chairperson', 'published', 1),
  ('Secretary S', '', 'secretary', 'published', 1);
select pg_temp.expect((select position = 'SK Chairperson' from public.sk_officials where full_name = 'Chair C'),
  'a blank title is filled from the role');
select pg_temp.denied($q$insert into public.sk_officials (full_name, position, role, status)
  values ('Second chair', 'x', 'chairperson', 'published')$q$, 'only one published chairperson');
insert into public.sk_officials (full_name, position, role, status)
  values ('Old chair', 'x', 'chairperson', 'archived');
select pg_temp.expect(true, 'an archived chairperson is allowed');
insert into public.sk_officials (full_name, position, role, status)
  select 'Member ' || g, '', 'member', 'published' from generate_series(1, 7) g;
select pg_temp.denied($q$insert into public.sk_officials (full_name, position, role, status)
  values ('Eighth', '', 'member', 'published')$q$, 'at most seven published members');
insert into public.sk_officials (full_name, position, role, status) values ('Eighth draft', '', 'member', 'draft');
select pg_temp.denied($q$update public.sk_officials set status = 'published' where full_name = 'Eighth draft'$q$,
  'publishing an eighth member is refused');
select pg_temp.denied($q$insert into public.sk_officials (full_name, position, role, term_start, term_end)
  values ('Bad term', 'x', 'member', '2026-05-01', '2026-01-01')$q$, 'term cannot end before it starts');
select pg_temp.denied($q$insert into public.sk_officials (full_name, position, role, public_email)
  values ('Bad mail', 'x', 'member', 'not-an-email')$q$, 'public email must look like an email');

insert into public.budgets (fiscal_year, total_amount, published) values (2091, 100, true), (2092, 100, true);
insert into public.budget_allocations (budget_id, category, amount)
  select id, 'Sports', 10 from public.budgets where fiscal_year in (2091, 2092);
update public.budgets set deleted_at = now() where fiscal_year = 2092;
insert into public.documents (title, category, published) values ('Doc', 'CBYDP', true);
select pg_temp.denied($q$insert into public.documents (title, category) values ('x', 'Made up')$q$,
  'document type must be one of the controlled types');
select pg_temp.denied($q$insert into public.documents (title, category, reporting_period) values ('x', 'Other', 'Q9')$q$,
  'reporting period must be Q1 to Q4 or Annual');

-- Trash is logged
select pg_temp.expect((select count(*) >= 1 from public.activity_logs where action = 'moved to trash'), 'moving to Trash is logged');

-- ---------------------------------------------------------------------------
-- Nothing skips Trash
-- ---------------------------------------------------------------------------
select pg_temp.denied($q$delete from public.announcements where title = 'Plain'$q$, 'admin cannot erase a record that is not in Trash');
select pg_temp.expect((select count(*) = 1 from public.announcements where title = 'Trashed'), 'trashed rows stay visible to admins');
delete from public.announcements where title = 'Trashed';
select pg_temp.expect((select count(*) = 0 from public.announcements where title = 'Trashed'), 'admin can erase a trashed record');
update public.announcements set deleted_at = now() where title = 'Plain';
update public.announcements set deleted_at = null where title = 'Plain';
select pg_temp.expect((select status = 'published' from public.announcements where title = 'Plain'),
  'restoring keeps the earlier published state');
select pg_temp.expect((select count(*) >= 1 from public.activity_logs where action = 'restored'), 'restoring is logged');

-- ---------------------------------------------------------------------------
-- Visitors
-- ---------------------------------------------------------------------------
set local role anon;
select pg_temp.act_as(null);
select pg_temp.expect((select count(*) = 3 from public.announcements), 'visitor sees published, current, active announcements only');
select pg_temp.expect((select count(*) = 0 from public.announcements where title in ('Draft', 'Expired', 'Trashed')),
  'drafts, expired and trashed notices are hidden');
select pg_temp.expect((select count(*) = 1 from public.announcements where title = 'Cancelled' and event_status = 'cancelled'),
  'cancelled events stay readable, marked cancelled');
select pg_temp.expect((select count(*) = 2 from public.blogs), 'visitor sees published articles only');
select pg_temp.expect((select count(*) = 10 from public.sk_officials where status = 'published') , 'visitor sees published officials only');
select pg_temp.expect((select count(*) = 0 from public.sk_officials where status <> 'published'), 'archived and draft officials are hidden');
select pg_temp.expect((select count(*) = 1 from public.budgets), 'a trashed budget is hidden');
select pg_temp.expect((select count(*) = 1 from public.budget_allocations), 'allocations of a trashed budget are hidden');
select pg_temp.expect((select count(*) = 1 from public.documents), 'published documents are visible');
select pg_temp.denied($q$update public.announcements set deleted_at = now()$q$, 'visitor cannot trash');
select pg_temp.denied($q$delete from public.sk_officials$q$, 'visitor cannot delete');
select pg_temp.denied($q$insert into storage.objects (bucket_id, name) values ('records', 'v.pdf')$q$, 'visitor cannot upload to the private bucket');

-- ---------------------------------------------------------------------------
-- Residents
-- ---------------------------------------------------------------------------
set local role authenticated;
select pg_temp.act_as('00000000-0000-0000-0000-000000000002');
select pg_temp.expect((select count(*) = 3 from public.announcements), 'resident sees the same public set');
select pg_temp.denied($q$update public.blogs set deleted_at = now()$q$, 'resident cannot trash');
select pg_temp.denied($q$update public.announcements set deleted_at = null$q$, 'resident cannot restore');
select pg_temp.denied($q$delete from public.announcements$q$, 'resident cannot delete');
select pg_temp.denied($q$insert into public.sk_officials (full_name, position, role) values ('x', 'x', 'member')$q$, 'resident cannot add officials');

-- ---------------------------------------------------------------------------
-- Private bucket: only admins can read or write
-- ---------------------------------------------------------------------------
select pg_temp.act_as('00000000-0000-0000-0000-000000000001');
insert into storage.objects (bucket_id, name) values ('records', 'receipt.pdf');
select pg_temp.expect((select count(*) = 1 from storage.objects where bucket_id = 'records'), 'admin can use the private bucket');
select pg_temp.act_as('00000000-0000-0000-0000-000000000002');
select pg_temp.expect((select count(*) = 0 from storage.objects where bucket_id = 'records'), 'resident cannot see private files');
select pg_temp.denied($q$insert into storage.objects (bucket_id, name) values ('records', 'r.pdf')$q$, 'resident cannot add private files');
set local role anon;
select pg_temp.act_as(null);
select pg_temp.expect((select count(*) = 0 from storage.objects where bucket_id = 'records'), 'visitor cannot see private files');
select pg_temp.expect((select public = false from storage.buckets where id = 'records'), 'the records bucket is not public');
select pg_temp.expect((select public from storage.buckets where id = 'media'), 'the media bucket is public');

rollback;
