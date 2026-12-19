import { Amplify } from 'aws-amplify';

/**
 * AWS Amplify v6 configuration for FieldFrost 3.0 (Amazon Cognito User Pool).
 *
 * Reads configuration exclusively from Vite environment variables:
 *   - VITE_AWS_REGION
 *   - VITE_COGNITO_USER_POOL_ID
 *   - VITE_COGNITO_USER_POOL_CLIENT_ID
 *
 * No AWS credentials, User Pool IDs, or App Client IDs are hardcoded.
 * Uses a public SPA Cognito App Client (no client secret).
 */

const awsRegion = (import.meta.env.VITE_AWS_REGION || '').trim();
const userPoolId = (import.meta.env.VITE_COGNITO_USER_POOL_ID || '').trim();
const userPoolClientId = (import.meta.env.VITE_COGNITO_USER_POOL_CLIENT_ID || '').trim();

const requiredEnv = {
  VITE_AWS_REGION: awsRegion,
  VITE_COGNITO_USER_POOL_ID: userPoolId,
  VITE_COGNITO_USER_POOL_CLIENT_ID: userPoolClientId,
};

export const missingCognitoEnvVars = Object.entries(requiredEnv)
  .filter(([, value]) => !value)
  .map(([key]) => key);

function extractUserPoolRegion(poolId) {
  const separatorIndex = poolId.indexOf('_');
  if (separatorIndex <= 0) {
    return null;
  }
  return poolId.slice(0, separatorIndex).trim() || null;
}

const userPoolRegion = userPoolId ? extractUserPoolRegion(userPoolId) : null;

let configError = null;
if (missingCognitoEnvVars.length === 0) {
  if (!userPoolRegion) {
    configError =
      'Invalid VITE_COGNITO_USER_POOL_ID format. Expected "<region>_<pool-id>".';
  } else if (userPoolRegion !== awsRegion) {
    configError = `Cognito region mismatch: VITE_AWS_REGION is "${awsRegion}", but VITE_COGNITO_USER_POOL_ID belongs to "${userPoolRegion}".`;
  }
}

export const isCognitoConfigured =
  missingCognitoEnvVars.length === 0 && !configError;

export const cognitoConfigStatus = Object.freeze({
  configured: isCognitoConfigured,
  region: awsRegion || null,
  userPoolRegion,
  missingEnvVars: missingCognitoEnvVars,
  error: configError,
});

export function configureAmplify() {
  if (!isCognitoConfigured) {
    return cognitoConfigStatus;
  }

  Amplify.configure({
    Auth: {
      Cognito: {
        userPoolId,
        userPoolClientId,
        loginWith: {
          email: true,
        },
        signUpVerificationMethod: 'code',
      },
    },
  });

  return cognitoConfigStatus;
}

configureAmplify();
