/**
 * Axios instance with base URL, token injection, and error handling.
 */
import axios from 'axios'

const BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:8000'

const api = axios.create({
  baseURL: BASE_URL,
  headers: { 'Content-Type': 'application/json' },
})

// Inject JWT token on every request
api.interceptors.request.use((config) => {
  const token = localStorage.getItem('token')
  if (token) config.headers.Authorization = `Bearer ${token}`
  return config
})

// Handle 401 → redirect to login
api.interceptors.response.use(
  (res) => res,
  (err) => {
    if (err.response?.status === 401) {
      localStorage.removeItem('token')
      localStorage.removeItem('user')
      window.location.href = '/login'
    }
    return Promise.reject(err)
  }
)

export default api

// ── Auth ─────────────────────────────────────────
export const authApi = {
  signup: (data) => api.post('/auth/signup', data),
  login:  (data) => api.post('/auth/login', data),
  me:     ()     => api.get('/auth/me'),
  users:  ()     => api.get('/auth/users'),
}

// ── Projects ─────────────────────────────────────
export const projectsApi = {
  list:         ()              => api.get('/projects'),
  get:          (id)            => api.get(`/projects/${id}`),
  create:       (data)          => api.post('/projects', data),
  update:       (id, data)      => api.put(`/projects/${id}`, data),
  delete:       (id)            => api.delete(`/projects/${id}`),
  addMember:    (id, userId)    => api.post(`/projects/${id}/members`, { user_id: userId }),
  removeMember: (id, userId)    => api.delete(`/projects/${id}/members/${userId}`),
  members:      (id)            => api.get(`/projects/${id}/members`),
}

// ── Tasks ─────────────────────────────────────────
export const tasksApi = {
  list:   (params) => api.get('/tasks', { params }),
  get:    (id)     => api.get(`/tasks/${id}`),
  create: (data)   => api.post('/tasks', data),
  update: (id, data) => api.put(`/tasks/${id}`, data),
  delete: (id)     => api.delete(`/tasks/${id}`),
}

// ── Dashboard ─────────────────────────────────────
export const dashboardApi = {
  stats: () => api.get('/dashboard/stats'),
}
