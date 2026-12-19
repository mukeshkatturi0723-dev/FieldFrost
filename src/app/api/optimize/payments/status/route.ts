import { NextResponse } from "next/server";
import { getRazorpayConfigStatus } from "@/lib/payments/razorpay";
import { OPTIMIZATION_PRICES } from "@/lib/payments/optimization";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import { getSupabaseConfig } from "@/lib/supabase/config";

export async function GET() {
  const rzp = getRazorpayConfigStatus();
  let hasUnlimited = false;
  let singleCredits = 0;

  if (getSupabaseConfig().configured) {
    const supabase = await createSupabaseServerClient();
    const user = supabase ? (await supabase.auth.getUser()).data.user : null;
    if (supabase && user) {
      const { data: entitlements } = await supabase
        .from("optimization_entitlements")
        .select("plan, status, credits_remaining")
        .eq("user_id", user.id)
        .eq("status", "verified");

      for (const e of entitlements ?? []) {
        if (e.plan === "unlimited") hasUnlimited = true;
        if (e.plan === "single" && typeof e.credits_remaining === "number") {
          singleCredits += e.credits_remaining;
        }
      }
    }
  }

  return NextResponse.json({
    configured: rzp.configured,
    mode: rzp.mode,
    keyId: rzp.configured ? rzp.publicKeyId : null,
    prices: {
      single: OPTIMIZATION_PRICES.single.inr,
      unlimited: OPTIMIZATION_PRICES.unlimited.inr,
    },
    entitled: hasUnlimited || singleCredits > 0,
    hasUnlimited,
    singleCredits,
  });
}
