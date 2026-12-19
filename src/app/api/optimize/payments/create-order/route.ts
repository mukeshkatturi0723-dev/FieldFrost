import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { getRazorpayConfigStatus } from "@/lib/payments/razorpay";
import { OPTIMIZATION_PRICES } from "@/lib/payments/optimization";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import { getSupabaseConfig } from "@/lib/supabase/config";

const orderSchema = z.object({
  plan: z.enum(["single", "unlimited"]),
});

export async function POST(req: NextRequest) {
  const config = getRazorpayConfigStatus();
  if (!config.configured) {
    return NextResponse.json(
      {
        configured: false,
        error:
          "Razorpay Test Mode credentials are not configured on the server yet. Paid optimization checkout stays unavailable until credentials are set.",
      },
      { status: 503 }
    );
  }

  if (!getSupabaseConfig().configured) {
    return NextResponse.json(
      { error: "Supabase must be configured before creating optimization orders." },
      { status: 503 }
    );
  }

  const supabase = await createSupabaseServerClient();
  const user = supabase ? (await supabase.auth.getUser()).data.user : null;
  if (!supabase || !user) {
    return NextResponse.json({ error: "Please sign in first." }, { status: 401 });
  }

  let body: unknown;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON body." }, { status: 400 });
  }

  const parsed = orderSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: "Invalid optimization plan." }, { status: 400 });
  }

  // Prevent duplicate ₹199 Unlimited purchases
  if (parsed.data.plan === "unlimited") {
    const { data: existing } = await supabase
      .from("optimization_entitlements")
      .select("id")
      .eq("user_id", user.id)
      .eq("plan", "unlimited")
      .eq("status", "verified")
      .maybeSingle();

    if (existing) {
      return NextResponse.json(
        { error: "Your account already has active Unlimited Job Optimization access." },
        { status: 409 }
      );
    }
  }

  const price = OPTIMIZATION_PRICES[parsed.data.plan];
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
        amount: price.paise,
        currency: "INR",
        receipt: `cf_opt_${parsed.data.plan}_${Date.now().toString(36)}`,
        notes: {
          service: "optimization",
          plan: parsed.data.plan,
          userId: user.id,
        },
      }),
    });

    if (!rzpRes.ok) {
      return NextResponse.json(
        { error: "Failed to create Razorpay order." },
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
      plan: parsed.data.plan,
    });
  } catch {
    return NextResponse.json(
      { error: "Network error contacting Razorpay." },
      { status: 502 }
    );
  }
}
