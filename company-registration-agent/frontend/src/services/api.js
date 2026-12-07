import axios from 'axios'

const BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000/api'

const api = axios.create({
  baseURL: BASE_URL,
  headers: { 'Content-Type': 'application/json' },
  timeout: 30000,
})

// Attach JWT to every request automatically
api.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('token')
    if (token) {
      config.headers.Authorization = `Bearer ${token}`
    }
    return config
  },
  (error) => Promise.reject(error)
)

// Global response error handling
api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      // Token expired — clear session and redirect
      localStorage.removeItem('token')
      localStorage.removeItem('user')
      window.location.href = '/login'
    }
    return Promise.reject(error)
  }
)

// ─── Auth ──────────────────────────────────────────────────────────────────
export const authAPI = {
  register: (data)        => api.post('/auth/register', data),
  login:    (data)        => api.post('/auth/login', data),
  getProfile: ()          => api.get('/auth/profile'),
  updateProfile: (data)   => api.put('/auth/profile', data),
  changePassword: (data)  => api.put('/auth/change-password', data),
}

// ─── Business ──────────────────────────────────────────────────────────────
export const businessAPI = {
  create:  (data)   => api.post('/business', data),
  getAll:  ()       => api.get('/business'),
  getById: (id)     => api.get(`/business/${id}`),
  update:  (id, data) => api.put(`/business/${id}`, data),
}

// ─── Applications ──────────────────────────────────────────────────────────
export const applicationAPI = {
  create:       (data)         => api.post('/applications', data),
  getAll:       ()             => api.get('/applications'),
  getById:      (id)           => api.get(`/applications/${id}`),
  updateStatus: (id, data)     => api.put(`/applications/${id}/status`, data),
}

// ─── Documents ─────────────────────────────────────────────────────────────
export const documentAPI = {
  upload:       (formData)      => api.post('/documents/upload', formData, {
    headers: { 'Content-Type': 'multipart/form-data' },
  }),
  getByApp:     (applicationId) => api.get(`/documents/${applicationId}`),
  validate:     (data)          => api.post('/documents/validate', data),
  generate:     (data)          => api.post('/documents/generate', data),
  download:     (documentId)    => api.get(`/documents/download/${documentId}`, { responseType: 'blob' }),
}

// ─── AI Agent ──────────────────────────────────────────────────────────────
export const aiAPI = {
  chat:               (data) => api.post('/ai/chat', data),
  analyzeBusiness:    (data) => api.post('/ai/analyze-business', data),
  generateChecklist:  (data) => api.post('/ai/generate-checklist', data),
  getConversation:    ()     => api.get('/ai/conversation'),
  clearConversation:  ()     => api.delete('/ai/conversation'),
}

// ─── Notifications ─────────────────────────────────────────────────────────
export const notificationAPI = {
  getAll:   ()   => api.get('/notifications'),
  markRead: (id) => api.put(`/notifications/${id}/read`),
  markAllRead: () => api.put('/notifications/read-all'),
}

// ─── Admin ─────────────────────────────────────────────────────────────────
export const adminAPI = {
  getDashboard:      ()         => api.get('/admin/dashboard'),
  getApplications:   (params)   => api.get('/admin/applications', { params }),
  getApplicationById:(id)       => api.get(`/admin/applications/${id}`),
  reviewApp:         (id, data) => api.put(`/admin/applications/${id}/review`, data),
  getUsers:          ()         => api.get('/admin/users'),
}

export default api
