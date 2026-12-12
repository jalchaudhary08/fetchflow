import { createClient } from "@supabase/supabase-js";

/**
 * Service-role Supabase client strictly for verified server-side operations
 * (magic-link portal queries, webhook updates, cron reminders). Never import in client components.
 */
export function createAdminSupabaseClient() {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const serviceKey = process.env.SUPABASE_SERVICE_ROLE_KEY;

  if (!url || !serviceKey) {
    return null;
  }

  return createClient(url, serviceKey, {
    auth: {
      autoRefreshToken: false,
      persistSession: false,
    },
  });
}
