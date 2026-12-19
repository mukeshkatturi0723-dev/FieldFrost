import { AlertCircle } from "lucide-react";

export function SupabaseSetupNotice({ compact = false }: { compact?: boolean }) {
  return (
    <div
      className={`rounded-xl border border-amber-200 bg-amber-50 text-amber-900 ${
        compact ? "p-3.5 text-xs" : "p-5 text-sm"
      }`}
    >
      <div className="flex items-start gap-2.5">
        <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-amber-700" />
        <div className="space-y-1.5 leading-relaxed">
          <p className="font-semibold">
            Supabase authentication is not configured on this server yet
          </p>
          <p className="text-amber-800">
            Add{" "}
            <code className="rounded bg-amber-100 px-1 py-0.5 text-[11px]">
              NEXT_PUBLIC_SUPABASE_URL
            </code>{" "}
            and{" "}
            <code className="rounded bg-amber-100 px-1 py-0.5 text-[11px]">
              NEXT_PUBLIC_SUPABASE_ANON_KEY
            </code>{" "}
            to <code className="rounded bg-amber-100 px-1 py-0.5 text-[11px]">.env.local</code>{" "}
            and run the SQL migrations in{" "}
            <code className="rounded bg-amber-100 px-1 py-0.5 text-[11px]">
              supabase/migrations/
            </code>
            . Authentication will never be faked.
          </p>
        </div>
      </div>
    </div>
  );
}
