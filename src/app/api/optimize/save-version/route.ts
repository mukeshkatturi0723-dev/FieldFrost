import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import { getSupabaseConfig } from "@/lib/supabase/config";

const saveVersionSchema = z.object({
  sessionId: z.string().uuid(),
  versionLabel: z.string().trim().min(2).max(160),
  approvedChanges: z.array(
    z.object({
      sectionLabel: z.string().max(120),
      originalText: z.string().max(2000),
      finalText: z.string().max(2000),
    })
  ),
  optimizedText: z.string().max(25_000),
});

export async function POST(req: NextRequest) {
  if (!getSupabaseConfig().configured) {
    return NextResponse.json(
      { error: "Supabase is not configured. Sign in once configured to save versions." },
      { status: 503 }
    );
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

  const parsed = saveVersionSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: "Invalid version payload." }, { status: 400 });
  }

  // Verify session belongs to authenticated user
  const { data: sessionRow } = await supabase
    .from("optimization_sessions")
    .select("id, resume_id")
    .eq("id", parsed.data.sessionId)
    .eq("user_id", user.id)
    .maybeSingle();

  if (!sessionRow) {
    return NextResponse.json({ error: "Optimization session not found." }, { status: 404 });
  }

  const { data: version, error } = await supabase
    .from("optimization_versions")
    .insert({
      session_id: sessionRow.id,
      user_id: user.id,
      base_resume_id: sessionRow.resume_id,
      version_label: parsed.data.versionLabel,
      approved_changes: parsed.data.approvedChanges,
      optimized_text: parsed.data.optimizedText,
    })
    .select("id, version_label, created_at")
    .single();

  if (error || !version) {
    return NextResponse.json({ error: "Failed to save optimized version." }, { status: 500 });
  }

  await supabase
    .from("optimization_sessions")
    .update({ status: "saved" })
    .eq("id", sessionRow.id)
    .eq("user_id", user.id);

  return NextResponse.json({ version });
}
