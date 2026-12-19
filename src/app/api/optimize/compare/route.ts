import { NextRequest, NextResponse } from "next/server";
import {
  extractTextFromUpload,
  resumeDataToPlainText,
  sanitizeExtractedText,
} from "@/lib/documents/extract-text";
import { compareResumeWithJobDescription } from "@/lib/analyzer/engine";
import { getAiProviderStatus, requestAiBulletSuggestions } from "@/lib/ai/provider";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import { getSupabaseConfig } from "@/lib/supabase/config";
import { checkRateLimit, getClientKey } from "@/lib/security/rate-limit";
import type { ResumeData } from "@/types/resume";

export async function POST(req: NextRequest) {
  const rl = checkRateLimit(`optimize:${getClientKey(req.headers)}`, 10, 60_000);
  if (!rl.allowed) {
    return NextResponse.json(
      { error: "Fair-use limit reached. Please wait a minute before trying again." },
      { status: 429, headers: { "Retry-After": String(rl.retryAfterSec) } }
    );
  }

  let resumeText = "";
  let jdText = "";
  let jobTitle = "Target Role";
  let company = "";
  let jdSource: "paste" | "pdf" | "url" = "paste";
  let jdUrl: string | null = null;
  let savedResumeId: string | null = null;

  try {
    const formData = await req.formData();
    const resumeFile = formData.get("resumeFile");
    const jdFile = formData.get("jdFile");
    const rawJdText = String(formData.get("jdText") ?? "");
    const rawResumeText = String(formData.get("resumeText") ?? "");
    const rawResumeId = String(formData.get("resumeId") ?? "").trim();
    jobTitle = String(formData.get("jobTitle") ?? "Target Role").trim().slice(0, 180) || "Target Role";
    company = String(formData.get("company") ?? "").trim().slice(0, 160);
    const rawJdSource = String(formData.get("jdSource") ?? "paste");
    jdSource = rawJdSource === "pdf" || rawJdSource === "url" ? rawJdSource : "paste";
    jdUrl = String(formData.get("jdUrl") ?? "").trim().slice(0, 500) || null;

    if (resumeFile instanceof File && resumeFile.size > 0) {
      const extracted = await extractTextFromUpload(resumeFile);
      resumeText = extracted.text;
    } else if (rawResumeId && getSupabaseConfig().configured) {
      const supabase = await createSupabaseServerClient();
      const user = supabase ? (await supabase.auth.getUser()).data.user : null;
      if (!supabase || !user) {
        return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
      }
      const { data: row } = await supabase
        .from("resumes")
        .select("id, resume_data")
        .eq("id", rawResumeId)
        .eq("user_id", user.id)
        .maybeSingle();
      if (!row) {
        return NextResponse.json({ error: "Saved resume not found." }, { status: 404 });
      }
      resumeText = resumeDataToPlainText(row.resume_data as ResumeData);
      savedResumeId = row.id;
    } else if (rawResumeText.trim().length > 20) {
      resumeText = sanitizeExtractedText(rawResumeText);
    } else {
      return NextResponse.json(
        { error: "Upload a PDF/DOCX resume or select a saved CareerForge resume." },
        { status: 400 }
      );
    }

    if (jdFile instanceof File && jdFile.size > 0) {
      const extractedJd = await extractTextFromUpload(jdFile);
      jdText = extractedJd.text;
      jdSource = "pdf";
    } else if (rawJdText.trim().length >= 30) {
      jdText = sanitizeExtractedText(rawJdText);
    } else {
      return NextResponse.json(
        { error: "Provide a job description (paste text, upload JD PDF, or extract from a public URL)." },
        { status: 400 }
      );
    }
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "Could not process uploaded files." },
      { status: 400 }
    );
  }

  const comparison = compareResumeWithJobDescription(resumeText, jdText);
  const aiStatus = getAiProviderStatus();
  let analysisMode: "deterministic" | "ai_enhanced" = "deterministic";
  let aiNotice = aiStatus.configured
    ? ""
    : "Optional AI provider not configured — showing deterministic comparison without fabricating any skills.";

  if (aiStatus.configured) {
    const aiRes = await requestAiBulletSuggestions({
      resumeText,
      jdText,
      missingSkills: comparison.missingSkills,
    });
    if (aiRes.available && aiRes.suggestions && aiRes.suggestions.length > 0) {
      analysisMode = "ai_enhanced";
      aiRes.suggestions.forEach((s, i) => {
        comparison.suggestions.push({
          id: `sug_ai_${i + 1}`,
          category: "project",
          sectionLabel: s.sectionLabel,
          originalText: s.originalText,
          suggestedText: s.suggestedText,
          rationale: `${s.rationale} (AI suggestion — review carefully before accepting)`,
          decision: "pending",
        });
      });
    } else if (aiRes.reason) {
      aiNotice = aiRes.reason;
    }
  }

  // Persist optimization session + suggestions when signed in
  let sessionId: string | null = null;
  if (getSupabaseConfig().configured) {
    const supabase = await createSupabaseServerClient();
    const user = supabase ? (await supabase.auth.getUser()).data.user : null;
    if (supabase && user) {
      const { data: sessionRow } = await supabase
        .from("optimization_sessions")
        .insert({
          user_id: user.id,
          resume_id: savedResumeId,
          job_title: jobTitle,
          company,
          jd_source: jdSource,
          jd_url: jdUrl,
          match_summary: {
            matchEstimatePercent: comparison.matchEstimatePercent,
            matchingSkills: comparison.matchingSkills,
            missingSkills: comparison.missingSkills,
            relevantKeywords: comparison.relevantKeywords,
            eligibilityConcerns: comparison.eligibilityConcerns,
          },
          status: "analyzed",
          analysis_mode: analysisMode,
        })
        .select("id")
        .maybeSingle();

      if (sessionRow?.id) {
        sessionId = sessionRow.id;
        if (comparison.suggestions.length > 0) {
          await supabase.from("optimization_suggestions").insert(
            comparison.suggestions.map((s) => ({
              session_id: sessionRow.id,
              user_id: user.id,
              category: s.category,
              section_label: s.sectionLabel,
              original_text: s.originalText,
              suggested_text: s.suggestedText,
              rationale: s.rationale,
              decision: "pending",
            }))
          );
        }
      }
    }
  }

  return NextResponse.json({
    sessionId,
    jobTitle,
    company,
    analysisMode,
    aiNotice,
    comparison,
    resumeTextPreview: resumeText.slice(0, 4000),
    aiStatus: {
      configured: aiStatus.configured,
      provider: aiStatus.provider,
      dataPrivacyNote: aiStatus.dataPrivacyNote,
    },
  });
}
