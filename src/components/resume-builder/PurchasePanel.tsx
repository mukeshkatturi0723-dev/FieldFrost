"use client";

import { useState } from "react";
import {
  AlertCircle,
  CheckCircle2,
  Download,
  FileText,
  Lock,
  ShieldCheck,
  Unlock,
} from "lucide-react";
import type { ResumeTemplateId } from "@/types";
import type { ResumeData } from "@/types/resume";
import { Button } from "@/components/ui/Button";
import { Badge } from "@/components/ui/Badge";

export interface PaymentStatusState {
  loading: boolean;
  configured: boolean;
  mode: "test" | "live" | "unconfigured";
  priceInr: number;
  entitled: boolean;
  paidAt: string | null;
}

interface RazorpayCheckoutResponse {
  razorpay_order_id: string;
  razorpay_payment_id: string;
  razorpay_signature: string;
}

interface RazorpayOptions {
  key: string;
  amount: number;
  currency: string;
  name: string;
  description: string;
  order_id: string;
  prefill?: {
    name?: string;
    email?: string;
    contact?: string;
  };
  theme?: { color: string };
  handler: (response: RazorpayCheckoutResponse) => void;
  modal?: { ondismiss?: () => void };
}

declare global {
  interface Window {
    Razorpay?: new (options: RazorpayOptions) => { open: () => void };
  }
}

function loadRazorpayScript(): Promise<boolean> {
  return new Promise((resolve) => {
    if (typeof window === "undefined") return resolve(false);
    if (window.Razorpay) return resolve(true);
    const existing = document.querySelector<HTMLScriptElement>(
      'script[src="https://checkout.razorpay.com/v1/checkout.js"]'
    );
    if (existing) {
      existing.addEventListener("load", () => resolve(true));
      existing.addEventListener("error", () => resolve(false));
      return;
    }
    const script = document.createElement("script");
    script.src = "https://checkout.razorpay.com/v1/checkout.js";
    script.async = true;
    script.onload = () => resolve(true);
    script.onerror = () => resolve(false);
    document.body.appendChild(script);
  });
}

function triggerBlobDownload(blob: Blob, filename: string) {
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

function parseFilenameFromHeader(header: string | null, fallback: string): string {
  if (!header) return fallback;
  const match = header.match(/filename="([^"]+)"/i);
  return match?.[1] ?? fallback;
}

interface PurchasePanelProps {
  workspaceId: string;
  templateId: ResumeTemplateId;
  data: ResumeData;
  isValid: boolean;
  errorCount: number;
  paymentStatus: PaymentStatusState;
  onValidateAndRevealErrors: () => boolean;
  onPaymentVerified: () => Promise<void>;
}

export function PurchasePanel({
  workspaceId,
  templateId,
  data,
  isValid,
  errorCount,
  paymentStatus,
  onValidateAndRevealErrors,
  onPaymentVerified,
}: PurchasePanelProps) {
  const [busyAction, setBusyAction] = useState<string | null>(null);
  const [feedback, setFeedback] = useState<{
    type: "error" | "success" | "info";
    message: string;
  } | null>(null);

  const runExport = async (format: "pdf" | "docx", preview: boolean) => {
    setFeedback(null);
    if (!onValidateAndRevealErrors()) {
      setFeedback({
        type: "error",
        message: "Please complete all required fields highlighted above before exporting.",
      });
      return;
    }

    setBusyAction(preview ? "preview-pdf" : format);
    try {
      const res = await fetch("/api/resume/export", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          format,
          template: templateId,
          workspaceId,
          preview,
          data,
        }),
      });

      if (!res.ok) {
        const err = (await res.json().catch(() => ({}))) as { error?: string };
        setFeedback({
          type: "error",
          message: err.error ?? `Export failed (HTTP ${res.status}).`,
        });
        return;
      }

      const blob = await res.blob();
      const fallback = `careerforge-resume${preview ? "-preview-unpaid" : ""}.${format}`;
      const filename = parseFilenameFromHeader(
        res.headers.get("Content-Disposition"),
        fallback
      );
      triggerBlobDownload(blob, filename);
      setFeedback({
        type: "success",
        message: preview
          ? "Watermarked preview PDF downloaded (PREVIEW – UNPAID)."
          : `Clean ${format.toUpperCase()} resume downloaded successfully.`,
      });
    } catch {
      setFeedback({
        type: "error",
        message: "Network error while generating your document. Please try again.",
      });
    } finally {
      setBusyAction(null);
    }
  };

  const handleRazorpayCheckout = async () => {
    setFeedback(null);
    if (!onValidateAndRevealErrors()) {
      setFeedback({
        type: "error",
        message: "Complete required resume fields before proceeding to payment.",
      });
      return;
    }

    setBusyAction("checkout");
    try {
      const orderRes = await fetch("/api/payments/create-order", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ workspaceId }),
      });
      const orderData = (await orderRes.json().catch(() => ({}))) as {
        configured?: boolean;
        keyId?: string;
        orderId?: string;
        amount?: number;
        currency?: string;
        error?: string;
      };

      if (!orderRes.ok || !orderData.configured || !orderData.orderId || !orderData.keyId) {
        setFeedback({
          type: "info",
          message:
            orderData.error ??
            "Razorpay Test Mode credentials are not configured yet. Clean downloads stay locked until verified server-side payment.",
        });
        setBusyAction(null);
        return;
      }

      const loaded = await loadRazorpayScript();
      if (!loaded || !window.Razorpay) {
        setFeedback({
          type: "error",
          message: "Could not load Razorpay Checkout script. Check your connection.",
        });
        setBusyAction(null);
        return;
      }

      const rzp = new window.Razorpay({
        key: orderData.keyId,
        amount: orderData.amount ?? 4900,
        currency: orderData.currency ?? "INR",
        name: "CareerForge",
        description: "Resume Builder — One-Time Workspace Unlock",
        order_id: orderData.orderId,
        prefill: {
          name: data.fullName || undefined,
          email: data.email || undefined,
          contact: data.phone || undefined,
        },
        theme: { color: "#2563EB" },
        handler: async (response) => {
          try {
            const verifyRes = await fetch("/api/payments/verify", {
              method: "POST",
              headers: { "Content-Type": "application/json" },
              body: JSON.stringify({
                workspaceId,
                razorpay_order_id: response.razorpay_order_id,
                razorpay_payment_id: response.razorpay_payment_id,
                razorpay_signature: response.razorpay_signature,
              }),
            });
            const verifyData = (await verifyRes.json().catch(() => ({}))) as {
              verified?: boolean;
              error?: string;
            };
            if (!verifyRes.ok || !verifyData.verified) {
              setFeedback({
                type: "error",
                message:
                  verifyData.error ??
                  "Payment signature verification failed. Downloads remain locked.",
              });
              return;
            }
            await onPaymentVerified();
            setFeedback({
              type: "success",
              message:
                "Payment verified! Clean PDF and editable DOCX downloads are now unlocked for this resume workspace.",
            });
          } finally {
            setBusyAction(null);
          }
        },
        modal: {
          ondismiss: () => setBusyAction(null),
        },
      });
      rzp.open();
    } catch {
      setFeedback({
        type: "error",
        message: "Unable to initiate Razorpay checkout right now.",
      });
      setBusyAction(null);
    }
  };

  return (
    <div className="space-y-4 rounded-2xl border border-slate-200 bg-white p-5 shadow-card sm:p-6">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <h3 className="text-lg font-bold text-navy-900">
            Download & Unlock Resume Workspace
          </h3>
          <p className="mt-0.5 text-xs text-slate-600">
            Workspace ID:{" "}
            <code className="rounded bg-slate-100 px-1.5 py-0.5 font-mono text-[11px] text-navy-800">
              {workspaceId}
            </code>
          </p>
        </div>
        {paymentStatus.entitled ? (
          <Badge variant="success">
            <Unlock className="h-3.5 w-3.5" />
            Paid & Unlocked
          </Badge>
        ) : (
          <Badge variant="amber">
            <Lock className="h-3.5 w-3.5" />
            Unpaid Preview
          </Badge>
        )}
      </div>

      {/* Free watermarked PDF preview */}
      <div className="rounded-xl border border-slate-200 bg-slate-50 p-4">
        <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
          <div>
            <p className="text-sm font-semibold text-navy-900">
              Free Watermarked PDF Preview
            </p>
            <p className="text-xs text-slate-600">
              Inspect exact A4 formatting, page breaks, and selectable text with the{" "}
              <strong>PREVIEW – UNPAID</strong> watermark.
            </p>
          </div>
          <Button
            variant="outline"
            size="sm"
            disabled={busyAction !== null}
            onClick={() => runExport("pdf", true)}
          >
            <Download className="h-4 w-4" />
            {busyAction === "preview-pdf" ? "Generating..." : "Preview PDF (Watermarked)"}
          </Button>
        </div>
      </div>

      {/* Clean Downloads / ₹49 Purchase Gate */}
      {paymentStatus.entitled ? (
        <div className="rounded-xl border border-emerald-200 bg-emerald-50/70 p-4 space-y-3">
          <div className="flex items-start gap-2.5 text-xs text-emerald-900">
            <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-emerald-600" />
            <span>
              Your ₹49 one-time payment is verified for this resume workspace. Edit
              freely, switch between all 5 templates, and re-download updated PDF &
              DOCX versions anytime.
            </span>
          </div>
          <div className="flex flex-wrap gap-2.5">
            <Button
              variant="primary"
              size="md"
              disabled={busyAction !== null}
              onClick={() => runExport("pdf", false)}
            >
              <FileText className="h-4 w-4" />
              {busyAction === "pdf" ? "Generating PDF..." : "Download Clean PDF"}
            </Button>
            <Button
              variant="secondary"
              size="md"
              disabled={busyAction !== null}
              onClick={() => runExport("docx", false)}
            >
              <Download className="h-4 w-4" />
              {busyAction === "docx" ? "Generating DOCX..." : "Download Editable DOCX"}
            </Button>
          </div>
        </div>
      ) : (
        <div className="rounded-xl border-2 border-electric-200 bg-electric-50/50 p-4 sm:p-5 space-y-4">
          <div className="flex flex-col justify-between gap-2 sm:flex-row sm:items-baseline">
            <div>
              <p className="font-display text-lg font-bold text-navy-900">
                Unlock Clean PDF + Editable DOCX
              </p>
              <p className="text-xs text-slate-600">
                One-time payment covers this single personal resume workspace —
                unlimited edits, template switches, and updated downloads.
              </p>
            </div>
            <div className="shrink-0 text-left sm:text-right">
              <span className="font-display text-3xl font-extrabold text-navy-900">
                ₹{paymentStatus.priceInr}
              </span>
              <span className="block text-[11px] font-medium text-slate-500">
                one-time
              </span>
            </div>
          </div>

          <ul className="grid grid-cols-1 gap-1.5 text-xs text-navy-800 sm:grid-cols-2">
            {[
              "Watermark-free A4 selectable PDF",
              "Editable A4 Word (.docx) document",
              "Unlimited edits to this resume",
              "Switch across all 5 ATS templates free",
            ].map((item) => (
              <li key={item} className="flex items-center gap-1.5">
                <CheckCircle2 className="h-3.5 w-3.5 shrink-0 text-electric-600" />
                <span>{item}</span>
              </li>
            ))}
          </ul>

          {/* Locked clean export buttons showing clear status */}
          <div className="flex flex-wrap gap-2.5">
            <Button
              variant="primary"
              size="md"
              disabled={busyAction !== null || paymentStatus.loading}
              onClick={handleRazorpayCheckout}
            >
              <ShieldCheck className="h-4 w-4" />
              {busyAction === "checkout"
                ? "Opening Checkout..."
                : paymentStatus.configured
                ? `Pay ₹${paymentStatus.priceInr} (${paymentStatus.mode === "live" ? "Razorpay" : "Test Mode"})`
                : `Unlock Clean Downloads — ₹${paymentStatus.priceInr}`}
            </Button>

            <Button
              variant="outline"
              size="md"
              disabled={busyAction !== null}
              onClick={() => runExport("docx", false)}
              title="Clean DOCX downloads require verified ₹49 payment"
            >
              <Lock className="h-4 w-4 text-slate-400" />
              DOCX (Locked)
            </Button>
          </div>

          {!paymentStatus.loading && !paymentStatus.configured && (
            <div className="flex items-start gap-2.5 rounded-lg border border-amber-200 bg-amber-50 px-3.5 py-2.5 text-xs leading-relaxed text-amber-900">
              <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-amber-700" />
              <span>
                <strong>Razorpay Test Mode pending configuration:</strong> Payment
                keys are not set on this server yet (
                <code className="rounded bg-amber-100 px-1 py-0.5">
                  NEXT_PUBLIC_RAZORPAY_KEY_ID
                </code>{" "}
                &amp;{" "}
                <code className="rounded bg-amber-100 px-1 py-0.5">
                  RAZORPAY_KEY_SECRET
                </code>
                ). Clean PDF and DOCX downloads remain strictly locked until
                server-side payment verification is active.
              </span>
            </div>
          )}

          <p className="text-[11px] leading-relaxed text-slate-500">
            By paying, you agree to the Terms and Refund Policy: failed payments
            never unlock downloads, duplicate payments are refunded, and unlocked
            digital deliveries are non-refundable subject to applicable Indian law.
            Account persistence across devices will connect in Stage 3 (Supabase).
          </p>
        </div>
      )}

      {!isValid && errorCount > 0 && (
        <p className="text-xs font-medium text-red-600">
          {errorCount} required field{errorCount === 1 ? "" : "s"} still need
          attention before exporting.
        </p>
      )}

      {feedback && (
        <div
          role="status"
          className={`flex items-start gap-2.5 rounded-xl border px-3.5 py-2.5 text-xs leading-relaxed ${
            feedback.type === "error"
              ? "border-red-200 bg-red-50 text-red-800"
              : feedback.type === "success"
              ? "border-emerald-200 bg-emerald-50 text-emerald-800"
              : "border-blue-200 bg-blue-50 text-navy-900"
          }`}
        >
          {feedback.type === "error" ? (
            <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
          ) : (
            <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0" />
          )}
          <span>{feedback.message}</span>
        </div>
      )}
    </div>
  );
}
