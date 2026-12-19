import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { isSafePublicJobUrl, stripHtmlToText } from "@/lib/payments/optimization";
import { sanitizeExtractedText } from "@/lib/documents/extract-text";
import { checkRateLimit, getClientKey } from "@/lib/security/rate-limit";

const urlSchema = z.object({
  url: z.string().trim().url("Enter a valid public job URL").max(500),
});

export async function POST(req: NextRequest) {
  const rl = checkRateLimit(`jd-url:${getClientKey(req.headers)}`, 10, 60_000);
  if (!rl.allowed) {
    return NextResponse.json(
      { error: "Too many URL extraction attempts. Please paste the job description instead." },
      { status: 429 }
    );
  }

  let body: unknown;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON body." }, { status: 400 });
  }

  const parsed = urlSchema.safeParse(body);
  if (!parsed.success || !isSafePublicJobUrl(parsed.data.url)) {
    return NextResponse.json(
      {
        error:
          "Only public HTTP/HTTPS job URLs are supported. Please paste the job description text directly.",
      },
      { status: 400 }
    );
  }

  try {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), 7000);
    const res = await fetch(parsed.data.url, {
      method: "GET",
      signal: controller.signal,
      headers: {
        "User-Agent": "CareerForge-JobTextExtractor/1.0",
        Accept: "text/html,text/plain",
      },
    });
    clearTimeout(timer);

    if (!res.ok) {
      return NextResponse.json(
        {
          error:
            "This site blocked automated reading. Please copy and paste the job description below.",
        },
        { status: 422 }
      );
    }

    const html = await res.text();
    const text = sanitizeExtractedText(stripHtmlToText(html.slice(0, 200_000)));
    if (text.length < 120) {
      return NextResponse.json(
        {
          error:
            "Could not extract enough job description text (the page may require JavaScript or login). Please paste the JD manually.",
        },
        { status: 422 }
      );
    }

    return NextResponse.json({ text: text.slice(0, 12_000) });
  } catch {
    return NextResponse.json(
      {
        error:
          "Could not reach that job URL. Please copy and paste the job description manually.",
      },
      { status: 422 }
    );
  }
}
