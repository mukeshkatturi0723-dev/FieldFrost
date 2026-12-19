"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import {
  AlertCircle,
  Bell,
  Bookmark,
  Briefcase,
  CheckCircle2,
  CloudUpload,
  CreditCard,
  FileText,
  LayoutDashboard,
  LogOut,
  Settings,
  Sparkles,
  Trash2,
} from "lucide-react";
import type { DashboardInitialData, DashboardNotification } from "@/types/dashboard";
import type { ResumeDraftState } from "@/types/resume";
import { RESUME_DRAFT_STORAGE_KEY } from "@/lib/resume/defaults";
import { Container } from "@/components/ui/Container";
import { Card } from "@/components/ui/Card";
import { Badge } from "@/components/ui/Badge";
import { Button, ButtonLink } from "@/components/ui/Button";
import { Field, TextInput } from "@/components/resume-builder/FormControls";
import { cn, formatINR } from "@/lib/utils";

type TabId =
  | "overview"
  | "resumes"
  | "optimizations"
  | "payments"
  | "applications"
  | "saved"
  | "recommended"
  | "notifications"
  | "settings";

const TABS: Array<{ id: TabId; label: string; icon: typeof LayoutDashboard }> = [
  { id: "overview", label: "Overview", icon: LayoutDashboard },
  { id: "resumes", label: "My Resumes", icon: FileText },
  { id: "optimizations", label: "My Optimizations", icon: Sparkles },
  { id: "payments", label: "My Payments", icon: CreditCard },
  { id: "applications", label: "My Applications", icon: Briefcase },
  { id: "saved", label: "Saved Internships", icon: Bookmark },
  { id: "recommended", label: "Recommended Jobs", icon: Sparkles },
  { id: "notifications", label: "Notifications", icon: Bell },
  { id: "settings", label: "Account Settings", icon: Settings },
];

export function DashboardClient({ initial }: { initial: DashboardInitialData }) {
  const router = useRouter();
  const [activeTab, setActiveTab] = useState<TabId>("overview");
  const [resumes, setResumes] = useState(initial.resumes);
  const [notifications, setNotifications] = useState<DashboardNotification[]>(
    initial.notifications
  );
  const [localDraft, setLocalDraft] = useState<ResumeDraftState | null>(null);
  const [migratingDraft, setMigratingDraft] = useState(false);
  const [banner, setBanner] = useState<{ type: "success" | "error"; text: string } | null>(
    null
  );

  const [profileForm, setProfileForm] = useState({
    college: initial.profile.college,
    degree: initial.profile.degree,
    branch: initial.profile.branch,
    graduationYear: initial.profile.graduation_year
      ? String(initial.profile.graduation_year)
      : "",
    jobAlerts: initial.profile.notification_preferences?.job_alerts ?? true,
    deadlineReminders:
      initial.profile.notification_preferences?.deadline_reminders ?? true,
    securityAlerts:
      initial.profile.notification_preferences?.security_alerts ?? true,
  });
  const [savingProfile, setSavingProfile] = useState(false);
  const [loggingOut, setLoggingOut] = useState(false);

  // Detect any unsaved guest resume draft in localStorage so it is never silently discarded
  useEffect(() => {
    try {
      const raw = window.localStorage.getItem(RESUME_DRAFT_STORAGE_KEY);
      if (!raw) return;
      const parsed = JSON.parse(raw) as Partial<ResumeDraftState>;
      if (parsed?.version === 1 && parsed.workspaceId && parsed.data) {
        const hasContent =
          Boolean(parsed.data.fullName?.trim()) ||
          Boolean(parsed.data.college?.trim()) ||
          (parsed.data.projects?.length ?? 0) > 0;
        const alreadySaved = resumes.some(
          (r) => r.workspace_id === parsed.workspaceId
        );
        if (hasContent && !alreadySaved) {
          setLocalDraft(parsed as ResumeDraftState);
        }
      }
    } catch {
      // ignore corrupt localStorage
    }
  }, [resumes]);

  const unreadCount = notifications.filter((n) => !n.read_at).length;
  const verifiedPurchases = initial.purchases.filter((p) => p.status === "verified");

  const handleMigrateLocalDraft = async () => {
    if (!localDraft) return;
    setMigratingDraft(true);
    setBanner(null);
    try {
      const res = await fetch("/api/resumes", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          workspaceId: localDraft.workspaceId,
          selectedTemplate: localDraft.selectedTemplate,
          resumeData: localDraft.data,
        }),
      });
      const json = (await res.json().catch(() => ({}))) as {
        error?: string;
        resume?: {
          id: string;
          workspace_id: string;
          title: string;
          selected_template: string;
          updated_at: string;
        };
      };
      if (!res.ok || !json.resume) {
        setBanner({
          type: "error",
          text: json.error ?? "Could not save your local draft.",
        });
        return;
      }
      setResumes((prev) => [
        {
          ...json.resume!,
          last_exported_at: null,
          created_at: json.resume!.updated_at,
        },
        ...prev,
      ]);
      setLocalDraft(null);
      setBanner({
        type: "success",
        text: "Local browser resume draft saved to your CareerForge account.",
      });
    } catch {
      setBanner({
        type: "error",
        text: "Network error while saving draft to your account.",
      });
    } finally {
      setMigratingDraft(false);
    }
  };

  const handleDeleteResume = async (id: string) => {
    setBanner(null);
    const res = await fetch(`/api/resumes/${encodeURIComponent(id)}`, {
      method: "DELETE",
    });
    if (!res.ok) {
      setBanner({ type: "error", text: "Failed to delete resume." });
      return;
    }
    setResumes((prev) => prev.filter((r) => r.id !== id));
    setBanner({ type: "success", text: "Resume deleted from your account." });
  };

  const handleMarkAllRead = async () => {
    const res = await fetch("/api/notifications", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ markAll: true }),
    });
    if (res.ok) {
      const now = new Date().toISOString();
      setNotifications((prev) =>
        prev.map((n) => (n.read_at ? n : { ...n, read_at: now }))
      );
    }
  };

  const handleSaveProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    setBanner(null);
    setSavingProfile(true);
    try {
      const gradNum = profileForm.graduationYear.trim()
        ? Number(profileForm.graduationYear.trim())
        : null;
      const res = await fetch("/api/profile", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          college: profileForm.college,
          degree: profileForm.degree,
          branch: profileForm.branch,
          graduationYear: gradNum,
          notificationPreferences: {
            job_alerts: profileForm.jobAlerts,
            deadline_reminders: profileForm.deadlineReminders,
            security_alerts: profileForm.securityAlerts,
          },
        }),
      });
      const json = (await res.json().catch(() => ({}))) as { error?: string };
      if (!res.ok) {
        setBanner({ type: "error", text: json.error ?? "Failed to update settings." });
        return;
      }
      setBanner({ type: "success", text: "Account settings saved." });
    } catch {
      setBanner({ type: "error", text: "Network error while saving settings." });
    } finally {
      setSavingProfile(false);
    }
  };

  const handleLogout = async (scope: "local" | "global") => {
    setLoggingOut(true);
    try {
      await fetch("/api/auth/logout", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ scope }),
      });
      router.push("/login");
      router.refresh();
    } finally {
      setLoggingOut(false);
    }
  };

  return (
    <section className="min-h-screen bg-slate-50 py-8 sm:py-10">
      <Container>
        {/* Top Greeting */}
        <div className="mb-6 flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
          <div>
            <p className="text-xs font-semibold uppercase tracking-wider text-electric-700">
              Student Dashboard
            </p>
            <h1 className="mt-1 text-2xl font-bold tracking-tight text-navy-900 sm:text-3xl">
              Welcome, {initial.profile.full_name}
            </h1>
            <p className="mt-0.5 text-sm text-slate-600">
              {initial.profile.email}
              {initial.profile.college ? ` · ${initial.profile.college}` : ""}
            </p>
          </div>
          <div className="flex flex-wrap gap-2.5">
            <ButtonLink href="/resume-builder" variant="primary" size="sm">
              Open Resume Builder
            </ButtonLink>
            <Button
              variant="outline"
              size="sm"
              disabled={loggingOut}
              onClick={() => handleLogout("local")}
            >
              <LogOut className="h-4 w-4" />
              {loggingOut ? "Signing out..." : "Logout"}
            </Button>
          </div>
        </div>

        {/* Local Draft Migration Banner */}
        {localDraft && (
          <div className="mb-5 flex flex-col justify-between gap-3 rounded-2xl border border-electric-200 bg-electric-50 p-4 sm:flex-row sm:items-center">
            <div className="flex items-start gap-2.5 text-sm text-navy-900">
              <CloudUpload className="mt-0.5 h-5 w-5 shrink-0 text-electric-600" />
              <div>
                <p className="font-semibold">
                  Unsaved local resume draft found in this browser
                </p>
                <p className="text-xs text-slate-700">
                  Save it to your private CareerForge account without losing your
                  progress. (Paid clean downloads still require verified ₹49 payment.)
                </p>
              </div>
            </div>
            <Button
              variant="primary"
              size="sm"
              disabled={migratingDraft}
              onClick={handleMigrateLocalDraft}
            >
              {migratingDraft ? "Saving..." : "Save Draft to Account"}
            </Button>
          </div>
        )}

        {banner && (
          <div
            role="status"
            className={`mb-5 flex items-center gap-2.5 rounded-xl border px-4 py-3 text-sm ${
              banner.type === "error"
                ? "border-red-200 bg-red-50 text-red-800"
                : "border-emerald-200 bg-emerald-50 text-emerald-800"
            }`}
          >
            {banner.type === "error" ? (
              <AlertCircle className="h-4 w-4 shrink-0" />
            ) : (
              <CheckCircle2 className="h-4 w-4 shrink-0" />
            )}
            <span>{banner.text}</span>
          </div>
        )}

        {/* Layout Grid */}
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
          {/* Sidebar Navigation */}
          <aside className="lg:col-span-3">
            <nav
              aria-label="Dashboard sections"
              className="flex gap-1 overflow-x-auto rounded-2xl border border-slate-200 bg-white p-2 shadow-card lg:flex-col"
            >
              {TABS.map((tab) => {
                const Icon = tab.icon;
                const active = activeTab === tab.id;
                return (
                  <button
                    key={tab.id}
                    type="button"
                    onClick={() => setActiveTab(tab.id)}
                    className={cn(
                      "inline-flex shrink-0 items-center justify-between gap-2.5 rounded-xl px-3.5 py-2.5 text-left text-sm font-medium transition-colors cursor-pointer lg:w-full",
                      active
                        ? "bg-navy-900 text-white"
                        : "text-navy-800 hover:bg-slate-100"
                    )}
                  >
                    <span className="inline-flex items-center gap-2.5">
                      <Icon className="h-4 w-4 shrink-0" />
                      <span>{tab.label}</span>
                    </span>
                    {tab.id === "notifications" && unreadCount > 0 && (
                      <span
                        className={cn(
                          "rounded-full px-2 py-0.5 text-[10px] font-bold",
                          active
                            ? "bg-electric-500 text-white"
                            : "bg-electric-100 text-electric-700"
                        )}
                      >
                        {unreadCount}
                      </span>
                    )}
                  </button>
                );
              })}
            </nav>
          </aside>

          {/* Main Content Panel */}
          <div className="space-y-6 lg:col-span-9">
            {activeTab === "overview" && (
              <div className="space-y-6">
                <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
                  <Card className="p-5">
                    <p className="text-xs font-semibold uppercase tracking-wider text-slate-500">
                      Saved Resumes
                    </p>
                    <p className="mt-2 font-display text-3xl font-extrabold text-navy-900">
                      {resumes.length}
                    </p>
                    <button
                      type="button"
                      onClick={() => setActiveTab("resumes")}
                      className="mt-3 text-xs font-semibold text-electric-600 hover:underline"
                    >
                      Manage resumes →
                    </button>
                  </Card>
                  <Card className="p-5">
                    <p className="text-xs font-semibold uppercase tracking-wider text-slate-500">
                      Verified Purchases
                    </p>
                    <p className="mt-2 font-display text-3xl font-extrabold text-navy-900">
                      {verifiedPurchases.length}
                    </p>
                    <button
                      type="button"
                      onClick={() => setActiveTab("payments")}
                      className="mt-3 text-xs font-semibold text-electric-600 hover:underline"
                    >
                      View payments →
                    </button>
                  </Card>
                  <Card className="p-5">
                    <p className="text-xs font-semibold uppercase tracking-wider text-slate-500">
                      Unread Notifications
                    </p>
                    <p className="mt-2 font-display text-3xl font-extrabold text-navy-900">
                      {unreadCount}
                    </p>
                    <button
                      type="button"
                      onClick={() => setActiveTab("notifications")}
                      className="mt-3 text-xs font-semibold text-electric-600 hover:underline"
                    >
                      Open inbox →
                    </button>
                  </Card>
                </div>

                <Card className="p-6">
                  <h2 className="text-lg font-bold text-navy-900">
                    Academic Profile Summary
                  </h2>
                  <dl className="mt-4 grid grid-cols-1 gap-4 text-sm sm:grid-cols-2">
                    <div>
                      <dt className="text-xs font-medium text-slate-500">Full Name</dt>
                      <dd className="mt-0.5 font-semibold text-navy-900">
                        {initial.profile.full_name}
                      </dd>
                    </div>
                    <div>
                      <dt className="text-xs font-medium text-slate-500">Email</dt>
                      <dd className="mt-0.5 font-semibold text-navy-900 flex items-center gap-2">
                        <span>{initial.profile.email}</span>
                        {initial.profile.email_verified_at ? (
                          <Badge variant="success">Verified</Badge>
                        ) : (
                          <Badge variant="amber">Unverified</Badge>
                        )}
                      </dd>
                    </div>
                    <div>
                      <dt className="text-xs font-medium text-slate-500">College / University</dt>
                      <dd className="mt-0.5 font-medium text-navy-900">
                        {initial.profile.college || "Not provided yet"}
                      </dd>
                    </div>
                    <div>
                      <dt className="text-xs font-medium text-slate-500">Degree & Branch</dt>
                      <dd className="mt-0.5 font-medium text-navy-900">
                        {[initial.profile.degree, initial.profile.branch]
                          .filter(Boolean)
                          .join(" · ") || "Not provided yet"}
                        {initial.profile.graduation_year
                          ? ` (${initial.profile.graduation_year})`
                          : ""}
                      </dd>
                    </div>
                  </dl>
                </Card>
              </div>
            )}

            {activeTab === "resumes" && (
              <Card className="p-6">
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div>
                    <h2 className="text-lg font-bold text-navy-900">My Resumes</h2>
                    <p className="text-xs text-slate-600">
                      Private resume workspaces linked to your account via Row Level Security.
                    </p>
                  </div>
                  <ButtonLink href="/resume-builder" variant="primary" size="sm">
                    Open Resume Builder
                  </ButtonLink>
                </div>

                {resumes.length === 0 ? (
                  <div className="mt-6 rounded-xl border border-dashed border-slate-300 bg-slate-50 p-8 text-center">
                    <p className="text-sm font-semibold text-navy-900">
                      No resumes saved to your account yet
                    </p>
                    <p className="mt-1 text-xs text-slate-600">
                      Build your ATS-friendly resume and click &ldquo;Save to Account&rdquo;.
                    </p>
                  </div>
                ) : (
                  <div className="mt-5 divide-y divide-slate-100">
                    {resumes.map((r) => {
                      const isPaid = initial.purchases.some(
                        (p) =>
                          p.workspace_id === r.workspace_id &&
                          p.status === "verified"
                      );
                      return (
                        <div
                          key={r.id}
                          className="flex flex-col justify-between gap-3 py-4 sm:flex-row sm:items-center"
                        >
                          <div>
                            <div className="flex flex-wrap items-center gap-2">
                              <p className="font-semibold text-navy-900">{r.title}</p>
                              <Badge variant={isPaid ? "success" : "amber"}>
                                {isPaid ? "Unlocked (₹49)" : "Unpaid Preview"}
                              </Badge>
                              <Badge variant="neutral">{r.selected_template}</Badge>
                            </div>
                            <p className="mt-1 text-xs text-slate-500">
                              Workspace: <code>{r.workspace_id}</code> · Updated{" "}
                              {new Date(r.updated_at).toLocaleDateString("en-IN")}
                            </p>
                          </div>
                          <div className="flex items-center gap-2">
                            <ButtonLink
                              href="/resume-builder"
                              variant="outline"
                              size="sm"
                            >
                              Edit
                            </ButtonLink>
                            <button
                              type="button"
                              onClick={() => handleDeleteResume(r.id)}
                              className="inline-flex h-9 items-center gap-1 rounded-lg border border-red-200 px-3 text-xs font-semibold text-red-600 hover:bg-red-50"
                            >
                              <Trash2 className="h-3.5 w-3.5" />
                              Delete
                            </button>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                )}
              </Card>
            )}

            {activeTab === "optimizations" && (
              <div className="space-y-5">
                <Card className="p-6">
                  <div className="flex flex-wrap items-center justify-between gap-3">
                    <div>
                      <h2 className="text-lg font-bold text-navy-900">
                        My Optimizations
                      </h2>
                      <p className="mt-1 text-xs text-slate-600">
                        ₹9 single job optimizations, ₹199 unlimited plan entitlements,
                        and saved job-specific versions.
                      </p>
                    </div>
                    <ButtonLink href="/optimize" variant="primary" size="sm">
                      Open Optimizer
                    </ButtonLink>
                  </div>

                  {initial.optimizationEntitlements.length > 0 && (
                    <div className="mt-4 flex flex-wrap gap-2">
                      {initial.optimizationEntitlements.map((e) => (
                        <Badge
                          key={e.id}
                          variant={e.status === "verified" ? "success" : "neutral"}
                        >
                          {e.plan === "unlimited"
                            ? "Unlimited Plan (₹199)"
                            : `Single Credit (₹9)`}{" "}
                          · {e.status}
                        </Badge>
                      ))}
                    </div>
                  )}

                  {initial.optimizationVersions.length === 0 &&
                  initial.optimizations.length === 0 ? (
                    <div className="mt-6 rounded-xl border border-dashed border-slate-300 bg-slate-50 p-8 text-center">
                      <p className="text-sm font-semibold text-navy-900">
                        No job-specific versions saved yet
                      </p>
                      <p className="mt-1 text-xs text-slate-600">
                        Compare your resume against a job description and approve
                        changes to save a tailored version here.
                      </p>
                    </div>
                  ) : (
                    <div className="mt-5 divide-y divide-slate-100">
                      {initial.optimizationVersions.map((v) => (
                        <div
                          key={v.id}
                          className="flex items-center justify-between py-3 text-sm"
                        >
                          <p className="font-semibold text-navy-900">
                            {v.version_label}
                          </p>
                          <span className="text-xs text-slate-500">
                            {new Date(v.created_at).toLocaleDateString("en-IN")}
                          </span>
                        </div>
                      ))}
                    </div>
                  )}
                </Card>

                <Card className="p-6">
                  <div className="flex flex-wrap items-center justify-between gap-3">
                    <h3 className="text-base font-bold text-navy-900">
                      Resume Analysis History
                    </h3>
                    <ButtonLink href="/analyzer" variant="outline" size="sm">
                      Run Free Analyzer
                    </ButtonLink>
                  </div>
                  {initial.analyses.length === 0 ? (
                    <p className="mt-3 text-xs text-slate-600">
                      No resume analyses saved yet.
                    </p>
                  ) : (
                    <div className="mt-4 divide-y divide-slate-100">
                      {initial.analyses.map((a) => (
                        <div
                          key={a.id}
                          className="flex items-center justify-between py-3 text-sm"
                        >
                          <div>
                            <p className="font-semibold text-navy-900">
                              {a.source_name}
                            </p>
                            <p className="text-xs text-slate-500">
                              {a.source_type.toUpperCase()} · {a.analysis_mode} ·{" "}
                              {new Date(a.created_at).toLocaleDateString("en-IN")}
                            </p>
                          </div>
                          <Badge variant="blue">{a.overall_score}/100</Badge>
                        </div>
                      ))}
                    </div>
                  )}
                </Card>
              </div>
            )}

            {activeTab === "payments" && (
              <Card className="p-6">
                <h2 className="text-lg font-bold text-navy-900">My Payments</h2>
                <p className="mt-1 text-xs text-slate-600">
                  Server-verified Razorpay transaction records for your account.
                </p>
                {initial.purchases.length === 0 ? (
                  <div className="mt-6 rounded-xl border border-dashed border-slate-300 bg-slate-50 p-8 text-center">
                    <p className="text-sm font-semibold text-navy-900">
                      No payments recorded yet
                    </p>
                    <p className="mt-1 text-xs text-slate-600">
                      Verified ₹49 Resume Builder purchases will appear here automatically.
                    </p>
                  </div>
                ) : (
                  <div className="mt-5 divide-y divide-slate-100">
                    {initial.purchases.map((p) => (
                      <div
                        key={p.id}
                        className="flex flex-col justify-between gap-2 py-3.5 text-sm sm:flex-row sm:items-center"
                      >
                        <div>
                          <p className="font-semibold text-navy-900">
                            Resume Builder Workspace — {formatINR(p.amount_paise / 100)}
                          </p>
                          <p className="text-xs text-slate-500">
                            Order: <code>{p.razorpay_order_id}</code> · Workspace:{" "}
                            <code>{p.workspace_id}</code>
                          </p>
                        </div>
                        <Badge
                          variant={
                            p.status === "verified"
                              ? "success"
                              : p.status === "failed"
                              ? "amber"
                              : "neutral"
                          }
                        >
                          {p.status}
                        </Badge>
                      </div>
                    ))}
                  </div>
                )}
              </Card>
            )}

            {activeTab === "applications" && (
              <Card className="p-6">
                <h2 className="text-lg font-bold text-navy-900">My Applications</h2>
                <p className="mt-1 text-xs text-slate-600">
                  Track your internship and fresher job applications across India.
                </p>
                <div className="mt-6 rounded-xl border border-dashed border-slate-300 bg-slate-50 p-8 text-center">
                  <p className="text-sm font-semibold text-navy-900">
                    No applications tracked yet
                  </p>
                  <p className="mt-1 text-xs text-slate-600">
                    Live public-feed job discovery and tracking activate in Stage 5.
                  </p>
                </div>
              </Card>
            )}

            {activeTab === "saved" && (
              <Card className="p-6">
                <h2 className="text-lg font-bold text-navy-900">Saved Internships</h2>
                <p className="mt-1 text-xs text-slate-600">
                  Bookmark verified internships from permitted public feeds.
                </p>
                <div className="mt-6 rounded-xl border border-dashed border-slate-300 bg-slate-50 p-8 text-center">
                  <p className="text-sm font-semibold text-navy-900">
                    No saved internships yet
                  </p>
                  <p className="mt-1 text-xs text-slate-600">
                    Stage 5 connects verified public feeds (zero fake listings).
                  </p>
                </div>
              </Card>
            )}

            {activeTab === "recommended" && (
              <Card className="p-6">
                <h2 className="text-lg font-bold text-navy-900">Recommended Jobs</h2>
                <p className="mt-1 text-xs text-slate-600">
                  Transparent profile-based match recommendations based on your real skills and degree.
                </p>
                <div className="mt-6 rounded-xl border border-dashed border-slate-300 bg-slate-50 p-8 text-center">
                  <p className="text-sm font-semibold text-navy-900">
                    Recommendations will appear in Stage 5
                  </p>
                  <p className="mt-1 text-xs text-slate-600">
                    No fabricated job listings are shown before public feeds are connected.
                  </p>
                </div>
              </Card>
            )}

            {activeTab === "notifications" && (
              <Card className="p-6">
                <div className="flex items-center justify-between gap-3">
                  <div>
                    <h2 className="text-lg font-bold text-navy-900">Notifications</h2>
                    <p className="text-xs text-slate-600">
                      Account security, order updates, and opportunity alerts.
                    </p>
                  </div>
                  {unreadCount > 0 && (
                    <Button variant="outline" size="sm" onClick={handleMarkAllRead}>
                      Mark all read
                    </Button>
                  )}
                </div>

                {notifications.length === 0 ? (
                  <div className="mt-6 rounded-xl border border-dashed border-slate-300 bg-slate-50 p-8 text-center">
                    <p className="text-sm font-semibold text-navy-900">
                      You&apos;re all caught up
                    </p>
                    <p className="mt-1 text-xs text-slate-600">
                      No notifications yet.
                    </p>
                  </div>
                ) : (
                  <div className="mt-5 divide-y divide-slate-100">
                    {notifications.map((n) => (
                      <div
                        key={n.id}
                        className={cn("py-3.5", !n.read_at && "bg-electric-50/40 -mx-2 px-2 rounded-lg")}
                      >
                        <div className="flex items-center justify-between gap-2">
                          <p className="text-sm font-semibold text-navy-900">{n.title}</p>
                          <Badge variant="neutral">{n.category}</Badge>
                        </div>
                        <p className="mt-1 text-xs text-slate-600">{n.message}</p>
                      </div>
                    ))}
                  </div>
                )}
              </Card>
            )}

            {activeTab === "settings" && (
              <div className="space-y-6">
                <Card className="p-6">
                  <h2 className="text-lg font-bold text-navy-900">
                    Account Settings
                  </h2>
                  <p className="mt-1 text-xs text-slate-600">
                    Registered name changes require a verified support request.
                  </p>
                  <form onSubmit={handleSaveProfile} className="mt-5 space-y-4">
                    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                      <Field label="College / University" htmlFor="set-college" required>
                        <TextInput
                          id="set-college"
                          value={profileForm.college}
                          onChange={(e) =>
                            setProfileForm((p) => ({ ...p, college: e.target.value }))
                          }
                        />
                      </Field>
                      <Field label="Degree" htmlFor="set-degree" required>
                        <TextInput
                          id="set-degree"
                          value={profileForm.degree}
                          onChange={(e) =>
                            setProfileForm((p) => ({ ...p, degree: e.target.value }))
                          }
                        />
                      </Field>
                      <Field label="Branch" htmlFor="set-branch" required>
                        <TextInput
                          id="set-branch"
                          value={profileForm.branch}
                          onChange={(e) =>
                            setProfileForm((p) => ({ ...p, branch: e.target.value }))
                          }
                        />
                      </Field>
                      <Field label="Graduation Year" htmlFor="set-grad">
                        <TextInput
                          id="set-grad"
                          inputMode="numeric"
                          maxLength={4}
                          value={profileForm.graduationYear}
                          onChange={(e) =>
                            setProfileForm((p) => ({
                              ...p,
                              graduationYear: e.target.value,
                            }))
                          }
                        />
                      </Field>
                    </div>

                    <div className="space-y-2 border-t border-slate-100 pt-4 text-sm text-navy-800">
                      <p className="font-semibold">Notification Preferences</p>
                      <label className="flex items-center gap-2 text-xs">
                        <input
                          type="checkbox"
                          checked={profileForm.jobAlerts}
                          onChange={(e) =>
                            setProfileForm((p) => ({ ...p, jobAlerts: e.target.checked }))
                          }
                        />
                        Job-match alerts
                      </label>
                      <label className="flex items-center gap-2 text-xs">
                        <input
                          type="checkbox"
                          checked={profileForm.deadlineReminders}
                          onChange={(e) =>
                            setProfileForm((p) => ({
                              ...p,
                              deadlineReminders: e.target.checked,
                            }))
                          }
                        />
                        Internship deadline reminders
                      </label>
                      <label className="flex items-center gap-2 text-xs">
                        <input
                          type="checkbox"
                          checked={profileForm.securityAlerts}
                          onChange={(e) =>
                            setProfileForm((p) => ({
                              ...p,
                              securityAlerts: e.target.checked,
                            }))
                          }
                        />
                        Account security notifications
                      </label>
                    </div>

                    <Button type="submit" variant="primary" size="sm" disabled={savingProfile}>
                      {savingProfile ? "Saving..." : "Save Settings"}
                    </Button>
                  </form>
                </Card>

                <Card className="p-6">
                  <h3 className="text-base font-bold text-navy-900">
                    Session Security
                  </h3>
                  <p className="mt-1 text-xs text-slate-600">
                    Multi-device sessions are supported. Sign out of just this device
                    or revoke all active sessions everywhere.
                  </p>
                  <div className="mt-4 flex flex-wrap gap-2.5">
                    <Button
                      variant="outline"
                      size="sm"
                      disabled={loggingOut}
                      onClick={() => handleLogout("local")}
                    >
                      Logout Current Device
                    </Button>
                    <Button
                      variant="secondary"
                      size="sm"
                      disabled={loggingOut}
                      onClick={() => handleLogout("global")}
                    >
                      Logout All Devices
                    </Button>
                  </div>
                </Card>
              </div>
            )}
          </div>
        </div>
      </Container>
    </section>
  );
}
