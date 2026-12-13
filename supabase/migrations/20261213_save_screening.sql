-- Apply after supabase/schema.sql; server-only transactional persistence.
-- Auth identity is verified by FastAPI against Supabase Auth before RPC.
begin;
create or replace function public.save_screening_result(p_user_id uuid, p_child_id uuid, p_input jsonb, p_result jsonb)
returns uuid language plpgsql security invoker set search_path = '' as $$
declare mid uuid; pid uuid;
begin
  if not exists(select 1 from public.children where child_id=p_child_id and user_id=p_user_id
                and gender=p_input->>'gender') then
    raise insufficient_privilege using message='Profile unavailable';
  end if;
  insert into public.measurements(child_id, age_month, height_cm, weight_kg, birth_weight_kg, birth_length_cm, breastfeeding)
  values(p_child_id, (p_input->>'age_month')::integer, (p_input->>'height_cm')::numeric,
    (p_input->>'weight_kg')::numeric, (p_input->>'birth_weight_kg')::numeric,
    (p_input->>'birth_length_cm')::numeric, p_input->>'breastfeeding')
  returning measurement_id into mid;
  insert into public.predictions(measurement_id, risk_status, growth_status, model_source, recommendation, raw_result)
  values(mid, p_result->>'risk_level', p_result->>'growth_status',
    case when p_result->'ml_prediction' is not null and p_result->'ml_prediction' <> 'null'::jsonb
      then 'who_with_experimental_ml' else 'who_fallback' end,
    p_result->>'recommendation', p_result)
  returning prediction_id into pid;
  return pid;
end; $$;
revoke all on function public.save_screening_result(uuid,uuid,jsonb,jsonb) from public, anon, authenticated;
grant execute on function public.save_screening_result(uuid,uuid,jsonb,jsonb) to service_role;
commit;
