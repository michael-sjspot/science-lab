import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react'
import { api, getToken, setToken } from '../api.js'
import { clearAdminSession } from '../adminSession.js'

const AuthContext = createContext(null)

async function fetchSiteStatus() {
  try {
    const res = await fetch('/api/site/status', { headers: { Accept: 'application/json' } })
    if (!res.ok) throw new Error('status failed')
    const data = await res.json()
    return { locked: !!data.locked, reason: data.reason || '', version: data.version || '' }
  } catch {
    return { locked: false, reason: '', version: '' }
  }
}

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null)
  const [loading, setLoading] = useState(true)
  const [site, setSite] = useState({ loading: true, locked: false, reason: '', version: '' })

  const refreshSite = useCallback(async () => {
    const next = await fetchSiteStatus()
    setSite({ ...next, loading: false })
    return next
  }, [])

  useEffect(() => {
    let alive = true
    async function bootstrap() {
      const status = await fetchSiteStatus()
      if (!alive) return
      if (status.locked) {
        setSite({ ...status, loading: false })
        setToken(null)
        clearAdminSession()
        setUser(null)
        setLoading(false)
        return
      }
      setSite({ ...status, loading: false })
      if (!getToken()) {
        setLoading(false)
        return
      }
      try {
        const { user: me } = await api('/api/auth/me')
        if (alive) setUser(me)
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

  // 任何接口返回 423 siteLocked 时，立即退回“网站已被封禁”的登录页。
  useEffect(() => {
    const onSiteLocked = async (event) => {
      const status = await fetchSiteStatus()
      setSite({
        locked: true,
        reason: status.reason || '',
        version: status.version || '',
        loading: false,
      })
      if (event?.detail) setSite((prev) => ({ ...prev, message: event.detail }))
      setToken(null)
      clearAdminSession()
      setUser(null)
    }
    window.addEventListener('site-locked', onSiteLocked)
    return () => window.removeEventListener('site-locked', onSiteLocked)
  }, [])

  const login = useCallback(async (username, password) => {
    const data = await api('/api/auth/login', {
      method: 'POST',
      body: { username, password },
      auth: false,
    })
    const { token, user: nextUser, siteUnlocked } = data
    setToken(token)
    clearAdminSession()
    setUser(nextUser)
    if (siteUnlocked) setSite((prev) => ({ ...prev, locked: false, reason: '', loading: false }))
    return nextUser
  }, [])

  const register = useCallback(async (username, password, email, grade = '') => {
    const { token, user: nextUser } = await api('/api/auth/register', {
      method: 'POST',
      body: { username, password, email, grade },
      auth: false,
    })
    setToken(token)
    clearAdminSession()
    setUser(nextUser)
    return nextUser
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

  // 后台执行“封禁网站”后，其他标签页会通过 SSE 或本地事件立即同步锁定状态。
  useEffect(() => {
    const onLocalLocked = (event) => {
      setSite((prev) => ({
        ...prev,
        locked: true,
        reason: event?.detail || prev.reason || '',
        loading: false,
      }))
      setToken(null)
      clearAdminSession()
      setUser(null)
    }
    window.addEventListener('site-lock-command', onLocalLocked)
    return () => window.removeEventListener('site-lock-command', onLocalLocked)
  }, [])

  const value = useMemo(
    () => ({ user, loading, site, refreshSite, login, register, logout, updateUser }),
    [user, loading, site, refreshSite, login, register, logout, updateUser],
  )

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}

export function useAuth() {
  const ctx = useContext(AuthContext)
  if (!ctx) throw new Error('useAuth 必须在 AuthProvider 内使用')
  return ctx
}
