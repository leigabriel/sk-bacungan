-- Access-rule checks. Run after schema.sql on a throwaway database.
-- Everything is rolled back at the end.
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
  ('00000000-0000-0000-0000-000000000002', 'res@test.local', '{"first_name":"Rey","role":"admin"}');
select pg_temp.expect((select role = 'resident' from public.profiles where email = 'res@test.local'),
  'sign-up metadata cannot grant admin');
update public.profiles set role = 'admin' where email = 'admin@test.local';

-- Admin creates content
set local role authenticated;
select pg_temp.act_as('00000000-0000-0000-0000-000000000001');
insert into public.announcements (title, body, status)
  values ('Shown', 'Details', 'published'), ('Hidden', 'Details', 'draft');
insert into public.budgets (fiscal_year, total_amount, published) values (2090, 100, false);
insert into public.budget_allocations (budget_id, category, amount)
  select id, 'Sports', 50 from public.budgets where fiscal_year = 2090;
select pg_temp.expect((select count(*) >= 2 from public.activity_logs), 'admin actions are logged');
select pg_temp.expect((select published_at is not null from public.announcements where title = 'Shown'),
  'publishing stamps the date');

-- Resident
select pg_temp.act_as('00000000-0000-0000-0000-000000000002');
select pg_temp.expect((select count(*) = 1 from public.announcements), 'resident sees published only');
select pg_temp.expect((select count(*) = 0 from public.budget_allocations), 'unpublished budget is hidden');
select pg_temp.expect((select count(*) = 1 from public.profiles), 'resident sees own profile only');
select pg_temp.expect((select count(*) = 0 from public.activity_logs), 'resident cannot read logs');
select pg_temp.denied($q$insert into public.announcements (title) values ('x')$q$, 'resident cannot create');
select pg_temp.denied($q$update public.announcements set title = 'x'$q$, 'resident cannot edit');
select pg_temp.denied($q$delete from public.announcements$q$, 'resident cannot delete');
select pg_temp.denied($q$update public.profiles set role = 'admin'$q$, 'resident cannot self-promote');
select pg_temp.denied($q$update public.profiles set status = 'inactive'$q$, 'resident cannot change status');
select pg_temp.denied($q$insert into public.activity_logs (action, entity) values ('x','y')$q$, 'logs cannot be forged');
select pg_temp.denied($q$insert into storage.objects (bucket_id, name) values ('media','x.png')$q$, 'resident cannot upload');
update public.profiles set first_name = 'Reyna';
select pg_temp.expect((select first_name = 'Reyna' from public.profiles), 'resident can edit own name');
insert into public.community_messages (user_id, name, email, message)
  values (auth.uid(), 'Rey', 'res@test.local', 'Hello');
select pg_temp.expect((select count(*) = 1 from public.community_messages), 'resident sees own message');
select pg_temp.denied($q$update public.community_messages set status = 'resolved'$q$, 'resident cannot moderate');

-- Visitor
set local role anon;
select pg_temp.act_as(null);
select pg_temp.expect((select count(*) = 1 from public.announcements), 'visitor sees published only');
select pg_temp.denied($q$select * from public.profiles$q$, 'visitor cannot list accounts');
select pg_temp.denied($q$select * from public.community_messages$q$, 'visitor cannot read messages');
insert into public.community_messages (name, email, message) values ('Guest', 'g@test.local', 'Hi');
select pg_temp.denied($q$insert into public.community_messages (name, email, message, status)
  values ('G','g@x.y','m','resolved')$q$, 'visitor cannot set message status');

-- Deactivation
set local role authenticated;
select pg_temp.act_as('00000000-0000-0000-0000-000000000001');
select pg_temp.denied($q$update public.profiles set status = 'inactive' where id = auth.uid()$q$,
  'admin cannot deactivate self');
select pg_temp.denied($q$update public.profiles set role = 'admin' where email = 'res@test.local'$q$,
  'roles cannot change from the app');
update public.profiles set status = 'inactive' where email = 'res@test.local';
select pg_temp.act_as('00000000-0000-0000-0000-000000000002');
select pg_temp.denied($q$update public.profiles set first_name = 'x'$q$, 'inactive account cannot edit');

rollback;
