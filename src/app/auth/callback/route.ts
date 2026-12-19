import { NextResponse, type NextRequest } from "next/server";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import { sanitizeRedirectPath } from "@/lib/supabase/config";
import { logAuditEvent } from "@/lib/supabase/audit";

export async function GET(request: NextRequest) {
  const { searchParams, origin } = new URL(request.url);
  const code = searchParams.get("code");
  const nextPath = sanitizeRedirectPath(searchParams.get("next"));
  const oauthError = searchParams.get("error_description") || searchParams.get("error");

  if (oauthError) {
    const failUrl = new URL("/login", origin);
    failUrl.searchParams.set("error", "Authentication could not be completed.");
    return NextResponse.redirect(failUrl);
  }

  if (!code) {
    const failUrl = new URL("/login", origin);
    failUrl.searchParams.set("error", "Missing authorization code.");
    return NextResponse.redirect(failUrl);
  }

  const supabase = await createSupabaseServerClient();
  if (!supabase) {
    const failUrl = new URL("/login", origin);
    failUrl.searchParams.set("error", "Supabase is not configured on this server.");
    return NextResponse.redirect(failUrl);
  }

  const { data, error } = await supabase.auth.exchangeCodeForSession(code);
  if (error || !data.user) {
    const failUrl = new URL("/login", origin);
    failUrl.searchParams.set(
      "error",
      "The sign-in or verification link is invalid or has expired."
    );
    return NextResponse.redirect(failUrl);
  }

  await logAuditEvent(supabase, {
    userId: data.user.id,
    eventType: "auth.signed_in",
    entityType: "auth",
    entityId: data.user.id,
    metadata: { provider: data.user.app_metadata?.provider ?? "email" },
  });

  return NextResponse.redirect(new URL(nextPath, origin));
}
