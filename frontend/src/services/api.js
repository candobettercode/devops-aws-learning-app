import axios from 'axios'

const api = axios.create({
  baseURL: 'http://localhost:8000',
  headers: { 'Content-Type': 'application/json' },
})

// Attach JWT token on every request
api.interceptors.request.use((config) => {
  const token = localStorage.getItem('token')
  if (token) config.headers.Authorization = `Bearer ${token}`
  return config
})

// Auto-logout on 401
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

// Auth
export const register = (data) => api.post('/register', data)
export const login = (data) => api.post('/login', data)
export const getProfile = () => api.get('/profile')

// Modules
export const getModules = () => api.get('/modules')
export const getModule = (id) => api.get(`/modules/${id}`)

// Progress
export const getDashboard = () => api.get('/progress/dashboard')
export const getUserProgress = (userId) => api.get(`/progress/${userId}`)
export const upsertProgress = (data) => api.post('/progress', data)

export default api
