export interface SupabaseConfigStatus {
  configured: boolean;
  serviceRoleConfigured: boolean;
  url: string | null;
  anonKey: string | null;
  resumeBucket: string;
  uploadsBucket: string;
}

function isPlaceholder(value: string): boolean {
  return (
    !value ||
    value.includes("YOUR_PROJECT_REF") ||
    value.includes("YOUR_SUPABASE_ANON_KEY") ||
    value.includes("YOUR_SUPABASE_SERVICE_ROLE_KEY")
  );
}

export function getSupabaseConfig(): SupabaseConfigStatus {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL?.trim() ?? "";
  const anonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY?.trim() ?? "";
  const serviceKey = process.env.SUPABASE_SERVICE_ROLE_KEY?.trim() ?? "";

  const configured =
    !isPlaceholder(url) &&
    !isPlaceholder(anonKey) &&
    (url.startsWith("https://") || url.startsWith("http://"));

  return {
    configured,
    serviceRoleConfigured: configured && !isPlaceholder(serviceKey),
    url: configured ? url : null,
    anonKey: configured ? anonKey : null,
    resumeBucket:
      process.env.SUPABASE_RESUME_BUCKET?.trim() || "resumes-private",
    uploadsBucket:
      process.env.SUPABASE_UPLOADS_BUCKET?.trim() || "uploads-private",
  };
}

export function isSupabaseClientConfigured(): boolean {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL?.trim() ?? "";
  const anonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY?.trim() ?? "";
  return (
    !isPlaceholder(url) &&
    !isPlaceholder(anonKey) &&
    (url.startsWith("https://") || url.startsWith("http://"))
  );
}

export function sanitizeRedirectPath(raw: string | null | undefined): string {
  if (!raw) return "/dashboard";
  const trimmed = raw.trim();
  // Allow only relative same-origin paths; block protocol-relative and external redirects
  if (!trimmed.startsWith("/") || trimmed.startsWith("//") || trimmed.includes("\\")) {
    return "/dashboard";
  }
  return trimmed;
}
