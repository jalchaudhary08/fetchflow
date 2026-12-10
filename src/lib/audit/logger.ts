import { createAdminSupabaseClient } from "@/lib/supabase/admin";

export async function recordAuditLog(params: {
  workspaceId: string;
  requestId?: string | null;
  actorType: "user" | "client" | "system" | "webhook";
  actorId?: string | null;
  action: string;
  metadata?: Record<string, unknown>;
  ipAddress?: string | null;
}): Promise<void> {
  const admin = createAdminSupabaseClient();
  if (!admin) return;

  await admin.from("audit_logs").insert({
    workspace_id: params.workspaceId,
    request_id: params.requestId ?? null,
    actor_type: params.actorType,
    actor_id: params.actorId ?? null,
    action: params.action,
    metadata: params.metadata ?? {},
    ip_address: params.ipAddress ?? null,
  });
}