import type { ResumeTemplateId } from "@/types";

export interface TemplateSpec {
  id: ResumeTemplateId;
  name: string;
  tagline: string;
  fontFamily: "sans" | "serif";
  headerAlign: "left" | "center";
  accentHex: string; // Hex without leading '#'
  headingHex: string;
  textHex: string;
  mutedHex: string;
  borderHex: string;
  headerRuleStyle: "thin" | "thick-accent" | "double" | "solid-dark" | "none";
  sectionRuleStyle: "thin" | "accent" | "double" | "solid-dark" | "uppercase-subtle";
  sectionUppercase: boolean;
  // PDF A4 metrics (points: A4 = 595.28 x 841.89)
  marginPt: { top: number; right: number; bottom: number; left: number };
  nameSizePt: number;
  roleSizePt: number;
  sectionSizePt: number;
  bodySizePt: number;
  metaSizePt: number;
  lineHeight: number;
  sectionGapPt: number;
  entryGapPt: number;
}

export const TEMPLATE_SPECS: Record<ResumeTemplateId, TemplateSpec> = {
  minimal: {
    id: "minimal",
    name: "Minimal",
    tagline: "Crisp single-column layout with generous whitespace",
    fontFamily: "sans",
    headerAlign: "left",
    accentHex: "0B1F3A",
    headingHex: "0B1F3A",
    textHex: "1E293B",
    mutedHex: "475569",
    borderHex: "CBD5E1",
    headerRuleStyle: "thin",
    sectionRuleStyle: "thin",
    sectionUppercase: true,
    marginPt: { top: 44, right: 46, bottom: 44, left: 46 },
    nameSizePt: 20,
    roleSizePt: 10.5,
    sectionSizePt: 10,
    bodySizePt: 9.5,
    metaSizePt: 8.5,
    lineHeight: 1.38,
    sectionGapPt: 13,
    entryGapPt: 7,
  },
  modern: {
    id: "modern",
    name: "Modern",
    tagline: "Electric-blue & navy section hierarchy with bold headers",
    fontFamily: "sans",
    headerAlign: "left",
    accentHex: "2563EB",
    headingHex: "0B1F3A",
    textHex: "1E293B",
    mutedHex: "475569",
    borderHex: "2563EB",
    headerRuleStyle: "thick-accent",
    sectionRuleStyle: "accent",
    sectionUppercase: true,
    marginPt: { top: 40, right: 44, bottom: 40, left: 44 },
    nameSizePt: 22,
    roleSizePt: 11,
    sectionSizePt: 10,
    bodySizePt: 9.5,
    metaSizePt: 8.5,
    lineHeight: 1.36,
    sectionGapPt: 13,
    entryGapPt: 7,
  },
  professional: {
    id: "professional",
    name: "Professional",
    tagline: "Centered classic corporate format with solid dividers",
    fontFamily: "sans",
    headerAlign: "center",
    accentHex: "0B1F3A",
    headingHex: "0B1F3A",
    textHex: "111827",
    mutedHex: "374151",
    borderHex: "0B1F3A",
    headerRuleStyle: "solid-dark",
    sectionRuleStyle: "solid-dark",
    sectionUppercase: true,
    marginPt: { top: 40, right: 44, bottom: 40, left: 44 },
    nameSizePt: 20,
    roleSizePt: 10,
    sectionSizePt: 10,
    bodySizePt: 9.5,
    metaSizePt: 8.5,
    lineHeight: 1.34,
    sectionGapPt: 12,
    entryGapPt: 6.5,
  },
  compact: {
    id: "compact",
    name: "Compact",
    tagline: "Tighter spacing to fit projects & internships cleanly",
    fontFamily: "sans",
    headerAlign: "left",
    accentHex: "1E3A5F",
    headingHex: "0B1F3A",
    textHex: "1F2937",
    mutedHex: "4B5563",
    borderHex: "94A3B8",
    headerRuleStyle: "thin",
    sectionRuleStyle: "uppercase-subtle",
    sectionUppercase: true,
    marginPt: { top: 32, right: 34, bottom: 32, left: 34 },
    nameSizePt: 17.5,
    roleSizePt: 9.5,
    sectionSizePt: 9.2,
    bodySizePt: 8.75,
    metaSizePt: 8,
    lineHeight: 1.28,
    sectionGapPt: 9,
    entryGapPt: 4.5,
  },
  elegant: {
    id: "elegant",
    name: "Elegant",
    tagline: "Refined serif headings with understated double rules",
    fontFamily: "serif",
    headerAlign: "center",
    accentHex: "1E3A5F",
    headingHex: "0B1F3A",
    textHex: "1F2937",
    mutedHex: "4B5563",
    borderHex: "64748B",
    headerRuleStyle: "double",
    sectionRuleStyle: "double",
    sectionUppercase: false,
    marginPt: { top: 44, right: 48, bottom: 44, left: 48 },
    nameSizePt: 22,
    roleSizePt: 10.5,
    sectionSizePt: 11,
    bodySizePt: 9.5,
    metaSizePt: 8.5,
    lineHeight: 1.38,
    sectionGapPt: 13,
    entryGapPt: 7,
  },
};

export const TEMPLATE_LIST: TemplateSpec[] = [
  TEMPLATE_SPECS.minimal,
  TEMPLATE_SPECS.modern,
  TEMPLATE_SPECS.professional,
  TEMPLATE_SPECS.compact,
  TEMPLATE_SPECS.elegant,
];
