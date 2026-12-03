import axios from 'axios'
import { store } from '../store/store'
import { logout } from '../store/authSlice'

const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL || 'http://localhost:5000/api',
  headers: { 'Content-Type': 'application/json' },
  timeout: 15000
})

api.interceptors.request.use((config) => {
  const token = store.getState().auth.token
  if (token) config.headers.Authorization = `Bearer ${token}`
  return config
})

api.interceptors.response.use(
  (response) => response,
  (error) => {
    const isCredentialCall = ['/auth/login', '/auth/register'].includes(error.config?.url)
    if (error.response?.status === 401 && !isCredentialCall) {
      store.dispatch(logout())
    }
    return Promise.reject(error)
  }
)

export default api
