import { ArrowRight, CheckCircle2, FileText, ShieldCheck } from "lucide-react";
import { Container } from "@/components/ui/Container";
import { Badge } from "@/components/ui/Badge";
import { ButtonLink } from "@/components/ui/Button";
import { BRAND, HERO_TRUST_POINTS } from "@/lib/constants";

export function HeroSection() {
  return (
    <section className="relative overflow-hidden border-b border-slate-200/80 bg-gradient-to-b from-slate-50 via-white to-white">
      <div className="bg-grid-subtle pointer-events-none absolute inset-0 opacity-70" />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -top-24 right-0 h-80 w-80 rounded-full bg-electric-100/60 blur-3xl"
      />

      <Container className="relative py-14 sm:py-20 lg:py-24">
        <div className="grid grid-cols-1 items-center gap-12 lg:grid-cols-12 lg:gap-10">
          {/* Left column: primary message & CTAs */}
          <div className="lg:col-span-7">
            <Badge variant="blue" className="mb-5">
              <ShieldCheck className="h-3.5 w-3.5" />
              Built for Indian Students & Freshers
            </Badge>

            <h1 className="text-4xl font-extrabold tracking-tight text-navy-900 sm:text-5xl lg:text-[3.4rem] lg:leading-[1.08]">
              {BRAND.heroHeadline}
            </h1>

            <p className="mt-5 max-w-2xl text-base leading-relaxed text-slate-600 sm:text-lg">
              {BRAND.heroDescription}
            </p>

            <div className="mt-8 flex flex-col gap-3 sm:flex-row sm:items-center">
              <ButtonLink href="/resume-builder" variant="primary" size="lg">
                Build My Resume
                <ArrowRight className="h-4 w-4" />
              </ButtonLink>
              <ButtonLink href="/jobs" variant="outline" size="lg">
                Explore Jobs
              </ButtonLink>
            </div>

            <ul className="mt-8 grid grid-cols-1 gap-2.5 sm:flex sm:flex-wrap sm:gap-x-6 sm:gap-y-2.5">
              {HERO_TRUST_POINTS.map((point) => (
                <li
                  key={point}
                  className="inline-flex items-center gap-2 text-sm font-medium text-navy-800"
                >
                  <CheckCircle2 className="h-4 w-4 shrink-0 text-electric-600" />
                  <span>{point}</span>
                </li>
              ))}
            </ul>
          </div>

          {/* Right column: clean single-column ATS resume visual preview */}
          <div className="lg:col-span-5">
            <div className="relative mx-auto max-w-md">
              <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-card-hover sm:p-6">
                <div className="mb-4 flex items-center justify-between border-b border-slate-100 pb-3">
                  <div className="flex items-center gap-2 text-xs font-semibold text-navy-800">
                    <FileText className="h-4 w-4 text-electric-600" />
                    <span>Sample ATS Template Layout</span>
                  </div>
                  <span className="rounded-full bg-slate-100 px-2.5 py-0.5 text-[11px] font-semibold text-slate-600">
                    Single-Column
                  </span>
                </div>

                {/* Structural single-column ATS wireframe */}
                <div className="space-y-4 text-left">
                  <div className="border-b border-navy-900/15 pb-3">
                    <p className="font-display text-lg font-bold text-navy-900">
                      Your Full Name
                    </p>
                    <p className="mt-0.5 text-xs font-medium text-electric-700">
                      Target Role · Fresher / Entry-Level
                    </p>
                    <p className="mt-1 text-[11px] text-slate-500">
                      email@domain.com · +91 XXXXX XXXXX · LinkedIn · GitHub
                    </p>
                  </div>

                  <div>
                    <p className="text-[10px] font-bold uppercase tracking-wider text-navy-900">
                      Education
                    </p>
                    <div className="mt-1 space-y-1">
                      <div className="h-2.5 w-4/5 rounded bg-slate-200" />
                      <div className="h-2 w-3/5 rounded bg-slate-100" />
                    </div>
                  </div>

                  <div>
                    <p className="text-[10px] font-bold uppercase tracking-wider text-navy-900">
                      Technical Skills
                    </p>
                    <div className="mt-1.5 flex flex-wrap gap-1.5">
                      {["Languages", "Frameworks", "Databases", "Tools"].map(
                        (item) => (
                          <span
                            key={item}
                            className="rounded border border-slate-200 bg-slate-50 px-2 py-0.5 text-[10px] font-medium text-slate-700"
                          >
                            {item}
                          </span>
                        )
                      )}
                    </div>
                  </div>

                  <div>
                    <p className="text-[10px] font-bold uppercase tracking-wider text-navy-900">
                      Projects
                    </p>
                    <div className="mt-1 space-y-1.5">
                      <div className="h-2.5 w-3/4 rounded bg-slate-200" />
                      <div className="h-2 w-full rounded bg-slate-100" />
                      <div className="h-2 w-5/6 rounded bg-slate-100" />
                    </div>
                  </div>

                  <div>
                    <p className="text-[10px] font-bold uppercase tracking-wider text-navy-900">
                      Certifications & Achievements
                    </p>
                    <div className="mt-1 space-y-1">
                      <div className="h-2 w-2/3 rounded bg-slate-100" />
                      <div className="h-2 w-1/2 rounded bg-slate-100" />
                    </div>
                  </div>
                </div>

                <div className="mt-5 flex items-center justify-between rounded-xl border border-electric-100 bg-electric-50/70 px-3.5 py-2.5">
                  <span className="text-xs font-medium text-navy-800">
                    No tables · No icons · Selectable PDF & DOCX
                  </span>
                  <span className="text-xs font-bold text-electric-700">₹49</span>
                </div>
              </div>

              <div className="mt-3 flex items-center justify-center gap-2 text-xs text-slate-500">
                <span>Free live preview before you pay</span>
                <span aria-hidden="true">•</span>
                <span>Watermark removed after purchase</span>
              </div>
            </div>
          </div>
        </div>
      </Container>
    </section>
  );
}
