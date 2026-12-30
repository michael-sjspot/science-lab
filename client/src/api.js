import { clearAdminSession, getAdminToken } from './adminSession.js'

const TOKEN_KEY = 'science-lab-token'

export function getToken() {
  return localStorage.getItem(TOKEN_KEY)
}

export function setToken(token) {
  if (token) localStorage.setItem(TOKEN_KEY, token)
  else localStorage.removeItem(TOKEN_KEY)
}

export async function api(path, { method = 'GET', body, auth = true } = {}) {
  const headers = {}
  if (body !== undefined) headers['Content-Type'] = 'application/json'
  if (auth) {
    const token = getToken()
    if (token) headers.Authorization = `Bearer ${token}`
  }
  if (path.startsWith('/api/admin/') && path !== '/api/admin/unlock') {
    const adminToken = getAdminToken()
    if (adminToken) headers['X-Admin-Token'] = adminToken
  }

  const res = await fetch(path, {
    method,
    headers,
    body: body !== undefined ? JSON.stringify(body) : undefined,
  })

  const data = await res.json().catch(() => ({}))
  if (!res.ok) {
    if (data.siteLocked && !path.startsWith('/api/auth/login')) {
      window.dispatchEvent(new CustomEvent('site-locked', { detail: data.error || '' }))
    }
    if (data.adminLocked) {
      clearAdminSession()
      window.dispatchEvent(new Event('admin-locked'))
    }
    if (data.banned) {
      window.dispatchEvent(new CustomEvent('auth-banned', { detail: data.error || '' }))
    }
    const error = new Error(data.error || `请求失败（${res.status}）`)
    error.status = res.status
    error.siteLocked = !!data.siteLocked
    error.banned = !!data.banned
    error.bannedWord = data.bannedWord || ''
    throw error
  }
  return data
}
