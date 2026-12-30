import { createContext, useContext, useEffect, useMemo, useState } from 'react'
import { useAuth } from '../auth/AuthContext.jsx'
import { api, getToken } from '../api.js'

const LiveContext = createContext({ online: [], notification: null, postEvent: null, chatEvent: null })

export function LiveProvider({ children }) {
  const { user } = useAuth()
  const [online, setOnline] = useState([])
  const [notification, setNotification] = useState(null)
  const [postEvent, setPostEvent] = useState(null)
  const [chatEvent, setChatEvent] = useState(null)

  useEffect(() => {
    if (!user) {
      setOnline([])
      setNotification(null)
      setPostEvent(null)
      setChatEvent(null)
      return
    }
    const token = getToken()
    if (!token) return

    let es
    try {
      es = new EventSource(`/api/stream?token=${encodeURIComponent(token)}`)
    } catch {
      return
    }

    const onPresence = (e) => {
      try {
        setOnline(JSON.parse(e.data).users || [])
      } catch {
        /* 忽略格式错误 */
      }
    }
    es.addEventListener('hello', onPresence)
    es.addEventListener('presence', onPresence)
    es.addEventListener('notification', (e) => {
      try {
        const payload = JSON.parse(e.data)
        setNotification({ ...payload, at: Date.now() })
        if (payload?.type === 'banned') {
          es.close()
          window.dispatchEvent(
            new CustomEvent('auth-banned', {
              detail: payload.reason ? `账号已被封禁：${payload.reason}` : '账号已被封禁，已退出登录',
            }),
          )
        }
      } catch {
        /* 忽略格式错误 */
      }
    })
    es.addEventListener('post', (e) => {
      try {
        setPostEvent({ ...JSON.parse(e.data), at: Date.now() })
      } catch {
        /* 忽略格式错误 */
      }
    })
    es.addEventListener('chat', (e) => {
      try {
        setChatEvent({ ...JSON.parse(e.data), at: Date.now() })
      } catch {
        /* 忽略格式错误 */
      }
    })
    es.addEventListener('site-lock', (e) => {
      try {
        const payload = JSON.parse(e.data)
        if (payload?.locked) {
          es.close()
          window.dispatchEvent(
            new CustomEvent('site-lock-command', { detail: payload.reason || '' }),
          )
        }
      } catch {
        /* 忽略格式错误 */
      }
    })

    // 备用心跳：即使代理缓冲了 SSE，也能维持在线状态
    const beat = () => api('/api/presence', { method: 'POST' }).catch(() => {})
    beat()
    const timer = setInterval(beat, 40000)

    return () => {
      clearInterval(timer)
      es.close()
    }
  }, [user])

  const value = useMemo(
    () => ({ online, notification, postEvent, chatEvent }),
    [online, notification, postEvent, chatEvent],
  )

  return <LiveContext.Provider value={value}>{children}</LiveContext.Provider>
}

export function useLive() {
  return useContext(LiveContext)
}
