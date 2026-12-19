import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import {
  ENTITLEMENT_COOKIE_NAME,
  verifyEntitlementToken,
} from "@/lib/payments/razorpay";
import {
  resumeDataSchema,
  resumeTemplateIdSchema,
} from "@/lib/resume/validation";
import { generateResumePdf } from "@/lib/resume/pdf";
import { generateResumeDocx } from "@/lib/resume/docx";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import { getSupabaseConfig } from "@/lib/supabase/config";
import { logAuditEvent } from "@/lib/supabase/audit";

const exportRequestSchema = z.object({
  format: z.enum(["pdf", "docx"]),
  template: resumeTemplateIdSchema,
  workspaceId: z.string().trim().min(4).max(80),
  preview: z.boolean().optional().default(false),
  data: resumeDataSchema,
});

function buildSafeFilename(name: string, ext: "pdf" | "docx", preview: boolean): string {
  const slug =
    name
      .trim()
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/^-+|-+$/g, "") || "careerforge-resume";
  return `${slug}${preview ? "-preview-unpaid" : "-resume"}.${ext}`;
}

export async function POST(req: NextRequest) {
  let body: unknown;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON request body." }, { status: 400 });
  }

  const parsed = exportRequestSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      {
        error: "Please fix resume validation errors before exporting.",
        issues: parsed.error.issues.slice(0, 12).map((i) => ({
          path: i.path.join("."),
          message: i.message,
        })),
      },
      { status: 400 }
    );
  }

  const { format, template, workspaceId, preview, data } = parsed.data;

  // Unpaid preview: ONLY watermarked PDF is permitted.
  if (preview) {
    if (format !== "pdf") {
      return NextResponse.json(
        {
          error:
            "DOCX downloads are unlocked after verified ₹49 payment. Use watermarked PDF preview before purchasing.",
        },
        { status: 402 }
      );
    }
    const bytes = await generateResumePdf(data, template, { watermarked: true });
    const filename = buildSafeFilename(data.fullName, "pdf", true);
    return new NextResponse(Buffer.from(bytes), {
      status: 200,
      headers: {
        "Content-Type": "application/pdf",
        "Content-Disposition": `attachment; filename="${filename}"`,
        "Cache-Control": "no-store",
        "X-CareerForge-Watermark": "PREVIEW-UNPAID",
      },
    });
  }

  // Clean (unwatermarked) PDF & DOCX require verified server-side payment entitlement.
  // Never unlock simply because a user is logged in.
  const token = req.cookies.get(ENTITLEMENT_COOKIE_NAME)?.value;
  const cookieEntitlement = await verifyEntitlementToken(token, workspaceId);
  let isEntitled = Boolean(cookieEntitlement);

  const supaConfig = getSupabaseConfig();
  const supabase = supaConfig.configured ? await createSupabaseServerClient() : null;
  const authUser = supabase ? (await supabase.auth.getUser()).data.user : null;

  if (!isEntitled && supabase && authUser) {
    const { data: purchase } = await supabase
      .from("resume_purchases")
      .select("id, status")
      .eq("user_id", authUser.id)
      .eq("workspace_id", workspaceId)
      .eq("status", "verified")
      .maybeSingle();
    if (purchase) {
      isEntitled = true;
    }
  }

  if (!isEntitled) {
    return NextResponse.json(
      {
        error:
          "Clean PDF and DOCX downloads require verified ₹49 one-time payment for this resume workspace.",
        code: "PAYMENT_REQUIRED",
      },
      { status: 402 }
    );
  }

  const bytes =
    format === "pdf"
      ? await generateResumePdf(data, template, { watermarked: false })
      : await generateResumeDocx(data, template, { watermarked: false });

  // Best-effort save exported version into private Supabase Storage bucket (user-specific path)
  if (supabase && authUser && bytes.byteLength <= 5 * 1024 * 1024) {
    try {
      const contentType =
        format === "pdf"
          ? "application/pdf"
          : "application/vnd.openxmlformats-officedocument.wordprocessingml.document";
      const storagePath = `${authUser.id}/${workspaceId}/v-${Date.now()}.${format}`;
      const { error: uploadErr } = await supabase.storage
        .from(supaConfig.resumeBucket)
        .upload(storagePath, bytes, { contentType, upsert: false });

      if (!uploadErr) {
        const { data: resumeRow } = await supabase
          .from("resumes")
          .select("id")
          .eq("user_id", authUser.id)
          .eq("workspace_id", workspaceId)
          .maybeSingle();

        if (resumeRow?.id) {
          const { count } = await supabase
            .from("resume_versions")
            .select("id", { count: "exact", head: true })
            .eq("resume_id", resumeRow.id)
            .eq("user_id", authUser.id);

          await supabase.from("resume_versions").insert({
            resume_id: resumeRow.id,
            user_id: authUser.id,
            version_number: (count ?? 0) + 1,
            template,
            format,
            snapshot_data: data,
            storage_path: storagePath,
            file_size_bytes: bytes.byteLength,
            is_watermarked: false,
          });
          await supabase
            .from("resumes")
            .update({ last_exported_at: new Date().toISOString() })
            .eq("id", resumeRow.id)
            .eq("user_id", authUser.id);
        }
      }

      await logAuditEvent(supabase, {
        userId: authUser.id,
        eventType: format === "pdf" ? "resume.exported_pdf" : "resume.exported_docx",
        entityType: "resume",
        entityId: workspaceId,
        metadata: { template, watermarked: false },
      });
    } catch {
      // Do not fail download if private storage backup has a transient issue
    }
  }

  const filename = buildSafeFilename(data.fullName, format, false);
  return new NextResponse(Buffer.from(bytes), {
    status: 200,
    headers: {
      "Content-Type":
        format === "pdf"
          ? "application/pdf"
          : "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
      "Content-Disposition": `attachment; filename="${filename}"`,
      "Cache-Control": "no-store",
    },
  });
}
