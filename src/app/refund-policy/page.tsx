import type { Metadata } from "next";
import { LegalPageLayout } from "@/components/shared/LegalPageLayout";
import { BRAND } from "@/lib/constants";

export const metadata: Metadata = {
  title: "Refund Policy",
};

export default function RefundPolicyPage() {
  return (
    <LegalPageLayout
      eyebrow="Policies"
      title="Refund Policy"
      updatedAt="Stage 1 Baseline Draft — Subject to applicable Indian consumer law"
    >
      <p>
        We display all pricing and terms clearly before payment so there are no
        surprises. Services are activated only after server-side payment
        verification.
      </p>
      <ul className="list-disc space-y-2.5 pl-5">
        <li>
          <strong>Failed payments:</strong> If a payment fails or is not captured,
          no service is activated. Any amount debited by your bank or UPI app is
          typically reversed automatically by your payment provider.
        </li>
        <li>
          <strong>Duplicate payments:</strong> If you are charged more than once
          for the same order, the extra verified duplicate payment will be refunded
          to the original payment method.
        </li>
        <li>
          <strong>Resume Builder (₹49) & Completed Optimization:</strong> Once clean
          digital downloads or optimization delivery have been successfully
          unlocked, purchases are non-refundable, subject to applicable Indian
          consumer-protection laws.
        </li>
        <li>
          <strong>Modification requests before start:</strong> Eligible requests
          may be refunded if work has not yet started, subject to applicable terms.
        </li>
      </ul>
      <p>
        To report a billing issue or request a duplicate-payment review, email{" "}
        <a
          href={`mailto:${BRAND.supportEmail}`}
          className="text-electric-600 hover:underline"
        >
          {BRAND.supportEmail}
        </a>{" "}
        with your registered email and order ID.
      </p>
    </LegalPageLayout>
  );
}
