"use client";

import { useEffect, useState } from "react";
import {
  AlertCircle,
  CheckCircle2,
  FileSearch,
  FileUp,
  Info,
  ShieldAlert,
} from "lucide-react";
import type { ResumeAnalysisReport } from "@/lib/analyzer/engine";
import { Container } from "@/components/ui/Container";
import { Card } from "@/components/ui/Card";
import { Badge } from "@/components/ui/Badge";
import { Button, ButtonLink } from "@/components/ui/Button";

interface SavedResumeOption {
  id: string;
  title: string;
  updated_at: string;
}

export function AnalyzerClient() {
  const [sourceMode, setSourceMode] = useState<"upload" | "saved">("upload");
  const [file, setFile] = useState<File | null>(null);
  const [savedResumes, setSavedResumes] = useState<SavedResumeOption[]>([]);
  const [selectedResumeId, setSelectedResumeId] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [result, setResult] = useState<{
    sourceName: string;
    report: ResumeAnalysisReport;
    aiStatus: { configured: boolean; provider: string; dataPrivacyNote: string };
  } | null>(null);

  useEffect(() => {
    fetch("/api/resumes", { cache: "no-store" })
      .then((r) => (r.ok ? r.json() : null))
      .then((json: { resumes?: SavedResumeOption[] } | null) => {
        if (json?.resumes && json.resumes.length > 0) {
          setSavedResumes(json.resumes);
          setSelectedResumeId(json.resumes[0]!.id);
        }
      })
      .catch(() => {
        // Guest mode works cleanly via file upload
      });
  }, []);

  const handleAnalyze = async () => {
    setError(null);
    setResult(null);

    if (sourceMode === "upload" && !file) {
      setError("Please select a PDF or DOCX resume file first.");
      return;
    }
    if (sourceMode === "saved" && !selectedResumeId) {
      setError("Select a saved CareerForge resume or switch to file upload.");
      return;
    }

    setLoading(true);
    try {
      let res: Response;
      if (sourceMode === "upload" && file) {
        const fd = new FormData();
        fd.append("file", file);
        res = await fetch("/api/analyzer", { method: "POST", body: fd });
      } else {
        res = await fetch("/api/analyzer", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ resumeId: selectedResumeId }),
        });
      }

      const json = (await res.json().catch(() => ({}))) as {
        error?: string;
        sourceName?: string;
        report?: ResumeAnalysisReport;
        aiStatus?: { configured: boolean; provider: string; dataPrivacyNote: string };
      };
      if (!res.ok || !json.report) {
        setError(json.error ?? `Analysis failed (HTTP ${res.status}).`);
        return;
      }
      setResult({
        sourceName: json.sourceName ?? "Resume",
        report: json.report,
        aiStatus: json.aiStatus ?? {
          configured: false,
          provider: "none",
          dataPrivacyNote: "Deterministic local check completed.",
        },
      });
    } catch {
      setError("Network error while analyzing your resume.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <section className="min-h-screen bg-slate-50 py-10 sm:py-14">
      <Container className="max-w-5xl space-y-6">
        <div>
          <Badge variant="blue" className="mb-3">
            <FileSearch className="h-3.5 w-3.5" />
            Free Basic Analysis
          </Badge>
          <h1 className="text-3xl font-bold tracking-tight text-navy-900 sm:text-4xl">
            Resume Analyzer
          </h1>
          <p className="mt-2 max-w-2xl text-sm leading-relaxed text-slate-600 sm:text-base">
            Upload a text-selectable PDF or DOCX (max 5 MB) or select a saved
            CareerForge resume to inspect completeness, ATS readability, weak
            bullet phrasing, missing sections, and contact links.
          </p>
        </div>

        {/* Input Card */}
        <Card className="p-6 space-y-5">
          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              onClick={() => setSourceMode("upload")}
              className={`rounded-xl border px-4 py-2 text-sm font-semibold transition-colors cursor-pointer ${
                sourceMode === "upload"
                  ? "border-navy-900 bg-navy-900 text-white"
                  : "border-slate-200 bg-white text-navy-800 hover:bg-slate-50"
              }`}
            >
              Upload PDF / DOCX
            </button>
            <button
              type="button"
              onClick={() => setSourceMode("saved")}
              className={`rounded-xl border px-4 py-2 text-sm font-semibold transition-colors cursor-pointer ${
                sourceMode === "saved"
                  ? "border-navy-900 bg-navy-900 text-white"
                  : "border-slate-200 bg-white text-navy-800 hover:bg-slate-50"
              }`}
            >
              Saved CareerForge Resume ({savedResumes.length})
            </button>
          </div>

          {sourceMode === "upload" ? (
            <label className="flex cursor-pointer flex-col items-center justify-center rounded-2xl border-2 border-dashed border-slate-300 bg-slate-50 p-8 text-center transition-colors hover:border-electric-400">
              <FileUp className="h-8 w-8 text-electric-600" />
              <p className="mt-2 text-sm font-semibold text-navy-900">
                {file ? file.name : "Choose a PDF or DOCX resume"}
              </p>
              <p className="mt-1 text-xs text-slate-500">
                Text-selectable PDF or Word (.docx) · Maximum 5 MB · Not stored publicly
              </p>
              <input
                type="file"
                accept=".pdf,.docx,application/pdf,application/vnd.openxmlformats-officedocument.wordprocessingml.document"
                className="sr-only"
                onChange={(e) => setFile(e.target.files?.[0] ?? null)}
              />
            </label>
          ) : savedResumes.length === 0 ? (
            <div className="rounded-xl border border-dashed border-slate-300 bg-slate-50 p-6 text-center text-sm text-slate-600">
              Sign in and save a resume in the Resume Builder to analyze it here,
              or switch to &ldquo;Upload PDF / DOCX&rdquo;.
            </div>
          ) : (
            <select
              value={selectedResumeId}
              onChange={(e) => setSelectedResumeId(e.target.value)}
              className="w-full rounded-xl border border-slate-300 bg-white px-4 py-3 text-sm text-navy-900"
            >
              {savedResumes.map((r) => (
                <option key={r.id} value={r.id}>
                  {r.title} (Updated {new Date(r.updated_at).toLocaleDateString("en-IN")})
                </option>
              ))}
            </select>
          )}

          {error && (
            <div
              role="alert"
              className="flex items-start gap-2.5 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-xs text-red-800"
            >
              <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
              <span>{error}</span>
            </div>
          )}

          <div className="flex flex-wrap items-center justify-between gap-3">
            <p className="flex items-center gap-1.5 text-xs text-slate-500">
              <ShieldAlert className="h-3.5 w-3.5 text-amber-600" />
              Estimated checklist score — not an employer&apos;s actual ATS score.
            </p>
            <Button
              variant="primary"
              size="md"
              disabled={loading}
              onClick={handleAnalyze}
            >
              <FileSearch className="h-4 w-4" />
              {loading ? "Analyzing Resume..." : "Analyze Resume Free"}
            </Button>
          </div>
        </Card>

        {/* Results Report */}
        {result && (
          <div className="space-y-5">
            <Card className="p-6">
              <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
                <div>
                  <p className="text-xs font-semibold uppercase tracking-wider text-electric-700">
                    Analysis Report · {result.sourceName}
                  </p>
                  <h2 className="mt-1 text-2xl font-bold text-navy-900">
                    Estimated Resume Quality Score: {result.report.overallScore}/100
                  </h2>
                  <p className="mt-1.5 text-xs leading-relaxed text-slate-600">
                    {result.report.scoreExplanation}
                  </p>
                </div>
                <div className="flex h-20 w-20 shrink-0 items-center justify-center rounded-2xl bg-navy-900 font-display text-2xl font-extrabold text-white">
                  {result.report.overallScore}
                </div>
              </div>

              <div className="mt-5 flex items-start gap-2 rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-xs text-slate-600">
                <Info className="mt-0.5 h-4 w-4 shrink-0 text-electric-600" />
                <span>{result.aiStatus.dataPrivacyNote}</span>
              </div>
            </Card>

            {/* Section-wise Assessment */}
            <Card className="p-6">
              <h3 className="text-lg font-bold text-navy-900">
                Section-wise Assessment
              </h3>
              <div className="mt-4 space-y-3">
                {result.report.sections.map((sec) => {
                  const pct = sec.maxScore > 0 ? Math.round((sec.score / sec.maxScore) * 100) : 0;
                  return (
                    <div key={sec.name} className="rounded-xl border border-slate-200 p-3.5">
                      <div className="flex items-center justify-between gap-2 text-sm">
                        <span className="font-semibold text-navy-900">{sec.name}</span>
                        <span className="font-bold text-electric-700">
                          {sec.score}/{sec.maxScore}
                        </span>
                      </div>
                      <div className="mt-2 h-2 w-full overflow-hidden rounded-full bg-slate-100">
                        <div
                          className="h-full rounded-full bg-electric-600"
                          style={{ width: `${pct}%` }}
                        />
                      </div>
                      <p className="mt-1.5 text-xs text-slate-600">{sec.note}</p>
                    </div>
                  );
                })}
              </div>
            </Card>

            {/* Strengths / Weaknesses / Missing */}
            <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
              <Card className="p-5">
                <h3 className="text-base font-bold text-navy-900">Strengths</h3>
                <ul className="mt-3 space-y-2 text-xs text-slate-700">
                  {result.report.strengths.length > 0 ? (
                    result.report.strengths.map((s) => (
                      <li key={s} className="flex items-start gap-2">
                        <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-emerald-600" />
                        <span>{s}</span>
                      </li>
                    ))
                  ) : (
                    <li>Add more standard sections to build measurable strengths.</li>
                  )}
                </ul>
              </Card>

              <Card className="p-5">
                <h3 className="text-base font-bold text-navy-900">
                  Missing Information
                </h3>
                <ul className="mt-3 space-y-2 text-xs text-slate-700">
                  {result.report.missingInfo.length > 0 ? (
                    result.report.missingInfo.map((m) => (
                      <li key={m} className="flex items-start gap-2">
                        <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-amber-600" />
                        <span>{m}</span>
                      </li>
                    ))
                  ) : (
                    <li className="text-emerald-700">All core fresher sections detected.</li>
                  )}
                </ul>
              </Card>
            </div>

            {result.report.weakBullets.length > 0 && (
              <Card className="p-5">
                <h3 className="text-base font-bold text-navy-900">
                  Weak Bullet Points Flagged
                </h3>
                <ul className="mt-3 list-disc space-y-1.5 pl-5 text-xs text-slate-700">
                  {result.report.weakBullets.map((b, i) => (
                    <li key={i}>{b}</li>
                  ))}
                </ul>
              </Card>
            )}

            {result.report.grammarCues.length > 0 && (
              <Card className="p-5">
                <h3 className="text-base font-bold text-navy-900">
                  Spelling &amp; Grammar Cues
                </h3>
                <ul className="mt-3 list-disc space-y-1.5 pl-5 text-xs text-slate-700">
                  {result.report.grammarCues.map((g, i) => (
                    <li key={i}>{g}</li>
                  ))}
                </ul>
              </Card>
            )}

            <Card className="p-6">
              <h3 className="text-base font-bold text-navy-900">
                Actionable Recommendations
              </h3>
              <ul className="mt-3 list-disc space-y-1.5 pl-5 text-xs leading-relaxed text-slate-700">
                {result.report.recommendations.map((r, i) => (
                  <li key={i}>{r}</li>
                ))}
              </ul>
              <p className="mt-4 text-xs text-slate-500">
                {result.report.atsReadabilityNote}
              </p>
              <div className="mt-5 flex flex-wrap gap-3">
                <ButtonLink href="/optimize" variant="primary" size="sm">
                  Tailor for a Specific Job (₹9 / ₹199)
                </ButtonLink>
                <ButtonLink href="/resume-builder" variant="outline" size="sm">
                  Edit in Resume Builder
                </ButtonLink>
              </div>
            </Card>
          </div>
        )}
      </Container>
    </section>
  );
}
