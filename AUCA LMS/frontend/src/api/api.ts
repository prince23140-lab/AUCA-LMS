import axios from 'axios';

/**
 * AXIOS API INSTANCE
 * Configures the base URL and global settings for all network requests.
 */
const api = axios.create({
  // Proxied via the Vite dev server or production Nginx to reach the backend
  baseURL: '/api', 
});

/**
 * REQUEST INTERCEPTOR: Global Authentication
 * Automatically attaches the JWT Bearer token to every outgoing request 
 * if the user is currently logged in.
 */
api.interceptors.request.use((config) => {
  const token = localStorage.getItem('token');
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

export default api;
