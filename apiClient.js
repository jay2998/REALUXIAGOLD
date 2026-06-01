import axios from 'axios';

/**
 * Unified API Client for Realuxia Gold
 * Handles: Base URL, JWT Injection, and Multipart Data
 */

// Detection for Web vs React Native environments
const isWeb = typeof window !== 'undefined';

// Environment-specific Base URL fallback (10.0.2.2 for Android Emulator, localhost for iOS/Web)
const BASE_URL = isWeb 
  ? (import.meta.env?.VITE_API_BASE_URL || 'http://localhost:5002/api')
  : (process.env?.EXPO_PUBLIC_API_BASE_URL || 'http://localhost:5002/api');

/**
 * Cross-platform Token Helpers
 * Mobile relies on the environment or global shims for localStorage 
 * or explicit injection from the Auth provider.
 */
const getStoredToken = () => {
  try {
    return isWeb ? localStorage.getItem('token') : null;
  } catch (e) {
    return null;
  }
};

const getStoredRefreshToken = () => {
  try {
    return isWeb ? localStorage.getItem('refreshToken') : null;
  } catch (e) {
    return null;
  }
};

const apiClient = axios.create({
  baseURL: BASE_URL,
  timeout: 15000, // 15s timeout for mobile networks
  headers: {
    'Content-Type': 'application/json',
  },
});

apiClient.interceptors.request.use(
  async (config) => {
    const token = getStoredToken();
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }

    if (config.data instanceof FormData) {
      /**
       * React Native FormData requires 'Content-Type' to be undefined 
       * so the environment can set the boundary correctly.
       */
      if (!isWeb) {
        config.headers['Content-Type'] = 'multipart/form-data';
      }
    }
    return config;
  },
  (error) => Promise.reject(error)
);

// Response Interceptor: Global Error Handling
apiClient.interceptors.response.use(
  (response) => response.data,
  async (error) => {
    const originalRequest = error.config;
    const status = error.response?.status;
    
    // 1. Automatic Token Refresh on 401
    if (status === 401 && !originalRequest._retry) {
      originalRequest._retry = true;
      const refreshToken = getStoredRefreshToken();
      
      if (refreshToken) {
        try {
          const { data } = await axios.post(`${BASE_URL}/auth/refresh`, { refreshToken });
          if (isWeb) {
            localStorage.setItem('token', data.accessToken);
            localStorage.setItem('refreshToken', data.refreshToken);
          }
          originalRequest.headers.Authorization = `Bearer ${data.accessToken}`;
          return apiClient(originalRequest);
        } catch (refreshError) {
          if (isWeb) localStorage.clear();
          return Promise.reject(new Error('Session expired. Please login again.'));
        }
      }
    }

    // 2. Exponential Backoff Retry (Max 3 attempts for 5xx errors or timeouts)
    if (!status || status >= 500) {
      originalRequest.__retryCount = originalRequest.__retryCount || 0;
      if (originalRequest.__retryCount < 3) {
        originalRequest.__retryCount += 1;
        const delay = Math.pow(2, originalRequest.__retryCount) * 1000;
        await new Promise((resolve) => setTimeout(resolve, delay));
        return apiClient(originalRequest);
      }
    }

    // 3. Centralized Error Parsing
    let errorMessage = 'Something went wrong. Please try again.';
    if (error.response?.data) {
      errorMessage = error.response.data.error || error.response.data.message || errorMessage;
    } else if (error.request) {
      errorMessage = 'Unable to reach the server. Please check your internet connection.';
    }

    if (status === 502) {
      errorMessage = 'Backend server is currently down. We are working to fix it.';
    }

    const customError = new Error(errorMessage);
    customError.status = status;
    return Promise.reject(customError);
  }
);

/**
 * Core API Utilities
 */
export const api = {
  get: (url, config = {}) => apiClient.get(url, { ...config }),
  post: (url, data, config = {}) => apiClient.post(url, data, config),
  put: (url, data, config = {}) => apiClient.put(url, data, config),
  patch: (url, data, config = {}) => apiClient.patch(url, data, config),
  
  delete: (url, config = {}) => apiClient.delete(url, config),

  /**
   * Helper for file uploads (PostProperty.jsx)
   */
  postMultipart: (url, formData) => {
    return apiClient.post(url, formData, {
      headers: { 'Content-Type': 'multipart/form-data' }
    });
  }
};

export default apiClient;
