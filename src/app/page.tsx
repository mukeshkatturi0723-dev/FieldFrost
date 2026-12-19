import { HeroSection } from "@/components/home/HeroSection";
import { ServicesSection } from "@/components/home/ServicesSection";
import { AnalyzerPreviewSection } from "@/components/home/AnalyzerPreviewSection";
import { OpportunitiesPreviewSection } from "@/components/home/OpportunitiesPreviewSection";
import { HowItWorksSection } from "@/components/home/HowItWorksSection";
import { FaqSection } from "@/components/home/FaqSection";

export default function HomePage() {
  return (
    <>
      <HeroSection />
      <ServicesSection />
      <AnalyzerPreviewSection />
      <OpportunitiesPreviewSection />
      <HowItWorksSection />
      <FaqSection />
    </>
  );
}
