-- Run after bootstrap, schema and migration on an isolated test database.
\set ON_ERROR_STOP on
begin;
grant select, insert, update, delete on all tables in schema public to authenticated, service_role;
insert into auth.users values ('00000000-0000-0000-0000-000000000001'), ('00000000-0000-0000-0000-000000000002');
set local role authenticated;
select set_config('request.jwt.claim.sub','00000000-0000-0000-0000-000000000001',true);
insert into public.children(child_id,user_id,name,gender)
values('10000000-0000-0000-0000-000000000001','00000000-0000-0000-0000-000000000001','Test A','female');
update public.children set name='Test A revised' where child_id='10000000-0000-0000-0000-000000000001';
do $$ begin
  if not exists (select 1 from public.children where name='Test A revised') then raise exception 'Own profile update failed'; end if;
  if has_function_privilege(current_user,'public.save_screening_result(uuid,uuid,jsonb,jsonb)','EXECUTE') then raise exception 'Client can execute server RPC'; end if;
  begin
    insert into public.measurements(child_id,age_month,height_cm,weight_kg)
      values('10000000-0000-0000-0000-000000000001',12,68,7);
    raise exception 'Direct measurement insert unexpectedly allowed';
  exception when insufficient_privilege then null;
  end;
end $$;
reset role;
set local role service_role;
select public.save_screening_result(
 '00000000-0000-0000-0000-000000000001','10000000-0000-0000-0000-000000000001',
 '{"gender":"female","age_month":12,"height_cm":68,"weight_kg":7}',
 '{"screening_id":"20000000-0000-0000-0000-000000000001","risk_level":"medium","growth_status":"stunted_range","ml_prediction":null,"saved":false}'
);
do $$ begin
  if not exists(select 1 from public.predictions where prediction_id='20000000-0000-0000-0000-000000000001' and raw_result->>'screening_id'=prediction_id::text and raw_result->>'saved'='true') then
    raise exception 'Stored result ID/state inconsistent';
  end if;
  begin
    perform public.save_screening_result(
      '00000000-0000-0000-0000-000000000002','10000000-0000-0000-0000-000000000001',
      '{"gender":"female","age_month":12,"height_cm":68,"weight_kg":7}',
      '{"screening_id":"20000000-0000-0000-0000-000000000002","risk_level":"medium"}');
    raise exception 'Cross-account RPC unexpectedly allowed';
  exception when insufficient_privilege then null;
  end;
  begin
    perform public.save_screening_result(
      '00000000-0000-0000-0000-000000000001','10000000-0000-0000-0000-000000000001',
      '{"gender":"female","age_month":12,"height_cm":68,"weight_kg":7}',
      '{"screening_id":"20000000-0000-0000-0000-000000000003","risk_level":"invalid"}');
    raise exception 'Invalid prediction unexpectedly allowed';
  exception when check_violation then null;
  end;
  if (select count(*) from public.measurements)<>1 then raise exception 'Measurement rollback failed'; end if;
end $$;
reset role;
set local role authenticated;
select set_config('request.jwt.claim.sub','00000000-0000-0000-0000-000000000002',true);
do $$ begin
  if exists(select 1 from public.children) or exists(select 1 from public.measurements) or exists(select 1 from public.predictions) then raise exception 'Cross-account read'; end if;
  update public.children set name='Invalid' where child_id='10000000-0000-0000-0000-000000000001';
  if found then raise exception 'Cross-account update'; end if;
  delete from public.children where child_id='10000000-0000-0000-0000-000000000001';
  if found then raise exception 'Cross-account delete'; end if;
end $$;
select set_config('request.jwt.claim.sub','00000000-0000-0000-0000-000000000001',true);
do $$ begin
  if (select count(*) from public.predictions)<>1 then raise exception 'Owner history read failed'; end if;
end $$;
delete from public.children where child_id='10000000-0000-0000-0000-000000000001';
reset role;
do $$ begin
  if exists(select 1 from public.measurements) or exists(select 1 from public.predictions) then raise exception 'Cascade delete failed'; end if;
end $$;
rollback;
\echo PostgreSQL RLS, persistence and rollback checks passed.
