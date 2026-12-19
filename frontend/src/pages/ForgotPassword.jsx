import { useState } from 'react';
import {
  AlertCircle,
  ArrowLeft,
  CheckCircle2,
  Eye,
  EyeOff,
  Loader2,
  ShieldCheck,
  Sprout,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext.jsx';
import ThemeToggle from '../components/ThemeToggle.jsx';

function getPasswordChecks(pw) {
  return {
    length: pw.length >= 8,
    upper: /[A-Z]/.test(pw),
    lower: /[a-z]/.test(pw),
    number: /\d/.test(pw),
    symbol: /[^A-Za-z0-9]/.test(pw),
  };
}

export default function ForgotPassword({ onSwitchView }) {
  const {
    resetPassword,
    confirmResetPassword,
    authLoading,
    isCognitoConfigured,
    authConfigStatus,
  } = useAuth();

  const [step, setStep] = useState('request'); // 'request' | 'confirm' | 'done'
  const [email, setEmail] = useState('');
  const [code, setCode] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);

  const [error, setError] = useState('');
  const [notice, setNotice] = useState('');
  const [fieldErrors, setFieldErrors] = useState({});
  const [submitting, setSubmitting] = useState(false);

  const busy = authLoading || submitting;

  const configErrorMessage = !isCognitoConfigured
    ? authConfigStatus?.error ||
      `Amazon Cognito is not configured. Missing: ${(authConfigStatus?.missingEnvVars || []).join(', ')}.`
    : '';

  const handleRequestCode = async (e) => {
    e.preventDefault();
    if (busy) return;
    setError('');
    setNotice('');
    setFieldErrors({});

    const normalizedEmail = email.trim().toLowerCase();
    if (!normalizedEmail || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(normalizedEmail)) {
      setFieldErrors({ email: 'Please enter a valid registered email address.' });
      return;
    }

    setSubmitting(true);
    try {
      const res = await resetPassword(normalizedEmail);
      setEmail(normalizedEmail);
      setNotice(
        res?.message || `A verification code has been sent to ${normalizedEmail}.`
      );
      setCode('');
      setNewPassword('');
      setConfirmPassword('');
      setStep('confirm');
    } catch (err) {
      setError(err?.message || 'Unable to send password reset code right now.');
    } finally {
      setSubmitting(false);
    }
  };

  const handleConfirmReset = async (e) => {
    e.preventDefault();
    if (busy) return;
    setError('');
    setNotice('');

    const nextErrors = {};
    const normalizedEmail = email.trim().toLowerCase();
    const trimmedCode = code.trim();

    if (!/^\d{6}$/.test(trimmedCode)) {
      nextErrors.code = 'Enter the 6-digit verification code from your email.';
    }

    const checks = getPasswordChecks(newPassword);
    if (!newPassword) {
      nextErrors.newPassword = 'New password is required.';
    } else if (
      !checks.length ||
      !checks.upper ||
      !checks.lower ||
      !checks.number ||
      !checks.symbol
    ) {
      nextErrors.newPassword =
        'Password must be at least 8 characters with uppercase, lowercase, a number, and a symbol.';
    }

    if (confirmPassword !== newPassword) {
      nextErrors.confirmPassword = 'Passwords do not match.';
    }

    setFieldErrors(nextErrors);
    if (Object.keys(nextErrors).length > 0) return;

    setSubmitting(true);
    try {
      const res = await confirmResetPassword({
        email: normalizedEmail,
        code: trimmedCode,
        newPassword,
      });
      setNotice(
        res?.message ||
          'Your password has been reset. You can now sign in with your new password.'
      );
      setStep('done');
    } catch (err) {
      if (err?.code === 'ExpiredCodeException') {
        setError('Your verification code has expired. Request a new code and try again.');
      } else if (err?.code === 'CodeMismatchException') {
        setError('Invalid verification code. Please check the code and try again.');
      } else {
        setError(err?.message || 'Unable to reset your password right now.');
      }
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="flex min-h-screen flex-col justify-center bg-[var(--ff-canvas)] px-4 py-8 text-ink sm:px-6">
      <div className="mx-auto w-full max-w-md">
        <div className="mb-5 flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#163a2b] text-white">
              <Sprout className="h-5 w-5" />
            </div>
            <span className="text-base font-semibold text-ink">FieldFrost</span>
          </div>
          <ThemeToggle />
        </div>

        <div className="card-surface p-6 sm:p-8">
          <button
            type="button"
            onClick={() => onSwitchView('login')}
            className="mb-4 inline-flex items-center gap-1.5 text-xs font-medium text-ink-secondary hover:text-ink cursor-pointer"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            Back to sign in
          </button>

          <div className="mb-3">
            <span className="inline-flex items-center gap-1.5 rounded-full border border-[#b7dcc6] bg-[#e6f3ec] px-2.5 py-0.5 text-[11px] font-semibold text-[#163a2b] dark:border-[#2a543e] dark:bg-[#1a3326] dark:text-[#7ee2a8]">
              <ShieldCheck className="h-3.5 w-3.5" />
              Account Recovery
            </span>
          </div>

          <h1 className="text-2xl font-semibold tracking-tight text-ink">
            Reset password
          </h1>
          <p className="mt-1 text-sm text-ink-secondary">
            {step === 'request' &&
              'Enter your registered email address to receive a verification code.'}
            {step === 'confirm' &&
              'Enter the 6-digit verification code and choose a new password.'}
            {step === 'done' &&
              'Your password has been updated securely.'}
          </p>

          {configErrorMessage && (
            <div
              role="alert"
              className="mt-4 flex items-start gap-2 rounded-xl border border-amber-200 bg-amber-50 px-3.5 py-2.5 text-xs font-medium text-amber-800 dark:border-amber-800 dark:bg-amber-950/50 dark:text-amber-300"
            >
              <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
              <span>{configErrorMessage}</span>
            </div>
          )}

          {error && (
            <div
              role="alert"
              className="mt-4 rounded-xl border border-red-200 bg-red-50 px-3.5 py-2.5 text-xs font-medium text-red-700 dark:border-red-800 dark:bg-red-950/50 dark:text-red-300"
            >
              {error}
            </div>
          )}

          {step === 'request' && (
            <form onSubmit={handleRequestCode} className="mt-5 space-y-4" noValidate>
              <div>
                <label htmlFor="reset-email" className="mb-1.5 block text-xs font-semibold text-ink">
                  Email address
                </label>
                <input
                  id="reset-email"
                  type="email"
                  autoComplete="email"
                  value={email}
                  onChange={(e) => {
                    setEmail(e.target.value);
                    if (fieldErrors.email) setFieldErrors({});
                  }}
                  placeholder="name@example.com"
                  className="input-field"
                />
                {fieldErrors.email && (
                  <p className="mt-1 text-xs text-red-600 dark:text-red-400">
                    {fieldErrors.email}
                  </p>
                )}
              </div>

              <button
                type="submit"
                disabled={busy || !isCognitoConfigured}
                className="btn-primary w-full py-2.5 disabled:opacity-60"
              >
                {busy && <Loader2 className="h-4 w-4 animate-spin" />}
                {busy ? 'Sending code...' : 'Send reset code'}
              </button>
            </form>
          )}

          {step === 'confirm' && (
            <form onSubmit={handleConfirmReset} className="mt-5 space-y-4" noValidate>
              {notice && (
                <div className="rounded-xl border border-[#b7dcc6] bg-[#f2f9f5] px-3.5 py-2.5 text-xs text-[#163a2b] dark:border-[#2a543e] dark:bg-[#162920] dark:text-[#a8e0bd]">
                  {notice}
                </div>
              )}

              <div>
                <label htmlFor="reset-code" className="mb-1.5 block text-xs font-semibold text-ink">
                  Verification code (OTP)
                </label>
                <input
                  id="reset-code"
                  type="text"
                  inputMode="numeric"
                  autoComplete="one-time-code"
                  value={code}
                  onChange={(e) => {
                    setCode(e.target.value);
                    if (fieldErrors.code) {
                      setFieldErrors((prev) => ({ ...prev, code: '' }));
                    }
                  }}
                  placeholder="Enter 6-digit code"
                  className="input-field tracking-widest"
                />
                {fieldErrors.code && (
                  <p className="mt-1 text-xs text-red-600 dark:text-red-400">
                    {fieldErrors.code}
                  </p>
                )}
              </div>

              <div>
                <label htmlFor="reset-new-password" className="mb-1.5 block text-xs font-semibold text-ink">
                  New password
                </label>
                <div className="relative">
                  <input
                    id="reset-new-password"
                    type={showPassword ? 'text' : 'password'}
                    autoComplete="new-password"
                    value={newPassword}
                    onChange={(e) => {
                      setNewPassword(e.target.value);
                      if (fieldErrors.newPassword) {
                        setFieldErrors((prev) => ({ ...prev, newPassword: '' }));
                      }
                    }}
                    placeholder="Min 8 chars, upper, lower, number, symbol"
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
                {fieldErrors.newPassword && (
                  <p className="mt-1 text-xs text-red-600 dark:text-red-400">
                    {fieldErrors.newPassword}
                  </p>
                )}
              </div>

              <div>
                <label htmlFor="reset-confirm-password" className="mb-1.5 block text-xs font-semibold text-ink">
                  Confirm new password
                </label>
                <input
                  id="reset-confirm-password"
                  type={showPassword ? 'text' : 'password'}
                  autoComplete="new-password"
                  value={confirmPassword}
                  onChange={(e) => {
                    setConfirmPassword(e.target.value);
                    if (fieldErrors.confirmPassword) {
                      setFieldErrors((prev) => ({ ...prev, confirmPassword: '' }));
                    }
                  }}
                  placeholder="Re-enter new password"
                  className="input-field"
                />
                {fieldErrors.confirmPassword && (
                  <p className="mt-1 text-xs text-red-600 dark:text-red-400">
                    {fieldErrors.confirmPassword}
                  </p>
                )}
              </div>

              <button
                type="submit"
                disabled={busy || !isCognitoConfigured}
                className="btn-primary w-full py-2.5 disabled:opacity-60"
              >
                {busy && <Loader2 className="h-4 w-4 animate-spin" />}
                {busy ? 'Resetting password...' : 'Reset password'}
              </button>

              <button
                type="button"
                disabled={busy}
                onClick={() => {
                  setStep('request');
                  setError('');
                  setNotice('');
                  setFieldErrors({});
                }}
                className="w-full text-center text-xs font-medium text-[#2f855a] hover:underline disabled:opacity-50 dark:text-[#6ed497] cursor-pointer"
              >
                Request a new code
              </button>
            </form>
          )}

          {step === 'done' && (
            <div className="mt-5 rounded-xl border border-emerald-200 bg-[#f2f9f5] p-4 text-sm text-[#163a2b] dark:border-emerald-800 dark:bg-[#162920] dark:text-[#a8e0bd]">
              <div className="flex items-start gap-2.5">
                <CheckCircle2 className="mt-0.5 h-5 w-5 shrink-0 text-[#2f855a] dark:text-[#6ed497]" />
                <p className="text-xs leading-relaxed">{notice}</p>
              </div>
              <button
                type="button"
                onClick={() => onSwitchView('login')}
                className="btn-primary mt-4 w-full"
              >
                Return to sign in
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
