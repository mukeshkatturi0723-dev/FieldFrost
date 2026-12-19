import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import {
  RESUME_BUILDER_PRICE_PAISE,
  getRazorpayConfigStatus,
} from "@/lib/payments/razorpay";

const createOrderSchema = z.object({
  workspaceId: z.string().trim().min(4).max(80),
});

export async function POST(req: NextRequest) {
  const config = getRazorpayConfigStatus();
  if (!config.configured) {
    return NextResponse.json(
      {
        configured: false,
        mode: "unconfigured",
        error:
          "Razorpay Test Mode credentials are not configured on the server yet. Add NEXT_PUBLIC_RAZORPAY_KEY_ID and RAZORPAY_KEY_SECRET to .env.local to enable payment checkout.",
      },
      { status: 503 }
    );
  }

  let body: unknown;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON request body." }, { status: 400 });
  }

  const parsed = createOrderSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: "Valid workspaceId is required." },
      { status: 400 }
    );
  }

  const keyId = process.env.NEXT_PUBLIC_RAZORPAY_KEY_ID!.trim();
  const keySecret = process.env.RAZORPAY_KEY_SECRET!.trim();
  const authHeader = `Basic ${btoa(`${keyId}:${keySecret}`)}`;

  try {
    const rzpRes = await fetch("https://api.razorpay.com/v1/orders", {
      method: "POST",
      headers: {
        Authorization: authHeader,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        amount: RESUME_BUILDER_PRICE_PAISE,
        currency: "INR",
        receipt: `cf_rb_${parsed.data.workspaceId.slice(0, 20)}_${Date.now().toString(36)}`,
        notes: {
          service: "resume-builder",
          workspaceId: parsed.data.workspaceId,
        },
      }),
    });

    if (!rzpRes.ok) {
      return NextResponse.json(
        { error: "Failed to create Razorpay order. Verify your API credentials." },
        { status: 502 }
      );
    }

    const order = (await rzpRes.json()) as {
      id: string;
      amount: number;
      currency: string;
    };

    return NextResponse.json({
      configured: true,
      mode: config.mode,
      keyId: config.publicKeyId,
      orderId: order.id,
      amount: order.amount,
      currency: order.currency,
      workspaceId: parsed.data.workspaceId,
    });
  } catch {
    return NextResponse.json(
      { error: "Network error while contacting Razorpay order API." },
      { status: 502 }
    );
  }
}
