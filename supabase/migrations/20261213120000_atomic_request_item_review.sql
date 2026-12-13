create or replace function public.review_request_item(
  p_request_id uuid,
  p_workspace_id uuid,
  p_item_id uuid,
  p_decision text,
  p_reason text default null
)
returns table (
  item_id uuid,
  item_title text,
  item_status text,
  request_status text
)
language plpgsql
security invoker
set search_path = public, pg_temp
as $$
declare
  v_item public.request_items;
  v_required_count integer;
  v_approved_required_count integer;
  v_has_correction boolean;
  v_next_request_status text;
begin
  if p_decision not in ('approved', 'rejected', 'correction_requested') then
    raise exception 'Invalid review decision' using errcode = '22023';
  end if;

  if p_decision in ('rejected', 'correction_requested')
    and nullif(trim(coalesce(p_reason, '')), '') is null then
    raise exception 'A reason is required for this review decision' using errcode = '22023';
  end if;

  -- Serialize reviews for a request so the checklist and parent status
  -- are calculated from one consistent state.
  perform 1
  from public.requests r
  where r.id = p_request_id
    and r.workspace_id = p_workspace_id
  for update;

  if not found then
    raise exception 'Request not found' using errcode = 'P0002';
  end if;

  select ri.* into v_item
  from public.request_items ri
  where ri.id = p_item_id
    and ri.request_id = p_request_id
    and ri.workspace_id = p_workspace_id
  for update;

  if not found then
    raise exception 'Checklist item not found' using errcode = 'P0002';
  end if;

  if v_item.status <> 'uploaded' then
    raise exception 'Only uploaded documents can be reviewed' using errcode = 'P0001';
  end if;

  update public.request_items ri
  set status = p_decision,
      rejection_reason = nullif(trim(coalesce(p_reason, '')), '')
  where ri.id = p_item_id
    and ri.request_id = p_request_id
    and ri.workspace_id = p_workspace_id;

  select
    count(*) filter (where ri.is_required),
    count(*) filter (where ri.is_required and ri.status = 'approved'),
    coalesce(bool_or(ri.status in ('rejected', 'correction_requested')), false)
  into v_required_count, v_approved_required_count, v_has_correction
  from public.request_items ri
  where ri.request_id = p_request_id
    and ri.workspace_id = p_workspace_id;

  if v_required_count > 0 and v_approved_required_count = v_required_count then
    v_next_request_status := 'completed';
  elsif v_has_correction then
    v_next_request_status := 'pending';
  else
    v_next_request_status := 'in_review';
  end if;

  update public.requests r
  set status = v_next_request_status
  where r.id = p_request_id
    and r.workspace_id = p_workspace_id;

  return query
  select ri.id, ri.title, ri.status::text, v_next_request_status
  from public.request_items ri
  where ri.id = p_item_id
    and ri.request_id = p_request_id
    and ri.workspace_id = p_workspace_id;
end;
$$;

revoke all on function public.review_request_item(uuid, uuid, uuid, text, text) from public, anon;
grant execute on function public.review_request_item(uuid, uuid, uuid, text, text) to authenticated;
