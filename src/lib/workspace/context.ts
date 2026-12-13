import { createServerSupabaseClient } from "@/lib/supabase/server";
import { createAdminSupabaseClient } from "@/lib/supabase/admin";
import { slugify } from "@/lib/utils";

export interface WorkspaceContext {
  user: { id: string; email: string | undefined };
  workspace: {
    id: string;
    name: string;
    slug: string;
    plan: string;
    brand_color: string;
    default_reminder_hours: number;
    max_reminders_per_request: number;
    default_link_expiry_days: number;
    email_notifications_enabled: boolean;
    whatsapp_notifications_enabled: boolean;
  };
  role: string;
}

/**
 * Resolves the authenticated user and their active workspace.
 * Provisions a starter workspace only when the membership lookup succeeds
 * and confirms that the user has no existing membership.
 */
export async function getActiveWorkspaceContext(): Promise<WorkspaceContext | null> {
  const supabase = await createServerSupabaseClient();
  if (!supabase) return null;

  const {
    data: { user },
    error: authError,
  } = await supabase.auth.getUser();
  if (authError || !user) return null;

  const { data: memberships, error: membershipError } = await supabase
    .from("workspace_members")
    .select("role, workspace:workspaces(*)")
    .eq("user_id", user.id)
    .limit(1);

  // Never interpret a failed membership lookup as "new user": that could
  // create duplicate workspaces during a transient database/RLS failure.
  if (membershipError || !memberships) return null;

  if (memberships.length > 0) {
    const first = memberships[0] as unknown as {
      role: string;
      workspace: WorkspaceContext["workspace"] | null;
    };
    if (!first.workspace) return null;

    return {
      user: { id: user.id, email: user.email },
      workspace: first.workspace,
      role: first.role,
    };
  }

  const admin = createAdminSupabaseClient();
  if (!admin) return null;

  const baseName = user.email ? `${user.email.split("@")[0]}'s Workspace` : "My Workspace";
  const slug = `${slugify(baseName) || "workspace"}-${user.id.slice(0, 6)}`;

  // Recheck immediately before provisioning to reduce duplicate creation
  // when two first-login requests arrive at nearly the same time.
  const { data: racedMembership, error: recheckError } = await admin
    .from("workspace_members")
    .select("role, workspace:workspaces(*)")
    .eq("user_id", user.id)
    .limit(1);

  if (recheckError || !racedMembership) return null;
  if (racedMembership.length > 0) {
    const existing = racedMembership[0] as unknown as {
      role: string;
      workspace: WorkspaceContext["workspace"] | null;
    };
    if (!existing.workspace) return null;
    return {
      user: { id: user.id, email: user.email },
      workspace: existing.workspace,
      role: existing.role,
    };
  }

  const { data: newWorkspace, error: wsError } = await admin
    .from("workspaces")
    .insert({ name: baseName, slug, owner_id: user.id })
    .select("*")
    .single();

  // A concurrent first-login request may win the unique slug race. Recover
  // only by loading the actual membership; otherwise fail closed.
  if (wsError || !newWorkspace) {
    const { data: recovered, error: recoveryError } = await admin
      .from("workspace_members")
      .select("role, workspace:workspaces(*)")
      .eq("user_id", user.id)
      .limit(1);
    if (recoveryError || !recovered?.length) return null;
    const existing = recovered[0] as unknown as {
      role: string;
      workspace: WorkspaceContext["workspace"] | null;
    };
    if (!existing.workspace) return null;
    return {
      user: { id: user.id, email: user.email },
      workspace: existing.workspace,
      role: existing.role,
    };
  }

  const { error: memberError } = await admin.from("workspace_members").insert({
    workspace_id: newWorkspace.id,
    user_id: user.id,
    role: "owner",
  });

  if (memberError) {
    // Do not leave an unowned starter workspace behind. If another request
    // created the membership concurrently, return that membership instead.
    const { data: recovered, error: recoveryError } = await admin
      .from("workspace_members")
      .select("role, workspace:workspaces(*)")
      .eq("user_id", user.id)
      .limit(1);

    if (recoveryError || !recovered?.length) {
      await admin.from("workspaces").delete().eq("id", newWorkspace.id).eq("owner_id", user.id);
      return null;
    }

    await admin.from("workspaces").delete().eq("id", newWorkspace.id).eq("owner_id", user.id);
    const existing = recovered[0] as unknown as {
      role: string;
      workspace: WorkspaceContext["workspace"] | null;
    };
    if (!existing.workspace) return null;
    return {
      user: { id: user.id, email: user.email },
      workspace: existing.workspace,
      role: existing.role,
    };
  }

  return {
    user: { id: user.id, email: user.email },
    workspace: newWorkspace as WorkspaceContext["workspace"],
    role: "owner",
  };
}
