import axios from 'axios';
import {
  CROPS,
  DATA_NOTICE,
  SAMPLE_LOCATIONS,
} from '../data/mockWeather.js';
import { getAccessToken } from './authService.js';
import { loadReports } from './reportsService.js';

/**
 * FieldFrost API configuration.
 *
 * - Demo mode (default): when VITE_API_BASE_URL is empty/unset, helpers that
 *   support local demo data explicitly return `{ mode: 'demo', isSampleData: true }`.
 * - Live backend mode: when VITE_API_BASE_URL is set to a deployed API Gateway
 *   URL, requests go directly to AWS API Gateway with the Cognito ACCESS TOKEN
 *   attached as `Authorization: Bearer <access_token>`. Failures throw normalized
 *   errors and NEVER silently fall back to mock data or demo authentication.
 *
 * Never store AWS credentials or secret keys in frontend code or .env files.
 */
const RAW_API_BASE_URL = (import.meta.env.VITE_API_BASE_URL || '').trim();
export const API_BASE_URL = RAW_API_BASE_URL.replace(/\/+$/, '');
export const IS_LIVE_BACKEND_CONFIGURED = Boolean(API_BASE_URL);
export const API_MODE = IS_LIVE_BACKEND_CONFIGURED ? 'live' : 'demo';
export const DEFAULT_PAGE_SIZE = 50;
export const MAX_PAGE_SIZE = 200;

const PUBLIC_PATHS = new Set(['/health']);

function isPublicRequest(config) {
  if (config?.skipAuth === true) return true;
  const rawUrl = String(config?.url || '');
  const pathOnly = rawUrl.split('?')[0].replace(/\/+$/, '') || '/';
  return PUBLIC_PATHS.has(pathOnly);
}

function buildPaginationParams(options = {}) {
  const params = {};
  if (options?.limit !== undefined && options?.limit !== null && options?.limit !== '') {
    const parsed = Number(options.limit);
    if (Number.isInteger(parsed) && parsed >= 1 && parsed <= MAX_PAGE_SIZE) {
      params.limit = parsed;
    }
  } else {
    params.limit = DEFAULT_PAGE_SIZE;
  }
  if (typeof options?.nextToken === 'string' && options.nextToken.trim()) {
    params.nextToken = options.nextToken.trim();
  }
  if (typeof options?.scope === 'string' && options.scope.trim()) {
    params.scope = options.scope.trim();
  }
  return params;
}

/**
 * Normalize Axios, HTTP, timeout, and network errors into a consistent Error object.
 */
export function normalizeApiError(error) {
  if (error?.isNormalizedApiError) {
    return error;
  }

  const isTimeout =
    error?.code === 'ECONNABORTED' ||
    String(error?.message || '').toLowerCase().includes('timeout');
  const status = error?.response?.status ?? error?.status ?? null;
  const backendMessage =
    error?.response?.data?.error || error?.response?.data?.message || '';

  let message;
  let code = error?.code || 'API_ERROR';

  if (isTimeout) {
    message = 'Request timed out. Please check your internet connection and try again.';
    code = 'TIMEOUT';
  } else if (!error?.response && status === null) {
    message = 'Network error. Unable to reach the server right now.';
    code = 'NETWORK_ERROR';
  } else if (status === 400) {
    message = backendMessage || 'Invalid request. Please check your details and try again.';
    code = 'BAD_REQUEST';
  } else if (status === 401) {
    message =
      backendMessage ||
      'Your session has expired or you are not signed in. Please sign in again.';
    code = 'UNAUTHORIZED';
  } else if (status === 403) {
    message = backendMessage || 'You do not have permission to perform this action.';
    code = 'FORBIDDEN';
  } else if (status === 404) {
    message = backendMessage || 'The requested record could not be found.';
    code = 'NOT_FOUND';
  } else if (status === 429) {
    message =
      backendMessage || 'Too many requests. Please wait a moment and try again.';
    code = 'RATE_LIMITED';
  } else if (status >= 500) {
    message = backendMessage || 'Server error. Please try again later.';
    code = 'SERVER_ERROR';
  } else {
    message = backendMessage || error?.message || 'An unexpected error occurred.';
  }

  const normalized = new Error(message);
  normalized.isNormalizedApiError = true;
  normalized.status = status;
  normalized.code = code;
  normalized.isTimeout = isTimeout;
  normalized.isNetworkError = !error?.response && status === null && !isTimeout;
  normalized.isUnauthorized = status === 401;
  normalized.isForbidden = status === 403;
  normalized.userMessage = message;
  normalized.originalError = error;
  return normalized;
}

export const apiClient = axios.create({
  baseURL: API_BASE_URL || undefined,
  timeout: 10000,
  headers: {
    'Content-Type': 'application/json',
  },
});

apiClient.interceptors.request.use(async (config) => {
  if (!IS_LIVE_BACKEND_CONFIGURED || isPublicRequest(config)) {
    return config;
  }

  let accessToken = null;
  try {
    accessToken = await getAccessToken();
  } catch (err) {
    return Promise.reject(
      normalizeApiError({
        status: 401,
        code: 'UNAUTHORIZED',
        message:
          err?.message ||
          'Unable to verify your authentication session. Please sign in again.',
      })
    );
  }
  if (!accessToken) {
    const authError = normalizeApiError({
      status: 401,
      code: 'UNAUTHORIZED',
      message:
        'Your session has expired or you are not signed in. Please sign in again.',
    });
    return Promise.reject(authError);
  }

  config.headers = config.headers || {};
  config.headers.Authorization = `Bearer ${accessToken}`;
  return config;
});

apiClient.interceptors.response.use(
  (response) => response,
  (error) => {
    const status = error?.response?.status ?? error?.status;
    if (status === 401 && error?.config) {
      error.config._authFailed = true;
    }
    return Promise.reject(normalizeApiError(error));
  }
);

function requireLiveBackend() {
  if (!IS_LIVE_BACKEND_CONFIGURED) {
    throw new Error(
      'Live AWS backend is not configured. Set VITE_API_BASE_URL in frontend/.env after deploying backend/template.yaml.'
    );
  }
}

export function getLocationById(locationId) {
  return (
    SAMPLE_LOCATIONS.find((loc) => loc.id === locationId) || SAMPLE_LOCATIONS[0]
  );
}

/**
 * Public health check against the configured AWS API Gateway backend.
 * Does not attach an Authorization header.
 */
export async function checkBackendHealth() {
  requireLiveBackend();
  const response = await apiClient.get('/health', { skipAuth: true });
  return { mode: 'live', ...response.data };
}

/**
 * Fetch current weather summary, 7-day forecast, and crop metadata.
 * - Demo mode: returns clearly labeled sample data.
 * - Live mode: calls GET /weather?lat=&lon= and throws on failure (no mock fallback).
 */
export async function fetchDashboardData(locationId = SAMPLE_LOCATIONS[0].id) {
  const loc = getLocationById(locationId);

  if (!IS_LIVE_BACKEND_CONFIGURED) {
    await new Promise((resolve) => setTimeout(resolve, 260));
    return {
      mode: 'demo',
      isSampleData: true,
      lastRefreshedAt: new Date().toLocaleTimeString([], {
        hour: '2-digit',
        minute: '2-digit',
      }),
      notice: {
        ...DATA_NOTICE,
        location: loc.fullLabel,
        locationId: loc.id,
        regionLabel: loc.regionLabel,
        coordinates: loc.coordinates,
      },
      weather: { ...loc.summary },
      forecast: [...loc.forecast],
      crops: [...CROPS],
      locations: SAMPLE_LOCATIONS.map(({ id, name, fullLabel }) => ({
        id,
        name,
        fullLabel,
      })),
    };
  }

  const response = await apiClient.get('/weather', {
    params: {
      lat: loc.coordinates.lat,
      lon: loc.coordinates.lon,
    },
  });
  return {
    mode: 'live',
    isSampleData: false,
    location: loc,
    ...response.data,
  };
}

/**
 * Fetch field/community reports.
 * - Demo mode: reads localStorage demo persistence.
 * - Live mode: calls GET /community-reports with optional pagination.
 */
export async function fetchFieldReports(options = {}) {
  if (!IS_LIVE_BACKEND_CONFIGURED) {
    await new Promise((resolve) => setTimeout(resolve, 160));
    return {
      mode: 'demo',
      isSampleData: true,
      reports: loadReports(),
      nextToken: null,
    };
  }

  const response = await apiClient.get('/community-reports', {
    params: buildPaginationParams(options),
  });
  return {
    mode: 'live',
    isSampleData: false,
    reports: response.data?.reports || [],
    nextToken: response.data?.nextToken || null,
  };
}

export async function createCommunityReport(payload) {
  requireLiveBackend();
  const response = await apiClient.post('/community-reports', payload);
  return {
    mode: 'live',
    report: response.data?.report || null,
  };
}

/**
 * Direct AWS backend helpers (require VITE_API_BASE_URL to be configured).
 * Errors propagate normalized instead of silently returning demo data.
 */
export async function fetchBackendFields(options = {}) {
  requireLiveBackend();
  const response = await apiClient.get('/fields', {
    params: buildPaginationParams(options),
  });
  return {
    mode: 'live',
    fields: response.data?.fields || [],
    nextToken: response.data?.nextToken || null,
  };
}

export async function fetchBackendField(id) {
  requireLiveBackend();
  const response = await apiClient.get(`/fields/${encodeURIComponent(id)}`);
  return { mode: 'live', field: response.data?.field };
}

export async function createBackendField(payload) {
  requireLiveBackend();
  const response = await apiClient.post('/fields', payload);
  return { mode: 'live', field: response.data?.field };
}

export async function updateBackendField(id, payload) {
  requireLiveBackend();
  const response = await apiClient.put(`/fields/${encodeURIComponent(id)}`, payload);
  return { mode: 'live', field: response.data?.field };
}

export async function deleteBackendField(id) {
  requireLiveBackend();
  const response = await apiClient.delete(`/fields/${encodeURIComponent(id)}`);
  return { mode: 'live', ...response.data };
}

export async function fetchBackendFieldRisk(id) {
  requireLiveBackend();
  const response = await apiClient.get(`/fields/${encodeURIComponent(id)}/risk`);
  return { mode: 'live', ...response.data };
}

export async function fetchBackendFarmers(options = {}) {
  requireLiveBackend();
  const response = await apiClient.get('/farmers', {
    params: buildPaginationParams(options),
  });
  return {
    mode: 'live',
    farmers: response.data?.farmers || [],
    nextToken: response.data?.nextToken || null,
  };
}

export async function createBackendFarmer(payload) {
  requireLiveBackend();
  const response = await apiClient.post('/farmers', payload);
  return { mode: 'live', farmer: response.data?.farmer };
}

export async function updateBackendFarmer(id, payload) {
  requireLiveBackend();
  const response = await apiClient.put(`/farmers/${encodeURIComponent(id)}`, payload);
  return { mode: 'live', farmer: response.data?.farmer };
}

export async function deleteBackendFarmer(id) {
  requireLiveBackend();
  const response = await apiClient.delete(`/farmers/${encodeURIComponent(id)}`);
  return { mode: 'live', ...response.data };
}

export async function fetchBackendAlerts(options = {}) {
  requireLiveBackend();
  const response = await apiClient.get('/alerts', {
    params: buildPaginationParams(options),
  });
  return {
    mode: 'live',
    alerts: response.data?.alerts || [],
    nextToken: response.data?.nextToken || null,
  };
}

export async function ackBackendAlert(id) {
  requireLiveBackend();
  const response = await apiClient.post(`/alerts/${encodeURIComponent(id)}/ack`);
  return { mode: 'live', ...response.data };
}

export async function fetchBackendNotifications(options = {}) {
  requireLiveBackend();
  const response = await apiClient.get('/notifications', {
    params: buildPaginationParams(options),
  });
  return {
    mode: 'live',
    notifications: response.data?.notifications || [],
    nextToken: response.data?.nextToken || null,
  };
}

export async function markNotificationRead(id) {
  requireLiveBackend();
  const response = await apiClient.post(`/notifications/${encodeURIComponent(id)}/read`);
  return { mode: 'live', ...response.data };
}

/**
 * Admin-only API helpers (enforced server-side by Cognito `admins` group).
 */
export async function fetchAdminOverview({ refresh = false } = {}) {
  requireLiveBackend();
  const params = refresh ? { refresh: 'true' } : undefined;
  const response = await apiClient.get('/admin/overview', { params });
  return {
    mode: 'live',
    overview: response.data?.overview || null,
    cached: Boolean(response.data?.cached),
    generatedAt: response.data?.generatedAt || null,
  };
}

export async function fetchAdminFarmers(options = {}) {
  requireLiveBackend();
  const response = await apiClient.get('/admin/farmers', {
    params: buildPaginationParams(options),
  });
  return {
    mode: 'live',
    farmers: response.data?.farmers || [],
    nextToken: response.data?.nextToken || null,
  };
}

export async function updateAdminReportStatus(reportId, verificationStatus) {
  requireLiveBackend();
  const response = await apiClient.post(
    `/admin/reports/${encodeURIComponent(reportId)}/status`,
    { verificationStatus }
  );
  return {
    mode: 'live',
    report: response.data?.report || null,
  };
}
