const resolveBaseUrl = () => {
  const envUrl = import.meta.env.VITE_API_URL;

  if (envUrl) {
    try {
      const parsed = new URL(envUrl);
      const isLocalHost = parsed.hostname === 'localhost' || parsed.hostname === '127.0.0.1';
      if (!isLocalHost) return envUrl;

      if (typeof window !== 'undefined' && window.location?.hostname) {
        const host = window.location.hostname;
        if (host !== 'localhost' && host !== '127.0.0.1') {
          return `http://${host}:3000/api/v1`;
        }
      }
    } catch (error) {
      // Ignore invalid VITE_API_URL and fall back to host-based resolution.
    }
  }

  if (typeof window !== 'undefined' && window.location?.hostname) {
    const host = window.location.hostname;
    return `http://${host}:3000/api/v1`;
  }

  return 'http://localhost:3000/api/v1';
};

const API_BASE_URL = resolveBaseUrl();

/**
 * Custom API client with automatic token refresh
 */
class ApiClient {
  constructor() {
    this.baseUrl = API_BASE_URL;
    this.accessToken = localStorage.getItem('accessToken') || null;
    this.isRefreshing = false;
    this.refreshQueue = [];
  }

  setAccessToken(token) {
    this.accessToken = token;
    if (token) {
      localStorage.setItem('accessToken', token);
    } else {
      localStorage.removeItem('accessToken');
    }
  }

  getAccessToken() {
    return this.accessToken;
  }

  clearTokens() {
    this.accessToken = null;
    localStorage.removeItem('accessToken');
  }

  /**
   * Make an API request with automatic token handling
   */
  async request(endpoint, options = {}) {
    const url = `${this.baseUrl}${endpoint}`;
    const headers = {
      'Content-Type': 'application/json',
      ...options.headers,
    };

    // Add auth header if we have a token and it's not explicitly excluded
    if (this.accessToken && !options.skipAuth) {
      headers['Authorization'] = `Bearer ${this.accessToken}`;
    }

    try {
      const response = await fetch(url, {
        ...options,
        headers,
        credentials: 'include', // Send cookies (refresh token)
      });

      // If token expired, try to refresh
      if (response.status === 401) {
        const data = await response.json();

        if (data.code === 'TOKEN_EXPIRED') {
          // Try to refresh the token
          const newToken = await this.refreshToken();
          if (newToken) {
            // Retry the original request with new token
            headers['Authorization'] = `Bearer ${newToken}`;
            const retryResponse = await fetch(url, {
              ...options,
              headers,
              credentials: 'include',
            });
            return this._handleResponse(retryResponse);
          }
        }

        // If we couldn't refresh, clear tokens and reject
        this.clearTokens();
        window.dispatchEvent(new CustomEvent('auth:logout'));
        throw new ApiError('Session expired. Please login again.', 401);
      }

      return this._handleResponse(response);
    } catch (error) {
      if (error instanceof ApiError) throw error;
      throw new ApiError(error.message || 'Network error', 0);
    }
  }

  async _handleResponse(response) {
    const data = await response.json();

    if (!response.ok) {
      throw new ApiError(
        data.message || 'Request failed',
        response.status,
        data.errors || null
      );
    }

    return data;
  }

  /**
   * Refresh the access token using the refresh token cookie
   */
  async refreshToken() {
    // If already refreshing, queue this request
    if (this.isRefreshing) {
      return new Promise((resolve, reject) => {
        this.refreshQueue.push({ resolve, reject });
      });
    }

    this.isRefreshing = true;

    try {
      const response = await fetch(`${this.baseUrl}/auth/refresh`, {
        method: 'POST',
        credentials: 'include',
        headers: { 'Content-Type': 'application/json' },
      });

      if (!response.ok) {
        throw new Error('Refresh failed');
      }

      const data = await response.json();

      if (data.success && data.data.accessToken) {
        this.setAccessToken(data.data.accessToken);

        // Resolve all queued requests
        this.refreshQueue.forEach(({ resolve }) =>
          resolve(data.data.accessToken)
        );
        this.refreshQueue = [];

        return data.data.accessToken;
      }

      throw new Error('No token in refresh response');
    } catch (error) {
      // Reject all queued requests
      this.refreshQueue.forEach(({ reject }) => reject(error));
      this.refreshQueue = [];
      this.clearTokens();
      return null;
    } finally {
      this.isRefreshing = false;
    }
  }

  // --- Auth API Methods ---

  async login(username, password) {
    const data = await this.request('/auth/login', {
      method: 'POST',
      body: JSON.stringify({ username, password }),
      skipAuth: true,
    });

    if (data.success) {
      this.setAccessToken(data.data.accessToken);
    }

    return data;
  }

  async logout() {
    try {
      await this.request('/auth/logout', {
        method: 'POST',
      });
    } catch (e) {
      // Logout should succeed even if API call fails
      console.warn('Logout API call failed:', e);
    } finally {
      this.clearTokens();
    }
  }

  async getMe() {
    return this.request('/auth/me');
  }

  async changePassword(currentPassword, newPassword, confirmPassword) {
    return this.request('/auth/change-password', {
      method: 'POST',
      body: JSON.stringify({ currentPassword, newPassword, confirmPassword }),
    });
  }

  // --- General API Methods ---

  async get(endpoint) {
    return this.request(endpoint);
  }

  async post(endpoint, body) {
    return this.request(endpoint, {
      method: 'POST',
      body: JSON.stringify(body),
    });
  }

  async put(endpoint, body) {
    return this.request(endpoint, {
      method: 'PUT',
      body: JSON.stringify(body),
    });
  }

  async delete(endpoint) {
    return this.request(endpoint, {
      method: 'DELETE',
    });
  }

  async upload(endpoint, formData) {
    const url = `${this.baseUrl}${endpoint}`;
    const headers = {
      // Browsers set multipart/form-data with boundary when body is FormData
    };

    if (this.accessToken) {
      headers['Authorization'] = `Bearer ${this.accessToken}`;
    }

    const response = await fetch(url, {
      method: 'POST',
      headers,
      body: formData,
      credentials: 'include',
    });

    return this._handleResponse(response);
  }

  // --- AI API Methods ---

  async generateAIMessage(mood) {
    return this.post('/ai/message', { mood });
  }

  async generateAISpeech(text) {
    return this.post('/ai/speech', { text });
  }
}

/**
 * Custom error class for API errors
 */
class ApiError extends Error {
  constructor(message, status, errors = null) {
    super(message);
    this.name = 'ApiError';
    this.status = status;
    this.errors = errors;
  }
}

// Singleton instance
const api = new ApiClient();

export default api;
export { ApiError };
