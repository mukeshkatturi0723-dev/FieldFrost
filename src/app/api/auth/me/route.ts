import { NextResponse } from "next/server";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import { getSupabaseConfig } from "@/lib/supabase/config";

export async function GET() {
  const config = getSupabaseConfig();
  if (!config.configured) {
    return NextResponse.json({ configured: false, authenticated: false, user: null });
  }

  const supabase = await createSupabaseServerClient();
  if (!supabase) {
    return NextResponse.json({ configured: false, authenticated: false, user: null });
  }

  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    return NextResponse.json({ configured: true, authenticated: false, user: null });
  }

  return NextResponse.json({
    configured: true,
    authenticated: true,
    user: {
      id: user.id,
      email: user.email ?? null,
      emailVerified: Boolean(user.email_confirmed_at),
      fullName:
        (user.user_metadata?.full_name as string | undefined) ??
        (user.user_metadata?.name as string | undefined) ??
        null,
    },
  });
}
