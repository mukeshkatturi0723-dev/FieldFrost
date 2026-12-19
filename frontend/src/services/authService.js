import {
  confirmResetPassword as amplifyConfirmResetPassword,
  confirmSignUp as amplifyConfirmSignUp,
  fetchAuthSession as amplifyFetchAuthSession,
  fetchUserAttributes,
  getCurrentUser as amplifyGetCurrentUser,
  resendSignUpCode as amplifyResendSignUpCode,
  resetPassword as amplifyResetPassword,
  signIn as amplifySignIn,
  signOut as amplifySignOut,
  signUp as amplifySignUp,
  updateUserAttributes,
} from 'aws-amplify/auth';
import { cognitoUserPoolsTokenProvider } from 'aws-amplify/auth/cognito';
import { defaultStorage, sessionStorage as amplifySessionStorage } from 'aws-amplify/utils';
import { cognitoConfigStatus, isCognitoConfigured } from './amplifyConfig.js';

/**
 * Amazon Cognito Authentication Service (AWS Amplify v6).
 *
 * SECURITY GUARANTEES:
 * - Passwords and tokens are NEVER stored manually in localStorage or sessionStorage.
 * - Amplify manages token persistence internally; "Remember me" switches between
 *   Amplify's defaultStorage and Amplify's sessionStorage adapter.
 * - Role/group membership (`farmers` / `admins`) is derived strictly from verified
 *   Cognito token claims (`cognito:groups`), never from frontend inputs.
 * - If Cognito configuration is missing or invalid, functions throw a clear
 *   configuration error and NEVER fall back to demo authentication.
 */

const ADMIN_GROUP = 'admins';
const FARMER_GROUP = 'farmers';

/**
 * Kept as a non-authenticated email hint for existing UI imports until Login.jsx
 * is updated in the next step. Never used for automatic demo sign-in.
 */
export const DEMO_USER = Object.freeze({
  email: 'farmer@fieldfrost.demo',
});

function assertCognitoConfigured() {
  if (!isCognitoConfigured) {
    if (cognitoConfigStatus.error) {
      throw new Error(cognitoConfigStatus.error);
    }
    const missing = cognitoConfigStatus.missingEnvVars.join(', ');
    throw new Error(
      `Amazon Cognito is not configured. Missing environment variable(s): ${missing}.`
    );
  }
}

function normalizeEmail(email) {
  return String(email || '').trim().toLowerCase();
}

function normalizePhoneE164(phone) {
  const raw = String(phone || '').trim();
  if (!raw) return null;
  const cleaned = raw.replace(/[\s()-]+/g, '');
  if (cleaned.startsWith('+')) {
    return /^\+\d{8,15}$/.test(cleaned) ? cleaned : null;
  }
  const digits = cleaned.replace(/\D/g, '');
  if (digits.length === 10) {
    return `+91${digits}`;
  }
  if (digits.length >= 11 && digits.length <= 15) {
    return `+${digits}`;
  }
  return null;
}

function extractGroupsFromPayload(payload = {}) {
  const raw = payload?.['cognito:groups'];
  if (!raw) return [];
  if (Array.isArray(raw)) {
    return [...new Set(raw.map((g) => String(g).trim()).filter(Boolean))];
  }
  if (typeof raw === 'string') {
    const trimmed = raw.trim();
    if (trimmed.startsWith('[') && trimmed.endsWith(']')) {
      try {
        const parsed = JSON.parse(trimmed);
        if (Array.isArray(parsed)) {
          return [...new Set(parsed.map((g) => String(g).trim()).filter(Boolean))];
        }
      } catch {
        // fall through to bracket split
      }
      return [
        ...new Set(
          trimmed
            .slice(1, -1)
            .split(/[\s,]+/)
            .map((g) => g.replace(/['"]/g, '').trim())
            .filter(Boolean)
        ),
      ];
    }
    return [
      ...new Set(
        trimmed
          .split(',')
          .map((g) => g.trim())
          .filter(Boolean)
      ),
    ];
  }
  return [];
}

function formatCognitoError(err, fallbackMessage) {
  const code = err?.name || err?.code || '';
  const message = String(err?.message || '');

  switch (code) {
    case 'UserNotConfirmedException': {
      const error = new Error(
        'Your email address has not been verified yet. Please enter the verification code sent to your email.'
      );
      error.code = 'UserNotConfirmedException';
      return error;
    }
    case 'NotAuthorizedException':
    case 'UserNotFoundException': {
      const error = new Error('Incorrect email address or password.');
      error.code = code;
      return error;
    }
    case 'UsernameExistsException': {
      const error = new Error(
        'An account with this email address already exists. Please sign in or reset your password.'
      );
      error.code = 'UsernameExistsException';
      return error;
    }
    case 'ExpiredCodeException': {
      const error = new Error(
        'Your verification code has expired. Please request a new code and try again.'
      );
      error.code = 'ExpiredCodeException';
      return error;
    }
    case 'CodeMismatchException': {
      const error = new Error('Invalid verification code. Please check the code and try again.');
      error.code = 'CodeMismatchException';
      return error;
    }
    case 'InvalidPasswordException': {
      const error = new Error(
        'Password does not meet security requirements (minimum 8 characters with uppercase, lowercase, number, and symbol).'
      );
      error.code = 'InvalidPasswordException';
      return error;
    }
    case 'InvalidParameterException': {
      const error = new Error(
        message || 'One or more provided details are invalid. Please check your input.'
      );
      error.code = 'InvalidParameterException';
      return error;
    }
    case 'LimitExceededException':
    case 'TooManyRequestsException': {
      const error = new Error(
        'Too many attempts. Please wait a few minutes before trying again.'
      );
      error.code = code;
      return error;
    }
    case 'UserAlreadyAuthenticatedException': {
      const error = new Error('You are already signed in.');
      error.code = code;
      return error;
    }
    default: {
      const error = new Error(message || fallbackMessage);
      error.code = code || 'AuthError';
      return error;
    }
  }
}

function applyRememberMeStorage(rememberMe) {
  cognitoUserPoolsTokenProvider.setKeyValueStorage(
    rememberMe ? defaultStorage : amplifySessionStorage
  );
}

function buildUserProfile({ user, attributes = {}, session }) {
  const idPayload = session?.tokens?.idToken?.payload || {};
  const accessPayload = session?.tokens?.accessToken?.payload || {};

  // Combine groups from verified ID & access token claims only (never frontend input)
  const groups = [
    ...new Set([
      ...extractGroupsFromPayload(idPayload),
      ...extractGroupsFromPayload(accessPayload),
    ]),
  ];

  const isAdmin = groups.includes(ADMIN_GROUP);
  const role = isAdmin ? 'admin' : groups.includes(FARMER_GROUP) ? 'farmer' : 'farmer';
  const email = attributes.email || idPayload.email || '';

  return {
    id: user?.userId || idPayload.sub || '',
    username: user?.username || email,
    fullName: attributes.name || idPayload.name || email.split('@')[0] || 'Farmer',
    email,
    phone: attributes.phone_number || idPayload.phone_number || '',
    groups,
    role,
    isAdmin,
    isDemo: false,
  };
}

/**
 * Retrieve the currently authenticated Cognito user and role metadata.
 * Returns null if no active session exists.
 */
export async function getCurrentUserProfile() {
  assertCognitoConfigured();
  try {
    const user = await amplifyGetCurrentUser();
    const session = await amplifyFetchAuthSession();
    let attributes = {};
    try {
      attributes = await fetchUserAttributes();
    } catch {
      attributes = {};
    }
    return buildUserProfile({ user, attributes, session });
  } catch {
    return null;
  }
}

/**
 * Legacy helper name retained for compatibility.
 * Cognito sessions are restored asynchronously via getCurrentUserProfile().
 */
export function getStoredSession() {
  return null;
}

/**
 * Fetch the active Cognito auth session (accessToken, idToken, groups).
 */
export async function fetchAuthSession(options = {}) {
  assertCognitoConfigured();
  try {
    const session = await amplifyFetchAuthSession(options);
    const idToken = session.tokens?.idToken?.toString() || null;
    const accessToken = session.tokens?.accessToken?.toString() || null;
    const groups = [
      ...new Set([
        ...extractGroupsFromPayload(session.tokens?.idToken?.payload),
        ...extractGroupsFromPayload(session.tokens?.accessToken?.payload),
      ]),
    ];
    return {
      session,
      idToken,
      accessToken,
      groups,
      isAdmin: groups.includes(ADMIN_GROUP),
    };
  } catch (err) {
    throw formatCognitoError(err, 'Unable to retrieve your authentication session.');
  }
}

/**
 * Return the current Cognito Access Token string (or null when signed out).
 */
export async function getAccessToken() {
  if (!isCognitoConfigured) {
    return null;
  }
  try {
    const session = await amplifyFetchAuthSession();
    return session.tokens?.accessToken?.toString() || null;
  } catch {
    return null;
  }
}

/**
 * Return the current Cognito ID Token string for API Gateway JWT authorization.
 */
export async function getIdToken() {
  if (!isCognitoConfigured) {
    return null;
  }
  try {
    const session = await amplifyFetchAuthSession();
    return session.tokens?.idToken?.toString() || null;
  } catch {
    return null;
  }
}

/**
 * Sign in with email and password via Amazon Cognito.
 */
export async function loginWithEmail({ email, password, rememberMe = true }) {
  assertCognitoConfigured();

  const username = normalizeEmail(email);
  if (!username || !password) {
    throw new Error('Please enter both your email address and password.');
  }

  applyRememberMeStorage(Boolean(rememberMe));

  try {
    const result = await amplifySignIn({ username, password });

    if (!result.isSignedIn) {
      const nextStep = result.nextStep?.signInStep;
      if (nextStep === 'CONFIRM_SIGN_UP') {
        const error = new Error(
          'Your email address has not been verified yet. Please enter the verification code sent to your email.'
        );
        error.code = 'UserNotConfirmedException';
        error.email = username;
        throw error;
      }
      throw new Error(`Additional authentication step required: ${nextStep || 'UNKNOWN'}.`);
    }

    const user = await amplifyGetCurrentUser();
    const session = await amplifyFetchAuthSession({ forceRefresh: true });
    let attributes = {};
    try {
      attributes = await fetchUserAttributes();
    } catch {
      attributes = {};
    }
    return buildUserProfile({ user, attributes, session });
  } catch (err) {
    if (err?.code === 'UserNotConfirmedException') {
      throw err;
    }
    throw formatCognitoError(err, 'Unable to sign in right now. Please try again.');
  }
}

/**
 * Register a new standard farmer account with Cognito.
 * Cognito's PostConfirmation trigger assigns the user to the `farmers` group.
 * Never accepts or assigns admin privileges from frontend data.
 */
export async function registerUser({ fullName, email, phone, password }) {
  assertCognitoConfigured();

  const normalizedName = String(fullName || '').trim();
  const username = normalizeEmail(email);
  if (!normalizedName || !username || !password) {
    throw new Error('Please complete all required registration fields.');
  }

  const userAttributes = {
    email: username,
    name: normalizedName,
  };

  let normalizedPhone = '';
  if (phone && String(phone).trim()) {
    const e164Phone = normalizePhoneE164(phone);
    if (!e164Phone) {
      throw new Error(
        'Please enter a valid phone number (e.g., +919876543210 or 10-digit Indian number).'
      );
    }
    normalizedPhone = e164Phone;
  }

  try {
    const result = await amplifySignUp({
      username,
      password,
      options: {
        userAttributes,
      },
    });
    return {
      userId: result.userId || null,
      email: username,
      phone: normalizedPhone,
      isSignUpComplete: result.isSignUpComplete,
      nextStep: result.nextStep,
      confirmationRequired: result.nextStep?.signUpStep === 'CONFIRM_SIGN_UP',
    };
  } catch (err) {
    throw formatCognitoError(err, 'Unable to create your account right now.');
  }
}

/**
 * Confirm a newly registered user's email address using the OTP code.
 */
export async function confirmEmailSignUp({ email, code }) {
  assertCognitoConfigured();

  const username = normalizeEmail(email);
  const confirmationCode = String(code || '').trim();
  if (!username || !confirmationCode) {
    throw new Error('Email address and verification code are required.');
  }

  try {
    const result = await amplifyConfirmSignUp({
      username,
      confirmationCode,
    });
    return {
      isSignUpComplete: result.isSignUpComplete,
      nextStep: result.nextStep,
    };
  } catch (err) {
    throw formatCognitoError(err, 'Unable to verify your email code.');
  }
}

/**
 * Resend the email verification OTP code for an unverified account.
 */
export async function resendConfirmationCode(email) {
  assertCognitoConfigured();

  const username = normalizeEmail(email);
  if (!username) {
    throw new Error('Please enter your email address.');
  }

  try {
    const result = await amplifyResendSignUpCode({ username });
    return {
      ok: true,
      destination: result.destination || username,
      message: `A new verification code has been sent to ${result.destination || username}.`,
    };
  } catch (err) {
    throw formatCognitoError(err, 'Unable to resend verification code right now.');
  }
}

/**
 * Start password recovery by sending a reset OTP code via Cognito.
 */
export async function requestPasswordReset(email) {
  assertCognitoConfigured();

  const username = normalizeEmail(email);
  if (!username) {
    throw new Error('Please enter your email address.');
  }

  try {
    const result = await amplifyResetPassword({ username });
    const destination = result.nextStep?.codeDeliveryDetails?.destination || username;
    return {
      ok: true,
      email: username,
      nextStep: result.nextStep,
      destination,
      message: `A password reset code has been sent to ${destination}.`,
    };
  } catch (err) {
    throw formatCognitoError(err, 'Unable to start password recovery right now.');
  }
}

/**
 * Complete password recovery using the OTP code and new password.
 */
export async function confirmPasswordReset({ email, code, newPassword }) {
  assertCognitoConfigured();

  const username = normalizeEmail(email);
  const confirmationCode = String(code || '').trim();
  if (!username || !confirmationCode || !newPassword) {
    throw new Error('Email, verification code, and new password are required.');
  }

  try {
    await amplifyConfirmResetPassword({
      username,
      confirmationCode,
      newPassword,
    });
    return {
      ok: true,
      message: 'Your password has been reset. You can now sign in with your new password.',
    };
  } catch (err) {
    throw formatCognitoError(err, 'Unable to reset your password right now.');
  }
}

/**
 * Update allowed user profile attributes in Cognito (never role/groups).
 */
export async function updateUserProfile(currentUser, updates) {
  assertCognitoConfigured();

  const attrsToUpdate = {};
  if (updates.fullName && String(updates.fullName).trim()) {
    attrsToUpdate.name = String(updates.fullName).trim();
  }
  let validatedPhone = currentUser?.phone || '';
  if (updates.phone !== undefined) {
    const raw = String(updates.phone || '').trim();
    if (raw) {
      const e164Phone = normalizePhoneE164(raw);
      if (!e164Phone) {
        throw new Error('Please enter a valid phone number.');
      }
      validatedPhone = e164Phone;
    } else {
      validatedPhone = '';
    }
  }

  try {
    if (Object.keys(attrsToUpdate).length > 0) {
      await updateUserAttributes({ userAttributes: attrsToUpdate });
    }
    const refreshed = await getCurrentUserProfile();
    return refreshed
      ? {
          ...refreshed,
          phone: validatedPhone || refreshed.phone || '',
        }
      : {
          ...currentUser,
          fullName: attrsToUpdate.name || currentUser?.fullName,
          phone: validatedPhone,
        };
  } catch (err) {
    throw formatCognitoError(err, 'Unable to update your profile right now.');
  }
}

/**
 * Sign out from Amazon Cognito and clear Amplify-managed tokens.
 */
export async function logoutUser() {
  assertCognitoConfigured();
  try {
    await amplifySignOut();
  } catch (err) {
    throw formatCognitoError(err, 'Unable to sign out cleanly.');
  }
}

// Compatibility aliases for existing AuthContext.jsx imports until AuthContext is updated
export const registerDemoAccount = registerUser;
export const updateDemoProfile = updateUserProfile;
export const logoutDemoSession = logoutUser;
