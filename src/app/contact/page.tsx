import type { Metadata } from "next";
import { LegalPageLayout } from "@/components/shared/LegalPageLayout";
import { BRAND } from "@/lib/constants";

export const metadata: Metadata = {
  title: "Contact",
};

export default function ContactPage() {
  return (
    <LegalPageLayout eyebrow="Contact" title="Contact CareerForge">
      <p>
        Have a question about your resume workspace, payment verification, duplicate
        charge refund, name correction, or reporting a suspicious job listing? Reach
        out to us directly.
      </p>
      <div className="rounded-xl border border-slate-200 bg-slate-50 p-5">
        <p className="text-xs font-semibold uppercase tracking-wider text-slate-500">
          Support Email
        </p>
        <p className="mt-1 font-display text-lg font-bold text-navy-900">
          <a
            href={`mailto:${BRAND.supportEmail}`}
            className="text-electric-600 hover:underline"
          >
            {BRAND.supportEmail}
          </a>
        </p>
        <p className="mt-2 text-xs text-slate-600">
          Please include your registered email address and Razorpay order ID (if
          asking about a payment) so we can respond accurately.
        </p>
      </div>
      <p className="text-xs text-slate-500">
        Note: Configure your active support mailbox in{" "}
        <code className="rounded bg-slate-100 px-1.5 py-0.5 text-navy-800">
          NEXT_PUBLIC_SUPPORT_EMAIL
        </code>{" "}
        before live commercial launch.
      </p>
    </LegalPageLayout>
  );
}
