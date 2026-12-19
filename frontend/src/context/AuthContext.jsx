import { createContext, useCallback, useContext, useEffect, useState } from 'react';
import { cognitoConfigStatus, isCognitoConfigured } from '../services/amplifyConfig.js';
import {
  confirmEmailSignUp,
  confirmPasswordReset,
  getAccessToken,
  getCurrentUserProfile,
  getIdToken,
  loginWithEmail,
  logoutUser,
  registerUser,
  requestPasswordReset,
  resendConfirmationCode,
  updateUserProfile,
} from '../services/authService.js';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [authInitializing, setAuthInitializing] = useState(true);
  const [authLoading, setAuthLoading] = useState(false);
  const [authError, setAuthError] = useState(null);

  const restoreSession = useCallback(async () => {
    if (!isCognitoConfigured) {
      setUser(null);
      setAuthError(
        cognitoConfigStatus.error ||
          `Amazon Cognito is not configured. Missing: ${cognitoConfigStatus.missingEnvVars.join(', ')}.`
      );
      setAuthInitializing(false);
      return null;
    }

    setAuthError(null);
    try {
      const profile = await getCurrentUserProfile();
      setUser(profile);
      return profile;
    } catch (err) {
      setUser(null);
      setAuthError(err?.message || 'Unable to restore your authentication session.');
      return null;
    } finally {
      setAuthInitializing(false);
    }
  }, []);

  useEffect(() => {
    let active = true;
    (async () => {
      if (!active) return;
      await restoreSession();
    })();
    return () => {
      active = false;
    };
  }, [restoreSession]);

  const login = useCallback(async (credentials) => {
    setAuthLoading(true);
    setAuthError(null);
    try {
      const sessionUser = await loginWithEmail(credentials);
      setUser(sessionUser);
      return sessionUser;
    } catch (err) {
      setAuthError(err?.message || 'Unable to sign in right now.');
      throw err;
    } finally {
      setAuthLoading(false);
    }
  }, []);

  const register = useCallback(async (payload) => {
    setAuthLoading(true);
    setAuthError(null);
    try {
      // Returns registration status (including confirmationRequired + validated phone).
      // Does NOT sign in or assign admin privileges before OTP verification.
      return await registerUser(payload);
    } catch (err) {
      setAuthError(err?.message || 'Unable to create your account right now.');
      throw err;
    } finally {
      setAuthLoading(false);
    }
  }, []);

  const confirmSignUp = useCallback(async (payload) => {
    setAuthLoading(true);
    setAuthError(null);
    try {
      return await confirmEmailSignUp(payload);
    } catch (err) {
      setAuthError(err?.message || 'Unable to confirm your verification code.');
      throw err;
    } finally {
      setAuthLoading(false);
    }
  }, []);

  const resendCode = useCallback(async (email) => {
    setAuthLoading(true);
    setAuthError(null);
    try {
      return await resendConfirmationCode(email);
    } catch (err) {
      setAuthError(err?.message || 'Unable to resend verification code.');
      throw err;
    } finally {
      setAuthLoading(false);
    }
  }, []);

  const resetPassword = useCallback(async (email) => {
    setAuthLoading(true);
    setAuthError(null);
    try {
      return await requestPasswordReset(email);
    } catch (err) {
      setAuthError(err?.message || 'Unable to request password reset.');
      throw err;
    } finally {
      setAuthLoading(false);
    }
  }, []);

  const confirmResetPassword = useCallback(async (payload) => {
    setAuthLoading(true);
    setAuthError(null);
    try {
      return await confirmPasswordReset(payload);
    } catch (err) {
      setAuthError(err?.message || 'Unable to reset your password.');
      throw err;
    } finally {
      setAuthLoading(false);
    }
  }, []);

  const updateProfile = useCallback(
    async (updates) => {
      if (!user) return null;
      setAuthLoading(true);
      setAuthError(null);
      try {
        const updated = await updateUserProfile(user, updates);
        setUser(updated);
        return updated;
      } catch (err) {
        setAuthError(err?.message || 'Unable to update your profile.');
        throw err;
      } finally {
        setAuthLoading(false);
      }
    },
    [user]
  );

  const logout = useCallback(async () => {
    setAuthLoading(true);
    setAuthError(null);
    try {
      await logoutUser();
    } finally {
      setUser(null);
      setAuthLoading(false);
    }
  }, []);

  // Roles strictly reflect verified Cognito group membership claims
  const groups = Array.isArray(user?.groups) ? user.groups : [];
  const isAuthenticated = Boolean(user);
  const isAdmin = Boolean(isAuthenticated && groups.includes('admins'));
  const isFarmer = Boolean(isAuthenticated && groups.includes('farmers'));
  const role = isAdmin ? 'admin' : isFarmer ? 'farmer' : null;

  return (
    <AuthContext.Provider
      value={{
        user,
        isAuthenticated,
        isAdmin,
        isFarmer,
        role,
        groups,
        authInitializing,
        authLoading,
        authError,
        authConfigStatus: cognitoConfigStatus,
        isCognitoConfigured,
        restoreSession,
        login,
        register,
        confirmSignUp,
        resendCode,
        resetPassword,
        confirmResetPassword,
        updateProfile,
        logout,
        getAccessToken,
        getIdToken,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used within AuthProvider');
  return ctx;
}
