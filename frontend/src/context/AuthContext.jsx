
import {
  createContext,
  useContext,
  useCallback,
  useEffect,
  useState,
} from 'react'

import authService from '../services/authService'
import { tokenStore } from '../utils/tokenStore'

const AuthContext = createContext(null)

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null)
  const [loading, setLoading] = useState(true)

  const updateUser = (data) => {
    const authenticatedUser = {
      id: data.id,
      name: data.name,
      email: data.email,
    }

    setUser(authenticatedUser)
    return authenticatedUser
  }

  const login = useCallback(async (credentials) => {
    const data = await authService.login(credentials)
    updateUser(data)
    return data
  }, [])

  const register = useCallback(async (userData) => {
    const data = await authService.register(userData)
    updateUser(data)
    return data
  }, [])

  const googleLogin = useCallback(async (credential, rememberMe = false) => {
    const data = await authService.googleLogin(credential, rememberMe)
    updateUser(data)
    return data
  }, [])

  const logout = useCallback(async () => {
    try {
      await authService.logout()
    } finally {
      tokenStore.clearToken()
      setUser(null)
    }
  }, [])

  const initializeSession = useCallback(async () => {
    try {
      const data = await authService.refresh()

      if (data?.token) {
        tokenStore.setToken(data.token)
        updateUser(data)
      }
    } catch {
      tokenStore.clearToken()
      setUser(null)
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    initializeSession()
  }, [initializeSession])

  const value = {
    user,
    loading,
    isAuthenticated: Boolean(user),
    login,
    register,
    googleLogin,
    logout,
  }

  return (
    <AuthContext.Provider value={value}>
      {children}
    </AuthContext.Provider>
  )
}

export function useAuth() {
  const context = useContext(AuthContext)

  if (!context) {
    throw new Error('useAuth must be used inside AuthProvider')
  }

  return context
}
