import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react'
import { api, getToken, setToken } from '../api.js'
import { clearAdminSession } from '../adminSession.js'

const AuthContext = createContext(null)

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    let alive = true
    async function bootstrap() {
      if (!getToken()) {
        setLoading(false)
        return
      }
      try {
        const { user } = await api('/api/auth/me')
        if (alive) setUser(user)
      } catch {
        setToken(null)
        clearAdminSession()
      } finally {
        if (alive) setLoading(false)
      }
    }
    bootstrap()
    return () => {
      alive = false
    }
  }, [])

  const login = useCallback(async (username, password) => {
    const { token, user } = await api('/api/auth/login', {
      method: 'POST',
      body: { username, password },
      auth: false,
    })
    setToken(token)
    clearAdminSession()
    setUser(user)
    return user
  }, [])

  const register = useCallback(async (username, password, email, grade = '') => {
    const { token, user } = await api('/api/auth/register', {
      method: 'POST',
      body: { username, password, email, grade },
      auth: false,
    })
    setToken(token)
    clearAdminSession()
    setUser(user)
    return user
  }, [])

  const updateUser = useCallback((patch) => {
    setUser((prev) => (prev ? { ...prev, ...patch } : prev))
  }, [])

  const logout = useCallback(() => {
    setToken(null)
    clearAdminSession()
    setUser(null)
  }, [])

  useEffect(() => {
    const onBanned = () => {
      setToken(null)
      clearAdminSession()
      setUser(null)
    }
    window.addEventListener('auth-banned', onBanned)
    return () => window.removeEventListener('auth-banned', onBanned)
  }, [])

  const value = useMemo(
    () => ({ user, loading, login, register, logout, updateUser }),
    [user, loading, login, register, logout, updateUser],
  )

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}

export function useAuth() {
  const ctx = useContext(AuthContext)
  if (!ctx) throw new Error('useAuth 必须在 AuthProvider 内使用')
  return ctx
}
