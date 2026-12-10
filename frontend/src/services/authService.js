
import api from './api'
import { tokenStore } from '../utils/tokenStore'

const authService = {
  async register(userData) {
    const response = await api.post('/auth/register', userData)

    if (response.data?.token) {
      tokenStore.setToken(response.data.token)
    }

    return response.data
  },

  async login(credentials) {
    const response = await api.post('/auth/login', credentials)

    if (response.data?.token) {
      tokenStore.setToken(response.data.token)
    }

    return response.data
  },

  async refresh() {
    const response = await api.post('/auth/refresh')

    if (response.data?.token) {
      tokenStore.setToken(response.data.token)
    }

    return response.data
  },


async googleLogin(credential, rememberMe = false) {
  const response = await api.post('/auth/google', {
    credential,
    rememberMe,
  })

  if (response.data?.token) {
    tokenStore.setToken(response.data.token)
  }

  return response.data
},


  async logout() {
    try {
      await api.post('/auth/logout')
    } finally {
      tokenStore.clearToken()
    }
  },
}

export default authService
