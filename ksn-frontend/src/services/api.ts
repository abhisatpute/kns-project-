import axios from 'axios';

const api = axios.create({
  baseURL: '/api',
  timeout: 15000,
  headers: { 'Content-Type': 'application/json' },
});

// Attach JWT token to every request
api.interceptors.request.use((config) => {
  const token = localStorage.getItem('ksn_token');
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

// Handle 401 globally
api.interceptors.response.use(
  (res) => res,
  (err) => {
    if (err.response?.status === 401) {
      localStorage.removeItem('ksn_token');
      localStorage.removeItem('ksn_user');
      window.location.href = '/login';
    }
    return Promise.reject(err);
  }
);

export default api;

// ─── Auth ─────────────────────────────────────────────────────────────────────
export const authApi = {
  login: (email: string, password: string) => api.post('/auth/login', { email, password }),
  register: (data: object) => api.post('/auth/register', data),
  me: () => api.get('/auth/me'),
  changePassword: (data: object) => api.patch('/auth/change-password', data),
  updateProfile: (data: object) => api.patch('/auth/update-profile', data),
};

// ─── Products ─────────────────────────────────────────────────────────────────
export const productApi = {
  getAll: (params?: object) => api.get('/products', { params }),
  getOne: (id: string) => api.get(`/products/${id}`),
  create: (data: FormData) => api.post('/products', data, { headers: { 'Content-Type': 'multipart/form-data' } }),
  update: (id: string, data: FormData | object) =>
    api.patch(`/products/${id}`, data, {
      headers: data instanceof FormData ? { 'Content-Type': 'multipart/form-data' } : {},
    }),
  delete: (id: string) => api.delete(`/products/${id}`),
  updateStock: (id: string, data: object) => api.patch(`/products/${id}/stock`, data),
  getLowStock: () => api.get('/products/low-stock'),
};

// ─── Combos ───────────────────────────────────────────────────────────────────
export const comboApi = {
  getAll: (params?: object) => api.get('/combos', { params }),

  getOne: (id: string) => api.get(`/combos/${id}`),

  create: (data: FormData) =>
    api.post('/combos', data, {
      headers: { 'Content-Type': 'multipart/form-data' }
    }),

  update: (id: string, data: FormData | object) =>
    api.patch(`/combos/${id}`, data, {
      headers: data instanceof FormData
        ? { 'Content-Type': 'multipart/form-data' }
        : {}
    }),

  delete: (id: string) =>
    api.delete(`/combos/${id}`),

  getAnalytics: (id: string) =>
    api.get(`/combos/${id}/analytics`),
};

// ─── Orders ───────────────────────────────────────────────────────────────────
export const orderApi = {
  getAll: (params?: object) => api.get('/orders', { params }),
  getOne: (id: string) => api.get(`/orders/${id}`),
  create: (data: object) => api.post('/orders', data),
  updateStatus: (id: string, status: string, note?: string) =>
    api.patch(`/orders/${id}/status`, { status, note }),
  getAnalytics: (params?: object) => api.get('/orders/analytics', { params }),
};

// ─── Admin ────────────────────────────────────────────────────────────────────
export const adminApi = {
  getDashboard: () => api.get('/admin/dashboard'),
  getRetailers: (params?: object) => api.get('/admin/retailers', { params }),
  approveRetailer: (id: string, data?: object) => api.patch(`/admin/retailers/${id}/approve`, data),
  blockUser: (id: string) => api.patch(`/admin/retailers/${id}/block`),
  updateCredit: (id: string, creditLimit: number) => api.patch(`/admin/retailers/${id}/credit`, { creditLimit }),
  getCategories: () => api.get('/admin/categories'),
  createCategory: (data: object) => api.post('/admin/categories', data),
  updateCategory: (id: string, data: object) => api.patch(`/admin/categories/${id}`, data),
  deleteCategory: (id: string) => api.delete(`/admin/categories/${id}`),
  // Analytics
  getRevenueAnalytics: (params?: object) => api.get('/admin/analytics/revenue', { params }),
  getProductAnalytics: (params?: object) => api.get('/admin/analytics/products', { params }),
  getRetailerAnalytics: () => api.get('/admin/analytics/retailers'),
  // Settings
  getSettings: () => api.get('/admin/settings'),
  updateSettings: (data: object) => api.patch('/admin/settings', data),
  // Combos (admin-specific)
  createCombo: (data: FormData) => api.post('/combos', data, { headers: { 'Content-Type': 'multipart/form-data' } }),
  updateCombo: (id: string, data: FormData | object) => api.patch(`/combos/${id}`, data),
  deleteCombo: (id: string) => api.delete(`/combos/${id}`),
};
