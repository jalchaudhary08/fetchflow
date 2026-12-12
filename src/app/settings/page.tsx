import { redirect } from "next/navigation";
import { AppShell } from "@/components/dashboard/app-shell";
import { SettingsForm } from "@/components/settings/settings-form";
import { getActiveWorkspaceContext } from "@/lib/workspace/context";
import { createServerSupabaseClient } from "@/lib/supabase/server";

export default async function SettingsPage(){
 const ctx=await getActiveWorkspaceContext();const supabase=await createServerSupabaseClient();if(!ctx||!supabase)redirect("/login");
 return <AppShell workspaceName={ctx.workspace.name} email={ctx.user.email||"Signed in"}>
 <div className="mb-7"><p className="text-sm font-medium text-indigo-300">Workspace</p><h1 className="mt-1 font-display text-3xl font-bold text-white">Settings</h1><p className="mt-2 text-sm text-slate-400">Manage workspace details and notification preferences.</p></div>
 <SettingsForm initial={{name:ctx.workspace.name,brandColor:ctx.workspace.brand_color,defaultReminderHours:ctx.workspace.default_reminder_hours,maxRemindersPerRequest:ctx.workspace.max_reminders_per_request,defaultLinkExpiryDays:ctx.workspace.default_link_expiry_days,emailNotificationsEnabled:ctx.workspace.email_notifications_enabled,whatsappNotificationsEnabled:ctx.workspace.whatsapp_notifications_enabled}}/>
 </AppShell>;
}
