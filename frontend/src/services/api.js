import axios from 'axios'
import { tokenStore } from '../utils/tokenStore'

const baseURL =
  import.meta.env.VITE_API_BASE_URL?.trim() || 'http://localhost:8080/api'

const api = axios.create({
  baseURL,
  withCredentials: true,
  headers: {
    'Content-Type': 'application/json',
  },
})

// Attach the access token to protected API requests.
api.interceptors.request.use((config) => {
  const token = tokenStore.getToken()

  if (token) {
    config.headers.Authorization = `Bearer ${token}`
  }

  return config
})

let refreshPromise = null

// Refresh expired access tokens once and retry the failed request.
api.interceptors.response.use(
  (response) => response,
  async (error) => {
    const originalRequest = error.config
    const status = error.response?.status
    const requestUrl = originalRequest?.url || ''
    const isAuthEndpoint = requestUrl.startsWith('/auth/')

    if (
      status !== 401 ||
      !originalRequest ||
      originalRequest._retry ||
      isAuthEndpoint
    ) {
      return Promise.reject(error)
    }

    originalRequest._retry = true

    try {
      if (!refreshPromise) {
        refreshPromise = axios
          .post(`${baseURL}/auth/refresh`, null, { withCredentials: true })
          .then((res) => {
            const newToken = res.data?.token
            if (newToken) {
              tokenStore.setToken(newToken)
            } else {
              tokenStore.clearToken()
            }
            return newToken
          })
          .finally(() => {
            refreshPromise = null
          })
      }

      const newToken = await refreshPromise

      if (!newToken) {
        return Promise.reject(error)
      }

      originalRequest.headers = originalRequest.headers || {}
      originalRequest.headers.Authorization = `Bearer ${newToken}`
      return api(originalRequest)
    } catch (refreshError) {
      tokenStore.clearToken()
      return Promise.reject(refreshError)
    }
  }
)

export default api