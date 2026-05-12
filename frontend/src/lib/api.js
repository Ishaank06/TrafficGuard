import axios from 'axios';
import { useAuthStore } from '@/stores/authStore';

const api = axios.create({
  baseURL: '/api/v1',
  headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
});

api.interceptors.request.use((config) => {
  const token = useAuthStore.getState().token;
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

api.interceptors.response.use(
  (res) => res.data,
  (err) => {
    if (err.response?.status === 401) {
      useAuthStore.getState().logout();
      window.location.href = '/login';
    }
    return Promise.reject(err.response?.data || err);
  }
);

export default api;

// Auth
export const authApi = {
  login: (data) => api.post('/auth/login', data),
  register: (data) => api.post('/auth/register', data),
  logout: () => api.post('/auth/logout'),
  me: () => api.get('/auth/me'),
  updateProfile: (data) => api.post('/auth/profile', data),
};

// Dashboard
export const dashboardApi = {
  getStats: () => api.get('/dashboard'),
};

// Incidents
export const incidentApi = {
  list: (params) => api.get('/incidents', { params }),
  get: (id) => api.get(`/incidents/${id}`),
  create: (data) => api.post('/incidents', data, {
    headers: { 'Content-Type': 'multipart/form-data' },
  }),
  update: (id, data) => api.put(`/incidents/${id}`, data),
  delete: (id) => api.delete(`/incidents/${id}`),
};

// Traffic Zones
export const zoneApi = {
  list: () => api.get('/traffic-zones'),
  get: (id) => api.get(`/traffic-zones/${id}`),
  create: (data) => api.post('/traffic-zones', data),
  update: (id, data) => api.put(`/traffic-zones/${id}`, data),
  delete: (id) => api.delete(`/traffic-zones/${id}`),
  readings: (id, params) => api.get(`/traffic-zones/${id}/readings`, { params }),
};

// Alerts
export const alertApi = {
  list: (params) => api.get('/alerts', { params }),
  create: (data) => api.post('/alerts', data),
  dismiss: (id) => api.post(`/alerts/${id}/dismiss`),
  delete: (id) => api.delete(`/alerts/${id}`),
};

// Dispatch
export const dispatchApi = {
  units: () => api.get('/dispatch/units'),
  createUnit: (data) => api.post('/dispatch/units', data),
  updateUnit: (id, data) => api.put(`/dispatch/units/${id}`, data),
  orders: (params) => api.get('/dispatch/orders', { params }),
  createOrder: (data) => api.post('/dispatch/orders', data),
  updateOrder: (id, data) => api.put(`/dispatch/orders/${id}`, data),
};

// Analytics
export const analyticsApi = {
  incidentsByDate: (params) => api.get('/analytics/incidents-by-date', { params }),
  incidentsByZone: () => api.get('/analytics/incidents-by-zone'),
  incidentsBySeverity: () => api.get('/analytics/incidents-by-severity'),
  incidentsByType: () => api.get('/analytics/incidents-by-type'),
  congestionTrend: (params) => api.get('/analytics/congestion-trend', { params }),
};

// Users
export const userApi = {
  list: (params) => api.get('/users', { params }),
  create: (data) => api.post('/users', data),
  update: (id, data) => api.put(`/users/${id}`, data),
  delete: (id) => api.delete(`/users/${id}`),
};
