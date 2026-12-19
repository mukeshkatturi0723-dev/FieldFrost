"use client";

import { useEffect, useState } from "react";
import {
  AlertCircle,
  Check,
  CheckCircle2,
  Link2,
  Lock,
  Save,
  Sparkles,
  X,
} from "lucide-react";
import type {
  JobComparisonReport,
  OptimizationSuggestionDraft,
} from "@/lib/analyzer/engine";
import { Container } from "@/components/ui/Container";
import { Card } from "@/components/ui/Card";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { Field, TextArea, TextInput } from "@/components/resume-builder/FormControls";

interface SavedResumeOption {
  id: string;
  title: string;
}

interface OptPaymentStatus {
  configured: boolean;
  mode: string;
  entitled: boolean;
  hasUnlimited: boolean;
  singleCredits: number;
  prices: { single: number; unlimited: number };
}

export function OptimizeClient() {
  const [resumeFile, setResumeFile] = useState<File | null>(null);
  const [savedResumes, setSavedResumes] = useState<SavedResumeOption[]>([]);
  const [selectedResumeId, setSelectedResumeId] = useState("");
  const [jobTitle, setJobTitle] = useState("");
  const [company, setCompany] = useState("");
  const [jdSource, setJdSource] = useState<"paste" | "pdf" | "url">("paste");
  const [jdText, setJdText] = useState("");
  const [jdFile, setJdFile] = useState<File | null>(null);
  const [jdUrl, setJdUrl] = useState("");
  const [extractingUrl, setExtractingUrl] = useState(false);

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [aiNotice, setAiNotice] = useState<string | null>(null);
  const [sessionId, setSessionId] = useState<string | null>(null);
  const [comparison, setComparison] = useState<JobComparisonReport | null>(null);
  const [suggestions, setSuggestions] = useState<OptimizationSuggestionDraft[]>([]);
  const [edits, setEdits] = useState<Record<string, string>>({});
  const [resumePreviewText, setResumePreviewText] = useState("");
  const [saveMessage, setSaveMessage] = useState<string | null>(null);
  const [payStatus, setPayStatus] = useState<OptPaymentStatus>({
    configured: false,
    mode: "unconfigured",
    entitled: false,
    hasUnlimited: false,
    singleCredits: 0,
    prices: { single: 9, unlimited: 199 },
  });
  const [payMessage, setPayMessage] = useState<string | null>(null);

  useEffect(() => {
    fetch("/api/resumes", { cache: "no-store" })
      .then((r) => (r.ok ? r.json() : null))
      .then((j: { resumes?: SavedResumeOption[] } | null) => {
        if (j?.resumes?.length) {
          setSavedResumes(j.resumes);
          setSelectedResumeId(j.resumes[0]!.id);
        }
      })
      .catch(() => {});

    fetch("/api/optimize/payments/status", { cache: "no-store" })
      .then((r) => (r.ok ? r.json() : null))
      .then((j: OptPaymentStatus | null) => {
        if (j) setPayStatus(j);
      })
      .catch(() => {});
  }, []);

  const handleExtractUrl = async () => {
    setError(null);
    if (!jdUrl.trim()) {
      setError("Enter a public job posting URL first.");
      return;
    }
    setExtractingUrl(true);
    try {
      const res = await fetch("/api/optimize/extract-url", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ url: jdUrl.trim() }),
      });
      const json = (await res.json().catch(() => ({}))) as {
        text?: string;
        error?: string;
      };
      if (!res.ok || !json.text) {
        setError(
          json.error ?? "URL extraction failed. Please paste the job description manually."
        );
        setJdSource("paste");
        return;
      }
      setJdText(json.text);
      setJdSource("paste");
    } catch {
      setError("Could not reach URL. Please paste the job description manually.");
      setJdSource("paste");
    } finally {
      setExtractingUrl(false);
    }
  };

  const handleCompare = async () => {
    setError(null);
    setSaveMessage(null);
    setAiNotice(null);

    if (!resumeFile && !selectedResumeId) {
      setError("Upload a PDF/DOCX resume or select a saved CareerForge resume.");
      return;
    }
    if (jdSource === "pdf" && !jdFile) {
      setError("Upload a job description PDF or switch to pasted text.");
      return;
    }
    if (jdSource !== "pdf" && jdText.trim().length < 30) {
      setError("Paste a job description (at least 30 characters).");
      return;
    }

    setLoading(true);
    try {
      const fd = new FormData();
      if (resumeFile) fd.append("resumeFile", resumeFile);
      else if (selectedResumeId) fd.append("resumeId", selectedResumeId);
      if (jdSource === "pdf" && jdFile) fd.append("jdFile", jdFile);
      else fd.append("jdText", jdText);
      fd.append("jdSource", jdSource);
      fd.append("jdUrl", jdUrl);
      fd.append("jobTitle", jobTitle || "Target Role");
      fd.append("company", company);

      const res = await fetch("/api/optimize/compare", { method: "POST", body: fd });
      const json = (await res.json().catch(() => ({}))) as {
        error?: string;
        sessionId?: string | null;
        aiNotice?: string;
        comparison?: JobComparisonReport;
        resumeTextPreview?: string;
      };
      if (!res.ok || !json.comparison) {
        setError(json.error ?? `Comparison failed (HTTP ${res.status}).`);
        return;
      }

      setSessionId(json.sessionId ?? null);
      setAiNotice(json.aiNotice ?? null);
      setComparison(json.comparison);
      setSuggestions(json.comparison.suggestions);
      const initialEdits: Record<string, string> = {};
      for (const s of json.comparison.suggestions) {
        initialEdits[s.id] = s.suggestedText;
      }
      setEdits(initialEdits);
      setResumePreviewText(json.resumeTextPreview ?? "");
    } catch {
      setError("Network error while comparing resume and job description.");
    } finally {
      setLoading(false);
    }
  };

  const setDecision = (id: string, decision: "accepted" | "rejected") => {
    setSuggestions((prev) =>
      prev.map((s) => (s.id === id ? { ...s, decision } : s))
    );
  };

  const handleSaveVersion = async () => {
    setSaveMessage(null);
    const accepted = suggestions.filter((s) => s.decision === "accepted");
    if (accepted.length === 0) {
      setSaveMessage("Accept at least one suggestion before saving a version.");
      return;
    }
    if (!sessionId) {
      setSaveMessage(
        "Sign in with Supabase configured to save approved job-specific versions to your account."
      );
      return;
    }

    const label = [jobTitle || "Target Role", company].filter(Boolean).join(" — ");
    const approvedChanges = accepted.map((s) => ({
      sectionLabel: s.sectionLabel,
      originalText: s.originalText,
      finalText: edits[s.id] ?? s.suggestedText,
    }));
    const optimizedText = `${resumePreviewText}\n\n--- APPROVED CHANGES (${label}) ---\n${approvedChanges
      .map((c) => `[${c.sectionLabel}]\n${c.finalText}`)
      .join("\n\n")}`;

    const res = await fetch("/api/optimize/save-version", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        sessionId,
        versionLabel: label,
        approvedChanges,
        optimizedText,
      }),
    });
    const json = (await res.json().catch(() => ({}))) as { error?: string };
    if (!res.ok) {
      setSaveMessage(json.error ?? "Failed to save version.");
      return;
    }
    setSaveMessage(
      `Saved separate version "${label}" without modifying your original resume.`
    );
  };

  const handlePlanCheckout = async (plan: "single" | "unlimited") => {
    setPayMessage(null);
    const res = await fetch("/api/optimize/payments/create-order", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ plan }),
    });
    const json = (await res.json().catch(() => ({}))) as { error?: string };
    if (!res.ok) {
      setPayMessage(
        json.error ??
          "Paid optimization checkout requires configured Razorpay credentials and Supabase auth."
      );
      return;
    }
    setPayMessage("Order created. Complete checkout in Razorpay Test Mode.");
  };

  return (
    <section className="min-h-screen bg-slate-50 py-10 sm:py-14">
      <Container className="max-w-5xl space-y-6">
        <div>
          <Badge variant="blue" className="mb-3">
            <Sparkles className="h-3.5 w-3.5" />
            ₹9 Single Job · ₹199 Unlimited Personal Plan
          </Badge>
          <h1 className="text-3xl font-bold tracking-tight text-navy-900 sm:text-4xl">
            Job-Specific Resume Optimization
          </h1>
          <p className="mt-2 max-w-2xl text-sm leading-relaxed text-slate-600 sm:text-base">
            Compare your resume against any target job description. Every proposed
            change requires your explicit approval — CareerForge never adds fake
            skills or experience automatically.
          </p>
        </div>

        {/* Pricing / Entitlement Strip */}
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
          <Card className="p-5 flex flex-col justify-between gap-3">
            <div>
              <p className="text-xs font-semibold uppercase tracking-wider text-slate-500">
                Single Job Optimization
              </p>
              <p className="mt-1 font-display text-2xl font-extrabold text-navy-900">
                ₹{payStatus.prices.single}{" "}
                <span className="text-xs font-medium text-slate-500">per job</span>
              </p>
              <p className="mt-1 text-xs text-slate-600">
                Targeted tailoring for one role and job description.
              </p>
            </div>
            <Button
              variant="outline"
              size="sm"
              onClick={() => handlePlanCheckout("single")}
            >
              <Lock className="h-3.5 w-3.5" />
              {payStatus.configured ? "Buy ₹9 Credit" : "Razorpay Pending Setup (₹9)"}
            </Button>
          </Card>

          <Card className="border-2 border-electric-200 bg-electric-50/40 p-5 flex flex-col justify-between gap-3">
            <div>
              <p className="text-xs font-semibold uppercase tracking-wider text-electric-700">
                Unlimited Job Optimization
              </p>
              <p className="mt-1 font-display text-2xl font-extrabold text-navy-900">
                ₹{payStatus.prices.unlimited}{" "}
                <span className="text-xs font-medium text-slate-500">one-time lifetime</span>
              </p>
              <p className="mt-1 text-xs text-slate-600">
                Personal account only, non-transferable, fair-use protected. Separate
                from the ₹49 Resume Builder workspace.
              </p>
            </div>
            <Button
              variant="primary"
              size="sm"
              onClick={() => handlePlanCheckout("unlimited")}
            >
              <Sparkles className="h-3.5 w-3.5" />
              {payStatus.hasUnlimited
                ? "Active on Your Account"
                : payStatus.configured
                ? "Unlock Unlimited — ₹199"
                : "Razorpay Pending Setup (₹199)"}
            </Button>
          </Card>
        </div>

        {payMessage && (
          <div className="flex items-start gap-2 rounded-xl border border-amber-200 bg-amber-50 px-4 py-3 text-xs text-amber-900">
            <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
            <span>{payMessage}</span>
          </div>
        )}

        {/* Input Card */}
        <Card className="p-6 space-y-5">
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <Field label="Target Job Title" htmlFor="opt-role" optional>
              <TextInput
                id="opt-role"
                value={jobTitle}
                placeholder="e.g., Junior Backend Developer"
                onChange={(e) => setJobTitle(e.target.value)}
              />
            </Field>
            <Field label="Company Name" htmlFor="opt-company" optional>
              <TextInput
                id="opt-company"
                value={company}
                placeholder="e.g., Company Name"
                onChange={(e) => setCompany(e.target.value)}
              />
            </Field>
          </div>

          <div className="space-y-2 border-t border-slate-100 pt-4">
            <p className="text-sm font-semibold text-navy-900">
              1. Your Resume (PDF, DOCX, or saved CareerForge resume)
            </p>
            <input
              type="file"
              accept=".pdf,.docx,application/pdf,application/vnd.openxmlformats-officedocument.wordprocessingml.document"
              onChange={(e) => setResumeFile(e.target.files?.[0] ?? null)}
              className="block w-full text-xs text-slate-600 file:mr-3 file:rounded-lg file:border-0 file:bg-navy-900 file:px-3 file:py-2 file:text-xs file:font-semibold file:text-white hover:file:bg-navy-800"
            />
            {savedResumes.length > 0 && !resumeFile && (
              <select
                value={selectedResumeId}
                onChange={(e) => setSelectedResumeId(e.target.value)}
                className="w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2 text-xs text-navy-900"
              >
                {savedResumes.map((r) => (
                  <option key={r.id} value={r.id}>
                    Saved: {r.title}
                  </option>
                ))}
              </select>
            )}
          </div>

          <div className="space-y-3 border-t border-slate-100 pt-4">
            <p className="text-sm font-semibold text-navy-900">
              2. Job Description
            </p>
            <div className="flex flex-wrap gap-2">
              {(["paste", "pdf", "url"] as const).map((m) => (
                <button
                  key={m}
                  type="button"
                  onClick={() => setJdSource(m)}
                  className={`rounded-lg border px-3 py-1.5 text-xs font-semibold cursor-pointer ${
                    jdSource === m
                      ? "border-electric-600 bg-electric-600 text-white"
                      : "border-slate-200 bg-white text-navy-800"
                  }`}
                >
                  {m === "paste" ? "Paste Text" : m === "pdf" ? "Upload JD PDF" : "Public Job URL"}
                </button>
              ))}
            </div>

            {jdSource === "paste" && (
              <TextArea
                rows={6}
                value={jdText}
                placeholder="Paste the full job description here (treated strictly as untrusted data)..."
                onChange={(e) => setJdText(e.target.value)}
              />
            )}

            {jdSource === "pdf" && (
              <input
                type="file"
                accept=".pdf,application/pdf"
                onChange={(e) => setJdFile(e.target.files?.[0] ?? null)}
                className="block w-full text-xs text-slate-600 file:mr-3 file:rounded-lg file:border-0 file:bg-slate-200 file:px-3 file:py-2 file:text-xs file:font-semibold file:text-navy-900"
              />
            )}

            {jdSource === "url" && (
              <div className="flex flex-col gap-2 sm:flex-row">
                <TextInput
                  type="url"
                  value={jdUrl}
                  placeholder="https://company.com/careers/role"
                  onChange={(e) => setJdUrl(e.target.value)}
                />
                <Button
                  variant="outline"
                  size="sm"
                  disabled={extractingUrl}
                  onClick={handleExtractUrl}
                >
                  <Link2 className="h-4 w-4" />
                  {extractingUrl ? "Extracting..." : "Extract JD"}
                </Button>
              </div>
            )}
          </div>

          {error && (
            <div
              role="alert"
              className="flex items-start gap-2.5 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-xs text-red-800"
            >
              <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
              <span>{error}</span>
            </div>
          )}

          <div className="flex justify-end">
            <Button variant="primary" size="md" disabled={loading} onClick={handleCompare}>
              <Sparkles className="h-4 w-4" />
              {loading ? "Comparing..." : "Compare Resume & Job Description"}
            </Button>
          </div>
        </Card>

        {/* Results */}
        {comparison && (
          <div className="space-y-5">
            {aiNotice && (
              <div className="rounded-xl border border-blue-200 bg-blue-50 px-4 py-3 text-xs text-navy-900">
                {aiNotice}
              </div>
            )}

            <Card className="p-6 space-y-4">
              <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
                <div>
                  <h2 className="text-xl font-bold text-navy-900">
                    Estimated Skill Alignment: {comparison.matchEstimatePercent}%
                  </h2>
                  <p className="mt-1 text-xs text-slate-600">
                    {comparison.matchFormulaNote}
                  </p>
                </div>
                <Badge variant="neutral">Not an Employer ATS Score</Badge>
              </div>

              <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                <div className="rounded-xl border border-emerald-200 bg-emerald-50/60 p-4">
                  <p className="text-xs font-bold uppercase tracking-wider text-emerald-800">
                    Matching Skills ({comparison.matchingSkills.length})
                  </p>
                  <div className="mt-2 flex flex-wrap gap-1.5">
                    {comparison.matchingSkills.length > 0 ? (
                      comparison.matchingSkills.map((s) => (
                        <Badge key={s} variant="success">
                          {s}
                        </Badge>
                      ))
                    ) : (
                      <span className="text-xs text-slate-600">No dictionary skill matches found.</span>
                    )}
                  </div>
                </div>

                <div className="rounded-xl border border-amber-200 bg-amber-50/60 p-4">
                  <p className="text-xs font-bold uppercase tracking-wider text-amber-800">
                    Missing / Unconfirmed Skills ({comparison.missingSkills.length})
                  </p>
                  <div className="mt-2 flex flex-wrap gap-1.5">
                    {comparison.missingSkills.length > 0 ? (
                      comparison.missingSkills.map((s) => (
                        <Badge key={s} variant="amber">
                          {s}
                        </Badge>
                      ))
                    ) : (
                      <span className="text-xs text-emerald-700">All detected JD skills appear in your resume.</span>
                    )}
                  </div>
                </div>
              </div>

              {comparison.eligibilityConcerns.length > 0 && (
                <div className="rounded-xl border border-slate-200 bg-slate-50 p-4">
                  <p className="text-xs font-bold text-navy-900">Eligibility Notes</p>
                  <ul className="mt-2 list-disc space-y-1 pl-5 text-xs text-slate-700">
                    {comparison.eligibilityConcerns.map((c, i) => (
                      <li key={i}>{c}</li>
                    ))}
                  </ul>
                </div>
              )}

              <p className="text-xs text-slate-600">{comparison.projectRelevanceNote}</p>
            </Card>

            {/* Student Approval Queue */}
            <Card className="p-6 space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div>
                  <h3 className="text-lg font-bold text-navy-900">
                    Review &amp; Approve Suggested Changes
                  </h3>
                  <p className="text-xs text-slate-600">
                    Accept, reject, or edit each suggestion before saving a separate
                    job-specific version. Your original resume stays untouched.
                  </p>
                </div>
                <Button variant="primary" size="sm" onClick={handleSaveVersion}>
                  <Save className="h-4 w-4" />
                  Save Approved Version
                </Button>
              </div>

              {saveMessage && (
                <p className="rounded-lg border border-slate-200 bg-slate-50 px-3.5 py-2 text-xs text-navy-900">
                  {saveMessage}
                </p>
              )}

              <div className="space-y-4">
                {suggestions.map((s) => (
                  <div
                    key={s.id}
                    className={`rounded-xl border p-4 space-y-3 ${
                      s.decision === "accepted"
                        ? "border-emerald-300 bg-emerald-50/40"
                        : s.decision === "rejected"
                        ? "border-slate-200 bg-slate-100/70 opacity-70"
                        : "border-slate-200 bg-white"
                    }`}
                  >
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <span className="text-sm font-bold text-navy-900">
                        {s.sectionLabel}
                      </span>
                      <div className="flex items-center gap-2">
                        <button
                          type="button"
                          onClick={() => setDecision(s.id, "accepted")}
                          className={`inline-flex items-center gap-1 rounded-lg px-2.5 py-1 text-xs font-semibold cursor-pointer ${
                            s.decision === "accepted"
                              ? "bg-emerald-600 text-white"
                              : "border border-emerald-300 text-emerald-700 hover:bg-emerald-50"
                          }`}
                        >
                          <Check className="h-3.5 w-3.5" />
                          Accept
                        </button>
                        <button
                          type="button"
                          onClick={() => setDecision(s.id, "rejected")}
                          className={`inline-flex items-center gap-1 rounded-lg px-2.5 py-1 text-xs font-semibold cursor-pointer ${
                            s.decision === "rejected"
                              ? "bg-slate-700 text-white"
                              : "border border-slate-300 text-slate-700 hover:bg-slate-100"
                          }`}
                        >
                          <X className="h-3.5 w-3.5" />
                          Reject
                        </button>
                      </div>
                    </div>

                    <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
                      <div className="rounded-lg bg-slate-50 p-3 text-xs text-slate-600">
                        <p className="font-semibold text-slate-500">Original</p>
                        <p className="mt-1">{s.originalText}</p>
                      </div>
                      <div className="space-y-1">
                        <p className="text-xs font-semibold text-electric-700">
                          Proposed (Editable)
                        </p>
                        <TextArea
                          rows={3}
                          value={edits[s.id] ?? s.suggestedText}
                          onChange={(e) =>
                            setEdits((prev) => ({ ...prev, [s.id]: e.target.value }))
                          }
                        />
                      </div>
                    </div>
                    <p className="flex items-center gap-1.5 text-[11px] text-slate-500">
                      <CheckCircle2 className="h-3.5 w-3.5 text-electric-600" />
                      {s.rationale}
                    </p>
                  </div>
                ))}
              </div>
            </Card>
          </div>
        )}
      </Container>
    </section>
  );
}
