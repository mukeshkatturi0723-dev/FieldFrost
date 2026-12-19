import { NextRequest, NextResponse } from "next/server";
import {
  ENTITLEMENT_COOKIE_NAME,
  RESUME_BUILDER_PRICE_INR,
  getRazorpayConfigStatus,
  verifyEntitlementToken,
} from "@/lib/payments/razorpay";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import { getSupabaseConfig } from "@/lib/supabase/config";

export async function GET(req: NextRequest) {
  const workspaceId = req.nextUrl.searchParams.get("workspaceId") ?? undefined;
  const config = getRazorpayConfigStatus();
  const token = req.cookies.get(ENTITLEMENT_COOKIE_NAME)?.value;
  const entitlement = await verifyEntitlementToken(token, workspaceId);

  let entitled = Boolean(entitlement);
  let paidAt: string | null = entitlement?.paidAt ?? null;
  let entitledWorkspaceId: string | null = entitlement?.workspaceId ?? null;

  // Also check verified purchase records in Supabase when configured & signed in.
  // Never unlocks simply because a user is logged in — status MUST equal 'verified'.
  if (!entitled && workspaceId && getSupabaseConfig().configured) {
    const supabase = await createSupabaseServerClient();
    if (supabase) {
      const {
        data: { user },
      } = await supabase.auth.getUser();
      if (user) {
        const { data: purchase } = await supabase
          .from("resume_purchases")
          .select("workspace_id, paid_at, status")
          .eq("user_id", user.id)
          .eq("workspace_id", workspaceId)
          .eq("status", "verified")
          .maybeSingle();
        if (purchase) {
          entitled = true;
          paidAt = purchase.paid_at ?? null;
          entitledWorkspaceId = purchase.workspace_id;
        }
      }
    }
  }

  return NextResponse.json({
    configured: config.configured,
    mode: config.mode,
    keyId: config.configured ? config.publicKeyId : null,
    priceInr: RESUME_BUILDER_PRICE_INR,
    entitled,
    workspaceId: entitledWorkspaceId,
    paidAt,
  });
}
