/**
 * The part of the API layer a page can use with no account: the error type and the two
 * unauthenticated requests.
 *
 * Separate from `apiClient.js` because that module brings axios and the authenticated
 * interceptors. The homepage reads one public endpoint, the price list, and used to download all
 * of it to do so. `apiClient.js` re-exports everything here, so callers inside the app are
 * unaffected. Keep this file's imports to `config.js`.
 */

import { CONFIG } from './config.js';

const API_BASE = CONFIG.apiBaseUrl;

export class ApiError extends Error {
  constructor(message, config) {
    super(message);
    this.name = 'ApiError';
    this.url = config?.url;
    this.method = config?.method?.toUpperCase();
    this.status = config?.status;
    this.statusText = config?.statusText;
    this.data = config?.data;
    this.requestId = config?.requestId;
    this.timestamp = new Date().toISOString();

    // Error categorization
    if (this.status >= 500) {
      this.category = 'SERVER_ERROR';
    } else if (this.status === 401 || this.status === 403) {
      this.category = 'AUTH_ERROR';
    } else if (this.status >= 400) {
      this.category = 'CLIENT_ERROR';
    } else if (!this.status) {
      this.category = 'NETWORK_ERROR';
    } else {
      this.category = 'UNKNOWN_ERROR';
    }
  }

  /**
   * Check if error is retryable
   */
  isRetryable() {
    return this.category === 'NETWORK_ERROR' ||
      this.category === 'SERVER_ERROR' ||
      this.status === 429; // Rate limit
  }

  /**
   * Get user-friendly error message
   * Probes the normalized APIErrorResponse fields in priority order:
   *   message (primary) → detail (backward-compat) → error (code fallback)
   */
  getUserMessage() {
    switch (this.category) {
      case 'AUTH_ERROR':
        return 'Authentication failed. Please log in again.';
      case 'NETWORK_ERROR':
        return 'Network connection failed. Please check your internet connection.';
      case 'SERVER_ERROR':
        return 'Server error occurred. Please try again later.';
      case 'CLIENT_ERROR':
        return (
          this.data?.message ||
          (typeof this.data?.detail === 'string' ? this.data.detail : null) ||
          this.data?.error ||
          'Request failed. Please check your input.'
        );
      default:
        return 'An unexpected error occurred. Please try again.';
    }
  }

  /**
   * Log error details for debugging
   */
  log() {
    console.error('─'.repeat(60));
    console.error(`❌ API ERROR: ${this.category}`);
    console.error(`   URL: ${this.method} ${this.url}`);
    console.error(`   Status: ${this.status} ${this.statusText || ''}`);
    console.error(`   Request ID: ${this.requestId || 'N/A'}`);
    console.error(`   Timestamp: ${this.timestamp}`);
    console.error(`   Message: ${this.message}`);
    if (this.data) {
      console.error(`   Response Data:`, this.data);
    }
    console.error('─'.repeat(60));
  }

  /**
   * Convert to JSON for serialization
   */
  toJSON() {
    return {
      name: this.name,
      message: this.message,
      category: this.category,
      status: this.status,
      statusText: this.statusText,
      url: this.url,
      method: this.method,
      requestId: this.requestId,
      timestamp: this.timestamp,
      data: this.data,
      userMessage: this.getUserMessage(),
      retryable: this.isRetryable()
    };
  }
}

/**
 * Public GET request (no auth)
 * @param {string} url - API endpoint path
 * @param {Object} [params] - Query parameters
 * @returns {Promise<any>} Response data
 */
export const publicGet = async (url, params = {}) => {
  const queryString = new URLSearchParams(params).toString();
  const fullUrl = `${API_BASE}${url}${queryString ? `?${queryString}` : ''}`;

  const response = await fetch(fullUrl, {
    method: 'GET',
    headers: {
      'Content-Type': 'application/json',
    },
  });

  if (!response.ok) {
    const errorData = await response.json().catch(() => ({}));
    const error = new ApiError(
      errorData.message ||
      (typeof errorData.detail === 'string' ? errorData.detail : null) ||
      `HTTP error! status: ${response.status}`,
      {
        url: fullUrl,
        method: 'GET',
        status: response.status,
        statusText: response.statusText,
        data: errorData
      }
    );
    error.log();
    throw error;
  }

  const data = await response.json();
  return data;
};

/**
 * Public POST request (no auth) -- REF-UI-01: the signup form checks a referral code before
 * any session exists.
 * @param {string} url - API endpoint path
 * @param {Object} [data] - JSON body
 * @returns {Promise<any>} Response data
 */
export const publicPost = async (url, data = {}) => {
  const fullUrl = `${API_BASE}${url}`;
  const response = await fetch(fullUrl, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(data),
  });
  if (!response.ok) {
    const errorData = await response.json().catch(() => ({}));
    const error = new ApiError(
      errorData.message ||
      (typeof errorData.detail === 'string' ? errorData.detail : null) ||
      `HTTP error! status: ${response.status}`,
      { url: fullUrl, method: 'POST', status: response.status, statusText: response.statusText, data: errorData }
    );
    throw error;
  }
  return response.json();
};
