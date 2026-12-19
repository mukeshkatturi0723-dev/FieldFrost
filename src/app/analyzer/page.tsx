import type { Metadata } from "next";
import { AnalyzerClient } from "@/components/analyzer/AnalyzerClient";

export const metadata: Metadata = {
  title: "Free Resume Analyzer",
  description:
    "Upload a PDF or DOCX resume to check completeness, readability, weak bullets, grammar cues, and ATS hygiene.",
};

export default function AnalyzerPage() {
  return <AnalyzerClient />;
}
