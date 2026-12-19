import { NextRequest, NextResponse } from "next/server";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import { logAuditEvent } from "@/lib/supabase/audit";

export async function POST(req: NextRequest) {
  const supabase = await createSupabaseServerClient();
  if (!supabase) {
    return NextResponse.json({ ok: true, configured: false });
  }

  let scope: "local" | "global" = "local";
  try {
    const body = (await req.json()) as { scope?: string };
    if (body.scope === "global") scope = "global";
  } catch {
    // default local scope
  }

  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (user) {
    await logAuditEvent(supabase, {
      userId: user.id,
      eventType: "auth.signed_out",
      entityType: "auth",
      entityId: user.id,
      metadata: { scope },
    });
  }

  await supabase.auth.signOut({ scope });
  return NextResponse.json({ ok: true, scope });
}
