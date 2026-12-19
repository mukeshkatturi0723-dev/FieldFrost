import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import {
  ENTITLEMENT_COOKIE_NAME,
  RESUME_BUILDER_PRICE_PAISE,
  getRazorpayConfigStatus,
  signEntitlementToken,
  verifyRazorpayPaymentSignature,
} from "@/lib/payments/razorpay";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import { createSupabaseAdminClient } from "@/lib/supabase/admin";
import { getSupabaseConfig } from "@/lib/supabase/config";
import { logAuditEvent } from "@/lib/supabase/audit";

const verifySchema = z.object({
  workspaceId: z.string().trim().min(4).max(80),
  razorpay_order_id: z.string().trim().min(4).max(120),
  razorpay_payment_id: z.string().trim().min(4).max(120),
  razorpay_signature: z.string().trim().min(10).max(200),
});

export async function POST(req: NextRequest) {
  const config = getRazorpayConfigStatus();
  if (!config.configured) {
    return NextResponse.json(
      { error: "Payment gateway is not configured." },
      { status: 503 }
    );
  }

  let body: unknown;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON request body." }, { status: 400 });
  }

  const parsed = verifySchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: "Missing required Razorpay verification fields." },
      { status: 400 }
    );
  }

  const isValid = await verifyRazorpayPaymentSignature({
    orderId: parsed.data.razorpay_order_id,
    paymentId: parsed.data.razorpay_payment_id,
    signature: parsed.data.razorpay_signature,
  });

  if (!isValid) {
    return NextResponse.json(
      { error: "Payment signature verification failed. Downloads remain locked." },
      { status: 400 }
    );
  }

  const paidAt = new Date().toISOString();

  // Persist verified purchase idempotently in Supabase using server-only service role
  if (getSupabaseConfig().configured) {
    const supabase = await createSupabaseServerClient();
    const admin = createSupabaseAdminClient();
    if (supabase && admin) {
      const {
        data: { user },
      } = await supabase.auth.getUser();
      if (user) {
        const { data: resumeRow } = await admin
          .from("resumes")
          .select("id")
          .eq("user_id", user.id)
          .eq("workspace_id", parsed.data.workspaceId)
          .maybeSingle();

        await admin.from("resume_purchases").upsert(
          {
            user_id: user.id,
            resume_id: resumeRow?.id ?? null,
            workspace_id: parsed.data.workspaceId,
            razorpay_order_id: parsed.data.razorpay_order_id,
            razorpay_payment_id: parsed.data.razorpay_payment_id,
            amount_paise: RESUME_BUILDER_PRICE_PAISE,
            currency: "INR",
            status: "verified",
            paid_at: paidAt,
          },
          { onConflict: "razorpay_order_id" }
        );

        await logAuditEvent(admin, {
          userId: user.id,
          eventType: "payment.verified",
          entityType: "resume_purchase",
          entityId: parsed.data.razorpay_order_id,
          metadata: {
            workspace_id: parsed.data.workspaceId,
            amount_paise: RESUME_BUILDER_PRICE_PAISE,
          },
        });
      }
    }
  }

  const token = await signEntitlementToken({
    workspaceId: parsed.data.workspaceId,
    orderId: parsed.data.razorpay_order_id,
    paymentId: parsed.data.razorpay_payment_id,
    paidAt,
  });

  if (!token) {
    return NextResponse.json(
      { error: "Server entitlement signing is not configured." },
      { status: 500 }
    );
  }

  const response = NextResponse.json({
    verified: true,
    workspaceId: parsed.data.workspaceId,
    paidAt,
  });

  response.cookies.set(ENTITLEMENT_COOKIE_NAME, token, {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge: 60 * 60 * 24 * 365,
  });

  return response;
}
