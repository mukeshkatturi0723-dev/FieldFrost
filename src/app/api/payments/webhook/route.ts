import { NextRequest, NextResponse } from "next/server";
import { hmacSha256Hex } from "@/lib/payments/razorpay";
import { createSupabaseAdminClient } from "@/lib/supabase/admin";

function constantTimeEquals(a: string, b: string): boolean {
  if (a.length !== b.length) return false;
  let diff = 0;
  for (let i = 0; i < a.length; i++) {
    diff |= a.charCodeAt(i) ^ b.charCodeAt(i);
  }
  return diff === 0;
}

export async function POST(req: NextRequest) {
  const secret = process.env.RAZORPAY_WEBHOOK_SECRET?.trim() ?? "";
  if (!secret || secret.includes("YOUR_RAZORPAY_WEBHOOK_SECRET")) {
    return NextResponse.json(
      { error: "Razorpay webhook secret is not configured." },
      { status: 503 }
    );
  }

  const signature = req.headers.get("x-razorpay-signature") ?? "";
  if (!signature) {
    return NextResponse.json({ error: "Missing webhook signature." }, { status: 400 });
  }

  const rawBody = await req.text();
  const expected = await hmacSha256Hex(secret, rawBody);
  if (!constantTimeEquals(expected.toLowerCase(), signature.toLowerCase())) {
    return NextResponse.json({ error: "Invalid webhook signature." }, { status: 400 });
  }

  let event: {
    event?: string;
    payload?: {
      payment?: {
        entity?: {
          id?: string;
          order_id?: string;
          status?: string;
        };
      };
    };
  };

  try {
    event = JSON.parse(rawBody);
  } catch {
    return NextResponse.json({ error: "Invalid webhook JSON." }, { status: 400 });
  }

  const orderId = event.payload?.payment?.entity?.order_id;
  const paymentId = event.payload?.payment?.entity?.id;
  const admin = createSupabaseAdminClient();

  if (admin && orderId) {
    if (event.event === "payment.captured") {
      await admin
        .from("resume_purchases")
        .update({ status: "verified", razorpay_payment_id: paymentId ?? null, paid_at: new Date().toISOString() })
        .eq("razorpay_order_id", orderId);
      await admin
        .from("optimization_entitlements")
        .update({ status: "verified", razorpay_payment_id: paymentId ?? null })
        .eq("razorpay_order_id", orderId);
    } else if (event.event === "payment.failed") {
      await admin
        .from("resume_purchases")
        .update({ status: "failed" })
        .eq("razorpay_order_id", orderId)
        .eq("status", "pending");
      await admin
        .from("optimization_entitlements")
        .update({ status: "failed" })
        .eq("razorpay_order_id", orderId)
        .eq("status", "pending");
    } else if (event.event === "refund.processed") {
      await admin
        .from("resume_purchases")
        .update({ status: "refunded" })
        .eq("razorpay_order_id", orderId);
      await admin
        .from("optimization_entitlements")
        .update({ status: "refunded" })
        .eq("razorpay_order_id", orderId);
    }
  }

  return NextResponse.json({ received: true });
}
