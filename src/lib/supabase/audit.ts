import type { SupabaseClient } from "@supabase/supabase-js";

export type AuditEventType =
  | "auth.registered"
  | "auth.signed_in"
  | "auth.signed_out"
  | "auth.password_reset_requested"
  | "auth.password_updated"
  | "profile.updated"
  | "resume.created"
  | "resume.updated"
  | "resume.deleted"
  | "resume.exported_pdf"
  | "resume.exported_docx"
  | "storage.signed_url_issued"
  | "payment.verified";

/**
 * Best-effort append-only audit log writer.
 * Never throws so user flows remain resilient if audit logging encounters a transient issue.
 */
export async function logAuditEvent(
  supabase: SupabaseClient,
  params: {
    userId: string;
    eventType: AuditEventType;
    entityType?: string;
    entityId?: string | null;
    metadata?: Record<string, string | number | boolean | null>;
  }
): Promise<void> {
  try {
    await supabase.from("audit_logs").insert({
      user_id: params.userId,
      event_type: params.eventType,
      entity_type: params.entityType ?? "account",
      entity_id: params.entityId ?? null,
      metadata: params.metadata ?? {},
    });
  } catch {
    // Non-blocking audit log
  }
}
