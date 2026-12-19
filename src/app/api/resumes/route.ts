import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import { getSupabaseConfig } from "@/lib/supabase/config";
import { logAuditEvent } from "@/lib/supabase/audit";
import { resumeTemplateIdSchema } from "@/lib/resume/validation";
import { checkRateLimit, getClientKey } from "@/lib/security/rate-limit";

const saveResumeSchema = z.object({
  workspaceId: z.string().trim().min(4).max(80),
  title: z.string().trim().min(1).max(140).optional(),
  selectedTemplate: resumeTemplateIdSchema,
  resumeData: z.record(z.string(), z.unknown()),
});

export async function GET() {
  const config = getSupabaseConfig();
  if (!config.configured) {
    return NextResponse.json(
      { error: "Supabase is not configured on this server.", configured: false },
      { status: 503 }
    );
  }

  const supabase = await createSupabaseServerClient();
  if (!supabase) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { data: resumes, error } = await supabase
    .from("resumes")
    .select(
      "id, workspace_id, title, selected_template, resume_data, last_exported_at, created_at, updated_at"
    )
    .eq("user_id", user.id)
    .order("updated_at", { ascending: false });

  if (error) {
    return NextResponse.json(
      { error: "Failed to load saved resumes." },
      { status: 500 }
    );
  }

  return NextResponse.json({ resumes: resumes ?? [] });
}

export async function POST(req: NextRequest) {
  const rl = checkRateLimit(
    `resumes-save:${getClientKey(req.headers)}`,
    30,
    60_000
  );
  if (!rl.allowed) {
    return NextResponse.json(
      { error: "Too many save requests. Please wait a moment." },
      { status: 429, headers: { "Retry-After": String(rl.retryAfterSec) } }
    );
  }

  const config = getSupabaseConfig();
  if (!config.configured) {
    return NextResponse.json(
      { error: "Supabase is not configured on this server.", configured: false },
      { status: 503 }
    );
  }

  const supabase = await createSupabaseServerClient();
  if (!supabase) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  let body: unknown;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON body." }, { status: 400 });
  }

  const parsed = saveResumeSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: "Invalid resume payload." },
      { status: 400 }
    );
  }

  const targetRole =
    typeof parsed.data.resumeData.targetRole === "string"
      ? parsed.data.resumeData.targetRole.trim()
      : "";
  const fullName =
    typeof parsed.data.resumeData.fullName === "string"
      ? parsed.data.resumeData.fullName.trim()
      : "";
  const derivedTitle =
    parsed.data.title ||
    (targetRole ? `${targetRole} Resume` : fullName ? `${fullName}'s Resume` : "My Resume");

  // Check if workspace already exists for this user
  const { data: existing } = await supabase
    .from("resumes")
    .select("id")
    .eq("user_id", user.id)
    .eq("workspace_id", parsed.data.workspaceId)
    .maybeSingle();

  const { data: saved, error } = await supabase
    .from("resumes")
    .upsert(
      {
        user_id: user.id,
        workspace_id: parsed.data.workspaceId,
        title: derivedTitle.slice(0, 140),
        selected_template: parsed.data.selectedTemplate,
        resume_data: parsed.data.resumeData,
      },
      { onConflict: "user_id,workspace_id" }
    )
    .select("id, workspace_id, title, selected_template, updated_at")
    .single();

  if (error || !saved) {
    return NextResponse.json(
      { error: "Failed to save resume to your account." },
      { status: 500 }
    );
  }

  await logAuditEvent(supabase, {
    userId: user.id,
    eventType: existing ? "resume.updated" : "resume.created",
    entityType: "resume",
    entityId: saved.id,
    metadata: {
      workspace_id: saved.workspace_id,
      template: saved.selected_template,
    },
  });

  return NextResponse.json({
    resume: saved,
    created: !existing,
  });
}
