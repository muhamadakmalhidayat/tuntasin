import { getStoredAuth } from '../utils/authUtils';

const API_BASE_URL = (
  import.meta.env.VITE_API_URL || 'http://localhost:5000/api'
).replace(/\/+$/, '');

let unauthorizedHandler = null;

export const setUnauthorizedHandler = (handler) => {
  unauthorizedHandler = handler;
};

const request = async (endpoint, options = {}) => {
  const { skipAuth = false, headers: customHeaders = {}, ...fetchOptions } = options;
  const auth = !skipAuth ? getStoredAuth() : null;

  const response = await fetch(`${API_BASE_URL}${endpoint}`, {
    headers: {
      'Content-Type': 'application/json',
      ...(auth?.token ? { Authorization: `Bearer ${auth.token}` } : {}),
      ...customHeaders,
    },
    ...fetchOptions,
  });

  let payload = null;
  try {
    payload = await response.json();
  } catch {
    payload = null;
  }

  if (!response.ok) {
    if (response.status === 401 && !skipAuth && unauthorizedHandler) {
      unauthorizedHandler();
    }

    const message =
      payload?.message || `Permintaan gagal dengan status ${response.status}`;
    const error = new Error(message);
    error.status = response.status;
    error.errors = payload?.errors || [];
    throw error;
  }

  return payload;
};

export const authApi = {
  register: ({ name, email, password }) =>
    request('/auth/register', {
      method: 'POST',
      skipAuth: true,
      body: JSON.stringify({ name, email, password }),
    }),

  login: ({ email, password }) =>
    request('/auth/login', {
      method: 'POST',
      skipAuth: true,
      body: JSON.stringify({ email, password }),
    }),

  getMe: () => request('/auth/me'),
};

export const taskApi = {
  checkHealth: () => request('/health', { skipAuth: true }),

  getTasks: ({ search = '', status = 'ALL', priority = 'ALL' } = {}) => {
    const params = new URLSearchParams();
    if (search.trim()) params.set('search', search.trim());
    if (status && status !== 'ALL') params.set('status', status);
    if (priority && priority !== 'ALL') params.set('priority', priority);

    const query = params.toString();
    return request(`/tasks${query ? `?${query}` : ''}`);
  },

  getTaskById: (id) => request(`/tasks/${id}`),

  getStats: () => request('/tasks/stats'),

  createTask: (data) =>
    request('/tasks', {
      method: 'POST',
      body: JSON.stringify(data),
    }),

  updateTask: (id, data) =>
    request(`/tasks/${id}`, {
      method: 'PUT',
      body: JSON.stringify(data),
    }),

  updateTaskStatus: (id, status) =>
    request(`/tasks/${id}/status`, {
      method: 'PATCH',
      body: JSON.stringify({ status }),
    }),

  bulkUpdateTaskStatus: (ids, status) =>
    request('/tasks/bulk-status', {
      method: 'PATCH',
      body: JSON.stringify({ ids, status }),
    }),

  deleteTask: (id) =>
    request(`/tasks/${id}`, {
      method: 'DELETE',
    }),
};
