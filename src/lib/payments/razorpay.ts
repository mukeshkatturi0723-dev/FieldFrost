export const RESUME_BUILDER_PRICE_INR = 49;
export const RESUME_BUILDER_PRICE_PAISE = 4900;
export const ENTITLEMENT_COOKIE_NAME = "cf_resume_entitlement";

export type RazorpayMode = "test" | "live" | "unconfigured";

export interface RazorpayConfigStatus {
  configured: boolean;
  mode: RazorpayMode;
  publicKeyId: string | null;
}

export function getRazorpayConfigStatus(): RazorpayConfigStatus {
  const keyId = process.env.NEXT_PUBLIC_RAZORPAY_KEY_ID?.trim() ?? "";
  const keySecret = process.env.RAZORPAY_KEY_SECRET?.trim() ?? "";

  if (
    !keyId ||
    !keySecret ||
    keyId.includes("YOUR_KEY_ID") ||
    keySecret.includes("YOUR_RAZORPAY_KEY_SECRET")
  ) {
    return { configured: false, mode: "unconfigured", publicKeyId: null };
  }

  const mode: RazorpayMode = keyId.startsWith("rzp_live_") ? "live" : "test";
  return { configured: true, mode, publicKeyId: keyId };
}

function bufferToHex(buf: ArrayBuffer): string {
  const bytes = new Uint8Array(buf);
  let hex = "";
  for (let i = 0; i < bytes.length; i++) {
    const b = bytes[i] ?? 0;
    hex += b.toString(16).padStart(2, "0");
  }
  return hex;
}

function timingSafeEqualString(a: string, b: string): boolean {
  if (a.length !== b.length) return false;
  let mismatch = 0;
  for (let i = 0; i < a.length; i++) {
    mismatch |= a.charCodeAt(i) ^ b.charCodeAt(i);
  }
  return mismatch === 0;
}

export async function hmacSha256Hex(secret: string, message: string): Promise<string> {
  const encoder = new TextEncoder();
  const key = await crypto.subtle.importKey(
    "raw",
    encoder.encode(secret),
    { name: "HMAC", hash: "SHA-256" },
    false,
    ["sign"]
  );
  const sig = await crypto.subtle.sign("HMAC", key, encoder.encode(message));
  return bufferToHex(sig);
}

export async function verifyRazorpayPaymentSignature(params: {
  orderId: string;
  paymentId: string;
  signature: string;
}): Promise<boolean> {
  const secret = process.env.RAZORPAY_KEY_SECRET?.trim() ?? "";
  if (!secret || secret.includes("YOUR_RAZORPAY_KEY_SECRET")) {
    return false;
  }
  const expected = await hmacSha256Hex(
    secret,
    `${params.orderId}|${params.paymentId}`
  );
  return timingSafeEqualString(expected.toLowerCase(), params.signature.toLowerCase());
}

export interface EntitlementPayload {
  workspaceId: string;
  orderId: string;
  paymentId: string;
  paidAt: string;
}

function getEntitlementSecret(): string | null {
  const secret =
    process.env.ENTITLEMENT_SIGNING_SECRET?.trim() ||
    process.env.RAZORPAY_KEY_SECRET?.trim() ||
    "";
  if (!secret || secret.includes("YOUR_RAZORPAY_KEY_SECRET")) {
    return null;
  }
  return `cf-entitlement-v1:${secret}`;
}

export async function signEntitlementToken(
  payload: EntitlementPayload
): Promise<string | null> {
  const secret = getEntitlementSecret();
  if (!secret) return null;
  const json = JSON.stringify(payload);
  const encoded = btoa(json).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
  const sig = await hmacSha256Hex(secret, encoded);
  return `${encoded}.${sig}`;
}

export async function verifyEntitlementToken(
  token: string | undefined,
  expectedWorkspaceId?: string
): Promise<EntitlementPayload | null> {
  if (!token) return null;
  const secret = getEntitlementSecret();
  if (!secret) return null;

  const dotIdx = token.indexOf(".");
  if (dotIdx <= 0) return null;
  const encoded = token.slice(0, dotIdx);
  const providedSig = token.slice(dotIdx + 1);
  const expectedSig = await hmacSha256Hex(secret, encoded);
  if (!timingSafeEqualString(expectedSig.toLowerCase(), providedSig.toLowerCase())) {
    return null;
  }

  try {
    const padded = encoded.replace(/-/g, "+").replace(/_/g, "/");
    const json = atob(padded);
    const parsed = JSON.parse(json) as Partial<EntitlementPayload>;
    if (
      typeof parsed.workspaceId !== "string" ||
      typeof parsed.orderId !== "string" ||
      typeof parsed.paymentId !== "string" ||
      typeof parsed.paidAt !== "string"
    ) {
      return null;
    }
    if (expectedWorkspaceId && parsed.workspaceId !== expectedWorkspaceId) {
      return null;
    }
    return parsed as EntitlementPayload;
  } catch {
    return null;
  }
}
