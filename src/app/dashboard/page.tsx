import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import { getSupabaseConfig } from "@/lib/supabase/config";
import { Container } from "@/components/ui/Container";
import { Card } from "@/components/ui/Card";
import { ButtonLink } from "@/components/ui/Button";
import { SupabaseSetupNotice } from "@/components/auth/SupabaseSetupNotice";
import { DashboardClient } from "@/components/dashboard/DashboardClient";
import type { DashboardInitialData } from "@/types/dashboard";

export const metadata: Metadata = {
  title: "Student Dashboard",
};

export const dynamic = "force-dynamic";

export default async function DashboardPage() {
  const config = getSupabaseConfig();
  if (!config.configured) {
    return (
      <section className="bg-slate-50 py-14 sm:py-20">
        <Container className="max-w-2xl">
          <Card className="p-7 sm:p-10 space-y-5">
            <p className="text-xs font-semibold uppercase tracking-wider text-electric-700">
              Student Dashboard
            </p>
            <h1 className="text-3xl font-bold tracking-tight text-navy-900">
              Connect Supabase to activate your dashboard
            </h1>
            <SupabaseSetupNotice />
            <div className="flex flex-wrap gap-3 pt-2">
              <ButtonLink href="/resume-builder" variant="primary" size="md">
                Continue in Resume Builder
              </ButtonLink>
              <ButtonLink href="/" variant="outline" size="md">
                Back to Homepage
              </ButtonLink>
            </div>
          </Card>
        </Container>
      </section>
    );
  }

  const supabase = await createSupabaseServerClient();
  if (!supabase) {
    redirect("/login?next=/dashboard");
  }

  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    redirect("/login?next=/dashboard");
  }

  // Fetch authenticated user's own data only (protected by RLS + explicit user_id filter)
  const [
    profileRes,
    resumesRes,
    purchasesRes,
    optimizationsRes,
    savedJobsRes,
    applicationsRes,
    notificationsRes,
    analysesRes,
    optVersionsRes,
    optEntitlementsRes,
  ] = await Promise.all([
    supabase
      .from("profiles")
      .select(
        "id, email, full_name, college, degree, branch, graduation_year, email_verified_at, notification_preferences, created_at"
      )
      .eq("id", user.id)
      .maybeSingle(),
    supabase
      .from("resumes")
      .select("id, workspace_id, title, selected_template, last_exported_at, updated_at, created_at")
      .eq("user_id", user.id)
      .order("updated_at", { ascending: false }),
    supabase
      .from("resume_purchases")
      .select("id, workspace_id, razorpay_order_id, razorpay_payment_id, amount_paise, currency, status, paid_at, created_at")
      .eq("user_id", user.id)
      .order("created_at", { ascending: false }),
    supabase
      .from("optimization_orders")
      .select("id, plan, job_title, company, amount_paise, status, created_at")
      .eq("user_id", user.id)
      .order("created_at", { ascending: false }),
    supabase
      .from("saved_jobs")
      .select("id, title, company, location, work_mode, category, apply_url, saved_at")
      .eq("user_id", user.id)
      .order("saved_at", { ascending: false }),
    supabase
      .from("job_applications")
      .select("id, title, company, status, applied_at, created_at")
      .eq("user_id", user.id)
      .order("created_at", { ascending: false }),
    supabase
      .from("notifications")
      .select("id, category, title, message, link_href, read_at, created_at")
      .eq("user_id", user.id)
      .order("created_at", { ascending: false })
      .limit(30),
    supabase
      .from("resume_analyses")
      .select("id, source_name, source_type, overall_score, analysis_mode, created_at")
      .eq("user_id", user.id)
      .order("created_at", { ascending: false })
      .limit(20),
    supabase
      .from("optimization_versions")
      .select("id, version_label, created_at")
      .eq("user_id", user.id)
      .order("created_at", { ascending: false })
      .limit(20),
    supabase
      .from("optimization_entitlements")
      .select("id, plan, amount_paise, status, credits_remaining, granted_at")
      .eq("user_id", user.id)
      .order("granted_at", { ascending: false }),
  ]);

  const initial: DashboardInitialData = {
    profile: profileRes.data ?? {
      id: user.id,
      email: user.email ?? "",
      full_name:
        (user.user_metadata?.full_name as string | undefined) ??
        (user.user_metadata?.name as string | undefined) ??
        "Student",
      college: "",
      degree: "",
      branch: "",
      graduation_year: null,
      email_verified_at: user.email_confirmed_at ?? null,
      notification_preferences: null,
      created_at: user.created_at,
    },
    resumes: resumesRes.data ?? [],
    purchases: purchasesRes.data ?? [],
    optimizations: optimizationsRes.data ?? [],
    savedJobs: savedJobsRes.data ?? [],
    applications: applicationsRes.data ?? [],
    notifications: notificationsRes.data ?? [],
    analyses: analysesRes.data ?? [],
    optimizationVersions: optVersionsRes.data ?? [],
    optimizationEntitlements: optEntitlementsRes.data ?? [],
  };

  return <DashboardClient initial={initial} />;
}
