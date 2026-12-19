import type { Metadata } from "next";
import { LegalPageLayout } from "@/components/shared/LegalPageLayout";

export const metadata: Metadata = {
  title: "About CareerForge",
};

export default function AboutPage() {
  return (
    <LegalPageLayout eyebrow="About" title="About CareerForge">
      <p>
        <strong>CareerForge</strong> (<em>Build • Optimize • Get Hired</em>) is a
        student-built career platform designed to make clean, ATS-friendly resume
        tools and transparent job discovery affordable for students and freshers
        across India.
      </p>
      <p>
        Many career platforms push recurring subscriptions, visually cluttered
        two-column templates that break applicant tracking parsers, or inflated
        score promises. CareerForge focuses on practical fundamentals: single-column
        typography, selectable PDF and DOCX exports, honest student-approved
        suggestions, and direct links to original employer application pages.
      </p>
      <div>
        <h2 className="text-lg font-bold text-navy-900">Our Core Principles</h2>
        <ul className="mt-2 list-disc space-y-1.5 pl-5">
          <li>Affordable one-time pricing: ₹49 Resume Builder, ₹9 single optimization, ₹199 unlimited personal optimization.</li>
          <li>Zero fabrication: never invent skills, experience, achievements, or project results.</li>
          <li>No fake job listings or unauthorized scraping — permitted public feeds only.</li>
          <li>Privacy-first storage with row-level authorization and private signed URLs.</li>
        </ul>
      </div>
    </LegalPageLayout>
  );
}
