"use client";

import type { ResumeTemplateId } from "@/types";
import type { ResumeData } from "@/types/resume";
import { normalizeResume } from "@/lib/resume/normalize";
import { TEMPLATE_SPECS } from "@/lib/resume/template-config";
import { cn } from "@/lib/utils";

interface ResumePreviewProps {
  data: ResumeData;
  templateId: ResumeTemplateId;
  watermarked: boolean;
}

export function ResumePreview({
  data,
  templateId,
  watermarked,
}: ResumePreviewProps) {
  const spec = TEMPLATE_SPECS[templateId];
  const normalized = normalizeResume(data);
  const isSerif = spec.fontFamily === "serif";
  const isCentered = spec.headerAlign === "center";

  const hasAnyContent =
    Boolean(normalized.name) ||
    Boolean(normalized.targetRole) ||
    Boolean(normalized.contactLine) ||
    normalized.sections.length > 0;

  const headerBorderClass =
    spec.headerRuleStyle === "thick-accent"
      ? "border-b-[3px] border-[#2563EB] pb-3"
      : spec.headerRuleStyle === "solid-dark"
      ? "border-b-2 border-[#0B1F3A] pb-2.5"
      : spec.headerRuleStyle === "double"
      ? "border-b-[3px] border-double border-[#64748B] pb-3"
      : "border-b border-[#CBD5E1] pb-2.5";

  const sectionBorderClass =
    spec.sectionRuleStyle === "accent"
      ? "border-b-[1.5px] border-[#2563EB]"
      : spec.sectionRuleStyle === "solid-dark"
      ? "border-b-[1.5px] border-[#0B1F3A]"
      : spec.sectionRuleStyle === "double"
      ? "border-b-[3px] border-double border-[#64748B]"
      : spec.sectionRuleStyle === "uppercase-subtle"
      ? "border-b border-[#94A3B8]"
      : "border-b border-[#CBD5E1]";

  const paddingClass =
    templateId === "compact"
      ? "px-6 py-6 sm:px-8 sm:py-7"
      : "px-7 py-8 sm:px-10 sm:py-10";

  const sectionSpacingClass = templateId === "compact" ? "mt-3.5" : "mt-5";
  const bodyTextClass = templateId === "compact" ? "text-[11.5px] leading-[1.35]" : "text-[12.5px] leading-[1.45]";
  const metaTextClass = templateId === "compact" ? "text-[10.5px]" : "text-[11px]";

  return (
    <div
      className={cn(
        "relative mx-auto w-full max-w-[794px] overflow-hidden rounded-xl border border-slate-300 bg-white shadow-card-hover",
        isSerif ? "font-serif" : "font-sans",
        watermarked && "select-none"
      )}
      style={{
        minHeight: "min(980px, 125vw)",
        color: `#${spec.textHex}`,
      }}
      data-template={templateId}
    >
      {/* Visible Unpaid Watermark Overlay */}
      {watermarked && (
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 z-20 flex flex-col justify-between overflow-hidden"
        >
          <div className="bg-red-50/90 px-4 py-1.5 text-center text-[10px] font-bold uppercase tracking-widest text-red-700 border-b border-red-200">
            PREVIEW – UNPAID &nbsp;|&nbsp; Unlock clean PDF & DOCX for ₹49 one-time
          </div>
          <div className="flex flex-1 flex-col items-center justify-around py-12">
            {[0, 1, 2].map((i) => (
              <span
                key={i}
                className="-rotate-24 whitespace-nowrap text-3xl font-extrabold tracking-[0.18em] text-red-600/18 sm:text-5xl"
              >
                PREVIEW – UNPAID
              </span>
            ))}
          </div>
          <div className="bg-red-50/90 px-4 py-1 text-center text-[10px] font-semibold tracking-wider text-red-700 border-t border-red-200">
            CareerForge Free Preview — Watermark removed after verified payment
          </div>
        </div>
      )}

      {/* Single-column ATS-friendly resume content (NO tables, NO icons, NO photos, NO bars) */}
      <article className={cn("relative z-10", paddingClass, watermarked && "pt-10 pb-10")}>
        {/* Header */}
        <header className={cn(headerBorderClass, isCentered ? "text-center" : "text-left")}>
          <h2
            className={cn(
              "font-bold tracking-tight",
              templateId === "compact"
                ? "text-[22px]"
                : templateId === "modern" || templateId === "elegant"
                ? "text-[27px]"
                : "text-[25px]"
            )}
            style={{ color: `#${spec.headingHex}` }}
          >
            {normalized.name || "Your Full Name"}
          </h2>

          {(normalized.targetRole || !hasAnyContent) && (
            <p
              className={cn(
                "mt-0.5 font-medium",
                templateId === "compact" ? "text-[12px]" : "text-[13.5px]",
                isSerif && "italic"
              )}
              style={{ color: `#${templateId === "modern" ? spec.accentHex : spec.mutedHex}` }}
            >
              {normalized.targetRole || "Target Role (e.g., Software Engineer — Fresher)"}
            </p>
          )}

          {normalized.contactLine && (
            <p className={cn("mt-1.5", metaTextClass)} style={{ color: `#${spec.mutedHex}` }}>
              {normalized.contactLine}
            </p>
          )}

          {normalized.linkItems.length > 0 && (
            <p
              className={cn(
                "mt-1 break-words",
                metaTextClass,
                isCentered ? "justify-center" : "justify-start"
              )}
              style={{ color: `#${spec.mutedHex}` }}
            >
              {normalized.linkItems.map((link, idx) => (
                <span key={link.url}>
                  {idx > 0 && <span className="mx-1.5">|</span>}
                  <a
                    href={link.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="underline decoration-slate-400 underline-offset-2"
                    style={{ color: `#${templateId === "modern" ? spec.accentHex : spec.mutedHex}` }}
                  >
                    {link.label}
                  </a>
                </span>
              ))}
            </p>
          )}
        </header>

        {/* Empty state guidance */}
        {!hasAnyContent && (
          <div className="mt-10 rounded-xl border border-dashed border-slate-300 bg-slate-50/80 p-6 text-center">
            <p className="text-sm font-semibold text-navy-900">
              Start typing in the form to see your live ATS-friendly resume
            </p>
            <p className="mt-1.5 text-xs text-slate-600">
              Single-column layout · Standard headings · Selectable text · No tables, photos, icons, or skill bars.
            </p>
          </div>
        )}

        {/* Sections */}
        {normalized.sections.map((section) => (
          <section key={section.key} className={sectionSpacingClass}>
            <h3
              className={cn(
                "pb-1 font-bold",
                sectionBorderClass,
                spec.sectionUppercase && "uppercase tracking-[0.06em]",
                templateId === "compact"
                  ? "text-[11.5px]"
                  : templateId === "elegant"
                  ? "text-[14px]"
                  : "text-[12.5px]"
              )}
              style={{
                color: `#${templateId === "modern" ? spec.accentHex : spec.headingHex}`,
              }}
            >
              {section.title}
            </h3>

            {section.paragraphs && (
              <div className={cn("mt-2 space-y-1.5", bodyTextClass)}>
                {section.paragraphs.map((p, i) => (
                  <p key={i} className="whitespace-pre-line">
                    {p}
                  </p>
                ))}
              </div>
            )}

            {section.skillLines && (
              <div className={cn("mt-2 space-y-1", bodyTextClass)}>
                {section.skillLines.map((sk) => (
                  <p key={sk.label}>
                    <span className="font-bold" style={{ color: `#${spec.headingHex}` }}>
                      {sk.label}:{" "}
                    </span>
                    <span>{sk.value}</span>
                  </p>
                ))}
              </div>
            )}

            {section.entries && (
              <div className={cn("mt-2", templateId === "compact" ? "space-y-2" : "space-y-3")}>
                {section.entries.map((entry, idx) => (
                  <div key={`${section.key}-${idx}`} className="break-inside-avoid">
                    {(entry.heading || entry.dateRange) && (
                      <div className="flex flex-wrap items-baseline justify-between gap-x-3 gap-y-0.5">
                        {entry.heading && (
                          <p
                            className={cn("font-bold", bodyTextClass)}
                            style={{ color: `#${spec.headingHex}` }}
                          >
                            {entry.heading}
                          </p>
                        )}
                        {entry.dateRange && (
                          <p
                            className={cn("shrink-0", metaTextClass)}
                            style={{ color: `#${spec.mutedHex}` }}
                          >
                            {entry.dateRange}
                          </p>
                        )}
                      </div>
                    )}

                    {entry.subheading && (
                      <p
                        className={cn("italic", metaTextClass)}
                        style={{ color: `#${spec.mutedHex}` }}
                      >
                        {entry.subheading}
                      </p>
                    )}

                    {entry.meta && (
                      <p className={metaTextClass} style={{ color: `#${spec.mutedHex}` }}>
                        {entry.meta}
                      </p>
                    )}

                    {entry.links && entry.links.length > 0 && (
                      <p className={cn("mt-0.5 break-words", metaTextClass)}>
                        {entry.links.map((lk, li) => (
                          <span key={lk.url}>
                            {li > 0 && <span className="mx-1.5">|</span>}
                            <a
                              href={lk.url}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="underline decoration-slate-400 underline-offset-2"
                              style={{
                                color: `#${templateId === "modern" ? spec.accentHex : spec.mutedHex}`,
                              }}
                            >
                              {lk.label}
                            </a>
                          </span>
                        ))}
                      </p>
                    )}

                    {entry.bullets.length > 0 && (
                      <ul className={cn("mt-1 list-disc space-y-0.5 pl-4", bodyTextClass)}>
                        {entry.bullets.map((bullet, bi) => (
                          <li key={bi}>{bullet}</li>
                        ))}
                      </ul>
                    )}
                  </div>
                ))}
              </div>
            )}
          </section>
        ))}
      </article>
    </div>
  );
}
