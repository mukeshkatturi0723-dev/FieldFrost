import { unzipSync, strFromU8 } from "fflate";
import { extractText, getDocumentProxy } from "unpdf";
import type { ResumeData } from "@/types/resume";
import { normalizeResume } from "@/lib/resume/normalize";

export const MAX_UPLOAD_BYTES = 5 * 1024 * 1024; // 5 MB
export const MAX_EXTRACTED_CHARS = 25_000;

export type SupportedUploadKind = "pdf" | "docx";

const PDF_MAGIC = [0x25, 0x50, 0x44, 0x46, 0x2d]; // %PDF-
const ZIP_MAGIC = [0x50, 0x4b, 0x03, 0x04]; // PK\x03\x04

function startsWithBytes(bytes: Uint8Array, prefix: number[]): boolean {
  if (bytes.byteLength < prefix.length) return false;
  for (let i = 0; i < prefix.length; i++) {
    if (bytes[i] !== prefix[i]) return false;
  }
  return true;
}

export function sanitizeExtractedText(raw: string): string {
  return raw
    .replace(/\u0000/g, "")
    .replace(/[\x01-\x08\x0B\x0C\x0E-\x1F\x7F]/g, " ")
    .replace(/\r\n/g, "\n")
    .replace(/\r/g, "\n")
    .replace(/[ \t]{2,}/g, " ")
    .replace(/\n{3,}/g, "\n\n")
    .trim()
    .slice(0, MAX_EXTRACTED_CHARS);
}

/**
 * Strips common prompt-injection delimiters so untrusted resume/JD text
 * can never break out of data fences when sent to an AI provider.
 */
export function neutralizePromptText(raw: string): string {
  return sanitizeExtractedText(raw)
    .replace(/<\/?(?:system|assistant|user|instructions|prompt)[^>]*>/gi, "")
    .replace(/```/g, "'''");
}

export function detectUploadKind(
  filename: string,
  mimeType: string,
  bytes: Uint8Array
): SupportedUploadKind | null {
  const lower = filename.toLowerCase();
  const isPdfMime = mimeType === "application/pdf";
  const isDocxMime =
    mimeType ===
    "application/vnd.openxmlformats-officedocument.wordprocessingml.document";

  if ((lower.endsWith(".pdf") || isPdfMime) && startsWithBytes(bytes, PDF_MAGIC)) {
    return "pdf";
  }
  if ((lower.endsWith(".docx") || isDocxMime) && startsWithBytes(bytes, ZIP_MAGIC)) {
    return "docx";
  }
  return null;
}

export async function extractTextFromPdf(bytes: Uint8Array): Promise<string> {
  const pdf = await getDocumentProxy(bytes.slice());
  const { text } = await extractText(pdf, { mergePages: true });
  return sanitizeExtractedText(Array.isArray(text) ? text.join("\n") : text);
}

export function extractTextFromDocx(bytes: Uint8Array): string {
  const archive = unzipSync(bytes);
  const docXml = archive["word/document.xml"];
  if (!docXml) {
    throw new Error("Invalid DOCX file: missing word/document.xml.");
  }
  const xml = strFromU8(docXml);

  // Convert paragraph/break tags into newlines before stripping XML tags
  const withBreaks = xml
    .replace(/<w:br[^>]*\/>/g, "\n")
    .replace(/<w:tab[^>]*\/>/g, " ")
    .replace(/<\/w:p>/g, "\n")
    .replace(/<[^>]+>/g, "");

  const decoded = withBreaks
    .replace(/&amp;/g, "&")
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">")
    .replace(/&quot;/g, '"')
    .replace(/&apos;/g, "'")
    .replace(/&#(\d+);/g, (_m, code) => {
      const n = Number(code);
      return Number.isFinite(n) && n >= 32 && n <= 126 ? String.fromCharCode(n) : " ";
    });

  return sanitizeExtractedText(decoded);
}

export async function extractTextFromUpload(file: File): Promise<{
  kind: SupportedUploadKind;
  text: string;
  filename: string;
  sizeBytes: number;
}> {
  if (file.size <= 0) {
    throw new Error("The uploaded file is empty.");
  }
  if (file.size > MAX_UPLOAD_BYTES) {
    throw new Error("File exceeds the 5 MB upload limit.");
  }

  const buffer = await file.arrayBuffer();
  const bytes = new Uint8Array(buffer);
  const kind = detectUploadKind(file.name, file.type, bytes);
  if (!kind) {
    throw new Error(
      "Unsupported or invalid file. Please upload a valid PDF (.pdf) or Word (.docx) document."
    );
  }

  const text =
    kind === "pdf" ? await extractTextFromPdf(bytes) : extractTextFromDocx(bytes);

  if (text.trim().length < 20) {
    throw new Error(
      "Could not extract readable text from this file. Scanned image-only PDFs are not supported — upload a text-selectable PDF or DOCX."
    );
  }

  return {
    kind,
    text,
    filename: file.name.slice(0, 180),
    sizeBytes: file.size,
  };
}

export function resumeDataToPlainText(data: ResumeData): string {
  const normalized = normalizeResume(data);
  const lines: string[] = [];
  if (normalized.name) lines.push(normalized.name);
  if (normalized.targetRole) lines.push(normalized.targetRole);
  if (normalized.contactLine) lines.push(normalized.contactLine);
  if (normalized.linksLine) lines.push(normalized.linksLine);

  for (const section of normalized.sections) {
    lines.push(`\n${section.title.toUpperCase()}`);
    if (section.paragraphs) {
      for (const p of section.paragraphs) lines.push(p);
    }
    if (section.skillLines) {
      for (const sk of section.skillLines) lines.push(`${sk.label}: ${sk.value}`);
    }
    if (section.entries) {
      for (const entry of section.entries) {
        const header = [entry.heading, entry.dateRange].filter(Boolean).join(" | ");
        if (header) lines.push(header);
        if (entry.subheading) lines.push(entry.subheading);
        if (entry.meta) lines.push(entry.meta);
        if (entry.links) {
          lines.push(entry.links.map((l) => l.label).join(" | "));
        }
        for (const b of entry.bullets) lines.push(`- ${b}`);
      }
    }
  }

  return sanitizeExtractedText(lines.join("\n"));
}
