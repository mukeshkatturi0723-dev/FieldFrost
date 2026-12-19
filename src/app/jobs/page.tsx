import type { Metadata } from "next";
import { StageNoticePage } from "@/components/shared/StageNoticePage";

export const metadata: Metadata = {
  title: "Fresher Jobs in India",
};

export default function JobsPage() {
  return (
    <StageNoticePage
      stage="Scheduled for Stage 5"
      title="Fresher & Entry-Level Jobs Across India"
      description="Discover legitimate Graduate Engineer Trainee, Software Development, AI/ML, Data, Cloud, Cybersecurity, Testing, and non-tech entry-level opportunities."
      highlights={[
        "Permitted public feeds only: evaluating Greenhouse, Lever, Ashby, SmartRecruiters, Adzuna, and Remotive",
        "Zero unauthorized scraping and zero fabricated job listings",
        "Filters for role, company, location, work mode, salary, skills, batch, and deadline",
        "Direct 'Apply Now' links opening the original employer application page",
        "Saved jobs, recently viewed, application tracking, and suspicious listing reports",
      ]}
      primaryCta={{ label: "Explore Internships", href: "/internships" }}
      note="Because CareerForge never invents job listings, live opportunities will appear here once public-feed APIs are connected and verified in Stage 5."
    />
  );
}
