"use client";

import { useState } from "react";
import Link from "next/link";
import { AlertCircle, CheckCircle2, Mail } from "lucide-react";
import { createSupabaseBrowserClient } from "@/lib/supabase/client";
import { isSupabaseClientConfigured } from "@/lib/supabase/config";
import { forgotPasswordSchema } from "@/lib/auth/validation";
import { Container } from "@/components/ui/Container";
import { Card } from "@/components/ui/Card";
import { Button } from "@/components/ui/Button";
import { Field, TextInput } from "@/components/resume-builder/FormControls";
import { SupabaseSetupNotice } from "./SupabaseSetupNotice";

export function ForgotPasswordForm() {
  const configured = isSupabaseClientConfigured();
  const [email, setEmail] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [sent, setSent] = useState(false);
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    const parsed = forgotPasswordSchema.safeParse({ email });
    if (!parsed.success) {
      setError(parsed.error.issues[0]?.message ?? "Enter a valid email address.");
      return;
    }

    const supabase = createSupabaseBrowserClient();
    if (!supabase) {
      setError("Supabase is not configured on this server yet.");
      return;
    }

    setLoading(true);
    try {
      const redirectTo = `${window.location.origin}/auth/callback?next=/reset-password`;
      const { error: resetErr } = await supabase.auth.resetPasswordForEmail(
        parsed.data.email,
        { redirectTo }
      );
      if (resetErr) {
        setError("Unable to send reset email. Please wait a moment and try again.");
        return;
      }
      setSent(true);
    } catch {
      setError("Network error while requesting password reset.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <section className="bg-slate-50 py-14 sm:py-20">
      <Container className="max-w-md">
        <Card className="p-7 sm:p-8 space-y-5">
          <div>
            <p className="text-xs font-semibold uppercase tracking-wider text-electric-700">
              Password Recovery
            </p>
            <h1 className="mt-1.5 text-2xl font-bold text-navy-900">
              Reset your password
            </h1>
            <p className="mt-1.5 text-sm text-slate-600">
              Enter your registered email to receive a password reset link.
            </p>
          </div>

          {!configured && <SupabaseSetupNotice compact />}

          {sent ? (
            <div className="flex items-start gap-2.5 rounded-xl border border-emerald-200 bg-emerald-50 p-4 text-xs leading-relaxed text-emerald-900">
              <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-emerald-600" />
              <span>
                If an account exists for <strong>{email}</strong>, a password
                reset link has been sent. Please check your inbox.
              </span>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="space-y-4" noValidate>
              {error && (
                <div
                  role="alert"
                  className="flex items-start gap-2.5 rounded-xl border border-red-200 bg-red-50 px-3.5 py-2.5 text-xs text-red-800"
                >
                  <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
                  <span>{error}</span>
                </div>
              )}
              <Field label="Email Address" htmlFor="fp-email" required>
                <TextInput
                  id="fp-email"
                  type="email"
                  value={email}
                  placeholder="you@college.edu"
                  onChange={(e) => setEmail(e.target.value)}
                />
              </Field>
              <Button
                type="submit"
                variant="primary"
                size="md"
                className="w-full"
                disabled={!configured || loading}
              >
                <Mail className="h-4 w-4" />
                {loading ? "Sending Link..." : "Send Reset Link"}
              </Button>
            </form>
          )}

          <p className="text-center text-xs text-slate-600">
            <Link href="/login" className="font-semibold text-electric-600 hover:underline">
              Back to Login
            </Link>
          </p>
        </Card>
      </Container>
    </section>
  );
}
