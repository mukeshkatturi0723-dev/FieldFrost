import "server-only";
import { createClient } from "@supabase/supabase-js";
import { getSupabaseConfig } from "./config";

/**
 * Privileged server-only Supabase client (bypasses RLS).
 * NEVER import this file into any Client Component.
 */
export function createSupabaseAdminClient() {
  const config = getSupabaseConfig();
  const serviceKey = process.env.SUPABASE_SERVICE_ROLE_KEY?.trim() ?? "";

  if (!config.serviceRoleConfigured || !config.url || !serviceKey) {
    return null;
  }

  return createClient(config.url, serviceKey, {
    auth: {
      autoRefreshToken: false,
      persistSession: false,
    },
  });
}
