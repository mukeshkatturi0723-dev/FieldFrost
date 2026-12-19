"use client";

import { useState } from "react";
import Link from "next/link";
import { AlertCircle, CheckCircle2, UserPlus } from "lucide-react";
import { createSupabaseBrowserClient } from "@/lib/supabase/client";
import { isSupabaseClientConfigured, sanitizeRedirectPath } from "@/lib/supabase/config";
import { registerSchema } from "@/lib/auth/validation";
import { Container } from "@/components/ui/Container";
import { Card } from "@/components/ui/Card";
import { Button } from "@/components/ui/Button";
import { Field, TextInput } from "@/components/resume-builder/FormControls";
import { SupabaseSetupNotice } from "./SupabaseSetupNotice";

export function RegisterForm({ nextPath }: { nextPath?: string }) {
  const configured = isSupabaseClientConfigured();
  const safeNext = sanitizeRedirectPath(nextPath);

  const [form, setForm] = useState({
    fullName: "",
    email: "",
    password: "",
    confirmPassword: "",
    college: "",
    degree: "",
    branch: "",
    graduationYear: "",
  });
  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({});
  const [error, setError] = useState<string | null>(null);
  const [successEmail, setSuccessEmail] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  const update = (key: keyof typeof form, value: string) => {
    setForm((prev) => ({ ...prev, [key]: value }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    const parsed = registerSchema.safeParse(form);
    if (!parsed.success) {
      const errs: Record<string, string> = {};
      for (const issue of parsed.error.issues) {
        const key = String(issue.path[0] ?? "form");
        if (!errs[key]) errs[key] = issue.message;
      }
      setFieldErrors(errs);
      return;
    }
    setFieldErrors({});

    const supabase = createSupabaseBrowserClient();
    if (!supabase) {
      setError("Supabase is not configured on this server yet.");
      return;
    }

    setLoading(true);
    try {
      const emailRedirectTo = `${window.location.origin}/auth/callback?next=${encodeURIComponent(
        safeNext
      )}`;

      const { data, error: signUpErr } = await supabase.auth.signUp({
        email: parsed.data.email,
        password: parsed.data.password,
        options: {
          emailRedirectTo,
          data: {
            full_name: parsed.data.fullName,
            college: parsed.data.college,
            degree: parsed.data.degree,
            branch: parsed.data.branch,
            graduation_year: parsed.data.graduationYear,
          },
        },
      });

      if (signUpErr) {
        setError(signUpErr.message || "Could not create your account.");
        return;
      }

      if (data.user && data.user.identities && data.user.identities.length === 0) {
        setError("An account with this email already exists. Please sign in instead.");
        return;
      }

      setSuccessEmail(parsed.data.email);
    } catch {
      setError("Unable to register right now. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <section className="bg-slate-50 py-14 sm:py-20">
      <Container className="max-w-lg">
        <Card className="p-7 sm:p-8 space-y-6">
          <div>
            <p className="text-xs font-semibold uppercase tracking-wider text-electric-700">
              Create Student Account
            </p>
            <h1 className="mt-1.5 text-2xl font-bold tracking-tight text-navy-900">
              Register for CareerForge
            </h1>
            <p className="mt-1.5 text-sm text-slate-600">
              Save your resumes privately, keep version history, and track orders.
              No mobile OTP required.
            </p>
          </div>

          {!configured && <SupabaseSetupNotice compact />}

          {successEmail ? (
            <div className="space-y-4 rounded-xl border border-emerald-200 bg-emerald-50 p-5 text-sm text-emerald-900">
              <div className="flex items-start gap-2.5">
                <CheckCircle2 className="mt-0.5 h-5 w-5 shrink-0 text-emerald-600" />
                <div className="space-y-1.5">
                  <p className="font-semibold">Verify your email address</p>
                  <p className="text-xs leading-relaxed text-emerald-800">
                    We sent a verification link to <strong>{successEmail}</strong>.
                    Click the link in your inbox to activate your account and sign in.
                    (If you already have a resume draft in this browser, it will stay
                    safe and you can save it to your account after signing in.)
                  </p>
                </div>
              </div>
              <Link
                href="/login"
                className="inline-flex text-xs font-semibold text-emerald-800 underline underline-offset-4 hover:text-emerald-950"
              >
                Go to Login →
              </Link>
            </div>
          ) : (
            <>
              {error && (
                <div
                  role="alert"
                  className="flex items-start gap-2.5 rounded-xl border border-red-200 bg-red-50 px-3.5 py-2.5 text-xs leading-relaxed text-red-800"
                >
                  <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
                  <span>{error}</span>
                </div>
              )}

              <form onSubmit={handleSubmit} className="space-y-4" noValidate>
                <Field
                  label="Full Name"
                  htmlFor="reg-fullName"
                  required
                  error={fieldErrors.fullName}
                >
                  <TextInput
                    id="reg-fullName"
                    value={form.fullName}
                    error={Boolean(fieldErrors.fullName)}
                    placeholder="e.g., Priya Nair"
                    onChange={(e) => update("fullName", e.target.value)}
                  />
                </Field>

                <Field
                  label="Email Address"
                  htmlFor="reg-email"
                  required
                  error={fieldErrors.email}
                >
                  <TextInput
                    id="reg-email"
                    type="email"
                    autoComplete="email"
                    value={form.email}
                    error={Boolean(fieldErrors.email)}
                    placeholder="you@college.edu"
                    onChange={(e) => update("email", e.target.value)}
                  />
                </Field>

                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                  <Field
                    label="Password"
                    htmlFor="reg-password"
                    required
                    error={fieldErrors.password}
                    hint="Min 8 chars, letter + number."
                  >
                    <TextInput
                      id="reg-password"
                      type="password"
                      autoComplete="new-password"
                      value={form.password}
                      error={Boolean(fieldErrors.password)}
                      placeholder="••••••••"
                      onChange={(e) => update("password", e.target.value)}
                    />
                  </Field>
                  <Field
                    label="Confirm Password"
                    htmlFor="reg-confirm"
                    required
                    error={fieldErrors.confirmPassword}
                  >
                    <TextInput
                      id="reg-confirm"
                      type="password"
                      autoComplete="new-password"
                      value={form.confirmPassword}
                      error={Boolean(fieldErrors.confirmPassword)}
                      placeholder="••••••••"
                      onChange={(e) => update("confirmPassword", e.target.value)}
                    />
                  </Field>
                </div>

                <div className="border-t border-slate-100 pt-4 space-y-4">
                  <Field
                    label="College / University"
                    htmlFor="reg-college"
                    required
                    error={fieldErrors.college}
                  >
                    <TextInput
                      id="reg-college"
                      value={form.college}
                      error={Boolean(fieldErrors.college)}
                      placeholder="e.g., National Institute of Technology"
                      onChange={(e) => update("college", e.target.value)}
                    />
                  </Field>

                  <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
                    <Field
                      label="Degree"
                      htmlFor="reg-degree"
                      required
                      error={fieldErrors.degree}
                    >
                      <TextInput
                        id="reg-degree"
                        value={form.degree}
                        error={Boolean(fieldErrors.degree)}
                        placeholder="B.Tech"
                        onChange={(e) => update("degree", e.target.value)}
                      />
                    </Field>
                    <Field
                      label="Branch"
                      htmlFor="reg-branch"
                      required
                      error={fieldErrors.branch}
                    >
                      <TextInput
                        id="reg-branch"
                        value={form.branch}
                        error={Boolean(fieldErrors.branch)}
                        placeholder="CSE"
                        onChange={(e) => update("branch", e.target.value)}
                      />
                    </Field>
                    <Field
                      label="Graduation Year"
                      htmlFor="reg-grad"
                      required
                      error={fieldErrors.graduationYear}
                    >
                      <TextInput
                        id="reg-grad"
                        inputMode="numeric"
                        maxLength={4}
                        value={form.graduationYear}
                        error={Boolean(fieldErrors.graduationYear)}
                        placeholder="2026"
                        onChange={(e) => update("graduationYear", e.target.value)}
                      />
                    </Field>
                  </div>
                </div>

                <Button
                  type="submit"
                  variant="primary"
                  size="md"
                  className="w-full"
                  disabled={!configured || loading}
                >
                  <UserPlus className="h-4 w-4" />
                  {loading ? "Creating Account..." : "Create Student Account"}
                </Button>
              </form>
            </>
          )}

          <p className="text-center text-xs text-slate-600">
            Already registered?{" "}
            <Link
              href="/login"
              className="font-semibold text-electric-600 hover:underline"
            >
              Sign in
            </Link>
          </p>
          <p className="text-center text-[11px] text-slate-500">
            No public admin registration. All signups receive standard student access.
          </p>
        </Card>
      </Container>
    </section>
  );
}
