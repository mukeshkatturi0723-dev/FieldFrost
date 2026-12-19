"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import {
  AlertCircle,
  ArrowLeft,
  ArrowRight,
  CheckCircle2,
  Cloud,
  CloudUpload,
  Eye,
  PenLine,
  RotateCcw,
  Save,
  ShieldCheck,
} from "lucide-react";
import Link from "next/link";
import type { ResumeTemplateId } from "@/types";
import type {
  ResumeData,
  ResumeDraftState,
  ResumeValidationErrors,
} from "@/types/resume";
import {
  BUILDER_SECTIONS,
  RESUME_DRAFT_STORAGE_KEY,
  createInitialDraft,
} from "@/lib/resume/defaults";
import { TEMPLATE_LIST } from "@/lib/resume/template-config";
import {
  countSectionErrors,
  validateResumeData,
} from "@/lib/resume/validation";
import { Container } from "@/components/ui/Container";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { cn } from "@/lib/utils";
import { Field, SelectInput, TextArea, TextInput } from "./FormControls";
import {
  AchievementsEditor,
  AdditionalEducationEditor,
  CertificatesEditor,
  CodingProfilesEditor,
  ExperienceEditor,
  ProjectsEditor,
} from "./RepeatableEditors";
import { ResumePreview } from "./ResumePreview";
import { PurchasePanel, type PaymentStatusState } from "./PurchasePanel";

export function ResumeBuilderClient() {
  const [draft, setDraft] = useState<ResumeDraftState | null>(null);
  const [mobilePane, setMobilePane] = useState<"edit" | "preview">("edit");
  const [showErrors, setShowErrors] = useState(false);
  const [lastSavedText, setLastSavedText] = useState<string>("Ready");
  const [confirmReset, setConfirmReset] = useState(false);
  const [authState, setAuthState] = useState<{
    configured: boolean;
    authenticated: boolean;
    email: string | null;
  }>({ configured: false, authenticated: false, email: null });
  const [cloudSaveState, setCloudSaveState] = useState<{
    saving: boolean;
    savedAt: string | null;
    message: string | null;
    error: string | null;
  }>({ saving: false, savedAt: null, message: null, error: null });
  const [paymentStatus, setPaymentStatus] = useState<PaymentStatusState>({
    loading: true,
    configured: false,
    mode: "unconfigured",
    priceInr: 49,
    entitled: false,
    paidAt: null,
  });

  // Load saved draft from localStorage on client mount; also check auth status
  useEffect(() => {
    let loadedLocal: ResumeDraftState | null = null;
    try {
      const raw = window.localStorage.getItem(RESUME_DRAFT_STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw) as Partial<ResumeDraftState>;
        if (parsed && parsed.version === 1 && parsed.data && parsed.workspaceId) {
          const fallback = createInitialDraft();
          loadedLocal = {
            version: 1,
            workspaceId: parsed.workspaceId,
            selectedTemplate: parsed.selectedTemplate ?? "minimal",
            activeStep:
              typeof parsed.activeStep === "number"
                ? Math.min(
                    Math.max(parsed.activeStep, 0),
                    BUILDER_SECTIONS.length - 1
                  )
                : 0,
            updatedAt: parsed.updatedAt ?? fallback.updatedAt,
            data: { ...fallback.data, ...parsed.data },
          };
          setDraft(loadedLocal);
          setLastSavedText("Restored draft");
        }
      }
    } catch {
      // Ignore corrupt localStorage and start clean
    }

    if (!loadedLocal) {
      setDraft(createInitialDraft());
    }

    // Check auth session & optionally restore account resume if no local draft exists
    fetch("/api/auth/me", { cache: "no-store" })
      .then((r) => (r.ok ? r.json() : null))
      .then(
        async (me: {
          configured?: boolean;
          authenticated?: boolean;
          user?: { email?: string | null } | null;
        } | null) => {
          if (!me) return;
          setAuthState({
            configured: Boolean(me.configured),
            authenticated: Boolean(me.authenticated),
            email: me.user?.email ?? null,
          });
          if (me.authenticated && !loadedLocal) {
            const res = await fetch("/api/resumes", { cache: "no-store" });
            if (res.ok) {
              const json = (await res.json()) as {
                resumes?: Array<{
                  workspace_id: string;
                  selected_template: ResumeTemplateId;
                  resume_data: Partial<ResumeData>;
                  updated_at: string;
                }>;
              };
              const latest = json.resumes?.[0];
              if (latest) {
                const fallback = createInitialDraft();
                setDraft({
                  version: 1,
                  workspaceId: latest.workspace_id,
                  selectedTemplate: latest.selected_template ?? "minimal",
                  activeStep: 0,
                  updatedAt: latest.updated_at,
                  data: { ...fallback.data, ...latest.resume_data },
                });
                setLastSavedText("Loaded from account");
              }
            }
          }
        }
      )
      .catch(() => {
        // Keep local-only editing functional
      });
  }, []);

  // Autosave to localStorage whenever draft changes
  useEffect(() => {
    if (!draft) return;
    const timer = window.setTimeout(() => {
      try {
        window.localStorage.setItem(
          RESUME_DRAFT_STORAGE_KEY,
          JSON.stringify(draft)
        );
        const d = new Date(draft.updatedAt);
        setLastSavedText(
          `Saved ${d.toLocaleTimeString("en-IN", {
            hour: "2-digit",
            minute: "2-digit",
          })}`
        );
      } catch {
        setLastSavedText("Autosave unavailable");
      }
    }, 250);
    return () => window.clearTimeout(timer);
  }, [draft]);

  const refreshPaymentStatus = useCallback(async (workspaceId: string) => {
    try {
      const res = await fetch(
        `/api/payments/status?workspaceId=${encodeURIComponent(workspaceId)}`,
        { cache: "no-store" }
      );
      if (!res.ok) throw new Error("status failed");
      const json = (await res.json()) as {
        configured: boolean;
        mode: "test" | "live" | "unconfigured";
        priceInr: number;
        entitled: boolean;
        paidAt: string | null;
      };
      setPaymentStatus({
        loading: false,
        configured: json.configured,
        mode: json.mode,
        priceInr: json.priceInr ?? 49,
        entitled: Boolean(json.entitled),
        paidAt: json.paidAt ?? null,
      });
    } catch {
      setPaymentStatus((prev) => ({ ...prev, loading: false, entitled: false }));
    }
  }, []);

  useEffect(() => {
    if (!draft?.workspaceId) return;
    void refreshPaymentStatus(draft.workspaceId);
  }, [draft?.workspaceId, refreshPaymentStatus]);

  const validation = useMemo(() => {
    if (!draft) return { valid: false, errors: {} as ResumeValidationErrors };
    return validateResumeData(draft.data);
  }, [draft]);

  const visibleErrors: ResumeValidationErrors = showErrors
    ? validation.errors
    : {};

  const updateData = (patch: Partial<ResumeData>) => {
    setDraft((prev) => {
      if (!prev) return prev;
      return {
        ...prev,
        updatedAt: new Date().toISOString(),
        data: { ...prev.data, ...patch },
      };
    });
  };

  const setTemplate = (templateId: ResumeTemplateId) => {
    setDraft((prev) =>
      prev
        ? {
            ...prev,
            selectedTemplate: templateId,
            updatedAt: new Date().toISOString(),
          }
        : prev
    );
  };

  const setActiveStep = (step: number) => {
    setDraft((prev) =>
      prev
        ? {
            ...prev,
            activeStep: Math.min(Math.max(step, 0), BUILDER_SECTIONS.length - 1),
          }
        : prev
    );
    if (typeof window !== "undefined") {
      window.scrollTo({ top: 0, behavior: "smooth" });
    }
  };

  const handleValidateAndReveal = (): boolean => {
    setShowErrors(true);
    return validation.valid;
  };

  const handleSaveToAccount = async () => {
    if (!draft) return;
    setCloudSaveState({ saving: true, savedAt: null, message: null, error: null });
    try {
      const res = await fetch("/api/resumes", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          workspaceId: draft.workspaceId,
          selectedTemplate: draft.selectedTemplate,
          resumeData: draft.data,
        }),
      });
      const json = (await res.json().catch(() => ({}))) as {
        error?: string;
        resume?: { updated_at: string };
      };
      if (!res.ok) {
        setCloudSaveState({
          saving: false,
          savedAt: null,
          message: null,
          error: json.error ?? "Unable to save to your account right now.",
        });
        return;
      }
      setCloudSaveState({
        saving: false,
        savedAt: json.resume?.updated_at ?? new Date().toISOString(),
        message: "Saved to your CareerForge account. Local draft kept safely.",
        error: null,
      });
    } catch {
      setCloudSaveState({
        saving: false,
        savedAt: null,
        message: null,
        error: "Network error while saving to your account.",
      });
    }
  };

  const handleResetDraft = () => {
    const fresh = createInitialDraft();
    setDraft(fresh);
    setShowErrors(false);
    setConfirmReset(false);
    try {
      window.localStorage.removeItem(RESUME_DRAFT_STORAGE_KEY);
    } catch {
      // ignore
    }
    setLastSavedText("Cleared");
  };

  if (!draft) {
    return (
      <section className="bg-slate-50 py-14">
        <Container>
          <div className="h-[520px] animate-pulse rounded-2xl border border-slate-200 bg-white p-8" />
        </Container>
      </section>
    );
  }

  const activeSection = BUILDER_SECTIONS[draft.activeStep] ?? BUILDER_SECTIONS[0]!;
  const totalErrorCount = Object.keys(validation.errors).length;

  return (
    <section className="min-h-screen bg-slate-50 pb-16">
      {/* Top workspace bar */}
      <div className="border-b border-slate-200 bg-white">
        <Container className="py-5">
          <div className="flex flex-col justify-between gap-4 md:flex-row md:items-center">
            <div>
              <div className="flex flex-wrap items-center gap-2">
                <Badge variant="blue">
                  <ShieldCheck className="h-3.5 w-3.5" />
                  No Login Required to Build
                </Badge>
                <Badge variant={paymentStatus.entitled ? "success" : "amber"}>
                  {paymentStatus.entitled
                    ? "Workspace Unlocked"
                    : "Free Preview – Unpaid"}
                </Badge>
              </div>
              <h1 className="mt-2 text-2xl font-bold tracking-tight text-navy-900 sm:text-3xl">
                ATS-Friendly Resume Builder
              </h1>
              <p className="mt-1 text-sm text-slate-600">
                5 single-column styles · Honest content only · Autosaved in your
                browser · Clean PDF & DOCX unlocked for ₹49 one-time.
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-2.5">
              <span className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-slate-50 px-3 py-1.5 text-xs font-medium text-slate-600">
                <Save className="h-3.5 w-3.5 text-electric-600" />
                {lastSavedText}
              </span>
              {confirmReset ? (
                <div className="flex items-center gap-1.5 rounded-lg border border-red-200 bg-red-50 px-2.5 py-1">
                  <span className="text-xs font-semibold text-red-700">
                    Clear all?
                  </span>
                  <button
                    type="button"
                    onClick={handleResetDraft}
                    className="rounded bg-red-600 px-2 py-0.5 text-xs font-semibold text-white hover:bg-red-700"
                  >
                    Yes
                  </button>
                  <button
                    type="button"
                    onClick={() => setConfirmReset(false)}
                    className="rounded bg-white px-2 py-0.5 text-xs font-semibold text-slate-700 border border-slate-200"
                  >
                    Cancel
                  </button>
                </div>
              ) : (
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => setConfirmReset(true)}
                >
                  <RotateCcw className="h-3.5 w-3.5" />
                  Clear Draft
                </Button>
              )}
            </div>
          </div>

          {/* Account save / local draft migration strip */}
          <div className="mt-4 flex flex-col justify-between gap-3 rounded-xl border border-slate-200 bg-slate-50 px-4 py-2.5 text-xs sm:flex-row sm:items-center">
            {authState.authenticated ? (
              <>
                <div className="flex items-center gap-2 text-navy-800">
                  <Cloud className="h-4 w-4 shrink-0 text-electric-600" />
                  <span>
                    Signed in as <strong>{authState.email}</strong>. Save this
                    resume draft to your account (does not unlock paid downloads).
                  </span>
                </div>
                <div className="flex items-center gap-2">
                  <Button
                    variant="primary"
                    size="sm"
                    disabled={cloudSaveState.saving}
                    onClick={handleSaveToAccount}
                  >
                    <CloudUpload className="h-3.5 w-3.5" />
                    {cloudSaveState.saving ? "Saving..." : "Save to Account"}
                  </Button>
                  <Link
                    href="/dashboard"
                    className="font-semibold text-electric-600 hover:underline whitespace-nowrap"
                  >
                    Dashboard
                  </Link>
                </div>
              </>
            ) : (
              <>
                <span className="text-slate-600">
                  Building as a guest — your draft autosaves in this browser. Sign
                  in or register to back it up to your private account.
                </span>
                <div className="flex items-center gap-3 shrink-0">
                  <Link
                    href="/login?next=/resume-builder"
                    className="font-semibold text-electric-600 hover:underline"
                  >
                    Login to Save
                  </Link>
                  <Link
                    href="/register?next=/resume-builder"
                    className="font-semibold text-navy-900 hover:underline"
                  >
                    Register
                  </Link>
                </div>
              </>
            )}
          </div>
          {cloudSaveState.message && (
            <p className="mt-2 text-xs font-medium text-emerald-700">
              {cloudSaveState.message}
            </p>
          )}
          {cloudSaveState.error && (
            <p className="mt-2 text-xs font-medium text-red-600">
              {cloudSaveState.error}
            </p>
          )}

          {/* Mobile/tablet pane toggle */}
          <div className="mt-4 grid grid-cols-2 gap-2 lg:hidden">
            <button
              type="button"
              onClick={() => setMobilePane("edit")}
              className={cn(
                "inline-flex items-center justify-center gap-2 rounded-xl border px-4 py-2.5 text-sm font-semibold transition-colors",
                mobilePane === "edit"
                  ? "border-electric-600 bg-electric-600 text-white"
                  : "border-slate-200 bg-white text-navy-900"
              )}
            >
              <PenLine className="h-4 w-4" />
              Edit Details
            </button>
            <button
              type="button"
              onClick={() => setMobilePane("preview")}
              className={cn(
                "inline-flex items-center justify-center gap-2 rounded-xl border px-4 py-2.5 text-sm font-semibold transition-colors",
                mobilePane === "preview"
                  ? "border-electric-600 bg-electric-600 text-white"
                  : "border-slate-200 bg-white text-navy-900"
              )}
            >
              <Eye className="h-4 w-4" />
              Live Preview
            </button>
          </div>
        </Container>
      </div>

      {/* Main split workspace */}
      <Container className="mt-6">
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-12 lg:items-start">
          {/* LEFT: Multi-section Form */}
          <div
            className={cn(
              "space-y-5 lg:col-span-6",
              mobilePane === "preview" && "hidden lg:block"
            )}
          >
            {/* Section stepper pills */}
            <nav
              aria-label="Resume sections"
              className="flex gap-1.5 overflow-x-auto rounded-2xl border border-slate-200 bg-white p-2 shadow-card"
            >
              {BUILDER_SECTIONS.map((sec, idx) => {
                const isActive = idx === draft.activeStep;
                const errCount = showErrors
                  ? countSectionErrors(validation.errors, sec.id)
                  : 0;
                return (
                  <button
                    key={sec.id}
                    type="button"
                    onClick={() => setActiveStep(idx)}
                    className={cn(
                      "inline-flex shrink-0 items-center gap-1.5 rounded-xl px-3 py-2 text-xs font-semibold transition-colors cursor-pointer",
                      isActive
                        ? "bg-navy-900 text-white"
                        : "text-slate-600 hover:bg-slate-100 hover:text-navy-900"
                    )}
                  >
                    <span>
                      {idx + 1}. {sec.shortLabel}
                    </span>
                    {errCount > 0 && (
                      <span
                        className={cn(
                          "inline-flex h-4 min-w-[16px] items-center justify-center rounded-full px-1 text-[10px] font-bold",
                          isActive
                            ? "bg-red-400 text-navy-950"
                            : "bg-red-100 text-red-700"
                        )}
                      >
                        {errCount}
                      </span>
                    )}
                  </button>
                );
              })}
            </nav>

            {/* Active Section Card */}
            <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-card sm:p-6">
              <div className="mb-5 border-b border-slate-100 pb-4">
                <p className="text-[11px] font-semibold uppercase tracking-wider text-electric-700">
                  Step {draft.activeStep + 1} of {BUILDER_SECTIONS.length}
                </p>
                <h2 className="mt-1 text-xl font-bold text-navy-900">
                  {activeSection.label}
                </h2>
              </div>

              {/* STEP 0: BASICS */}
              {activeSection.id === "basics" && (
                <div className="space-y-4">
                  <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                    <Field
                      label="Full Name"
                      htmlFor="fullName"
                      required
                      error={visibleErrors.fullName}
                    >
                      <TextInput
                        id="fullName"
                        value={draft.data.fullName}
                        error={Boolean(visibleErrors.fullName)}
                        placeholder="e.g., Priya Nair"
                        onChange={(e) => updateData({ fullName: e.target.value })}
                      />
                    </Field>

                    <Field
                      label="Target Role"
                      htmlFor="targetRole"
                      required
                      error={visibleErrors.targetRole}
                    >
                      <TextInput
                        id="targetRole"
                        value={draft.data.targetRole}
                        error={Boolean(visibleErrors.targetRole)}
                        placeholder="e.g., Software Engineer — Fresher"
                        onChange={(e) => updateData({ targetRole: e.target.value })}
                      />
                    </Field>

                    <Field
                      label="Email Address"
                      htmlFor="email"
                      required
                      error={visibleErrors.email}
                    >
                      <TextInput
                        id="email"
                        type="email"
                        value={draft.data.email}
                        error={Boolean(visibleErrors.email)}
                        placeholder="name@example.com"
                        onChange={(e) => updateData({ email: e.target.value })}
                      />
                    </Field>

                    <Field
                      label="Mobile Number"
                      htmlFor="phone"
                      required
                      error={visibleErrors.phone}
                    >
                      <TextInput
                        id="phone"
                        type="tel"
                        value={draft.data.phone}
                        error={Boolean(visibleErrors.phone)}
                        placeholder="+91 98765 43210"
                        onChange={(e) => updateData({ phone: e.target.value })}
                      />
                    </Field>

                    <Field label="Experience Level" htmlFor="experienceLevel" required>
                      <SelectInput
                        id="experienceLevel"
                        value={draft.data.experienceLevel}
                        onChange={(e) =>
                          updateData({
                            experienceLevel: e.target
                              .value as ResumeData["experienceLevel"],
                          })
                        }
                      >
                        <option value="fresher">Fresher / Student</option>
                        <option value="experienced">Experienced</option>
                      </SelectInput>
                    </Field>

                    <Field label="City / State" htmlFor="cityState" optional>
                      <TextInput
                        id="cityState"
                        value={draft.data.cityState}
                        placeholder="e.g., Bengaluru, Karnataka"
                        onChange={(e) => updateData({ cityState: e.target.value })}
                      />
                    </Field>
                  </div>

                  <div className="grid grid-cols-1 gap-4 border-t border-slate-100 pt-4 sm:grid-cols-3">
                    <Field
                      label="LinkedIn URL"
                      htmlFor="linkedinUrl"
                      optional
                      error={visibleErrors.linkedinUrl}
                    >
                      <TextInput
                        id="linkedinUrl"
                        type="url"
                        value={draft.data.linkedinUrl}
                        error={Boolean(visibleErrors.linkedinUrl)}
                        placeholder="https://linkedin.com/in/..."
                        onChange={(e) => updateData({ linkedinUrl: e.target.value })}
                      />
                    </Field>
                    <Field
                      label="GitHub URL"
                      htmlFor="githubUrl"
                      optional
                      error={visibleErrors.githubUrl}
                    >
                      <TextInput
                        id="githubUrl"
                        type="url"
                        value={draft.data.githubUrl}
                        error={Boolean(visibleErrors.githubUrl)}
                        placeholder="https://github.com/..."
                        onChange={(e) => updateData({ githubUrl: e.target.value })}
                      />
                    </Field>
                    <Field
                      label="Portfolio URL"
                      htmlFor="portfolioUrl"
                      optional
                      error={visibleErrors.portfolioUrl}
                    >
                      <TextInput
                        id="portfolioUrl"
                        type="url"
                        value={draft.data.portfolioUrl}
                        error={Boolean(visibleErrors.portfolioUrl)}
                        placeholder="https://your-site.com"
                        onChange={(e) => updateData({ portfolioUrl: e.target.value })}
                      />
                    </Field>
                  </div>

                  <Field
                    label="Career Summary"
                    htmlFor="summary"
                    optional
                    hint="2–3 honest sentences focused on your education, real skills, and target role."
                    error={visibleErrors.summary}
                  >
                    <TextArea
                      id="summary"
                      rows={3}
                      value={draft.data.summary}
                      placeholder="Concise summary of your background and the entry-level role you are targeting."
                      onChange={(e) => updateData({ summary: e.target.value })}
                    />
                  </Field>
                </div>
              )}

              {/* STEP 1: EDUCATION */}
              {activeSection.id === "education" && (
                <div className="space-y-6">
                  <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                    <Field
                      label="College / University"
                      htmlFor="college"
                      required
                      error={visibleErrors.college}
                      className="sm:col-span-2"
                    >
                      <TextInput
                        id="college"
                        value={draft.data.college}
                        error={Boolean(visibleErrors.college)}
                        placeholder="e.g., National Institute of Technology, Surathkal"
                        onChange={(e) => updateData({ college: e.target.value })}
                      />
                    </Field>
                    <Field
                      label="Degree"
                      htmlFor="degree"
                      required
                      error={visibleErrors.degree}
                    >
                      <TextInput
                        id="degree"
                        value={draft.data.degree}
                        error={Boolean(visibleErrors.degree)}
                        placeholder="e.g., B.Tech / B.E. / BCA / MCA"
                        onChange={(e) => updateData({ degree: e.target.value })}
                      />
                    </Field>
                    <Field
                      label="Branch / Specialization"
                      htmlFor="branch"
                      required
                      error={visibleErrors.branch}
                    >
                      <TextInput
                        id="branch"
                        value={draft.data.branch}
                        error={Boolean(visibleErrors.branch)}
                        placeholder="e.g., Computer Science & Engineering"
                        onChange={(e) => updateData({ branch: e.target.value })}
                      />
                    </Field>
                    <Field
                      label="Start Year"
                      htmlFor="startYear"
                      required
                      error={visibleErrors.startYear}
                    >
                      <TextInput
                        id="startYear"
                        inputMode="numeric"
                        maxLength={4}
                        value={draft.data.startYear}
                        error={Boolean(visibleErrors.startYear)}
                        placeholder="e.g., 2022"
                        onChange={(e) => updateData({ startYear: e.target.value })}
                      />
                    </Field>
                    <Field
                      label="Expected Graduation Year"
                      htmlFor="graduationYear"
                      required
                      error={visibleErrors.graduationYear}
                    >
                      <TextInput
                        id="graduationYear"
                        inputMode="numeric"
                        maxLength={4}
                        value={draft.data.graduationYear}
                        error={Boolean(visibleErrors.graduationYear)}
                        placeholder="e.g., 2026"
                        onChange={(e) =>
                          updateData({ graduationYear: e.target.value })
                        }
                      />
                    </Field>
                    <Field
                      label="CGPA / Percentage"
                      htmlFor="cgpa"
                      required
                      error={visibleErrors.cgpa}
                      className="sm:col-span-2"
                    >
                      <TextInput
                        id="cgpa"
                        value={draft.data.cgpa}
                        error={Boolean(visibleErrors.cgpa)}
                        placeholder="e.g., 8.4 / 10  or  81%"
                        onChange={(e) => updateData({ cgpa: e.target.value })}
                      />
                    </Field>
                  </div>

                  <div className="border-t border-slate-100 pt-5">
                    <AdditionalEducationEditor
                      items={draft.data.additionalEducation}
                      errors={visibleErrors}
                      onChange={(next) => updateData({ additionalEducation: next })}
                    />
                  </div>
                </div>
              )}

              {/* STEP 2: SKILLS */}
              {activeSection.id === "skills" && (
                <div className="space-y-4">
                  <p className="rounded-xl border border-blue-100 bg-electric-50/60 px-3.5 py-2.5 text-xs text-navy-800">
                    Include only skills you genuinely know and can explain in an
                    interview. Never list tools you have not used.
                  </p>
                  <Field
                    label="Programming Languages"
                    htmlFor="programmingLanguages"
                    required
                    error={visibleErrors.programmingLanguages}
                  >
                    <TextInput
                      id="programmingLanguages"
                      value={draft.data.programmingLanguages}
                      error={Boolean(visibleErrors.programmingLanguages)}
                      placeholder="e.g., Python, Java, JavaScript, TypeScript, SQL"
                      onChange={(e) =>
                        updateData({ programmingLanguages: e.target.value })
                      }
                    />
                  </Field>
                  <Field
                    label="Frameworks & Libraries"
                    htmlFor="frameworksLibraries"
                    optional
                  >
                    <TextInput
                      id="frameworksLibraries"
                      value={draft.data.frameworksLibraries}
                      placeholder="e.g., React, Next.js, Node.js, Express, FastAPI"
                      onChange={(e) =>
                        updateData({ frameworksLibraries: e.target.value })
                      }
                    />
                  </Field>
                  <Field label="Databases" htmlFor="databases" optional>
                    <TextInput
                      id="databases"
                      value={draft.data.databases}
                      placeholder="e.g., PostgreSQL, MySQL, MongoDB, Redis"
                      onChange={(e) => updateData({ databases: e.target.value })}
                    />
                  </Field>
                  <Field
                    label="Developer Tools"
                    htmlFor="developerTools"
                    optional
                  >
                    <TextInput
                      id="developerTools"
                      value={draft.data.developerTools}
                      placeholder="e.g., Git, GitHub, Docker, Linux, Postman, VS Code"
                      onChange={(e) =>
                        updateData({ developerTools: e.target.value })
                      }
                    />
                  </Field>
                  <Field label="AI / ML Tools" htmlFor="aiMlTools" optional>
                    <TextInput
                      id="aiMlTools"
                      value={draft.data.aiMlTools}
                      placeholder="e.g., PyTorch, scikit-learn, Pandas, NumPy, LangChain"
                      onChange={(e) => updateData({ aiMlTools: e.target.value })}
                    />
                  </Field>
                  <Field label="Other Skills" htmlFor="otherSkills" optional>
                    <TextInput
                      id="otherSkills"
                      value={draft.data.otherSkills}
                      placeholder="e.g., Data Structures, REST APIs, Agile, Technical Writing"
                      onChange={(e) => updateData({ otherSkills: e.target.value })}
                    />
                  </Field>
                </div>
              )}

              {/* STEP 3: PROJECTS */}
              {activeSection.id === "projects" && (
                <ProjectsEditor
                  items={draft.data.projects}
                  isFresher={draft.data.experienceLevel === "fresher"}
                  errors={visibleErrors}
                  onChange={(next) => updateData({ projects: next })}
                />
              )}

              {/* STEP 4: EXPERIENCE */}
              {activeSection.id === "experience" && (
                <ExperienceEditor
                  items={draft.data.experiences}
                  errors={visibleErrors}
                  onChange={(next) => updateData({ experiences: next })}
                />
              )}

              {/* STEP 5: CERTIFICATES & ACHIEVEMENTS */}
              {activeSection.id === "credentials" && (
                <div className="space-y-6">
                  <CertificatesEditor
                    items={draft.data.certificates}
                    errors={visibleErrors}
                    onChange={(next) => updateData({ certificates: next })}
                  />
                  <div className="border-t border-slate-100 pt-6">
                    <AchievementsEditor
                      items={draft.data.achievements}
                      errors={visibleErrors}
                      onChange={(next) => updateData({ achievements: next })}
                    />
                  </div>
                </div>
              )}

              {/* STEP 6: EXTRAS */}
              {activeSection.id === "extras" && (
                <div className="space-y-5">
                  <CodingProfilesEditor
                    items={draft.data.codingProfiles}
                    errors={visibleErrors}
                    onChange={(next) => updateData({ codingProfiles: next })}
                  />
                  <div className="space-y-4 border-t border-slate-100 pt-5">
                    <Field
                      label="Hackathons"
                      htmlFor="hackathons"
                      optional
                      hint="One line per hackathon participation or result."
                    >
                      <TextArea
                        id="hackathons"
                        rows={2}
                        value={draft.data.hackathons}
                        placeholder="e.g., Participated in college 24-hour web hackathon..."
                        onChange={(e) => updateData({ hackathons: e.target.value })}
                      />
                    </Field>
                    <Field
                      label="Workshops"
                      htmlFor="workshops"
                      optional
                      hint="One line per workshop or training attended."
                    >
                      <TextArea
                        id="workshops"
                        rows={2}
                        value={draft.data.workshops}
                        placeholder="e.g., Attended 3-day Cloud Fundamentals workshop..."
                        onChange={(e) => updateData({ workshops: e.target.value })}
                      />
                    </Field>
                    <Field
                      label="Leadership & Responsibility"
                      htmlFor="leadership"
                      optional
                      hint="One line per club, event, or team leadership role."
                    >
                      <TextArea
                        id="leadership"
                        rows={2}
                        value={draft.data.leadership}
                        placeholder="e.g., Technical Lead, Coding Club (2024–2025)"
                        onChange={(e) => updateData({ leadership: e.target.value })}
                      />
                    </Field>
                    <Field label="Languages Known" htmlFor="languages" optional>
                      <TextInput
                        id="languages"
                        value={draft.data.languages}
                        placeholder="e.g., English, Hindi, Telugu"
                        onChange={(e) => updateData({ languages: e.target.value })}
                      />
                    </Field>
                    <Field
                      label="Extracurricular Activities"
                      htmlFor="extracurricular"
                      optional
                      hint="One line per activity."
                    >
                      <TextArea
                        id="extracurricular"
                        rows={2}
                        value={draft.data.extracurricular}
                        placeholder="e.g., Volunteer tutor for first-year programming labs"
                        onChange={(e) =>
                          updateData({ extracurricular: e.target.value })
                        }
                      />
                    </Field>
                  </div>
                </div>
              )}

              {/* STEP 7: REVIEW & EXPORT */}
              {activeSection.id === "preview" && (
                <div className="space-y-5">
                  {/* Validation status banner */}
                  {validation.valid ? (
                    <div className="flex items-start gap-2.5 rounded-xl border border-emerald-200 bg-emerald-50 p-4 text-sm text-emerald-900">
                      <CheckCircle2 className="mt-0.5 h-5 w-5 shrink-0 text-emerald-600" />
                      <div>
                        <p className="font-semibold">All required fields are valid</p>
                        <p className="mt-0.5 text-xs text-emerald-800">
                          Review your live A4 preview on the right (or switch to
                          Live Preview on mobile) and choose your template style.
                        </p>
                      </div>
                    </div>
                  ) : (
                    <div className="rounded-xl border border-red-200 bg-red-50 p-4 space-y-2.5">
                      <div className="flex items-center gap-2 text-sm font-semibold text-red-800">
                        <AlertCircle className="h-4 w-4 shrink-0" />
                        <span>
                          {totalErrorCount} validation issue
                          {totalErrorCount === 1 ? "" : "s"} to fix before export
                        </span>
                      </div>
                      <div className="flex flex-wrap gap-1.5">
                        {BUILDER_SECTIONS.filter((s) => s.id !== "preview").map(
                          (sec, idx) => {
                            const count = countSectionErrors(
                              validation.errors,
                              sec.id
                            );
                            if (count === 0) return null;
                            return (
                              <button
                                key={sec.id}
                                type="button"
                                onClick={() => {
                                  setShowErrors(true);
                                  setActiveStep(idx);
                                }}
                                className="rounded-lg border border-red-200 bg-white px-2.5 py-1 text-xs font-semibold text-red-700 hover:bg-red-100"
                              >
                                {sec.shortLabel} ({count}) →
                              </button>
                            );
                          }
                        )}
                      </div>
                    </div>
                  )}

                  {/* Template Picker inside final step */}
                  <div>
                    <h3 className="text-sm font-bold text-navy-900">
                      Choose ATS-Friendly Template
                    </h3>
                    <div className="mt-2.5 grid grid-cols-1 gap-2 sm:grid-cols-2">
                      {TEMPLATE_LIST.map((tpl) => {
                        const selected = draft.selectedTemplate === tpl.id;
                        return (
                          <button
                            key={tpl.id}
                            type="button"
                            onClick={() => setTemplate(tpl.id)}
                            className={cn(
                              "rounded-xl border p-3 text-left transition-all cursor-pointer",
                              selected
                                ? "border-2 border-electric-600 bg-electric-50/70"
                                : "border-slate-200 bg-white hover:border-slate-300"
                            )}
                          >
                            <p className="font-display text-sm font-bold text-navy-900">
                              {tpl.name}
                            </p>
                            <p className="mt-0.5 text-[11px] leading-snug text-slate-600">
                              {tpl.tagline}
                            </p>
                          </button>
                        );
                      })}
                    </div>
                  </div>

                  {/* Purchase & Export Panel */}
                  <PurchasePanel
                    workspaceId={draft.workspaceId}
                    templateId={draft.selectedTemplate}
                    data={draft.data}
                    isValid={validation.valid}
                    errorCount={totalErrorCount}
                    paymentStatus={paymentStatus}
                    onValidateAndRevealErrors={handleValidateAndReveal}
                    onPaymentVerified={() =>
                      refreshPaymentStatus(draft.workspaceId)
                    }
                  />
                </div>
              )}

              {/* Prev / Next Navigation */}
              <div className="mt-7 flex items-center justify-between gap-3 border-t border-slate-100 pt-5">
                <Button
                  variant="outline"
                  size="sm"
                  disabled={draft.activeStep === 0}
                  onClick={() => setActiveStep(draft.activeStep - 1)}
                >
                  <ArrowLeft className="h-4 w-4" />
                  Previous
                </Button>

                {draft.activeStep < BUILDER_SECTIONS.length - 1 ? (
                  <Button
                    variant="primary"
                    size="sm"
                    onClick={() => setActiveStep(draft.activeStep + 1)}
                  >
                    Next: {BUILDER_SECTIONS[draft.activeStep + 1]?.shortLabel}
                    <ArrowRight className="h-4 w-4" />
                  </Button>
                ) : (
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => setActiveStep(0)}
                  >
                    Back to Start
                  </Button>
                )}
              </div>
            </div>
          </div>

          {/* RIGHT: Sticky Live Template Preview */}
          <div
            className={cn(
              "space-y-4 lg:sticky lg:top-22 lg:col-span-6",
              mobilePane === "edit" && "hidden lg:block"
            )}
          >
            {/* Compact Template Switcher */}
            <div className="flex flex-wrap items-center justify-between gap-2 rounded-2xl border border-slate-200 bg-white p-2.5 shadow-card">
              <div className="flex flex-wrap gap-1">
                {TEMPLATE_LIST.map((tpl) => {
                  const selected = draft.selectedTemplate === tpl.id;
                  return (
                    <button
                      key={tpl.id}
                      type="button"
                      onClick={() => setTemplate(tpl.id)}
                      className={cn(
                        "rounded-lg px-3 py-1.5 text-xs font-semibold transition-colors cursor-pointer",
                        selected
                          ? "bg-electric-600 text-white"
                          : "text-navy-800 hover:bg-slate-100"
                      )}
                    >
                      {tpl.name}
                    </button>
                  );
                })}
              </div>
              <Button
                variant="outline"
                size="sm"
                onClick={() => {
                  setMobilePane("edit");
                  setActiveStep(BUILDER_SECTIONS.length - 1);
                }}
              >
                Download
              </Button>
            </div>

            {/* Live A4 Preview Sheet */}
            <ResumePreview
              data={draft.data}
              templateId={draft.selectedTemplate}
              watermarked={!paymentStatus.entitled}
            />
          </div>
        </div>
      </Container>
    </section>
  );
}
