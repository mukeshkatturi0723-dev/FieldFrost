import type { Metadata } from "next";
import { StageNoticePage } from "@/components/shared/StageNoticePage";

export const metadata: Metadata = {
  title: "Admin Login",
  robots: { index: false, follow: false },
};

export default function AdminLoginPage() {
  return (
    <StageNoticePage
      stage="Scheduled for Stage 6"
      title="Administrator Access"
      description="Restricted portal for the single authorized CareerForge administrator. Protected by server-side role verification and PostgreSQL Row Level Security."
      highlights={[
        "No public admin registration",
        "Access restricted strictly to the configured ADMIN_ALLOWED_EMAIL",
        "Server-side role validation and audit-logged administrative actions",
        "Order reconciliation, refund tracking, job feed moderation & suspicious listing review",
      ]}
      note="Admin navigation is intentionally excluded from student menus and search indexing."
    />
  );
}
