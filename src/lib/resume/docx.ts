import {
  AlignmentType,
  BorderStyle,
  Document,
  ExternalHyperlink,
  HeadingLevel,
  Packer,
  Paragraph,
  TextRun,
} from "docx";
import type { ResumeTemplateId } from "@/types";
import type { ResumeData } from "@/types/resume";
import { normalizeResume } from "@/lib/resume/normalize";
import { TEMPLATE_SPECS } from "@/lib/resume/template-config";

// Exact ISO A4 dimensions in twips (1 mm ≈ 56.6929 twips)
const A4_WIDTH_TWIPS = 11906;
const A4_HEIGHT_TWIPS = 16838;

function ptToTwips(pt: number): number {
  return Math.round(pt * 20);
}

function ptToHalfPoints(pt: number): number {
  return Math.round(pt * 2);
}

export interface DocxGenerateOptions {
  watermarked?: boolean;
}

export async function generateResumeDocx(
  data: ResumeData,
  templateId: ResumeTemplateId,
  options: DocxGenerateOptions = {}
): Promise<Uint8Array> {
  const spec = TEMPLATE_SPECS[templateId];
  const watermarked = options.watermarked ?? true;
  const normalized = normalizeResume(data);

  const fontName = spec.fontFamily === "serif" ? "Georgia" : "Calibri";
  const alignment =
    spec.headerAlign === "center" ? AlignmentType.CENTER : AlignmentType.LEFT;

  const children: Paragraph[] = [];

  if (watermarked) {
    children.push(
      new Paragraph({
        alignment: AlignmentType.CENTER,
        spacing: { after: 120 },
        border: {
          bottom: { style: BorderStyle.SINGLE, size: 6, color: "DC2626" },
        },
        children: [
          new TextRun({
            text: "PREVIEW – UNPAID  |  Unlock clean downloads on CareerForge (₹49 one-time)",
            bold: true,
            size: ptToHalfPoints(8.5),
            color: "B91C1C",
            font: fontName,
          }),
        ],
      })
    );
  }

  // --- HEADER ---
  children.push(
    new Paragraph({
      heading: HeadingLevel.TITLE,
      alignment,
      spacing: { after: 40 },
      children: [
        new TextRun({
          text: normalized.name || "Your Full Name",
          bold: true,
          size: ptToHalfPoints(spec.nameSizePt),
          color: spec.headingHex,
          font: fontName,
        }),
      ],
    })
  );

  if (normalized.targetRole) {
    children.push(
      new Paragraph({
        alignment,
        spacing: { after: 40 },
        children: [
          new TextRun({
            text: normalized.targetRole,
            bold: spec.fontFamily === "sans",
            italics: spec.fontFamily === "serif",
            size: ptToHalfPoints(spec.roleSizePt),
            color: spec.id === "modern" ? spec.accentHex : spec.mutedHex,
            font: fontName,
          }),
        ],
      })
    );
  }

  if (normalized.contactLine) {
    children.push(
      new Paragraph({
        alignment,
        spacing: { after: 20 },
        children: [
          new TextRun({
            text: normalized.contactLine,
            size: ptToHalfPoints(spec.metaSizePt),
            color: spec.mutedHex,
            font: fontName,
          }),
        ],
      })
    );
  }

  // Header links with real clickable hyperlinks
  const headerBottomBorder =
    spec.headerRuleStyle === "thick-accent"
      ? { style: BorderStyle.SINGLE, size: 16, color: spec.accentHex }
      : spec.headerRuleStyle === "solid-dark"
      ? { style: BorderStyle.SINGLE, size: 12, color: spec.headingHex }
      : spec.headerRuleStyle === "double"
      ? { style: BorderStyle.DOUBLE, size: 8, color: spec.borderHex }
      : { style: BorderStyle.SINGLE, size: 6, color: spec.borderHex };

  const linkRuns: Array<TextRun | ExternalHyperlink> = [];
  normalized.linkItems.forEach((item, index) => {
    if (index > 0) {
      linkRuns.push(
        new TextRun({
          text: "  |  ",
          size: ptToHalfPoints(spec.metaSizePt),
          color: spec.mutedHex,
          font: fontName,
        })
      );
    }
    linkRuns.push(
      new ExternalHyperlink({
        link: item.url,
        children: [
          new TextRun({
            text: item.label,
            size: ptToHalfPoints(spec.metaSizePt),
            color: spec.accentHex,
            underline: {},
            font: fontName,
          }),
        ],
      })
    );
  });

  children.push(
    new Paragraph({
      alignment,
      spacing: { after: ptToTwips(spec.sectionGapPt * 0.6) },
      border: { bottom: headerBottomBorder },
      children: linkRuns.length > 0 ? linkRuns : [new TextRun({ text: "", size: 2 })],
    })
  );

  // --- SECTIONS (single-column, no tables, standard Heading2 hierarchy) ---
  const sectionBorder =
    spec.sectionRuleStyle === "accent"
      ? { style: BorderStyle.SINGLE, size: 8, color: spec.accentHex }
      : spec.sectionRuleStyle === "solid-dark"
      ? { style: BorderStyle.SINGLE, size: 8, color: spec.headingHex }
      : spec.sectionRuleStyle === "double"
      ? { style: BorderStyle.DOUBLE, size: 6, color: spec.borderHex }
      : { style: BorderStyle.SINGLE, size: 4, color: spec.borderHex };

  for (const section of normalized.sections) {
    const titleText = spec.sectionUppercase
      ? section.title.toUpperCase()
      : section.title;

    children.push(
      new Paragraph({
        heading: HeadingLevel.HEADING_2,
        keepNext: true,
        spacing: {
          before: ptToTwips(spec.sectionGapPt * 0.75),
          after: ptToTwips(4),
        },
        border: { bottom: sectionBorder },
        children: [
          new TextRun({
            text: titleText,
            bold: true,
            size: ptToHalfPoints(spec.sectionSizePt),
            color: spec.id === "modern" ? spec.accentHex : spec.headingHex,
            font: fontName,
          }),
        ],
      })
    );

    if (section.paragraphs) {
      for (const para of section.paragraphs) {
        children.push(
          new Paragraph({
            spacing: { after: ptToTwips(3), line: Math.round(spec.lineHeight * 240) },
            children: [
              new TextRun({
                text: para,
                size: ptToHalfPoints(spec.bodySizePt),
                color: spec.textHex,
                font: fontName,
              }),
            ],
          })
        );
      }
    }

    if (section.skillLines) {
      for (const sk of section.skillLines) {
        children.push(
          new Paragraph({
            spacing: { after: ptToTwips(2.5), line: Math.round(spec.lineHeight * 240) },
            children: [
              new TextRun({
                text: `${sk.label}: `,
                bold: true,
                size: ptToHalfPoints(spec.bodySizePt),
                color: spec.headingHex,
                font: fontName,
              }),
              new TextRun({
                text: sk.value,
                size: ptToHalfPoints(spec.bodySizePt),
                color: spec.textHex,
                font: fontName,
              }),
            ],
          })
        );
      }
    }

    if (section.entries) {
      for (let i = 0; i < section.entries.length; i++) {
        const entry = section.entries[i];
        if (!entry) continue;

        if (entry.heading) {
          const runs: TextRun[] = [
            new TextRun({
              text: entry.heading,
              bold: true,
              size: ptToHalfPoints(spec.bodySizePt + 0.3),
              color: spec.headingHex,
              font: fontName,
            }),
          ];
          if (entry.dateRange) {
            runs.push(
              new TextRun({
                text: `   (${entry.dateRange})`,
                size: ptToHalfPoints(spec.metaSizePt),
                color: spec.mutedHex,
                font: fontName,
              })
            );
          }
          children.push(
            new Paragraph({
              keepNext: Boolean(entry.subheading || entry.bullets.length > 0),
              spacing: {
                before: i > 0 ? ptToTwips(spec.entryGapPt) : 0,
                after: 20,
                line: Math.round(spec.lineHeight * 240),
              },
              children: runs,
            })
          );
        }

        if (entry.subheading) {
          children.push(
            new Paragraph({
              spacing: { after: 20 },
              children: [
                new TextRun({
                  text: entry.subheading,
                  italics: true,
                  size: ptToHalfPoints(spec.metaSizePt + 0.3),
                  color: spec.mutedHex,
                  font: fontName,
                }),
              ],
            })
          );
        }

        if (entry.meta) {
          children.push(
            new Paragraph({
              spacing: { after: 20 },
              children: [
                new TextRun({
                  text: entry.meta,
                  size: ptToHalfPoints(spec.metaSizePt),
                  color: spec.mutedHex,
                  font: fontName,
                }),
              ],
            })
          );
        }

        if (entry.links && entry.links.length > 0) {
          const entryLinkRuns: Array<TextRun | ExternalHyperlink> = [];
          entry.links.forEach((lk, li) => {
            if (li > 0) {
              entryLinkRuns.push(
                new TextRun({
                  text: "  |  ",
                  size: ptToHalfPoints(spec.metaSizePt),
                  color: spec.mutedHex,
                  font: fontName,
                })
              );
            }
            entryLinkRuns.push(
              new ExternalHyperlink({
                link: lk.url,
                children: [
                  new TextRun({
                    text: lk.label,
                    size: ptToHalfPoints(spec.metaSizePt),
                    color: spec.accentHex,
                    underline: {},
                    font: fontName,
                  }),
                ],
              })
            );
          });
          children.push(
            new Paragraph({
              spacing: { after: 20 },
              children: entryLinkRuns,
            })
          );
        }

        for (const bullet of entry.bullets) {
          children.push(
            new Paragraph({
              bullet: { level: 0 },
              spacing: { after: 20, line: Math.round(spec.lineHeight * 240) },
              children: [
                new TextRun({
                  text: bullet,
                  size: ptToHalfPoints(spec.bodySizePt),
                  color: spec.textHex,
                  font: fontName,
                }),
              ],
            })
          );
        }
      }
    }
  }

  const doc = new Document({
    creator: "CareerForge",
    title: `${normalized.name || "Resume"} - CareerForge`,
    description: "Single-column ATS-friendly resume generated by CareerForge",
    sections: [
      {
        properties: {
          page: {
            size: {
              width: A4_WIDTH_TWIPS,
              height: A4_HEIGHT_TWIPS,
            },
            margin: {
              top: ptToTwips(spec.marginPt.top),
              right: ptToTwips(spec.marginPt.right),
              bottom: ptToTwips(spec.marginPt.bottom),
              left: ptToTwips(spec.marginPt.left),
            },
          },
        },
        children,
      },
    ],
  });

  const buffer = await Packer.toBuffer(doc);
  return new Uint8Array(buffer);
}
