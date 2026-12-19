import { Loader2, ShieldAlert, Sprout } from 'lucide-react';
import { useAuth } from '../context/AuthContext.jsx';

/**
 * Authentication and role-based route guard backed by AuthContext (Cognito).
 *
 * - Waits for `authInitializing` to finish so protected content never flashes.
 * - Renders `fallback` (typically Login) when unauthenticated.
 * - Supports optional `role` prop ('admin' | 'farmer') checked strictly against
 *   verified Cognito group flags (`isAdmin` / `isFarmer`), never localStorage.
 * - Safely denies access when an authenticated user lacks the required group.
 */
export default function ProtectedRoute({
  fallback = null,
  unauthorizedFallback = null,
  role = null,
  children,
}) {
  const { isAuthenticated, isAdmin, isFarmer, authInitializing, logout } = useAuth();

  if (authInitializing) {
    return (
      <div className="flex min-h-screen flex-col items-center justify-center gap-4 bg-[var(--ff-canvas)] px-4 text-ink">
        <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-[#163a2b] text-white shadow-sm">
          <Sprout className="h-6 w-6" />
        </div>
        <div className="flex items-center gap-2 text-sm text-ink-secondary">
          <Loader2 className="h-4 w-4 animate-spin text-[#2f855a]" />
          <span>Checking your session...</span>
        </div>
      </div>
    );
  }

  if (!isAuthenticated) {
    return fallback;
  }

  if (role === 'admin' && !isAdmin) {
    return (
      unauthorizedFallback || (
        <AccessDenied
          title="Administrator access required"
          message="Your account does not have permission to view this page."
        />
      )
    );
  }

  if (role === 'farmer' && !isFarmer && !isAdmin) {
    return (
      unauthorizedFallback || (
        <AccessDenied
          title="Account group not assigned"
          message="Your account is signed in, but no farmer or administrator role has been assigned yet. Please contact support."
          onSignOut={logout}
        />
      )
    );
  }

  return children;
}

function AccessDenied({ title, message, onSignOut = null }) {
  return (
    <div className="flex min-h-screen flex-col items-center justify-center bg-[var(--ff-canvas)] px-4 py-12 text-ink">
      <div className="card-surface w-full max-w-md p-6 text-center sm:p-8">
        <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-red-50 text-red-600 dark:bg-red-950/50 dark:text-red-300">
          <ShieldAlert className="h-6 w-6" />
        </div>
        <h1 className="mt-4 text-xl font-semibold text-ink">{title}</h1>
        <p className="mt-2 text-sm text-ink-secondary">{message}</p>
        {onSignOut && (
          <button
            type="button"
            onClick={onSignOut}
            className="btn-secondary mt-5 w-full justify-center py-2.5"
          >
            Sign out
          </button>
        )}
      </div>
    </div>
  );
}
