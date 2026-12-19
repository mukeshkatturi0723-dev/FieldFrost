import { ArrowRight, Check, Layers, Sparkles, Zap } from "lucide-react";
import { Container } from "@/components/ui/Container";
import { SectionHeading } from "@/components/ui/SectionHeading";
import { Badge } from "@/components/ui/Badge";
import { Card } from "@/components/ui/Card";
import { ButtonLink } from "@/components/ui/Button";
import { RESUME_TEMPLATES, SERVICE_PLANS } from "@/lib/constants";
import { cn, formatINR } from "@/lib/utils";

const PLAN_ICONS = {
  "resume-builder": Layers,
  "single-optimization": Zap,
  "unlimited-optimization": Sparkles,
} as const;

export function ServicesSection() {
  return (
    <section
      id="services"
      className="scroll-mt-20 border-b border-slate-200/80 bg-white py-16 sm:py-24"
    >
      <Container>
        <SectionHeading
          eyebrow="Transparent Student Pricing"
          title="Resume services built to stay affordable"
          description="No hidden subscriptions. Start free, preview every template clearly, and pay only when you unlock clean downloads or job-specific optimizations."
        />

        <div className="mt-12 grid grid-cols-1 gap-6 lg:grid-cols-3 lg:items-stretch">
          {SERVICE_PLANS.map((plan) => {
            const Icon = PLAN_ICONS[plan.id];
            const isFeatured = Boolean(plan.featured);

            return (
              <Card
                key={plan.id}
                hover
                className={cn(
                  "flex flex-col p-6 sm:p-7",
                  isFeatured &&
                    "border-2 border-electric-600 ring-4 ring-electric-50"
                )}
              >
                <div className="flex items-start justify-between gap-3">
                  <div
                    className={cn(
                      "inline-flex h-11 w-11 items-center justify-center rounded-xl",
                      isFeatured
                        ? "bg-electric-600 text-white"
                        : "bg-slate-100 text-navy-900"
                    )}
                  >
                    <Icon className="h-5 w-5" />
                  </div>
                  {plan.badge && (
                    <Badge variant={isFeatured ? "blue" : "neutral"}>
                      {plan.badge}
                    </Badge>
                  )}
                </div>

                <h3 className="mt-5 text-xl font-bold text-navy-900">
                  {plan.name}
                </h3>

                <div className="mt-3 flex items-baseline gap-2">
                  <span className="font-display text-4xl font-extrabold tracking-tight text-navy-900">
                    {formatINR(plan.priceInr)}
                  </span>
                  <span className="text-sm font-medium text-slate-500">
                    {plan.billingLabel}
                  </span>
                </div>

                <p className="mt-3 text-sm leading-relaxed text-slate-600">
                  {plan.summary}
                </p>

                <ul className="mt-6 flex-1 space-y-3 border-t border-slate-100 pt-5">
                  {plan.features.map((feature) => (
                    <li
                      key={feature}
                      className="flex items-start gap-2.5 text-sm text-navy-800"
                    >
                      <Check className="mt-0.5 h-4 w-4 shrink-0 text-electric-600" />
                      <span>{feature}</span>
                    </li>
                  ))}
                </ul>

                <div className="mt-7">
                  <ButtonLink
                    href={plan.ctaHref}
                    variant={isFeatured ? "primary" : "secondary"}
                    size="md"
                    className="w-full"
                  >
                    {plan.ctaLabel}
                    <ArrowRight className="h-4 w-4" />
                  </ButtonLink>
                  <p className="mt-3 text-center text-xs leading-relaxed text-slate-500">
                    {plan.footnote}
                  </p>
                </div>
              </Card>
            );
          })}
        </div>

        {/* Five ATS-friendly template styles overview */}
        <div className="mt-14 rounded-2xl border border-slate-200 bg-slate-50/80 p-6 sm:p-8">
          <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
            <div>
              <p className="text-xs font-semibold uppercase tracking-wider text-electric-700">
                Included in the ₹49 Resume Builder
              </p>
              <h3 className="mt-1 text-xl font-bold text-navy-900">
                5 Classic, Single-Column ATS-Friendly Styles
              </h3>
            </div>
            <ButtonLink href="/resume-builder" variant="outline" size="sm">
              Preview All Styles
              <ArrowRight className="h-3.5 w-3.5" />
            </ButtonLink>
          </div>

          <div className="mt-6 grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-5">
            {RESUME_TEMPLATES.map((tpl) => (
              <div
                key={tpl.id}
                className="rounded-xl border border-slate-200 bg-white p-4"
              >
                <p className="font-display text-sm font-bold text-navy-900">
                  {tpl.name}
                </p>
                <p className="mt-1.5 text-xs leading-relaxed text-slate-600">
                  {tpl.description}
                </p>
              </div>
            ))}
          </div>
        </div>
      </Container>
    </section>
  );
}
