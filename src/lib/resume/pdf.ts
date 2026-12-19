import { PDFDocument, PDFPage, PDFFont, StandardFonts, degrees, rgb } from "pdf-lib";
import type { ResumeTemplateId } from "@/types";
import type { ResumeData } from "@/types/resume";
import { normalizeResume } from "@/lib/resume/normalize";
import { TEMPLATE_SPECS, type TemplateSpec } from "@/lib/resume/template-config";

// Exact ISO A4 dimensions in PDF points (210mm × 297mm)
export const A4_WIDTH_PT = 595.28;
export const A4_HEIGHT_PT = 841.89;

function hexToRgb(hex: string) {
  const clean = hex.replace("#", "");
  const num = parseInt(clean, 16);
  const r = ((num >> 16) & 255) / 255;
  const g = ((num >> 8) & 255) / 255;
  const b = (num & 255) / 255;
  return rgb(r, g, b);
}

/**
 * StandardFonts in pdf-lib use WinAnsi encoding.
 * Replace common Unicode characters with safe equivalents so generation never throws.
 */
export function sanitizePdfText(input: string): string {
  return input
    .replace(/[\u2018\u2019\u201A\u2032]/g, "'")
    .replace(/[\u201C\u201D\u201E\u2033]/g, '"')
    .replace(/[\u2013\u2014]/g, "-")
    .replace(/\u2026/g, "...")
    .replace(/\u2022|\u25E6|\u25AA/g, "-")
    .replace(/\u00B7/g, "|")
    .replace(/\u20B9/g, "INR ")
    .replace(/\u00A0/g, " ")
    .replace(/[^\x20-\x7E\xA1-\xFF]/g, "")
    .replace(/\s+/g, " ")
    .trim();
}

function wrapText(text: string, font: PDFFont, size: number, maxWidth: number): string[] {
  const safe = sanitizePdfText(text);
  if (!safe) return [];
  const words = safe.split(" ");
  const lines: string[] = [];
  let current = "";

  for (const word of words) {
    // Handle very long unbroken tokens (like URLs)
    if (font.widthOfTextAtSize(word, size) > maxWidth) {
      if (current) {
        lines.push(current);
        current = "";
      }
      let chunk = "";
      for (const ch of word) {
        if (font.widthOfTextAtSize(chunk + ch, size) <= maxWidth) {
          chunk += ch;
        } else {
          if (chunk) lines.push(chunk);
          chunk = ch;
        }
      }
      current = chunk;
      continue;
    }

    const candidate = current ? `${current} ${word}` : word;
    if (font.widthOfTextAtSize(candidate, size) <= maxWidth) {
      current = candidate;
    } else {
      if (current) lines.push(current);
      current = word;
    }
  }
  if (current) lines.push(current);
  return lines;
}

function drawWatermarkOnPage(page: PDFPage, fontBold: PDFFont) {
  const text = "PREVIEW - UNPAID";
  const fontSize = 36;
  const color = rgb(0.75, 0.16, 0.16);
  const positions = [
    { x: 95, y: 185 },
    { x: 95, y: 430 },
    { x: 95, y: 675 },
  ];
  for (const pos of positions) {
    page.drawText(text, {
      x: pos.x,
      y: pos.y,
      size: fontSize,
      font: fontBold,
      color,
      opacity: 0.16,
      rotate: degrees(32),
    });
  }
  // Small header notice
  page.drawText("PREVIEW - UNPAID  |  Unlock clean downloads on CareerForge (INR 49 one-time)", {
    x: 42,
    y: A4_HEIGHT_PT - 18,
    size: 7.5,
    font: fontBold,
    color: rgb(0.72, 0.15, 0.15),
    opacity: 0.72,
  });
}

export interface PdfGenerateOptions {
  watermarked?: boolean;
}

export async function generateResumePdf(
  data: ResumeData,
  templateId: ResumeTemplateId,
  options: PdfGenerateOptions = {}
): Promise<Uint8Array> {
  const spec: TemplateSpec = TEMPLATE_SPECS[templateId];
  const watermarked = options.watermarked ?? true;
  const normalized = normalizeResume(data);

  const doc = await PDFDocument.create();
  doc.setTitle(`${sanitizePdfText(normalized.name || "Resume")} - CareerForge Resume`);
  doc.setAuthor(sanitizePdfText(normalized.name || "CareerForge Student"));
  doc.setCreator("CareerForge (Build - Optimize - Get Hired)");
  doc.setSubject("ATS-Friendly Single-Column Resume");

  const fontRegular = await doc.embedFont(
    spec.fontFamily === "serif" ? StandardFonts.TimesRoman : StandardFonts.Helvetica
  );
  const fontBold = await doc.embedFont(
    spec.fontFamily === "serif" ? StandardFonts.TimesRomanBold : StandardFonts.HelveticaBold
  );
  const fontItalic = await doc.embedFont(
    spec.fontFamily === "serif" ? StandardFonts.TimesRomanItalic : StandardFonts.HelveticaOblique
  );

  const accentColor = hexToRgb(spec.accentHex);
  const headingColor = hexToRgb(spec.headingHex);
  const textColor = hexToRgb(spec.textHex);
  const mutedColor = hexToRgb(spec.mutedHex);
  const borderColor = hexToRgb(spec.borderHex);

  const contentWidth = A4_WIDTH_PT - spec.marginPt.left - spec.marginPt.right;
  const startY = A4_HEIGHT_PT - spec.marginPt.top;
  const minY = spec.marginPt.bottom;

  let page = doc.addPage([A4_WIDTH_PT, A4_HEIGHT_PT]);
  let y = startY;
  let hasDrawnContentOnPage = false;

  const ensureSpace = (neededPt: number) => {
    if (y - neededPt < minY && hasDrawnContentOnPage) {
      page = doc.addPage([A4_WIDTH_PT, A4_HEIGHT_PT]);
      y = startY;
      hasDrawnContentOnPage = false;
    }
  };

  const drawHorizontalRule = (
    thickness: number,
    color = borderColor,
    double = false
  ) => {
    page.drawLine({
      start: { x: spec.marginPt.left, y },
      end: { x: A4_WIDTH_PT - spec.marginPt.right, y },
      thickness,
      color,
    });
    if (double) {
      y -= 2.5;
      page.drawLine({
        start: { x: spec.marginPt.left, y },
        end: { x: A4_WIDTH_PT - spec.marginPt.right, y },
        thickness: Math.max(0.5, thickness * 0.6),
        color,
      });
    }
  };

  const drawLineText = (
    rawText: string,
    opts: {
      font: PDFFont;
      size: number;
      color: ReturnType<typeof rgb>;
      x?: number;
      align?: "left" | "center";
      lineGap?: number;
    }
  ) => {
    const safe = sanitizePdfText(rawText);
    if (!safe) return;
    const lineHeightPt = opts.size * spec.lineHeight + (opts.lineGap ?? 0);
    ensureSpace(lineHeightPt);
    let x = opts.x ?? spec.marginPt.left;
    if (opts.align === "center") {
      const w = opts.font.widthOfTextAtSize(safe, opts.size);
      x = Math.max(spec.marginPt.left, (A4_WIDTH_PT - w) / 2);
    }
    page.drawText(safe, {
      x,
      y: y - opts.size,
      size: opts.size,
      font: opts.font,
      color: opts.color,
    });
    y -= lineHeightPt;
    hasDrawnContentOnPage = true;
  };

  // --- HEADER ---
  const displayName = normalized.name || "Your Full Name";
  drawLineText(displayName, {
    font: fontBold,
    size: spec.nameSizePt,
    color: headingColor,
    align: spec.headerAlign,
    lineGap: 1,
  });

  if (normalized.targetRole) {
    drawLineText(normalized.targetRole, {
      font: spec.fontFamily === "serif" ? fontItalic : fontBold,
      size: spec.roleSizePt,
      color: spec.id === "modern" ? accentColor : mutedColor,
      align: spec.headerAlign,
      lineGap: 1,
    });
  }

  if (normalized.contactLine) {
    const contactLines = wrapText(normalized.contactLine, fontRegular, spec.metaSizePt, contentWidth);
    for (const line of contactLines) {
      drawLineText(line, {
        font: fontRegular,
        size: spec.metaSizePt,
        color: mutedColor,
        align: spec.headerAlign,
      });
    }
  }

  if (normalized.linksLine) {
    const linkLines = wrapText(normalized.linksLine, fontRegular, spec.metaSizePt, contentWidth);
    for (const line of linkLines) {
      drawLineText(line, {
        font: fontRegular,
        size: spec.metaSizePt,
        color: mutedColor,
        align: spec.headerAlign,
      });
    }
  }

  // Header divider
  y -= 4;
  if (spec.headerRuleStyle === "thick-accent") {
    drawHorizontalRule(2.2, accentColor, false);
    y -= 6;
  } else if (spec.headerRuleStyle === "solid-dark") {
    drawHorizontalRule(1.4, headingColor, false);
    y -= 5;
  } else if (spec.headerRuleStyle === "double") {
    drawHorizontalRule(1.0, borderColor, true);
    y -= 6;
  } else if (spec.headerRuleStyle === "thin") {
    drawHorizontalRule(0.75, borderColor, false);
    y -= 5;
  }

  // --- SECTIONS ---
  for (const section of normalized.sections) {
    // Keep section header together with at least ~42pt of first content to prevent orphans
    ensureSpace(spec.sectionSizePt * spec.lineHeight + 42);
    y -= spec.sectionGapPt * 0.65;

    const titleText = spec.sectionUppercase
      ? section.title.toUpperCase()
      : section.title;

    const headingLineH = spec.sectionSizePt * spec.lineHeight;
    page.drawText(sanitizePdfText(titleText), {
      x: spec.marginPt.left,
      y: y - spec.sectionSizePt,
      size: spec.sectionSizePt,
      font: fontBold,
      color: spec.id === "modern" ? accentColor : headingColor,
    });
    y -= headingLineH + 1;
    hasDrawnContentOnPage = true;

    if (spec.sectionRuleStyle === "accent") {
      drawHorizontalRule(1.1, accentColor, false);
      y -= 5;
    } else if (spec.sectionRuleStyle === "solid-dark") {
      drawHorizontalRule(0.9, headingColor, false);
      y -= 5;
    } else if (spec.sectionRuleStyle === "double") {
      drawHorizontalRule(0.7, borderColor, true);
      y -= 5;
    } else if (spec.sectionRuleStyle === "uppercase-subtle") {
      drawHorizontalRule(0.5, borderColor, false);
      y -= 3.5;
    } else {
      drawHorizontalRule(0.6, borderColor, false);
      y -= 5;
    }

    // Paragraphs
    if (section.paragraphs) {
      for (const para of section.paragraphs) {
        const lines = wrapText(para, fontRegular, spec.bodySizePt, contentWidth);
        for (const line of lines) {
          drawLineText(line, {
            font: fontRegular,
            size: spec.bodySizePt,
            color: textColor,
          });
        }
        y -= 2;
      }
    }

    // Skill / Profile lines
    if (section.skillLines) {
      for (const sk of section.skillLines) {
        const combined = `${sk.label}: ${sk.value}`;
        const lines = wrapText(combined, fontRegular, spec.bodySizePt, contentWidth);
        for (let i = 0; i < lines.length; i++) {
          const line = lines[i] ?? "";
          const lineH = spec.bodySizePt * spec.lineHeight;
          ensureSpace(lineH);
          const colonIdx = i === 0 ? line.indexOf(":") : -1;
          if (i === 0 && colonIdx > 0) {
            const labelPart = `${line.slice(0, colonIdx + 1)} `;
            const valPart = line.slice(colonIdx + 1).trim();
            page.drawText(labelPart, {
              x: spec.marginPt.left,
              y: y - spec.bodySizePt,
              size: spec.bodySizePt,
              font: fontBold,
              color: headingColor,
            });
            const labelW = fontBold.widthOfTextAtSize(labelPart, spec.bodySizePt);
            if (valPart) {
              page.drawText(valPart, {
                x: spec.marginPt.left + labelW,
                y: y - spec.bodySizePt,
                size: spec.bodySizePt,
                font: fontRegular,
                color: textColor,
              });
            }
          } else {
            page.drawText(line, {
              x: spec.marginPt.left,
              y: y - spec.bodySizePt,
              size: spec.bodySizePt,
              font: fontRegular,
              color: textColor,
            });
          }
          y -= lineH;
          hasDrawnContentOnPage = true;
        }
        y -= 1.5;
      }
    }

    // Entries
    if (section.entries) {
      for (let idx = 0; idx < section.entries.length; idx++) {
        const entry = section.entries[idx];
        if (!entry) continue;
        if (idx > 0) {
          y -= spec.entryGapPt;
        }

        // Prevent orphaned entry header
        if (entry.heading) {
          ensureSpace(spec.bodySizePt * spec.lineHeight * 2 + 4);
          const dateSafe = sanitizePdfText(entry.dateRange ?? "");
          const dateW = dateSafe
            ? fontRegular.widthOfTextAtSize(dateSafe, spec.metaSizePt)
            : 0;
          const availHeadingW = dateSafe ? contentWidth - dateW - 12 : contentWidth;
          const headingLines = wrapText(entry.heading, fontBold, spec.bodySizePt + 0.3, availHeadingW);

          for (let li = 0; li < headingLines.length; li++) {
            const hl = headingLines[li] ?? "";
            const lineH = (spec.bodySizePt + 0.3) * spec.lineHeight;
            ensureSpace(lineH);
            page.drawText(hl, {
              x: spec.marginPt.left,
              y: y - spec.bodySizePt,
              size: spec.bodySizePt + 0.3,
              font: fontBold,
              color: headingColor,
            });
            if (li === 0 && dateSafe) {
              page.drawText(dateSafe, {
                x: A4_WIDTH_PT - spec.marginPt.right - dateW,
                y: y - spec.bodySizePt,
                size: spec.metaSizePt,
                font: fontRegular,
                color: mutedColor,
              });
            }
            y -= lineH;
            hasDrawnContentOnPage = true;
          }
        }

        if (entry.subheading) {
          const subLines = wrapText(entry.subheading, fontItalic, spec.metaSizePt + 0.3, contentWidth);
          for (const sl of subLines) {
            drawLineText(sl, {
              font: fontItalic,
              size: spec.metaSizePt + 0.3,
              color: mutedColor,
            });
          }
        }

        if (entry.meta) {
          const metaLines = wrapText(entry.meta, fontRegular, spec.metaSizePt, contentWidth);
          for (const ml of metaLines) {
            drawLineText(ml, {
              font: fontRegular,
              size: spec.metaSizePt,
              color: mutedColor,
            });
          }
        }

        if (entry.links && entry.links.length > 0) {
          const linkText = entry.links.map((l) => l.label).join(" | ");
          const linkLines = wrapText(linkText, fontRegular, spec.metaSizePt, contentWidth);
          for (const ll of linkLines) {
            drawLineText(ll, {
              font: fontRegular,
              size: spec.metaSizePt,
              color: spec.id === "modern" ? accentColor : mutedColor,
            });
          }
        }

        if (entry.bullets.length > 0) {
          const bulletIndent = 11;
          const bulletWidth = contentWidth - bulletIndent;
          for (const bullet of entry.bullets) {
            const bLines = wrapText(bullet, fontRegular, spec.bodySizePt, bulletWidth);
            for (let bi = 0; bi < bLines.length; bi++) {
              const bl = bLines[bi] ?? "";
              const lineH = spec.bodySizePt * spec.lineHeight;
              ensureSpace(lineH);
              if (bi === 0) {
                page.drawText("-", {
                  x: spec.marginPt.left + 2,
                  y: y - spec.bodySizePt,
                  size: spec.bodySizePt,
                  font: fontBold,
                  color: mutedColor,
                });
              }
              page.drawText(bl, {
                x: spec.marginPt.left + bulletIndent,
                y: y - spec.bodySizePt,
                size: spec.bodySizePt,
                font: fontRegular,
                color: textColor,
              });
              y -= lineH;
              hasDrawnContentOnPage = true;
            }
          }
        }
      }
    }
  }

  // Watermark every page when unpaid
  if (watermarked) {
    for (const p of doc.getPages()) {
      drawWatermarkOnPage(p, fontBold);
    }
  }

  return doc.save();
}
