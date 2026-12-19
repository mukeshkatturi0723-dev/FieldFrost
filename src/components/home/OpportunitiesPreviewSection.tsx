import Link from "next/link";
import { ArrowRight, Briefcase, GraduationCap, ShieldCheck } from "lucide-react";
import { Container } from "@/components/ui/Container";
import { SectionHeading } from "@/components/ui/SectionHeading";
import { Card } from "@/components/ui/Card";
import { Badge } from "@/components/ui/Badge";
import { ButtonLink } from "@/components/ui/Button";
import {
  FRESHER_JOB_CATEGORIES,
  INTERNSHIP_CATEGORIES,
  PERMITTED_JOB_SOURCES,
} from "@/lib/constants";

export function OpportunitiesPreviewSection() {
  return (
    <section className="border-b border-slate-200/80 bg-white py-16 sm:py-24">
      <Container>
        <SectionHeading
          eyebrow="India-Wide Opportunities"
          title="Internships & fresher jobs from verified public feeds"
          description="Explore technology and non-technology tracks with direct employer application links. We integrate permitted public feeds only — zero scraping and zero fabricated listings."
        />

        {/* Latest Internships */}
        <div className="mt-14">
          <div className="flex flex-col justify-between gap-3 border-b border-slate-200 pb-4 sm:flex-row sm:items-center">
            <div className="flex items-center gap-2.5">
              <div className="inline-flex h-9 w-9 items-center justify-center rounded-lg bg-electric-50 text-electric-700">
                <GraduationCap className="h-5 w-5" />
              </div>
              <div>
                <h3 className="text-xl font-bold text-navy-900">
                  Latest Internships
                </h3>
                <p className="text-xs text-slate-500">
                  Category discovery — live public-feed sync activates in Stage 5
                </p>
              </div>
            </div>
            <Link
              href="/internships"
              className="inline-flex items-center gap-1.5 text-sm font-semibold text-electric-600 hover:text-electric-700"
            >
              Browse internship tracks
              <ArrowRight className="h-4 w-4" />
            </Link>
          </div>

          <div className="mt-6 grid grid-cols-1 gap-5 md:grid-cols-3">
            {INTERNSHIP_CATEGORIES.map((category) => (
              <Card key={category.title} hover className="flex flex-col p-6">
                <Badge variant="blue" className="w-fit">
                  {category.badge}
                </Badge>
                <h4 className="mt-4 text-lg font-bold text-navy-900">
                  {category.title}
                </h4>
                <p className="mt-2 text-sm leading-relaxed text-slate-600">
                  {category.description}
                </p>
                <div className="mt-4 flex flex-wrap gap-1.5">
                  {category.roles.map((role) => (
                    <span
                      key={role}
                      className="rounded-md bg-slate-100 px-2.5 py-1 text-xs font-medium text-navy-800"
                    >
                      {role}
                    </span>
                  ))}
                </div>
                <div className="mt-6 pt-2">
                  <Link
                    href={category.href}
                    className="inline-flex items-center gap-1.5 text-sm font-semibold text-electric-600 hover:text-electric-700"
                  >
                    Explore track
                    <ArrowRight className="h-3.5 w-3.5" />
                  </Link>
                </div>
              </Card>
            ))}
          </div>
        </div>

        {/* Latest Fresher Jobs */}
        <div className="mt-14">
          <div className="flex flex-col justify-between gap-3 border-b border-slate-200 pb-4 sm:flex-row sm:items-center">
            <div className="flex items-center gap-2.5">
              <div className="inline-flex h-9 w-9 items-center justify-center rounded-lg bg-navy-900 text-white">
                <Briefcase className="h-5 w-5" />
              </div>
              <div>
                <h3 className="text-xl font-bold text-navy-900">
                  Latest Fresher Jobs
                </h3>
                <p className="text-xs text-slate-500">
                  Graduate Engineer Trainee & entry-level roles across India
                </p>
              </div>
            </div>
            <Link
              href="/jobs"
              className="inline-flex items-center gap-1.5 text-sm font-semibold text-electric-600 hover:text-electric-700"
            >
              Browse fresher jobs
              <ArrowRight className="h-4 w-4" />
            </Link>
          </div>

          <div className="mt-6 grid grid-cols-1 gap-5 md:grid-cols-3">
            {FRESHER_JOB_CATEGORIES.map((category) => (
              <Card key={category.title} hover className="flex flex-col p-6">
                <Badge variant="neutral" className="w-fit">
                  {category.badge}
                </Badge>
                <h4 className="mt-4 text-lg font-bold text-navy-900">
                  {category.title}
                </h4>
                <p className="mt-2 text-sm leading-relaxed text-slate-600">
                  {category.description}
                </p>
                <div className="mt-4 flex flex-wrap gap-1.5">
                  {category.roles.map((role) => (
                    <span
                      key={role}
                      className="rounded-md bg-slate-100 px-2.5 py-1 text-xs font-medium text-navy-800"
                    >
                      {role}
                    </span>
                  ))}
                </div>
                <div className="mt-6 pt-2">
                  <Link
                    href={category.href}
                    className="inline-flex items-center gap-1.5 text-sm font-semibold text-electric-600 hover:text-electric-700"
                  >
                    Explore track
                    <ArrowRight className="h-3.5 w-3.5" />
                  </Link>
                </div>
              </Card>
            ))}
          </div>
        </div>

        {/* Source transparency strip */}
        <div className="mt-10 flex flex-col items-start justify-between gap-4 rounded-2xl border border-slate-200 bg-slate-50 px-5 py-4 sm:flex-row sm:items-center sm:px-6">
          <div className="flex items-start gap-3">
            <ShieldCheck className="mt-0.5 h-5 w-5 shrink-0 text-electric-600" />
            <div className="text-xs leading-relaxed text-slate-600">
              <strong className="text-navy-900">No fake listings policy:</strong>{" "}
              We only surface opportunities verified from legitimate public APIs
              and feeds being evaluated:{" "}
              <span className="font-medium text-navy-800">
                {PERMITTED_JOB_SOURCES.join(", ")}
              </span>
              .
            </div>
          </div>
          <ButtonLink href="/jobs" variant="outline" size="sm" className="shrink-0">
            View Opportunities Hub
          </ButtonLink>
        </div>
      </Container>
    </section>
  );
}
