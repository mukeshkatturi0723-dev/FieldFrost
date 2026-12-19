import type { Metadata } from "next";
import { LegalPageLayout } from "@/components/shared/LegalPageLayout";

export const metadata: Metadata = {
  title: "Terms and Conditions",
};

export default function TermsPage() {
  return (
    <LegalPageLayout
      eyebrow="Legal"
      title="Terms and Conditions"
      updatedAt="Stage 1 Baseline Draft — Review with legal counsel before live launch"
    >
      <div>
        <h2 className="text-lg font-bold text-navy-900">1. Service Scope</h2>
        <p className="mt-1.5">
          One ₹49 Resume Builder purchase covers one personal resume workspace with
          unlimited edits, template switching, and updated downloads for that
          resume. It may not be resold or used to generate resumes for multiple
          separate individuals.
        </p>
      </div>
      <div>
        <h2 className="text-lg font-bold text-navy-900">
          2. Resume Optimization & ₹199 Unlimited Plan
        </h2>
        <p className="mt-1.5">
          Single Job Optimization is ₹9 per job. The ₹199 one-time Unlimited Job
          Optimization plan applies strictly to one personal, non-transferable
          account, does not include the separate ₹49 Resume Builder purchase, and is
          subject to fair-use protections against automated abuse or commercial
          reselling. Free-tier AI quotas may occasionally cause queueing or
          temporary unavailability.
        </p>
      </div>
      <div>
        <h2 className="text-lg font-bold text-navy-900">
          3. Accuracy & No Guarantees
        </h2>
        <p className="mt-1.5">
          Students are responsible for verifying the accuracy of all resume facts
          before applying. CareerForge does not guarantee ATS scores, interview
          shortlists, or job offers.
        </p>
      </div>
      <div>
        <h2 className="text-lg font-bold text-navy-900">4. External Job Links</h2>
        <p className="mt-1.5">
          Job and internship links redirect to original employer application pages.
          Students should verify employer details independently before sharing
          sensitive personal information or paying any application fee.
        </p>
      </div>
    </LegalPageLayout>
  );
}
