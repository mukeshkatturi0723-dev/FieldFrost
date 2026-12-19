import { NextRequest, NextResponse } from "next/server";
import {
  extractTextFromUpload,
  resumeDataToPlainText,
} from "@/lib/documents/extract-text";
import { analyzeResumeText } from "@/lib/analyzer/engine";
import { getAiProviderStatus } from "@/lib/ai/provider";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import { getSupabaseConfig } from "@/lib/supabase/config";
import { checkRateLimit, getClientKey } from "@/lib/security/rate-limit";
import type { ResumeData } from "@/types/resume";

export async function POST(req: NextRequest) {
  const rl = checkRateLimit(`analyzer:${getClientKey(req.headers)}`, 15, 60_000);
  if (!rl.allowed) {
    return NextResponse.json(
      { error: "Too many analysis requests. Please wait a minute and retry." },
      { status: 429, headers: { "Retry-After": String(rl.retryAfterSec) } }
    );
  }

  const contentType = req.headers.get("content-type") ?? "";
  let resumeText = "";
  let sourceName = "Uploaded Resume";
  let sourceType: "pdf" | "docx" | "saved_resume" = "pdf";
  let savedResumeId: string | null = null;

  try {
    if (contentType.includes("multipart/form-data")) {
      const formData = await req.formData();
      const file = formData.get("file");
      if (!(file instanceof File)) {
        return NextResponse.json(
          { error: "Please upload a PDF or DOCX resume file." },
          { status: 400 }
        );
      }
      const extracted = await extractTextFromUpload(file);
      resumeText = extracted.text;
      sourceName = extracted.filename;
      sourceType = extracted.kind;
    } else {
      const body = (await req.json()) as {
        resumeId?: string;
        resumeData?: ResumeData;
        sourceName?: string;
      };

      if (body.resumeId && getSupabaseConfig().configured) {
        const supabase = await createSupabaseServerClient();
        const user = supabase ? (await supabase.auth.getUser()).data.user : null;
        if (!supabase || !user) {
          return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
        }
        const { data: row } = await supabase
          .from("resumes")
          .select("id, title, resume_data")
          .eq("id", body.resumeId)
          .eq("user_id", user.id)
          .maybeSingle();
        if (!row) {
          return NextResponse.json({ error: "Saved resume not found." }, { status: 404 });
        }
        resumeText = resumeDataToPlainText(row.resume_data as ResumeData);
        sourceName = row.title;
        sourceType = "saved_resume";
        savedResumeId = row.id;
      } else if (body.resumeData) {
        resumeText = resumeDataToPlainText(body.resumeData);
        sourceName = body.sourceName || "CareerForge Draft";
        sourceType = "saved_resume";
      } else {
        return NextResponse.json(
          { error: "Provide a PDF/DOCX file or select a saved resume." },
          { status: 400 }
        );
      }
    }
  } catch (err) {
    const msg =
      err instanceof Error ? err.message : "Could not read the uploaded resume.";
    return NextResponse.json({ error: msg }, { status: 400 });
  }

  if (resumeText.trim().length < 20) {
    return NextResponse.json(
      { error: "Resume text is too short to analyze meaningfully." },
      { status: 400 }
    );
  }

  const report = analyzeResumeText(resumeText);
  const aiStatus = getAiProviderStatus();

  // Persist analysis history if signed in & Supabase configured
  let analysisId: string | null = null;
  if (getSupabaseConfig().configured) {
    const supabase = await createSupabaseServerClient();
    const user = supabase ? (await supabase.auth.getUser()).data.user : null;
    if (supabase && user) {
      const { data: inserted } = await supabase
        .from("resume_analyses")
        .insert({
          user_id: user.id,
          resume_id: savedResumeId,
          source_name: sourceName.slice(0, 180),
          source_type: sourceType,
          overall_score: report.overallScore,
          analysis_mode: report.analysisMode,
          report,
        })
        .select("id")
        .maybeSingle();
      analysisId = inserted?.id ?? null;
    }
  }

  return NextResponse.json({
    analysisId,
    sourceName,
    sourceType,
    report,
    aiStatus: {
      configured: aiStatus.configured,
      provider: aiStatus.provider,
      dataPrivacyNote: aiStatus.dataPrivacyNote,
    },
  });
}
