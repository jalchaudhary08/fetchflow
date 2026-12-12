create or replace function public.create_request_with_items(
  p_request jsonb,
  p_items jsonb
)
returns uuid
language plpgsql
security invoker
set search_path = public, pg_temp
as $$
declare
  v_request_id uuid;
  v_workspace_id uuid;
begin
  v_workspace_id := (p_request->>'workspace_id')::uuid;

  insert into public.requests (
    workspace_id, created_by, client_name, client_email, client_phone,
    title, notes, token_hash, expires_at, single_use, due_date,
    reminder_interval_hours, next_reminder_at
  )
  values (
    v_workspace_id, auth.uid(),
    p_request->>'client_name',
    p_request->>'client_email',
    nullif(p_request->>'client_phone', ''),
    p_request->>'title',
    nullif(p_request->>'notes', ''),
    p_request->>'token_hash',
    (p_request->>'expires_at')::timestamptz,
    coalesce((p_request->>'single_use')::boolean, false),
    nullif(p_request->>'due_date', '')::date,
    coalesce((p_request->>'reminder_interval_hours')::integer, 48),
    nullif(p_request->>'next_reminder_at', '')::timestamptz
  )
  returning id into v_request_id;

  insert into public.request_items (
    request_id, workspace_id, title, instructions, is_required, sort_order
  )
  select
    v_request_id,
    v_workspace_id,
    item.title,
    nullif(item.instructions, ''),
    coalesce(item.is_required, true),
    coalesce(item.sort_order, 0)
  from jsonb_to_recordset(coalesce(p_items, '[]'::jsonb)) as item(
    title text,
    instructions text,
    is_required boolean,
    sort_order integer
  );

  return v_request_id;
end;
$$;

create or replace function public.create_template_with_items(
  p_template jsonb,
  p_items jsonb
)
returns uuid
language plpgsql
security invoker
set search_path = public, pg_temp
as $$
declare
  v_template_id uuid;
  v_workspace_id uuid;
begin
  v_workspace_id := (p_template->>'workspace_id')::uuid;

  insert into public.templates (
    workspace_id, name, industry, description, created_by
  )
  values (
    v_workspace_id,
    p_template->>'name',
    coalesce(nullif(p_template->>'industry', ''), 'general'),
    nullif(p_template->>'description', ''),
    auth.uid()
  )
  returning id into v_template_id;

  insert into public.template_items (
    template_id, title, instructions, is_required, sort_order
  )
  select
    v_template_id,
    item.title,
    nullif(item.instructions, ''),
    coalesce(item.is_required, true),
    coalesce(item.sort_order, 0)
  from jsonb_to_recordset(coalesce(p_items, '[]'::jsonb)) as item(
    title text,
    instructions text,
    is_required boolean,
    sort_order integer
  );

  return v_template_id;
end;
$$;

revoke all on function public.create_request_with_items(jsonb, jsonb) from public, anon;
revoke all on function public.create_template_with_items(jsonb, jsonb) from public, anon;
grant execute on function public.create_request_with_items(jsonb, jsonb) to authenticated;
grant execute on function public.create_template_with_items(jsonb, jsonb) to authenticated;
