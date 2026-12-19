"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { AlertCircle, LogIn } from "lucide-react";
import { createSupabaseBrowserClient } from "@/lib/supabase/client";
import { isSupabaseClientConfigured, sanitizeRedirectPath } from "@/lib/supabase/config";
import { loginSchema } from "@/lib/auth/validation";
import { Container } from "@/components/ui/Container";
import { Card } from "@/components/ui/Card";
import { Button } from "@/components/ui/Button";
import { Field, TextInput } from "@/components/resume-builder/FormControls";
import { SupabaseSetupNotice } from "./SupabaseSetupNotice";

export function LoginForm({
  nextPath,
  initialError,
}: {
  nextPath?: string;
  initialError?: string;
}) {
  const router = useRouter();
  const configured = isSupabaseClientConfigured();
  const safeNext = sanitizeRedirectPath(nextPath);

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({});
  const [error, setError] = useState<string | null>(initialError ?? null);
  const [loading, setLoading] = useState(false);
  const [googleLoading, setGoogleLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    const parsed = loginSchema.safeParse({ email, password });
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
      const { error: signInErr } = await supabase.auth.signInWithPassword({
        email: parsed.data.email,
        password: parsed.data.password,
      });

      if (signInErr) {
        if (signInErr.message.toLowerCase().includes("email not confirmed")) {
          setError(
            "Please verify your email address using the confirmation link sent during registration before signing in."
          );
        } else {
          setError("Invalid email or password. Please try again.");
        }
        return;
      }

      router.push(safeNext);
      router.refresh();
    } catch {
      setError("Unable to sign in right now. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  const handleGoogleLogin = async () => {
    setError(null);
    const supabase = createSupabaseBrowserClient();
    if (!supabase) {
      setError("Supabase is not configured on this server yet.");
      return;
    }
    setGoogleLoading(true);
    try {
      const redirectTo = `${window.location.origin}/auth/callback?next=${encodeURIComponent(
        safeNext
      )}`;
      const { error: oauthErr } = await supabase.auth.signInWithOAuth({
        provider: "google",
        options: { redirectTo },
      });
      if (oauthErr) {
        setError(
          "Google sign-in could not be started. Ensure Google OAuth is enabled in your Supabase Auth settings."
        );
        setGoogleLoading(false);
      }
    } catch {
      setError("Unable to start Google sign-in.");
      setGoogleLoading(false);
    }
  };

  return (
    <section className="bg-slate-50 py-14 sm:py-20">
      <Container className="max-w-md">
        <Card className="p-7 sm:p-8 space-y-6">
          <div>
            <p className="text-xs font-semibold uppercase tracking-wider text-electric-700">
              Student Account
            </p>
            <h1 className="mt-1.5 text-2xl font-bold tracking-tight text-navy-900">
              Sign in to CareerForge
            </h1>
            <p className="mt-1.5 text-sm text-slate-600">
              Access your saved resumes, versions, payment history, and dashboard.
            </p>
          </div>

          {!configured && <SupabaseSetupNotice compact />}

          {error && (
            <div
              role="alert"
              className="flex items-start gap-2.5 rounded-xl border border-red-200 bg-red-50 px-3.5 py-2.5 text-xs leading-relaxed text-red-800"
            >
              <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
              <span>{error}</span>
            </div>
          )}

          <Button
            type="button"
            variant="outline"
            size="md"
            className="w-full"
            disabled={!configured || loading || googleLoading}
            onClick={handleGoogleLogin}
          >
            <svg className="h-4 w-4" viewBox="0 0 24 24" aria-hidden="true">
              <path
                fill="#4285F4"
                d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"
              />
              <path
                fill="#34A853"
                d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"
              />
              <path
                fill="#FBBC05"
                d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z"
              />
              <path
                fill="#EA4335"
                d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"
              />
            </svg>
            {googleLoading ? "Redirecting to Google..." : "Continue with Google"}
          </Button>

          <div className="relative flex items-center justify-center">
            <span className="w-full border-t border-slate-200" />
            <span className="bg-white px-3 text-[11px] font-medium uppercase tracking-wider text-slate-400">
              or
            </span>
            <span className="w-full border-t border-slate-200" />
          </div>

          <form onSubmit={handleSubmit} className="space-y-4" noValidate>
            <Field
              label="Email Address"
              htmlFor="login-email"
              required
              error={fieldErrors.email}
            >
              <TextInput
                id="login-email"
                type="email"
                autoComplete="email"
                value={email}
                error={Boolean(fieldErrors.email)}
                placeholder="you@college.edu"
                onChange={(e) => setEmail(e.target.value)}
              />
            </Field>

            <Field
              label="Password"
              htmlFor="login-password"
              required
              error={fieldErrors.password}
            >
              <TextInput
                id="login-password"
                type="password"
                autoComplete="current-password"
                value={password}
                error={Boolean(fieldErrors.password)}
                placeholder="Enter your password"
                onChange={(e) => setPassword(e.target.value)}
              />
            </Field>

            <div className="flex justify-end">
              <Link
                href="/forgot-password"
                className="text-xs font-semibold text-electric-600 hover:underline"
              >
                Forgot password?
              </Link>
            </div>

            <Button
              type="submit"
              variant="primary"
              size="md"
              className="w-full"
              disabled={!configured || loading || googleLoading}
            >
              <LogIn className="h-4 w-4" />
              {loading ? "Signing in..." : "Sign In"}
            </Button>
          </form>

          <p className="text-center text-xs text-slate-600">
            New to CareerForge?{" "}
            <Link
              href={`/register${safeNext !== "/dashboard" ? `?next=${encodeURIComponent(safeNext)}` : ""}`}
              className="font-semibold text-electric-600 hover:underline"
            >
              Create a student account
            </Link>
          </p>
        </Card>
      </Container>
    </section>
  );
}
