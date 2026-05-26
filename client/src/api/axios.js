/**
 * Axios instance
 * Pre-configured with base URL and interceptors
 */

import axios from 'axios';

const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL || '/api',
  timeout: 15000,
  headers: { 'Content-Type': 'application/json' },
});

// Response interceptor for consistent error handling
api.interceptors.response.use(
  (response) => response,
  (error) => {
    const message =
      error.response?.data?.message ||
      error.message ||
      'Something went wrong. Please try again.';

    // If 401 and not on auth routes, clear token (handled in AuthContext)
    if (error.response?.status === 401) {
      const isAuthRoute = error.config.url?.includes('/auth/');
      if (!isAuthRoute) {
        localStorage.removeItem('sevenx_token');
        // Don't redirect here - let components/context handle it
      }
    }

    return Promise.reject({ ...error, message });
  }
);

export default api;
