import { useEffect, useMemo, useState } from 'react';
import {
  AlertCircle,
  ArrowLeft,
  CheckCircle2,
  Eye,
  EyeOff,
  Loader2,
  MailCheck,
  ShieldCheck,
  Sprout,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext.jsx';
import { useToast } from '../context/ToastContext.jsx';
import ThemeToggle from '../components/ThemeToggle.jsx';

const RESEND_COOLDOWN_SECONDS = 60;

function getPasswordChecks(pw) {
  return {
    length: pw.length >= 8,
    upper: /[A-Z]/.test(pw),
    lower: /[a-z]/.test(pw),
    number: /\d/.test(pw),
    symbol: /[^A-Za-z0-9]/.test(pw),
  };
}

function getPasswordStrength(pw) {
  const checks = getPasswordChecks(pw);
  const score = Object.values(checks).filter(Boolean).length;

  if (score <= 2) return { score, label: 'Weak', color: 'bg-red-500' };
  if (score === 3) return { score, label: 'Fair', color: 'bg-amber-500' };
  if (score === 4) return { score, label: 'Good', color: 'bg-[#3da368]' };
  return { score, label: 'Strong', color: 'bg-[#163a2b] dark:bg-[#6ed497]' };
}

export default function Register({ onSwitchView, initialVerifyEmail = '' }) {
  const {
    register,
    confirmSignUp,
    resendCode,
    authLoading,
    isCognitoConfigured,
    authConfigStatus,
  } = useAuth();
  const { showToast } = useToast();

  const [stage, setStage] = useState(initialVerifyEmail ? 'verify' : 'register');
  const [form, setForm] = useState({
    fullName: '',
    email: initialVerifyEmail || '',
    phone: '',
    password: '',
    confirmPassword: '',
    acceptedTerms: false,
  });
  const [pendingAccount, setPendingAccount] = useState(
    initialVerifyEmail
      ? { fullName: '', email: initialVerifyEmail, phone: '' }
      : null
  );

  const [showPassword, setShowPassword] = useState(false);
  const [errors, setErrors] = useState({});
  const [formError, setFormError] = useState('');

  const [otpEmail, setOtpEmail] = useState(initialVerifyEmail || '');
  const [otpCode, setOtpCode] = useState('');
  const [otpError, setOtpError] = useState('');
  const [otpNotice, setOtpNotice] = useState('');
  const [resending, setResending] = useState(false);
  const [cooldown, setCooldown] = useState(0);

  useEffect(() => {
    if (initialVerifyEmail) {
      setStage('verify');
      setOtpEmail(initialVerifyEmail);
      setPendingAccount((prev) => prev || { fullName: '', email: initialVerifyEmail, phone: '' });
      setOtpError('');
      setOtpNotice('Enter the verification code sent to your email address.');
    }
  }, [initialVerifyEmail]);

  useEffect(() => {
    if (cooldown <= 0) return undefined;
    const timer = setInterval(() => {
      setCooldown((prev) => (prev <= 1 ? 0 : prev - 1));
    }, 1000);
    return () => clearInterval(timer);
  }, [cooldown]);

  const configErrorMessage = !isCognitoConfigured
    ? authConfigStatus?.error ||
      `Amazon Cognito is not configured. Missing: ${(authConfigStatus?.missingEnvVars || []).join(', ')}.`
    : '';

  const strength = useMemo(
    () => getPasswordStrength(form.password),
    [form.password]
  );

  const update = (field, value) => {
    setForm((prev) => ({ ...prev, [field]: value }));
    if (errors[field]) {
      setErrors((prev) => ({ ...prev, [field]: '' }));
    }
  };

  const validateRegister = () => {
    const next = {};
    if (!form.fullName.trim()) {
      next.fullName = 'Full name is required.';
    }
    if (!form.email.trim()) {
      next.email = 'Email address is required.';
    } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email.trim())) {
      next.email = 'Enter a valid email address.';
    }
    if (!form.phone.trim()) {
      next.phone = 'Phone number is required.';
    } else if (form.phone.replace(/\D/g, '').length < 10) {
      next.phone = 'Enter a valid phone number (at least 10 digits).';
    }

    const checks = getPasswordChecks(form.password);
    if (!form.password) {
      next.password = 'Password is required.';
    } else if (!checks.length || !checks.upper || !checks.lower || !checks.number || !checks.symbol) {
      next.password =
        'Password must be at least 8 characters and include uppercase, lowercase, a number, and a symbol.';
    }

    if (form.confirmPassword !== form.password) {
      next.confirmPassword = 'Passwords do not match.';
    }
    if (!form.acceptedTerms) {
      next.acceptedTerms = 'Please accept the terms and privacy notice.';
    }

    setErrors(next);
    return Object.keys(next).length === 0;
  };

  const handleRegisterSubmit = async (e) => {
    e.preventDefault();
    setFormError('');
    if (!validateRegister()) return;

    const normalizedEmail = form.email.trim().toLowerCase();
    try {
      const result = await register({
        fullName: form.fullName.trim(),
        email: normalizedEmail,
        phone: form.phone.trim(),
        password: form.password,
      });

      setPendingAccount({
        fullName: form.fullName.trim(),
        email: result.email || normalizedEmail,
        phone: result.phone || form.phone.trim(),
      });
      setOtpEmail(result.email || normalizedEmail);
      setOtpCode('');
      setOtpError('');

      if (result.confirmationRequired) {
        setOtpNotice(`We sent a 6-digit verification code to ${result.email || normalizedEmail}.`);
        setCooldown(RESEND_COOLDOWN_SECONDS);
        setStage('verify');
        showToast('Verification code sent to your email.', 'success');
      } else {
        setStage('verified');
        showToast('Account created successfully.', 'success');
      }
    } catch (err) {
      setFormError(err?.message || 'Unable to create your account right now.');
    }
  };

  const handleVerifySubmit = async (e) => {
    e.preventDefault();
    setOtpError('');
    setOtpNotice('');

    const targetEmail = otpEmail.trim().toLowerCase();
    const code = otpCode.trim();

    if (!targetEmail || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(targetEmail)) {
      setOtpError('Please enter the email address associated with your account.');
      return;
    }
    if (!/^\d{6}$/.test(code)) {
      setOtpError('Please enter a valid 6-digit numeric verification code.');
      return;
    }

    try {
      const result = await confirmSignUp({ email: targetEmail, code });
      if (result?.isSignUpComplete === true) {
        setStage('verified');
        showToast('Email verified! You can now sign in.', 'success');
      } else {
        setOtpError(
          'Email verification is not yet complete. Please complete any remaining steps or try signing in.'
        );
      }
    } catch (err) {
      if (err?.code === 'ExpiredCodeException') {
        setOtpError(
          'Your verification code has expired. Click "Resend code" to get a new code.'
        );
      } else {
        setOtpError(err?.message || 'Unable to verify your code. Please try again.');
      }
    }
  };

  const handleResendCode = async () => {
    if (resending || cooldown > 0) return;
    setOtpError('');
    setOtpNotice('');

    const targetEmail = otpEmail.trim().toLowerCase();
    if (!targetEmail || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(targetEmail)) {
      setOtpError('Enter a valid email address before requesting a new code.');
      return;
    }

    setResending(true);
    try {
      const res = await resendCode(targetEmail);
      setOtpNotice(res.message || `A new verification code was sent to ${targetEmail}.`);
      setCooldown(RESEND_COOLDOWN_SECONDS);
      showToast('Verification code resent.', 'info');
    } catch (err) {
      setOtpError(err?.message || 'Unable to resend verification code right now.');
    } finally {
      setResending(false);
    }
  };

  return (
    <div className="flex min-h-screen flex-col justify-center bg-[var(--ff-canvas)] px-4 py-8 text-ink sm:px-6">
      <div className="mx-auto w-full max-w-lg">
        <div className="mb-5 flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#163a2b] text-white">
              <Sprout className="h-5 w-5" />
            </div>
            <div>
              <p className="text-base font-semibold leading-tight text-ink">
                FieldFrost
              </p>
              <p className="text-[11px] text-ink-muted">Account Registration</p>
            </div>
          </div>
          <ThemeToggle />
        </div>

        <div className="card-surface p-6 sm:p-8">
          {configErrorMessage && (
            <div
              role="alert"
              className="mb-4 flex items-start gap-2 rounded-xl border border-amber-200 bg-amber-50 px-3.5 py-2.5 text-xs font-medium text-amber-800 dark:border-amber-800 dark:bg-amber-950/50 dark:text-amber-300"
            >
              <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
              <span>{configErrorMessage}</span>
            </div>
          )}

          {stage === 'register' && (
            <>
              <span className="inline-flex items-center gap-1.5 rounded-full border border-[#b7dcc6] bg-[#e6f3ec] px-2.5 py-0.5 text-[11px] font-semibold text-[#163a2b] dark:border-[#2a543e] dark:bg-[#1a3326] dark:text-[#7ee2a8]">
                <ShieldCheck className="h-3.5 w-3.5" />
                Secured by Amazon Cognito
              </span>

              <h1 className="mt-3 text-2xl font-semibold tracking-tight text-ink">
                Create your FieldFrost account
              </h1>
              <p className="mt-1 text-sm text-ink-secondary">
                Register with your email to monitor fields, weather, and alerts securely.
              </p>

              {formError && (
                <div
                  role="alert"
                  className="mt-4 rounded-xl border border-red-200 bg-red-50 px-3.5 py-2.5 text-xs font-medium text-red-700 dark:border-red-800 dark:bg-red-950/50 dark:text-red-300"
                >
                  {formError}
                </div>
              )}

              <form onSubmit={handleRegisterSubmit} className="mt-5 space-y-4" noValidate>
                <div>
                  <label htmlFor="reg-name" className="mb-1.5 block text-xs font-semibold text-ink">
                    Full name
                  </label>
                  <input
                    id="reg-name"
                    type="text"
                    autoComplete="name"
                    value={form.fullName}
                    onChange={(e) => update('fullName', e.target.value)}
                    placeholder="e.g. Ravi Kumar"
                    className="input-field"
                  />
                  {errors.fullName && (
                    <p className="mt-1 text-xs text-red-600 dark:text-red-400">{errors.fullName}</p>
                  )}
                </div>

                <div className="grid gap-4 sm:grid-cols-2">
                  <div>
                    <label htmlFor="reg-email" className="mb-1.5 block text-xs font-semibold text-ink">
                      Email address
                    </label>
                    <input
                      id="reg-email"
                      type="email"
                      autoComplete="email"
                      value={form.email}
                      onChange={(e) => update('email', e.target.value)}
                      placeholder="name@example.com"
                      className="input-field"
                    />
                    {errors.email && (
                      <p className="mt-1 text-xs text-red-600 dark:text-red-400">{errors.email}</p>
                    )}
                  </div>

                  <div>
                    <label htmlFor="reg-phone" className="mb-1.5 block text-xs font-semibold text-ink">
                      Phone number
                    </label>
                    <input
                      id="reg-phone"
                      type="tel"
                      autoComplete="tel"
                      value={form.phone}
                      onChange={(e) => update('phone', e.target.value)}
                      placeholder="+91 98765 43210"
                      className="input-field"
                    />
                    {errors.phone && (
                      <p className="mt-1 text-xs text-red-600 dark:text-red-400">{errors.phone}</p>
                    )}
                  </div>
                </div>

                <div>
                  <label htmlFor="reg-password" className="mb-1.5 block text-xs font-semibold text-ink">
                    Password
                  </label>
                  <div className="relative">
                    <input
                      id="reg-password"
                      type={showPassword ? 'text' : 'password'}
                      autoComplete="new-password"
                      value={form.password}
                      onChange={(e) => update('password', e.target.value)}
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
                  {form.password && (
                    <div className="mt-2">
                      <div className="flex items-center justify-between text-[11px] text-ink-muted">
                        <span>Password strength</span>
                        <span className="font-semibold text-ink">{strength.label}</span>
                      </div>
                      <div className="mt-1 grid grid-cols-5 gap-1">
                        {[1, 2, 3, 4, 5].map((step) => (
                          <div
                            key={step}
                            className={`h-1.5 rounded-full ${
                              step <= strength.score ? strength.color : 'bg-[var(--ff-border)]'
                            }`}
                          />
                        ))}
                      </div>
                    </div>
                  )}
                  {errors.password && (
                    <p className="mt-1 text-xs text-red-600 dark:text-red-400">{errors.password}</p>
                  )}
                </div>

                <div>
                  <label htmlFor="reg-confirm" className="mb-1.5 block text-xs font-semibold text-ink">
                    Confirm password
                  </label>
                  <input
                    id="reg-confirm"
                    type={showPassword ? 'text' : 'password'}
                    autoComplete="new-password"
                    value={form.confirmPassword}
                    onChange={(e) => update('confirmPassword', e.target.value)}
                    placeholder="Re-enter password"
                    className="input-field"
                  />
                  {errors.confirmPassword && (
                    <p className="mt-1 text-xs text-red-600 dark:text-red-400">
                      {errors.confirmPassword}
                    </p>
                  )}
                </div>

                <div>
                  <label className="flex cursor-pointer items-start gap-2 text-xs leading-relaxed text-ink-secondary">
                    <input
                      type="checkbox"
                      checked={form.acceptedTerms}
                      onChange={(e) => update('acceptedTerms', e.target.checked)}
                      className="mt-0.5 h-4 w-4 rounded border-subtle accent-[#163a2b]"
                    />
                    <span>
                      I accept the FieldFrost terms of use and privacy notice.
                    </span>
                  </label>
                  {errors.acceptedTerms && (
                    <p className="mt-1 text-xs text-red-600 dark:text-red-400">
                      {errors.acceptedTerms}
                    </p>
                  )}
                </div>

                <button
                  type="submit"
                  disabled={authLoading || !isCognitoConfigured}
                  className="btn-primary w-full py-2.5 disabled:opacity-60"
                >
                  {authLoading && <Loader2 className="h-4 w-4 animate-spin" />}
                  {authLoading ? 'Creating account...' : 'Create account'}
                </button>
              </form>

              <p className="mt-6 text-center text-xs text-ink-secondary">
                Already have an account?{' '}
                <button
                  type="button"
                  onClick={() => onSwitchView('login')}
                  className="font-semibold text-[#163a2b] hover:underline dark:text-[#6ed497] cursor-pointer"
                >
                  Back to sign in
                </button>
              </p>
            </>
          )}

          {stage === 'verify' && (
            <>
              <button
                type="button"
                onClick={() => setStage('register')}
                className="mb-4 inline-flex items-center gap-1.5 text-xs font-medium text-ink-secondary hover:text-ink cursor-pointer"
              >
                <ArrowLeft className="h-3.5 w-3.5" />
                Back to registration
              </button>

              <div className="flex items-center gap-2.5">
                <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#e6f3ec] text-[#163a2b] dark:bg-[#1a3326] dark:text-[#7ee2a8]">
                  <MailCheck className="h-5 w-5" />
                </div>
                <div>
                  <h1 className="text-xl font-semibold tracking-tight text-ink">
                    Verify your email
                  </h1>
                  <p className="text-xs text-ink-secondary">
                    Enter the verification code sent to your inbox.
                  </p>
                </div>
              </div>

              {otpNotice && (
                <div className="mt-4 rounded-xl border border-[#b7dcc6] bg-[#f2f9f5] px-3.5 py-2.5 text-xs text-[#163a2b] dark:border-[#2a543e] dark:bg-[#162920] dark:text-[#a8e0bd]">
                  {otpNotice}
                </div>
              )}

              {otpError && (
                <div
                  role="alert"
                  className="mt-4 rounded-xl border border-red-200 bg-red-50 px-3.5 py-2.5 text-xs font-medium text-red-700 dark:border-red-800 dark:bg-red-950/50 dark:text-red-300"
                >
                  {otpError}
                </div>
              )}

              <form onSubmit={handleVerifySubmit} className="mt-5 space-y-4" noValidate>
                <div>
                  <label htmlFor="otp-email" className="mb-1.5 block text-xs font-semibold text-ink">
                    Email address
                  </label>
                  <input
                    id="otp-email"
                    type="email"
                    autoComplete="email"
                    value={otpEmail}
                    onChange={(e) => setOtpEmail(e.target.value)}
                    placeholder="name@example.com"
                    className="input-field"
                  />
                </div>

                <div>
                  <label htmlFor="otp-code" className="mb-1.5 block text-xs font-semibold text-ink">
                    Verification code (OTP)
                  </label>
                  <input
                    id="otp-code"
                    type="text"
                    inputMode="numeric"
                    autoComplete="one-time-code"
                    value={otpCode}
                    onChange={(e) => setOtpCode(e.target.value)}
                    placeholder="Enter 6-digit code"
                    className="input-field tracking-widest"
                  />
                </div>

                <button
                  type="submit"
                  disabled={authLoading || !isCognitoConfigured}
                  className="btn-primary w-full py-2.5 disabled:opacity-60"
                >
                  {authLoading && <Loader2 className="h-4 w-4 animate-spin" />}
                  {authLoading ? 'Verifying...' : 'Verify email'}
                </button>
              </form>

              <div className="mt-4 flex items-center justify-between text-xs text-ink-secondary">
                <span>Did not receive the code?</span>
                <button
                  type="button"
                  onClick={handleResendCode}
                  disabled={resending || cooldown > 0 || !isCognitoConfigured}
                  className="inline-flex items-center gap-1 font-semibold text-[#163a2b] hover:underline disabled:cursor-not-allowed disabled:opacity-50 dark:text-[#6ed497] cursor-pointer"
                >
                  {resending && <Loader2 className="h-3 w-3 animate-spin" />}
                  {cooldown > 0 ? `Resend in ${cooldown}s` : 'Resend code'}
                </button>
              </div>
            </>
          )}

          {stage === 'verified' && (
            <div className="space-y-4 text-center py-2">
              <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-[#e6f3ec] text-[#2f855a] dark:bg-[#1a3326] dark:text-[#6ed497]">
                <CheckCircle2 className="h-6 w-6" />
              </div>
              <h1 className="text-2xl font-semibold tracking-tight text-ink">
                Email verified
              </h1>
              <p className="text-sm text-ink-secondary">
                {pendingAccount?.fullName
                  ? `Welcome, ${pendingAccount.fullName}. `
                  : ''}
                Your account for{' '}
                <strong className="text-ink">{otpEmail}</strong> is confirmed and
                ready. Please sign in to access FieldFrost.
              </p>
              <button
                type="button"
                onClick={() => onSwitchView('login')}
                className="btn-primary w-full py-2.5"
              >
                Continue to sign in
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
