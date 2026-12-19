import type { Metadata } from "next";
import { OptimizeClient } from "@/components/optimize/OptimizeClient";

export const metadata: Metadata = {
  title: "Resume Optimization (₹9 / ₹199)",
  description:
    "Compare your resume with a job description and approve tailored improvements without fabricating experience.",
};

export default function OptimizePage() {
  return <OptimizeClient />;
}
