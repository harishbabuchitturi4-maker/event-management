import axios from 'axios';

// Base URL defaults to local Express backend; override via VITE_API_URL in client/.env
const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000/api';

const api = axios.create({
  baseURL: API_BASE_URL,
  timeout: 15000,
});

// Automatically attach the stored JWT bearer token to every outgoing API request
api.interceptors.request.use((config) => {
  const token = localStorage.getItem('eventify_token');
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

// Clear expired/invalid tokens on 401 responses (except failed login/register attempts)
api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      const url = error.config?.url || '';
      if (!url.includes('/auth/login') && !url.includes('/auth/register')) {
        localStorage.removeItem('eventify_token');
      }
    }
    return Promise.reject(error);
  }
);

// Extract a user-friendly error message from Axios responses
export function getApiErrorMessage(error, fallback = 'Something went wrong. Please try again.') {
  return error?.response?.data?.message || error?.message || fallback;
}

export default api;
