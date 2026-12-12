import { NextResponse } from "next/server";
import { z } from "zod";
import { createServerSupabaseClient } from "@/lib/supabase/server";
import { getActiveWorkspaceContext } from "@/lib/workspace/context";
import { recordAuditLog } from "@/lib/audit/logger";

const updateWorkspaceSchema = z.object({
  name: z.string().trim().min(2).max(100),
  brandColor: z.string().regex(/^#[0-9a-fA-F]{6}$/).default("#4338ca"),
  defaultReminderHours: z.coerce.number().int().min(12).max(336),
  maxRemindersPerRequest: z.coerce.number().int().min(1).max(20),
  defaultLinkExpiryDays: z.coerce.number().int().min(1).max(90),
  emailNotificationsEnabled: z.boolean(),
  whatsappNotificationsEnabled: z.boolean(),
});

export async function PATCH(request: Request) {
  const ctx = await getActiveWorkspaceContext();
  const supabase = await createServerSupabaseClient();
  if (!ctx || !supabase) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON payload." }, { status: 400 });
  }

  const parsed = updateWorkspaceSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: "Invalid workspace settings.", issues: parsed.error.flatten() },
      { status: 400 }
    );
  }

  const { error } = await supabase
    .from("workspaces")
    .update({
      name: parsed.data.name,
      brand_color: parsed.data.brandColor,
      default_reminder_hours: parsed.data.defaultReminderHours,
      max_reminders_per_request: parsed.data.maxRemindersPerRequest,
      default_link_expiry_days: parsed.data.defaultLinkExpiryDays,
      email_notifications_enabled: parsed.data.emailNotificationsEnabled,
      whatsapp_notifications_enabled: parsed.data.whatsappNotificationsEnabled,
    })
    .eq("id", ctx.workspace.id);

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 403 });
  }

  await recordAuditLog({
    workspaceId: ctx.workspace.id,
    actorType: "user",
    actorId: ctx.user.id,
    action: "workspace.settings_updated",
  });

  return NextResponse.json({ ok: true });
}