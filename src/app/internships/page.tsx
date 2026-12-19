import type { Metadata } from "next";
import { StageNoticePage } from "@/components/shared/StageNoticePage";

export const metadata: Metadata = {
  title: "Internships in India",
};

export default function InternshipsPage() {
  return (
    <StageNoticePage
      stage="Scheduled for Stage 5"
      title="Internships Across India"
      description="Verified student internship discovery across software engineering, AI/ML, GenAI, data analytics, design, business, finance, marketing, HR, and operations."
      highlights={[
        "Sourced exclusively through permitted public APIs and employer boards",
        "Clear eligibility, graduation batch, stipend, location, and work-mode metadata",
        "Transparent profile-based match estimates with skill-gap breakdowns",
        "Application reminders and expired listing removal",
      ]}
      primaryCta={{ label: "Explore Fresher Jobs", href: "/jobs" }}
      note="No mock or fabricated internship cards are displayed in Stage 1."
    />
  );
}
