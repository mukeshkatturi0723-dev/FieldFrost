"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { Menu, X } from "lucide-react";
import { CareerForgeLogo } from "@/components/brand/CareerForgeLogo";
import { Container } from "@/components/ui/Container";
import { ButtonLink } from "@/components/ui/Button";
import { PRIMARY_NAV_LINKS } from "@/lib/constants";

export function SiteHeader() {
  const [mobileOpen, setMobileOpen] = useState(false);
  const [isAuthenticated, setIsAuthenticated] = useState(false);

  useEffect(() => {
    let active = true;
    fetch("/api/auth/me", { cache: "no-store" })
      .then((r) => (r.ok ? r.json() : null))
      .then((data: { authenticated?: boolean } | null) => {
        if (active && data) {
          setIsAuthenticated(Boolean(data.authenticated));
        }
      })
      .catch(() => {
        // Keep default signed-out navigation
      });
    return () => {
      active = false;
    };
  }, []);

  return (
    <header className="sticky top-0 z-50 border-b border-slate-200/80 bg-white/95 backdrop-blur supports-[backdrop-filter]:bg-white/85">
      <Container>
        <div className="flex h-16 items-center justify-between gap-4 sm:h-[70px]">
          <Link
            href="/"
            aria-label="CareerForge home"
            className="shrink-0 rounded-lg focus-visible:outline-2"
            onClick={() => setMobileOpen(false)}
          >
            <CareerForgeLogo showTagline size="md" />
          </Link>

          <nav
            aria-label="Primary navigation"
            className="hidden items-center gap-1 md:flex"
          >
            {PRIMARY_NAV_LINKS.map((item) => (
              <Link
                key={item.href}
                href={item.href}
                className="rounded-lg px-3.5 py-2 text-sm font-medium text-navy-800 transition-colors hover:bg-slate-100 hover:text-electric-600"
              >
                {item.label}
              </Link>
            ))}
          </nav>

          <div className="hidden items-center gap-2.5 md:flex">
            {isAuthenticated ? (
              <ButtonLink href="/dashboard" variant="primary" size="sm">
                Dashboard
              </ButtonLink>
            ) : (
              <>
                <ButtonLink href="/login" variant="ghost" size="sm">
                  Login
                </ButtonLink>
                <ButtonLink href="/register" variant="primary" size="sm">
                  Register
                </ButtonLink>
              </>
            )}
          </div>

          <button
            type="button"
            onClick={() => setMobileOpen((prev) => !prev)}
            className="inline-flex h-10 w-10 items-center justify-center rounded-lg border border-slate-200 text-navy-900 transition-colors hover:bg-slate-100 md:hidden"
            aria-label={mobileOpen ? "Close navigation menu" : "Open navigation menu"}
            aria-expanded={mobileOpen}
            aria-controls="mobile-nav-menu"
          >
            {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>
      </Container>

      {mobileOpen && (
        <div
          id="mobile-nav-menu"
          className="border-t border-slate-200 bg-white md:hidden"
        >
          <Container className="py-4">
            <nav aria-label="Mobile navigation" className="flex flex-col gap-1">
              {PRIMARY_NAV_LINKS.map((item) => (
                <Link
                  key={item.href}
                  href={item.href}
                  onClick={() => setMobileOpen(false)}
                  className="rounded-xl px-3.5 py-2.5 text-sm font-semibold text-navy-900 transition-colors hover:bg-slate-100 hover:text-electric-600"
                >
                  {item.label}
                </Link>
              ))}
              <Link
                href="/internships"
                onClick={() => setMobileOpen(false)}
                className="rounded-xl px-3.5 py-2.5 text-sm font-medium text-slate-700 transition-colors hover:bg-slate-100 hover:text-electric-600"
              >
                Internships
              </Link>
              <Link
                href="/analyzer"
                onClick={() => setMobileOpen(false)}
                className="rounded-xl px-3.5 py-2.5 text-sm font-medium text-slate-700 transition-colors hover:bg-slate-100 hover:text-electric-600"
              >
                Resume Analyzer
              </Link>
            </nav>

            <div className="mt-4 grid grid-cols-2 gap-2.5 border-t border-slate-100 pt-4">
              {isAuthenticated ? (
                <ButtonLink
                  href="/dashboard"
                  variant="primary"
                  size="sm"
                  className="col-span-2"
                  onClick={() => setMobileOpen(false)}
                >
                  Open Dashboard
                </ButtonLink>
              ) : (
                <>
                  <ButtonLink
                    href="/login"
                    variant="outline"
                    size="sm"
                    onClick={() => setMobileOpen(false)}
                  >
                    Login
                  </ButtonLink>
                  <ButtonLink
                    href="/register"
                    variant="primary"
                    size="sm"
                    onClick={() => setMobileOpen(false)}
                  >
                    Register
                  </ButtonLink>
                </>
              )}
            </div>
          </Container>
        </div>
      )}
    </header>
  );
}
