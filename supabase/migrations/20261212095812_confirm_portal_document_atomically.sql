create or replace function public.confirm_portal_document(
  p_request_id uuid,
  p_workspace_id uuid,
  p_request_item_id uuid,
  p_token_hash text,
  p_storage_key text,
  p_original_filename text,
  p_renamed_filename text,
  p_mime_type text,
  p_size_bytes bigint,
  p_uploaded_by_ip inet,
  p_client_note text default null
)
returns public.documents
language plpgsql
security definer
set search_path = public, pg_temp
as $$
declare
  v_request public.requests;
  v_item public.request_items;
  v_document public.documents;
begin
  select * into v_request
  from public.requests
  where id = p_request_id
    and workspace_id = p_workspace_id
    and token_hash = p_token_hash
  for update;

  if not found then
    raise exception 'Invalid portal link' using errcode = 'P0001';
  end if;

  if v_request.status not in ('pending', 'in_review')
    or v_request.expires_at <= now()
    or (v_request.single_use and v_request.used_at is not null) then
    raise exception 'Portal link is expired or no longer usable' using errcode = 'P0001';
  end if;

  select * into v_item
  from public.request_items
  where id = p_request_item_id
    and request_id = p_request_id
    and workspace_id = p_workspace_id
  for update;

  if not found then
    raise exception 'Checklist item not found' using errcode = 'P0001';
  end if;

  if v_item.status = 'approved' then
    raise exception 'This checklist item has already been approved' using errcode = 'P0001';
  end if;

  insert into public.documents (
    workspace_id, request_id, request_item_id, storage_key,
    original_filename, renamed_filename, mime_type, size_bytes, uploaded_by_ip
  )
  values (
    p_workspace_id, p_request_id, p_request_item_id, p_storage_key,
    p_original_filename, p_renamed_filename, p_mime_type, p_size_bytes, p_uploaded_by_ip
  )
  returning * into v_document;

  update public.request_items
  set status = 'uploaded',
      rejection_reason = null,
      client_note = nullif(p_client_note, '')
  where id = p_request_item_id and request_id = p_request_id;

  update public.requests
  set status = 'in_review',
      used_at = case when v_request.single_use then now() else v_request.used_at end
  where id = p_request_id and workspace_id = p_workspace_id;

  insert into public.audit_logs (
    workspace_id, request_id, actor_type, actor_id, action, metadata, ip_address
  )
  values (
    p_workspace_id, p_request_id, 'client', null, 'client_document_uploaded',
    jsonb_build_object(
      'documentId', v_document.id,
      'itemId', p_request_item_id,
      'renamedFilename', p_renamed_filename
    ),
    p_uploaded_by_ip
  );

  return v_document;
end;
$$;

revoke all on function public.confirm_portal_document(uuid, uuid, uuid, text, text, text, text, text, bigint, inet, text) from public, anon, authenticated;
grant execute on function public.confirm_portal_document(uuid, uuid, uuid, text, text, text, text, text, bigint, inet, text) to service_role;
