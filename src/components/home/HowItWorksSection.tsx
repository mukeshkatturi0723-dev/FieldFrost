import { Container } from "@/components/ui/Container";
import { SectionHeading } from "@/components/ui/SectionHeading";
import { HOW_IT_WORKS_STEPS } from "@/lib/constants";

export function HowItWorksSection() {
  return (
    <section className="border-b border-slate-200/80 bg-slate-50 py-16 sm:py-24">
      <Container>
        <SectionHeading
          eyebrow="Simple Workflow"
          title="How CareerForge works"
          description="From a blank page to tailored, clean downloads and direct job applications — built to stay fast and straightforward for students."
        />

        <div className="mt-12 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {HOW_IT_WORKS_STEPS.map((item) => (
            <div
              key={item.step}
              className="relative rounded-2xl border border-slate-200 bg-white p-6 shadow-card"
            >
              <span className="inline-flex h-10 w-10 items-center justify-center rounded-xl bg-electric-50 font-display text-sm font-extrabold text-electric-700">
                {item.step}
              </span>
              <h3 className="mt-4 text-lg font-bold text-navy-900">
                {item.title}
              </h3>
              <p className="mt-2 text-sm leading-relaxed text-slate-600">
                {item.description}
              </p>
            </div>
          ))}
        </div>
      </Container>
    </section>
  );
}
