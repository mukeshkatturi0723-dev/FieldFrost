import { ArrowLeft } from "lucide-react";
import { Container } from "@/components/ui/Container";
import { Card } from "@/components/ui/Card";
import { ButtonLink } from "@/components/ui/Button";

interface LegalPageLayoutProps {
  eyebrow: string;
  title: string;
  updatedAt?: string;
  children: React.ReactNode;
}

export function LegalPageLayout({
  eyebrow,
  title,
  updatedAt,
  children,
}: LegalPageLayoutProps) {
  return (
    <section className="bg-slate-50 py-14 sm:py-20">
      <Container className="max-w-3xl">
        <Card className="p-7 sm:p-10">
          <p className="text-xs font-semibold uppercase tracking-wider text-electric-700">
            {eyebrow}
          </p>
          <h1 className="mt-2 text-3xl font-bold tracking-tight text-navy-900 sm:text-4xl">
            {title}
          </h1>
          {updatedAt && (
            <p className="mt-2 text-xs text-slate-500">Last updated: {updatedAt}</p>
          )}
          <div className="mt-8 space-y-6 text-sm leading-relaxed text-slate-700 sm:text-[15px]">
            {children}
          </div>
          <div className="mt-10 border-t border-slate-200 pt-6">
            <ButtonLink href="/" variant="outline" size="sm">
              <ArrowLeft className="h-4 w-4" />
              Back to Homepage
            </ButtonLink>
          </div>
        </Card>
      </Container>
    </section>
  );
}
