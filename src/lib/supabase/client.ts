import { createBrowserClient } from "@supabase/ssr";
import { isSupabaseClientConfigured } from "./config";

export function createSupabaseBrowserClient() {
  if (!isSupabaseClientConfigured()) {
    return null;
  }

  return createBrowserClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!.trim(),
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!.trim()
  );
}
