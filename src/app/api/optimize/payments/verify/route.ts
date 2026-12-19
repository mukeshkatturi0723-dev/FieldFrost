import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import {
  getRazorpayConfigStatus,
  verifyRazorpayPaymentSignature,
} from "@/lib/payments/razorpay";
import { OPTIMIZATION_PRICES } from "@/lib/payments/optimization";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import { createSupabaseAdminClient } from "@/lib/supabase/admin";
import { getSupabaseConfig } from "@/lib/supabase/config";
import { logAuditEvent } from "@/lib/supabase/audit";

const verifySchema = z.object({
  plan: z.enum(["single", "unlimited"]),
  razorpay_order_id: z.string().trim().min(4).max(120),
  razorpay_payment_id: z.string().trim().min(4).max(120),
  razorpay_signature: z.string().trim().min(10).max(200),
});

export async function POST(req: NextRequest) {
  if (!getRazorpayConfigStatus().configured) {
    return NextResponse.json({ error: "Payment gateway is not configured." }, { status: 503 });
  }
  if (!getSupabaseConfig().configured) {
    return NextResponse.json({ error: "Supabase is not configured." }, { status: 503 });
  }

  const supabase = await createSupabaseServerClient();
  const admin = createSupabaseAdminClient();
  const user = supabase ? (await supabase.auth.getUser()).data.user : null;
  if (!supabase || !admin || !user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  let body: unknown;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON body." }, { status: 400 });
  }

  const parsed = verifySchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: "Missing verification fields." }, { status: 400 });
  }

  const isValid = await verifyRazorpayPaymentSignature({
    orderId: parsed.data.razorpay_order_id,
    paymentId: parsed.data.razorpay_payment_id,
    signature: parsed.data.razorpay_signature,
  });

  if (!isValid) {
    return NextResponse.json(
      { error: "Payment signature verification failed." },
      { status: 400 }
    );
  }

  const price = OPTIMIZATION_PRICES[parsed.data.plan];
  const now = new Date().toISOString();

  // Idempotent entitlement grant via server-only service role
  const { error } = await admin.from("optimization_entitlements").upsert(
    {
      user_id: user.id,
      plan: parsed.data.plan,
      razorpay_order_id: parsed.data.razorpay_order_id,
      razorpay_payment_id: parsed.data.razorpay_payment_id,
      amount_paise: price.paise,
      currency: "INR",
      status: "verified",
      credits_remaining: parsed.data.plan === "single" ? 1 : null,
      granted_at: now,
    },
    { onConflict: "razorpay_order_id" }
  );

  if (error) {
    return NextResponse.json({ error: "Failed to record entitlement." }, { status: 500 });
  }

  await logAuditEvent(admin, {
    userId: user.id,
    eventType: "payment.verified",
    entityType: "optimization_entitlement",
    entityId: parsed.data.razorpay_order_id,
    metadata: { plan: parsed.data.plan, amount_paise: price.paise },
  });

  return NextResponse.json({ verified: true, plan: parsed.data.plan, grantedAt: now });
}
