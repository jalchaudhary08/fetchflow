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
 * Automatically provisions an initial workspace on first authenticated visit.
 */
export async function getActiveWorkspaceContext(): Promise<WorkspaceContext | null> {
  const supabase = await createServerSupabaseClient();
  if (!supabase) return null;

  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return null;

  const { data: memberships } = await supabase
    .from("workspace_members")
    .select("role, workspace:workspaces(*)")
    .eq("user_id", user.id)
    .limit(1);

  if (memberships && memberships.length > 0) {
    const first = memberships[0] as unknown as {
      role: string;
      workspace: WorkspaceContext["workspace"];
    };
    if (first.workspace) {
      return {
        user: { id: user.id, email: user.email },
        workspace: first.workspace,
        role: first.role,
      };
    }
  }

  // First-time user: provision a default workspace via admin client
  const admin = createAdminSupabaseClient();
  if (!admin) return null;

  const baseName = user.email ? `${user.email.split("@")[0]}'s Workspace` : "My Workspace";
  const slug = `${slugify(baseName) || "workspace"}-${user.id.slice(0, 6)}`;

  const { data: newWorkspace, error: wsError } = await admin
    .from("workspaces")
    .insert({
      name: baseName,
      slug,
      owner_id: user.id,
    })
    .select("*")
    .single();

  if (wsError || !newWorkspace) return null;

  await admin.from("workspace_members").insert({
    workspace_id: newWorkspace.id,
    user_id: user.id,
    role: "owner",
  });

  return {
    user: { id: user.id, email: user.email },
    workspace: newWorkspace as WorkspaceContext["workspace"],
    role: "owner",
  };
}
