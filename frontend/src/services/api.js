
import axios from 'axios'
import { tokenStore } from '../utils/tokenStore'

const api = axios.create({
  baseURL: 'http://localhost:8080/api',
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

export default api

