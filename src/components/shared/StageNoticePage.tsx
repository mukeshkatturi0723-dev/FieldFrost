import { ArrowLeft, ArrowRight, CheckCircle2, Clock } from "lucide-react";
import { Container } from "@/components/ui/Container";
import { Badge } from "@/components/ui/Badge";
import { Card } from "@/components/ui/Card";
import { ButtonLink } from "@/components/ui/Button";

interface StageNoticePageProps {
  stage: string;
  title: string;
  description: string;
  highlights: string[];
  primaryCta?: { label: string; href: string };
  note?: string;
}

export function StageNoticePage({
  stage,
  title,
  description,
  highlights,
  primaryCta,
  note,
}: StageNoticePageProps) {
  return (
    <section className="bg-slate-50 py-14 sm:py-20">
      <Container className="max-w-3xl">
        <Card className="p-7 sm:p-10">
          <div className="flex flex-wrap items-center gap-2.5">
            <Badge variant="blue">
              <Clock className="h-3.5 w-3.5" />
              {stage}
            </Badge>
            <Badge variant="neutral">Route Active</Badge>
          </div>

          <h1 className="mt-5 text-3xl font-bold tracking-tight text-navy-900 sm:text-4xl">
            {title}
          </h1>
          <p className="mt-4 text-base leading-relaxed text-slate-600">
            {description}
          </p>

          <div className="mt-8 rounded-2xl border border-slate-200 bg-slate-50 p-5 sm:p-6">
            <h2 className="text-sm font-bold uppercase tracking-wider text-navy-900">
              What this module includes
            </h2>
            <ul className="mt-4 space-y-2.5">
              {highlights.map((item) => (
                <li
                  key={item}
                  className="flex items-start gap-2.5 text-sm text-navy-800"
                >
                  <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-electric-600" />
                  <span>{item}</span>
                </li>
              ))}
            </ul>
          </div>

          {note && (
            <p className="mt-5 text-xs leading-relaxed text-slate-500">{note}</p>
          )}

          <div className="mt-8 flex flex-col gap-3 sm:flex-row">
            <ButtonLink href="/" variant="outline" size="md">
              <ArrowLeft className="h-4 w-4" />
              Back to Homepage
            </ButtonLink>
            {primaryCta && (
              <ButtonLink href={primaryCta.href} variant="primary" size="md">
                {primaryCta.label}
                <ArrowRight className="h-4 w-4" />
              </ButtonLink>
            )}
          </div>
        </Card>
      </Container>
    </section>
  );
}
