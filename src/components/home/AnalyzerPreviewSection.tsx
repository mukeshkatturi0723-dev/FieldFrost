import { ArrowRight, CheckSquare, FileSearch, ShieldAlert } from "lucide-react";
import { Container } from "@/components/ui/Container";
import { Badge } from "@/components/ui/Badge";
import { Card } from "@/components/ui/Card";
import { ButtonLink } from "@/components/ui/Button";
import { ANALYZER_CHECKS } from "@/lib/constants";

export function AnalyzerPreviewSection() {
  return (
    <section className="border-b border-slate-200/80 bg-slate-50 py-16 sm:py-24">
      <Container>
        <div className="grid grid-cols-1 items-center gap-10 lg:grid-cols-12">
          <div className="lg:col-span-5">
            <Badge variant="blue" className="mb-3">
              Free Basic Analysis
            </Badge>
            <h2 className="text-3xl font-bold tracking-tight text-navy-900 sm:text-4xl">
              Check resume clarity before you apply
            </h2>
            <p className="mt-4 text-base leading-relaxed text-slate-600">
              Upload your PDF or DOCX to inspect formatting hygiene, readability,
              missing sections, weak bullet wording, and public links — with
              actionable recommendations you control.
            </p>

            <div className="mt-6 flex items-start gap-3 rounded-xl border border-amber-200 bg-amber-50/80 p-4 text-xs leading-relaxed text-amber-900">
              <ShieldAlert className="mt-0.5 h-4 w-4 shrink-0 text-amber-700" />
              <span>
                <strong>Honest feedback policy:</strong> CareerForge never
                pretends an estimated checklist score is an employer&apos;s actual
                ATS score, and never adds unverified skills automatically.
              </span>
            </div>

            <div className="mt-7">
              <ButtonLink href="/analyzer" variant="primary" size="md">
                Open Free Resume Analyzer
                <ArrowRight className="h-4 w-4" />
              </ButtonLink>
            </div>
          </div>

          <div className="lg:col-span-7">
            <Card className="overflow-hidden">
              <div className="flex items-center justify-between border-b border-slate-200 bg-navy-900 px-5 py-3.5 text-white sm:px-6">
                <div className="flex items-center gap-2 text-sm font-semibold">
                  <FileSearch className="h-4 w-4 text-electric-400" />
                  <span>Resume Analyzer Checklist Preview</span>
                </div>
                <span className="rounded-full bg-white/10 px-2.5 py-0.5 text-[11px] font-medium text-slate-200">
                  Illustrative Preview
                </span>
              </div>

              <div className="divide-y divide-slate-100 p-2 sm:p-4">
                {ANALYZER_CHECKS.map((check) => (
                  <div
                    key={check.label}
                    className="flex flex-col justify-between gap-2 rounded-xl px-3.5 py-3 transition-colors hover:bg-slate-50 sm:flex-row sm:items-center"
                  >
                    <div className="flex items-center gap-3">
                      <CheckSquare className="h-4 w-4 shrink-0 text-electric-600" />
                      <span className="text-sm font-medium text-navy-900">
                        {check.label}
                      </span>
                    </div>
                    <Badge variant="neutral" className="w-fit shrink-0">
                      {check.category}
                    </Badge>
                  </div>
                ))}
              </div>
            </Card>
          </div>
        </div>
      </Container>
    </section>
  );
}
