import axios from 'axios';
import type { CreateAssetRequest, UpdateAssetRequest, CreateReservationRequest, UpdateReservationRequest } from '../types';

interface CreateUserData {
  firstName: string;
  lastName: string;
  email: string;
  password: string;
  role?: string;
}

interface UpdateUserData {
  firstName?: string;
  lastName?: string;
  email?: string;
  role?: string;
}

const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:8080';

const api = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Add auth token to requests
api.interceptors.request.use((config) => {
  const token = localStorage.getItem('token');
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

// Handle auth errors
api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      localStorage.removeItem('token');
      localStorage.removeItem('user');
      window.location.href = '/login';
    }
    return Promise.reject(error);
  }
);

export const authAPI = {
  login: (credentials: { email: string; password: string }) =>
    api.post('/api/auth/login', credentials),
  
  register: (userData: { name: string; email: string; password: string; role?: string }) =>
    api.post('/api/auth/register', userData),
  
  checkUsers: () => api.get('/api/auth/check-users'),
  
  getCurrentUser: () => api.get('/api/auth/me'),
};

export const assetsAPI = {
  getAll: () => api.get('/api/assets'),
  getById: (id: string) => api.get(`/api/assets/${id}`),
  create: (data: CreateAssetRequest) => api.post('/api/assets', data),
  update: (id: string, data: UpdateAssetRequest) => api.put(`/api/assets/${id}`, data),
  delete: (id: string) => api.delete(`/api/assets/${id}`),
};

export const reservationsAPI = {
  getAll: () => api.get('/api/reservations'),
  getById: (id: string) => api.get(`/api/reservations/${id}`),
  create: (data: CreateReservationRequest) => api.post('/api/reservations', data),
  update: (id: string, data: UpdateReservationRequest) => api.put(`/api/reservations/${id}`, data),
  delete: (id: string) => api.delete(`/api/reservations/${id}`),
  approve: (id: string) => api.put(`/api/reservations/${id}/approve`),
  reject: (id: string) => api.put(`/api/reservations/${id}/reject`),
  cancel: (id: string) => api.put(`/api/reservations/${id}/cancel`),
  getPending: () => api.get('/api/reservations/pending'),
  getByUser: (userId: string) => api.get(`/api/reservations/user/${userId}`),
  getActiveByUser: (userId: string) => api.get(`/api/reservations/active/user/${userId}`),
};

export const usersAPI = {
  getAll: () => api.get('/api/users'),
  getById: (id: string) => api.get(`/api/users/${id}`),
  create: (data: CreateUserData) => api.post('/api/users', data),
  update: (id: string, data: UpdateUserData) => api.put(`/api/users/${id}`, data),
  delete: (id: string) => api.delete(`/api/users/${id}`),
};

export const reportsAPI = {
  getStats: (period: string) => api.get(`/api/reports/stats?period=${period}`),
  getUtilization: (period: string) => api.get(`/api/reports/utilization?period=${period}`),
  getMaintenance: () => api.get('/api/reports/maintenance'),
};

export default api;
