import { NextRequest, NextResponse } from "next/server";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import { getSupabaseConfig } from "@/lib/supabase/config";
import { profileUpdateSchema } from "@/lib/auth/validation";
import { logAuditEvent } from "@/lib/supabase/audit";

export async function GET() {
  const config = getSupabaseConfig();
  if (!config.configured) {
    return NextResponse.json({ error: "Supabase is not configured." }, { status: 503 });
  }
  const supabase = await createSupabaseServerClient();
  if (!supabase) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const { data: profile, error } = await supabase
    .from("profiles")
    .select(
      "id, email, full_name, college, degree, branch, graduation_year, email_verified_at, notification_preferences, created_at, updated_at"
    )
    .eq("id", user.id)
    .maybeSingle();

  if (error) return NextResponse.json({ error: "Failed to load profile." }, { status: 500 });
  return NextResponse.json({ profile });
}

export async function PATCH(req: NextRequest) {
  const config = getSupabaseConfig();
  if (!config.configured) {
    return NextResponse.json({ error: "Supabase is not configured." }, { status: 503 });
  }
  const supabase = await createSupabaseServerClient();
  if (!supabase) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  let body: unknown;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON body." }, { status: 400 });
  }

  const parsed = profileUpdateSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message ?? "Invalid profile data." },
      { status: 400 }
    );
  }

  const updatePayload: Record<string, unknown> = {
    college: parsed.data.college,
    degree: parsed.data.degree,
    branch: parsed.data.branch,
    graduation_year: parsed.data.graduationYear,
  };
  if (parsed.data.notificationPreferences) {
    updatePayload.notification_preferences = parsed.data.notificationPreferences;
  }

  // Note: full_name and role are intentionally NOT editable via this endpoint
  // (names go through a verified correction process; role cannot be changed by students).
  const { data: updated, error } = await supabase
    .from("profiles")
    .update(updatePayload)
    .eq("id", user.id)
    .select(
      "id, email, full_name, college, degree, branch, graduation_year, email_verified_at, notification_preferences, updated_at"
    )
    .single();

  if (error) {
    return NextResponse.json({ error: "Failed to update profile." }, { status: 500 });
  }

  await logAuditEvent(supabase, {
    userId: user.id,
    eventType: "profile.updated",
    entityType: "profile",
    entityId: user.id,
  });

  return NextResponse.json({ profile: updated });
}
