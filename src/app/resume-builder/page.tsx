import type { Metadata } from "next";
import { ResumeBuilderClient } from "@/components/resume-builder/ResumeBuilderClient";

export const metadata: Metadata = {
  title: "Resume Builder (₹49)",
  description:
    "Build a classic single-column ATS-friendly resume across 5 templates with free watermarked preview and clean PDF + DOCX downloads for ₹49 one-time.",
};

export default function ResumeBuilderPage() {
  return <ResumeBuilderClient />;
}
