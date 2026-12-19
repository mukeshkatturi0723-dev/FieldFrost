import type { Metadata } from "next";
import { LegalPageLayout } from "@/components/shared/LegalPageLayout";
import { BRAND } from "@/lib/constants";

export const metadata: Metadata = {
  title: "Privacy Policy",
};

export default function PrivacyPolicyPage() {
  return (
    <LegalPageLayout
      eyebrow="Legal"
      title="Privacy Policy"
      updatedAt="Stage 1 Baseline Draft — Review with legal counsel before live launch"
    >
      <p>
        CareerForge respects student privacy and collects only the information
        needed to provide authentication, resume creation, job optimization,
        payment verification, and opportunity matching.
      </p>
      <div>
        <h2 className="text-lg font-bold text-navy-900">1. Data We Collect</h2>
        <p className="mt-1.5">
          Account profile details (name, email, college, degree, branch, graduation
          year), resume content you enter or upload, job descriptions you submit for
          optimization, saved opportunities, and payment transaction references
          (never card or UPI credentials).
        </p>
      </div>
      <div>
        <h2 className="text-lg font-bold text-navy-900">2. Private Storage & Security</h2>
        <p className="mt-1.5">
          Uploaded resumes and generated PDF/DOCX files are stored in private object
          storage buckets accessible only through authenticated, authorized signed
          URLs. Database access is restricted with Row Level Security (RLS).
        </p>
      </div>
      <div>
        <h2 className="text-lg font-bold text-navy-900">3. Payments & Third Parties</h2>
        <p className="mt-1.5">
          Payments are processed by Razorpay once merchant onboarding is live.
          Transactional emails are sent via Resend. CareerForge never sells student
          data to third parties or stores card/UPI secrets.
        </p>
      </div>
      <div>
        <h2 className="text-lg font-bold text-navy-900">4. Data Deletion</h2>
        <p className="mt-1.5">
          You may request deletion of your account and stored resume documents from
          Account Settings (Stage 3) or by emailing{" "}
          <a
            href={`mailto:${BRAND.supportEmail}`}
            className="text-electric-600 hover:underline"
          >
            {BRAND.supportEmail}
          </a>
          .
        </p>
      </div>
    </LegalPageLayout>
  );
}
