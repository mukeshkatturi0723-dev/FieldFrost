import { useState } from 'react';
import { AlertCircle, Eye, EyeOff, Github, Linkedin, Loader2, Mail, ShieldCheck, Sprout } from 'lucide-react';
import { useAuth } from '../context/AuthContext.jsx';
import { useToast } from '../context/ToastContext.jsx';
import ThemeToggle from '../components/ThemeToggle.jsx';
import AppTutorialModal from '../components/AppTutorialModal.jsx';
import InstallAppButton from '../components/InstallAppButton.jsx';

export default function Login({ onSwitchView }) {
  const { login, authLoading, isCognitoConfigured, authConfigStatus } = useAuth();
  const { showToast } = useToast();

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [rememberMe, setRememberMe] = useState(true);
  const [errors, setErrors] = useState({});
  const [formError, setFormError] = useState('');
  const [unverifiedEmail, setUnverifiedEmail] = useState('');
  const [tutorialOpen, setTutorialOpen] = useState(false);

  const configErrorMessage = !isCognitoConfigured
    ? authConfigStatus?.error ||
      `Amazon Cognito is not configured. Missing: ${(authConfigStatus?.missingEnvVars || []).join(', ')}.`
    : '';

  const validate = () => {
    const next = {};
    if (!email.trim()) {
      next.email = 'Email address is required.';
    } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
      next.email = 'Enter a valid email address.';
    }
    if (!password) {
      next.password = 'Password is required.';
    } else if (password.length < 8) {
      next.password = 'Password must be at least 8 characters.';
    }
    setErrors(next);
    return Object.keys(next).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setFormError('');
    setUnverifiedEmail('');
    if (!validate()) return;

    const normalizedEmail = email.trim().toLowerCase();
    try {
      const user = await login({ email: normalizedEmail, password, rememberMe });
      showToast(`Welcome back, ${user.fullName}.`, 'success');
    } catch (err) {
      if (err?.code === 'UserNotConfirmedException') {
        setUnverifiedEmail(err.email || normalizedEmail);
      }
      setFormError(err?.message || 'Unable to sign in right now.');
    }
  };

  const handleGoToVerification = () => {
    const targetEmail = unverifiedEmail || email.trim().toLowerCase();
    onSwitchView('register', { verifyEmail: targetEmail });
  };

  return (
    <div className="flex min-h-screen flex-col bg-[var(--ff-canvas)] text-ink lg:grid lg:grid-cols-12">
      {/* Left branding panel */}
      <div className="hidden bg-[#163a2b] p-10 text-white lg:col-span-5 lg:flex lg:flex-col lg:justify-between">
        <div className="flex items-center gap-3">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#2f855a]">
            <Sprout className="h-6 w-6" aria-hidden="true" />
          </div>
          <div>
            <p className="text-lg font-semibold leading-tight">FieldFrost</p>
            <p className="text-xs text-[#b9d4c6]">All-Season Agricultural Intelligence</p>
          </div>
        </div>

        <div className="space-y-4">
          <h1 className="text-3xl font-semibold leading-tight tracking-tight">
            Smarter Crop Decisions for Every Season.
          </h1>
          <p className="text-sm leading-relaxed text-[#cde0d6]">
            Monitor coastal and regional weather patterns year-round, compare
            experimental crop risk summaries, manage your plots, and log field
            observations in one calm, readable workspace.
          </p>
          <div className="rounded-xl border border-white/15 bg-[#0f291e]/70 p-4 text-xs leading-relaxed text-[#b9d4c6]">
            <p className="font-semibold text-white">Protected by Amazon Cognito</p>
            <p className="mt-1">
              Sign in securely with your verified email account. Passwords and
              session tokens are handled by AWS Cognito and never stored
              manually in browser storage.
            </p>
          </div>
        </div>

        <p className="text-xs text-[#a8c5b6]">
          Protecting Every Field, Connecting Every Family.
        </p>
      </div>

      {/* Right form panel */}
      <div className="flex flex-1 flex-col justify-center px-4 py-8 sm:px-8 lg:col-span-7">
        <div className="mx-auto w-full max-w-md">
          <div className="mb-6 flex items-center justify-between">
            <div className="flex items-center gap-2.5 lg:hidden">
              <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#163a2b] text-white">
                <Sprout className="h-5 w-5" />
              </div>
              <span className="text-base font-semibold text-ink">FieldFrost</span>
            </div>
            <div className="ml-auto flex items-center gap-2">
              <button
                type="button"
                onClick={() => setTutorialOpen(true)}
                className="inline-flex items-center gap-1.5 rounded-xl border border-subtle bg-[var(--ff-surface)] px-3 py-1.5 text-xs font-semibold text-ink-secondary hover:border-[#2f855a] hover:text-[#163a2b] dark:hover:text-[#7ee2a8] cursor-pointer"
                aria-label="How FieldFrost works"
              >
                <AlertCircle className="h-4 w-4" />
                <span>How it works</span>
              </button>
              <ThemeToggle />
            </div>
          </div>

          <InstallAppButton variant="banner" />

          <div className="card-surface p-6 sm:p-8">
            <div className="mb-5">
              <span className="inline-flex items-center gap-1.5 rounded-full border border-[#b7dcc6] bg-[#e6f3ec] px-2.5 py-0.5 text-[11px] font-semibold text-[#163a2b] dark:border-[#2a543e] dark:bg-[#1a3326] dark:text-[#7ee2a8]">
                <ShieldCheck className="h-3.5 w-3.5" />
                Secure Sign-in
              </span>
              <h2 className="mt-3 text-2xl font-semibold tracking-tight text-ink">
                Welcome back
              </h2>
              <p className="mt-1 text-sm text-ink-secondary">
                Sign in to access your FieldFrost farm workspace.
              </p>
            </div>

            {configErrorMessage && (
              <div
                role="alert"
                className="mb-4 flex items-start gap-2 rounded-xl border border-amber-200 bg-amber-50 px-3.5 py-2.5 text-xs font-medium text-amber-800 dark:border-amber-800 dark:bg-amber-950/50 dark:text-amber-300"
              >
                <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
                <span>{configErrorMessage}</span>
              </div>
            )}

            {formError && (
              <div
                role="alert"
                className="mb-4 rounded-xl border border-red-200 bg-red-50 px-3.5 py-2.5 text-xs font-medium text-red-700 dark:border-red-800 dark:bg-red-950/50 dark:text-red-300"
              >
                <p>{formError}</p>
                {unverifiedEmail && (
                  <button
                    type="button"
                    onClick={handleGoToVerification}
                    className="mt-2 font-semibold underline hover:no-underline cursor-pointer"
                  >
                    Verify email with OTP code
                  </button>
                )}
              </div>
            )}

            <form onSubmit={handleSubmit} className="space-y-4" noValidate>
              <div>
                <label htmlFor="login-email" className="mb-1.5 block text-xs font-semibold text-ink">
                  Email address
                </label>
                <input
                  id="login-email"
                  type="email"
                  autoComplete="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="name@example.com"
                  className="input-field"
                />
                {errors.email && (
                  <p className="mt-1 text-xs text-red-600 dark:text-red-400">
                    {errors.email}
                  </p>
                )}
              </div>

              <div>
                <div className="mb-1.5 flex items-center justify-between">
                  <label htmlFor="login-password" className="text-xs font-semibold text-ink">
                    Password
                  </label>
                  <button
                    type="button"
                    onClick={() => onSwitchView('forgot')}
                    className="text-xs font-medium text-[#2f855a] hover:underline dark:text-[#6ed497] cursor-pointer"
                  >
                    Forgot password?
                  </button>
                </div>
                <div className="relative">
                  <input
                    id="login-password"
                    type={showPassword ? 'text' : 'password'}
                    autoComplete="current-password"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="Enter your password"
                    className="input-field pr-10"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword((prev) => !prev)}
                    className="absolute right-2.5 top-1/2 -translate-y-1/2 rounded-lg p-1 text-ink-muted hover:text-ink cursor-pointer"
                    aria-label={showPassword ? 'Hide password' : 'Show password'}
                  >
                    {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                  </button>
                </div>
                {errors.password && (
                  <p className="mt-1 text-xs text-red-600 dark:text-red-400">
                    {errors.password}
                  </p>
                )}
              </div>

              <label className="flex cursor-pointer items-center gap-2 text-xs text-ink-secondary">
                <input
                  type="checkbox"
                  checked={rememberMe}
                  onChange={(e) => setRememberMe(e.target.checked)}
                  className="h-4 w-4 rounded border-subtle accent-[#163a2b]"
                />
                Keep me signed in on this device
              </label>

              <button
                type="submit"
                disabled={authLoading || !isCognitoConfigured}
                className="btn-primary w-full py-2.5 disabled:opacity-60"
              >
                {authLoading && <Loader2 className="h-4 w-4 animate-spin" />}
                {authLoading ? 'Signing in...' : 'Sign in'}
              </button>
            </form>

            <p className="mt-6 text-center text-xs text-ink-secondary">
              New to FieldFrost?{' '}
              <button
                type="button"
                onClick={() => onSwitchView('register')}
                className="font-semibold text-[#163a2b] hover:underline dark:text-[#6ed497] cursor-pointer"
              >
                Create an account
              </button>
            </p>
          </div>

          <footer className="mt-6 flex flex-col items-center gap-2.5 text-center">
            <p className="text-xs text-ink-muted">
              Architected &amp; Developed by{' '}
              <span className="font-semibold text-ink">Mukesh Katturi</span>
            </p>
            <div className="flex items-center gap-2.5">
              <a
                href="mailto:mukeshkatturi0723@gmail.com"
                className="inline-flex h-9 w-9 items-center justify-center rounded-xl border border-subtle bg-[var(--ff-surface)] text-ink-secondary transition-colors hover:border-[#2f855a] hover:text-[#163a2b] dark:hover:text-[#7ee2a8]"
                aria-label="Email Mukesh Katturi"
                title="Email"
              >
                <Mail className="h-4 w-4" />
              </a>
              <a
                href="https://github.com/mukeshkatturi0723-dev"
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex h-9 w-9 items-center justify-center rounded-xl border border-subtle bg-[var(--ff-surface)] text-ink-secondary transition-colors hover:border-[#2f855a] hover:text-[#163a2b] dark:hover:text-[#7ee2a8]"
                aria-label="Mukesh Katturi on GitHub"
                title="GitHub"
              >
                <Github className="h-4 w-4" />
              </a>
              <a
                href="https://www.linkedin.com"
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex h-9 w-9 items-center justify-center rounded-xl border border-subtle bg-[var(--ff-surface)] text-ink-secondary transition-colors hover:border-[#2f855a] hover:text-[#163a2b] dark:hover:text-[#7ee2a8]"
                aria-label="Mukesh Katturi on LinkedIn"
                title="LinkedIn"
              >
                <Linkedin className="h-4 w-4" />
              </a>
            </div>
          </footer>
        </div>
      </div>
      <AppTutorialModal open={tutorialOpen} onClose={() => setTutorialOpen(false)} />
    </div>
  );
}
