import Link from "next/link";
import { CareerForgeLogo } from "@/components/brand/CareerForgeLogo";
import { Container } from "@/components/ui/Container";
import { BRAND, FOOTER_LINKS } from "@/lib/constants";

export function SiteFooter() {
  const year = new Date().getFullYear();

  return (
    <footer className="border-t border-slate-200 bg-navy-950 text-slate-300">
      <Container className="py-12 lg:py-14">
        <div className="grid grid-cols-1 gap-10 md:grid-cols-12">
          <div className="md:col-span-5">
            <Link href="/" className="inline-block">
              <CareerForgeLogo variant="light" showTagline size="md" />
            </Link>
            <p className="mt-4 max-w-sm text-sm leading-relaxed text-slate-400">
              Affordable, honest career tools for Indian students and freshers.
              Single-column ATS-friendly resumes, transparent optimization pricing,
              and legitimate opportunity discovery.
            </p>
            <p className="mt-4 text-xs text-slate-400">
              Support:{" "}
              <a
                href={`mailto:${BRAND.supportEmail}`}
                className="text-slate-200 underline decoration-slate-600 underline-offset-4 hover:text-white"
              >
                {BRAND.supportEmail}
              </a>
            </p>
          </div>

          <div className="md:col-span-3">
            <h3 className="text-xs font-semibold uppercase tracking-wider text-slate-400">
              Platform
            </h3>
            <ul className="mt-4 space-y-2.5 text-sm">
              <li>
                <Link href="/resume-builder" className="hover:text-white transition-colors">
                  Resume Builder (₹49)
                </Link>
              </li>
              <li>
                <Link href="/optimize" className="hover:text-white transition-colors">
                  Resume Optimization (₹9 / ₹199)
                </Link>
              </li>
              <li>
                <Link href="/analyzer" className="hover:text-white transition-colors">
                  Free Resume Analyzer
                </Link>
              </li>
              <li>
                <Link href="/internships" className="hover:text-white transition-colors">
                  Internships
                </Link>
              </li>
              <li>
                <Link href="/jobs" className="hover:text-white transition-colors">
                  Fresher Jobs
                </Link>
              </li>
            </ul>
          </div>

          <div className="md:col-span-4">
            <h3 className="text-xs font-semibold uppercase tracking-wider text-slate-400">
              Company & Policies
            </h3>
            <ul className="mt-4 space-y-2.5 text-sm">
              {FOOTER_LINKS.map((link) => (
                <li key={link.href}>
                  <Link
                    href={link.href}
                    className="transition-colors hover:text-white"
                  >
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        </div>

        <div className="mt-10 flex flex-col items-start justify-between gap-3 border-t border-navy-800 pt-6 text-xs text-slate-400 sm:flex-row sm:items-center">
          <p>
            © {year} {BRAND.name}. Built for students across India.
          </p>
          <div className="flex items-center gap-4">
            <span>{BRAND.tagline}</span>
            <Link
              href="/admin/login"
              className="text-slate-500 transition-colors hover:text-slate-300"
            >
              Admin Login
            </Link>
          </div>
        </div>
      </Container>
    </footer>
  );
}
