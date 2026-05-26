/**
 * API Service Functions
 */

import api from './axios';

// ─── Jobs ──────────────────────────────────────────────────────────────────
export const jobsApi = {
  getAll: (params) => api.get('/jobs', { params }),
  getOne: (id) => api.get(`/jobs/${id}`),
  getFilters: () => api.get('/jobs/filters'),
  getRecommended: () => api.get('/jobs/recommended'),
  create: (data) => api.post('/jobs', data),
  update: (id, data) => api.put(`/jobs/${id}`, data),
  delete: (id) => api.delete(`/jobs/${id}`),
};

// ─── Applications ─────────────────────────────────────────────────────────
export const applicationsApi = {
  submit: (formData) => api.post('/applications', formData, {
    headers: { 'Content-Type': 'multipart/form-data' },
  }),
  getMy: (params) => api.get('/applications/my', { params }),
  getOne: (id) => api.get(`/applications/${id}`),
  withdraw: (id) => api.patch(`/applications/${id}/withdraw`),
};

// ─── Users ────────────────────────────────────────────────────────────────
export const usersApi = {
  getProfile: () => api.get('/users/profile'),
  updateProfile: (data) => api.put('/users/profile', data),
  updatePassword: (data) => api.put('/auth/update-password', data),
};

// ─── Admin ────────────────────────────────────────────────────────────────
export const adminApi = {
  getDashboard: () => api.get('/admin/dashboard'),
  getUsers: (params) => api.get('/admin/users', { params }),
  toggleUserStatus: (id) => api.patch(`/admin/users/${id}/toggle-status`),
  getApplications: (params) => api.get('/admin/applications', { params }),
  updateApplicationStatus: (id, data) => api.patch(`/admin/applications/${id}/status`, data),
};
