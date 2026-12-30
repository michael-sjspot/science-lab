const KEY = 'science-lab-admin-session'

function read() {
  try {
    const raw = sessionStorage.getItem(KEY)
    if (!raw) return null
    const data = JSON.parse(raw)
    if (!data?.token || !data.expiresAt || data.expiresAt <= Date.now()) {
      sessionStorage.removeItem(KEY)
      return null
    }
    return data
  } catch {
    return null
  }
}

export function getAdminSession(userId) {
  const data = read()
  if (!data || data.userId !== userId) return null
  return data
}

export function getAdminToken() {
  return read()?.token || null
}

export function setAdminSession(data) {
  try {
    sessionStorage.setItem(KEY, JSON.stringify(data))
  } catch {
    /* 隐私模式下无法写入时，仅当前页面内存状态生效 */
  }
}

export function clearAdminSession() {
  try {
    sessionStorage.removeItem(KEY)
  } catch {
    /* 忽略存储不可用 */
  }
}
