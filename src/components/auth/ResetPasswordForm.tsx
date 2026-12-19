"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { AlertCircle, CheckCircle2, KeyRound } from "lucide-react";
import { createSupabaseBrowserClient } from "@/lib/supabase/client";
import { isSupabaseClientConfigured } from "@/lib/supabase/config";
import { resetPasswordSchema } from "@/lib/auth/validation";
import { Container } from "@/components/ui/Container";
import { Card } from "@/components/ui/Card";
import { Button } from "@/components/ui/Button";
import { Field, TextInput } from "@/components/resume-builder/FormControls";
import { SupabaseSetupNotice } from "./SupabaseSetupNotice";

export function ResetPasswordForm() {
  const router = useRouter();
  const configured = isSupabaseClientConfigured();
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [done, setDone] = useState(false);
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    const parsed = resetPasswordSchema.safeParse({ password, confirmPassword });
    if (!parsed.success) {
      setError(parsed.error.issues[0]?.message ?? "Check your password.");
      return;
    }

    const supabase = createSupabaseBrowserClient();
    if (!supabase) {
      setError("Supabase is not configured on this server yet.");
      return;
    }

    setLoading(true);
    try {
      const { error: updErr } = await supabase.auth.updateUser({
        password: parsed.data.password,
      });
      if (updErr) {
        setError(
          "Your reset session is invalid or expired. Please request a new reset link."
        );
        return;
      }
      setDone(true);
      setTimeout(() => {
        router.push("/dashboard");
        router.refresh();
      }, 1200);
    } catch {
      setError("Unable to update password right now.");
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
              Account Security
            </p>
            <h1 className="mt-1.5 text-2xl font-bold text-navy-900">
              Set a new password
            </h1>
          </div>

          {!configured && <SupabaseSetupNotice compact />}

          {done ? (
            <div className="flex items-start gap-2.5 rounded-xl border border-emerald-200 bg-emerald-50 p-4 text-xs text-emerald-900">
              <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-emerald-600" />
              <span>Password updated. Redirecting to your dashboard...</span>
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
              <Field
                label="New Password"
                htmlFor="rp-pw"
                required
                hint="Min 8 characters with at least one letter and one number."
              >
                <TextInput
                  id="rp-pw"
                  type="password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                />
              </Field>
              <Field label="Confirm New Password" htmlFor="rp-cpw" required>
                <TextInput
                  id="rp-cpw"
                  type="password"
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                />
              </Field>
              <Button
                type="submit"
                variant="primary"
                size="md"
                className="w-full"
                disabled={!configured || loading}
              >
                <KeyRound className="h-4 w-4" />
                {loading ? "Updating..." : "Update Password"}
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
