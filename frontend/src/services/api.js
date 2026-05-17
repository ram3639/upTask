import axios from 'axios';

// Use relative paths so nginx/reverse proxy can handle routing in both Compose and K8s
const API_BASE_URL = '/api';

const api = axios.create({
  baseURL: API_BASE_URL,
  timeout: 30000,
  headers: {
    'Content-Type': 'application/json',
  },
});

// ─── Request Interceptor: Attach JWT ────────────────────────
api.interceptors.request.use(
  (config) => {
    // Auth routes are mounted on the root /auth, not /api/auth
    if (config.url?.startsWith('/auth')) {
      config.baseURL = '/';
    }

    const token = localStorage.getItem('uptask_token');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => Promise.reject(error)
);

// ─── Response Interceptor: Handle auth errors ──────────────
api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      // Token expired or invalid — clear and redirect to login
      localStorage.removeItem('uptask_token');
      localStorage.removeItem('uptask_user');
      window.location.href = '/login';
    }
    return Promise.reject(error);
  }
);

export default api;
