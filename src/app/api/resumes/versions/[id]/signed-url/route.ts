import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import { getSupabaseConfig } from "@/lib/supabase/config";
import { logAuditEvent } from "@/lib/supabase/audit";

const uuidSchema = z.string().uuid();

/**
 * Issues a short-lived signed download URL for a private resume version stored in Supabase Storage.
 * Strictly validates that the file path belongs to the authenticated user.
 */
export async function GET(
  req: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  const { id } = await context.params;
  if (!uuidSchema.safeParse(id).success) {
    return NextResponse.json({ error: "Invalid version ID." }, { status: 400 });
  }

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

  const { data: version, error } = await supabase
    .from("resume_versions")
    .select("id, user_id, storage_path, is_watermarked, format")
    .eq("id", id)
    .eq("user_id", user.id)
    .maybeSingle();

  if (error || !version || !version.storage_path) {
    return NextResponse.json({ error: "Document not found." }, { status: 404 });
  }

  // Defense-in-depth: ensure storage path strictly starts with "<user.id>/"
  if (!version.storage_path.startsWith(`${user.id}/`)) {
    return NextResponse.json({ error: "Forbidden." }, { status: 403 });
  }

  const { data: signed, error: signErr } = await supabase.storage
    .from(config.resumeBucket)
    .createSignedUrl(version.storage_path, 60);

  if (signErr || !signed?.signedUrl) {
    return NextResponse.json(
      { error: "Unable to create download link." },
      { status: 500 }
    );
  }

  await logAuditEvent(supabase, {
    userId: user.id,
    eventType: "storage.signed_url_issued",
    entityType: "resume_version",
    entityId: version.id,
    metadata: { format: version.format, watermarked: version.is_watermarked },
  });

  // Preserve request url check unused lint suppression if needed
  void req;

  return NextResponse.json({
    signedUrl: signed.signedUrl,
    expiresInSeconds: 60,
  });
}
