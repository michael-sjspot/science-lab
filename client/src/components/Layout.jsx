import { useCallback, useEffect, useState } from 'react'
import { Link, NavLink, Outlet, useLocation } from 'react-router-dom'
import { useAuth } from '../auth/AuthContext.jsx'
import { useLive } from '../live/LiveContext.jsx'
import { api } from '../api.js'
import { SUBJECTS } from '../data/subjects.js'
import { describeRewards } from '../utils/economy.js'
export default function Layout() {
  const { user, logout } = useAuth()
  const location = useLocation()
  const { notification, online, chatEvent } = useLive()
  const [pending, setPending] = useState(0)
  const [unread, setUnread] = useState(0)
  const [chatUnread, setChatUnread] = useState(0)
  const [toast, setToast] = useState('')

  const refreshPending = useCallback(() => {
    if (!user) {
      setPending(0)
      return
    }
    api('/api/friends')
      .then((d) => setPending(d.incoming.length))
      .catch(() => {})
  }, [user])

  useEffect(() => {
    refreshPending()
  }, [refreshPending, location.pathname])

  const refreshUnread = useCallback(() => {
    if (!user) {
      setUnread(0)
      return
    }
    api('/api/mail/unread')
      .then((d) => setUnread(d.count))
      .catch(() => {})
  }, [user])

  useEffect(() => {
    refreshUnread()
  }, [refreshUnread, location.pathname])

  const refreshChatUnread = useCallback(() => {
    if (!user) {
      setChatUnread(0)
      return
    }
    api('/api/chat/unread')
      .then((d) => setChatUnread(d.total || 0))
      .catch(() => {})
  }, [user])

  useEffect(() => {
    refreshChatUnread()
  }, [refreshChatUnread, location.pathname])

  useEffect(() => {
    window.addEventListener('mail-changed', refreshUnread)
    return () => window.removeEventListener('mail-changed', refreshUnread)
  }, [refreshUnread])

  useEffect(() => {
    window.addEventListener('chat-changed', refreshChatUnread)
    return () => window.removeEventListener('chat-changed', refreshChatUnread)
  }, [refreshChatUnread])

  useEffect(() => {
    window.addEventListener('friends-changed', refreshPending)
    return () => window.removeEventListener('friends-changed', refreshPending)
  }, [refreshPending])

  useEffect(() => {
    const onBanned = (event) => setToast(event.detail || '账号已被封禁')
    window.addEventListener('auth-banned', onBanned)
    return () => window.removeEventListener('auth-banned', onBanned)
  }, [])

  useEffect(() => {
    const onBadgesEarned = (event) => {
      const names = (event.detail || []).map((b) => b.name).filter(Boolean)
      if (names.length) setToast(`解锁新勋章：${names.join('、')}`)
    }
    window.addEventListener('badges-earned', onBadgesEarned)
    return () => window.removeEventListener('badges-earned', onBadgesEarned)
  }, [])

  useEffect(() => {
    const onEconomyChanged = (event) => {
      const rewards = event.detail
      const gain = describeRewards(rewards)
      if (!gain) return
      if (rewards.levelUp) {
        setToast(`获得 ${gain}，升到 Lv.${rewards.level} ${rewards.levelInfo?.title || ''}`)
      } else {
        setToast(`获得 ${gain}`)
      }
    }
    window.addEventListener('economy-changed', onEconomyChanged)
    return () => window.removeEventListener('economy-changed', onEconomyChanged)
  }, [])

  useEffect(() => {
    if (!toast) return
    const timer = setTimeout(() => setToast(''), 4500)
    return () => clearTimeout(timer)
  }, [toast])

  useEffect(() => {
    if (!notification) return
    const text =
      notification.type === 'friend-request'
        ? `${notification.from} 请求加你为好友`
        : notification.type === 'friend-accepted'
          ? `${notification.by} 同意了你的好友申请`
          : notification.type === 'mail'
            ? `${notification.from} 给你写了一封信：${notification.subject}`
            : notification.type === 'contact'
              ? `${notification.from} 给站长留言：${notification.subject}`
              : notification.type === 'vice-admin-granted'
                ? '站长已任命你为副站长'
                : notification.type === 'vice-admin-revoked'
                  ? '你的副站长权限已被取消'
                  : notification.type === 'banned'
                    ? '你的账号已被封禁'
                    : notification.type === 'unbanned'
                      ? '你的账号已被解除封禁'
                      : '好友动态有更新'
    setToast(text)
    refreshPending()
    refreshUnread()
    const timer = setTimeout(() => setToast(''), 4500)
    return () => clearTimeout(timer)
  }, [notification, refreshPending, refreshUnread])

  useEffect(() => {
    if (!chatEvent) return
    setToast(`${chatEvent.from} 发来消息：${chatEvent.body}`)
    refreshChatUnread()
    const timer = setTimeout(() => setToast(''), 4500)
    return () => clearTimeout(timer)
  }, [chatEvent, refreshChatUnread])

  const onlineCount = user ? online.filter((u) => u.id !== user.id).length : 0

  const [menuOpen, setMenuOpen] = useState(false)
  const closeMenu = useCallback(() => setMenuOpen(false), [])

  useEffect(() => {
    setMenuOpen(false)
  }, [location.pathname])

  useEffect(() => {
    if (!menuOpen) return
    const previous = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    const onKeyDown = (event) => {
      if (event.key === 'Escape') setMenuOpen(false)
    }
    window.addEventListener('keydown', onKeyDown)
    return () => {
      document.body.style.overflow = previous
      window.removeEventListener('keydown', onKeyDown)
    }
  }, [menuOpen])

  useEffect(() => {
    const coarse = window.matchMedia('(pointer: coarse)')
    const apply = () => {
      document.documentElement.dataset.pointer = coarse.matches ? 'coarse' : 'fine'
    }
    apply()
    coarse.addEventListener('change', apply)
    return () => coarse.removeEventListener('change', apply)
  }, [])

  useEffect(() => {
    const narrow = window.matchMedia('(max-width: 860px)')
    const apply = () => {
      document.documentElement.dataset.layout = narrow.matches ? 'compact' : 'wide'
      if (!narrow.matches) setMenuOpen(false)
    }
    apply()
    narrow.addEventListener('change', apply)
    return () => narrow.removeEventListener('change', apply)
  }, [])

  return (
    <div className="app-shell">
      <header className={`site-header${menuOpen ? ' menu-open' : ''}`}>
        <Link to="/" className="brand" onClick={closeMenu}>
          <span className="brand-mark">知理</span>
          <span className="brand-text">实验室</span>
        </Link>

        <button
          type="button"
          className={`nav-toggle${menuOpen ? ' open' : ''}`}
          aria-label={menuOpen ? '关闭菜单' : '打开菜单'}
          aria-expanded={menuOpen}
          aria-controls="main-nav"
          onClick={() => setMenuOpen((value) => !value)}
        >
          <span />
          <span />
          <span />
        </button>

        <nav
          id="main-nav"
          className={`main-nav${menuOpen ? ' open' : ''}`}
          aria-label="主导航"
          onClick={(event) => {
            if (event.target.closest('a')) closeMenu()
          }}
        >
          <button type="button" className="nav-close" aria-label="关闭菜单" onClick={closeMenu}>
            ×
          </button>
          {SUBJECTS.map((s) => (
            <NavLink
              key={s.id}
              to={`/s/${s.id}`}
              className={({ isActive }) => (isActive ? 'nav-link active' : 'nav-link')}
              style={{ '--subject-color': s.color }}
            >
              <span className="nav-dot" />
              {s.name}
            </NavLink>
          ))}
          <NavLink
            to="/workshop"
            className={({ isActive }) => (isActive ? 'nav-link nav-extra active' : 'nav-link nav-extra')}
          >
            <span className="nav-dot" style={{ background: '#0ea5e9' }} />
            工坊
          </NavLink>
          <NavLink
            to="/practice"
            className={({ isActive }) => (isActive ? 'nav-link nav-extra active' : 'nav-link nav-extra')}
          >
            <span className="nav-dot" style={{ background: '#10b981' }} />
            练习
          </NavLink>
          <NavLink
            to="/badges"
            className={({ isActive }) => (isActive ? 'nav-link nav-extra active' : 'nav-link nav-extra')}
          >
            <span className="nav-dot" style={{ background: '#eab308' }} />
            勋章
          </NavLink>
          <NavLink
            to="/community"
            className={({ isActive }) => (isActive ? 'nav-link nav-extra active' : 'nav-link nav-extra')}
          >
            <span className="nav-dot" style={{ background: '#f59e0b' }} />
            社区
          </NavLink>
          <NavLink
            to="/announcements"
            className={({ isActive }) => (isActive ? 'nav-link nav-extra active' : 'nav-link nav-extra')}
          >
            <span className="nav-dot" style={{ background: '#8b5cf6' }} />
            公告
          </NavLink>
          <NavLink
            to="/contact"
            className={({ isActive }) => (isActive ? 'nav-link nav-extra active' : 'nav-link nav-extra')}
          >
            <span className="nav-dot" style={{ background: '#14b8a6' }} />
            联系
          </NavLink>
          {user && (
            <NavLink
              to="/friends"
              className={({ isActive }) => (isActive ? 'nav-link nav-extra active' : 'nav-link nav-extra')}
            >
              <span className="nav-dot" style={{ background: '#e11d48' }} />
              好友
              {onlineCount > 0 && <span className="online-count">{onlineCount}</span>}
              {pending > 0 && <span className="nav-badge">{pending}</span>}
              {chatUnread > 0 && <span className="nav-badge chat-badge">{chatUnread}</span>}
            </NavLink>
          )}

          <div className="nav-sheet-extra">
            {user && (
              <Link to={`/u/${encodeURIComponent(user.username)}`} className="nav-sheet-link" onClick={closeMenu}>
                我的主页
              </Link>
            )}
            {user && (
              <Link to="/shop" className="nav-sheet-link" onClick={closeMenu}>
                商店
              </Link>
            )}
            {user && (
              <Link to="/inventory" className="nav-sheet-link" onClick={closeMenu}>
                背包
              </Link>
            )}
            {user && (
              <Link to="/mail" className="nav-sheet-link" onClick={closeMenu}>
                信箱
                {unread > 0 && <span className="nav-badge">{unread}</span>}
              </Link>
            )}
            {!!user?.is_admin && (
              <>
                <Link to="/admin/users" className="nav-sheet-link" onClick={closeMenu}>
                  通讯录
                </Link>
                <Link to="/admin/rewards" className="nav-sheet-link" onClick={closeMenu}>
                  奖励设置
                </Link>
                <Link to="/admin/badges" className="nav-sheet-link" onClick={closeMenu}>
                  发布勋章
                </Link>
              </>
            )}
            {user ? (
              <button
                type="button"
                className="nav-sheet-link"
                onClick={() => {
                  closeMenu()
                  logout()
                }}
              >
                退出登录
              </button>
            ) : (
              <>
                <Link to="/login" className="nav-sheet-link" onClick={closeMenu}>
                  登录
                </Link>
                <Link to="/register" className="nav-sheet-link" onClick={closeMenu}>
                  注册
                </Link>
              </>
            )}
          </div>
        </nav>

        <div className="header-right">
          {user ? (
            <div className="user-box">
              <Link to="/mail" className="btn ghost small mail-nav header-hide-sm" title="站内信箱 / 私信">
                信箱
                {unread > 0 && <span className="nav-badge">{unread}</span>}
              </Link>
              {!!user.is_admin && (
                <>
                  <Link to="/admin/users" className="btn ghost small header-hide-sm">
                    通讯录
                  </Link>
                  <Link to="/admin/rewards" className="btn ghost small header-hide-sm">
                    奖励设置
                  </Link>
                  <Link to="/admin/badges" className="btn ghost small header-hide-sm">
                    勋章管理
                  </Link>
                </>
              )}
              <Link to={`/u/${encodeURIComponent(user.username)}`} className="user-link" title={user.is_admin ? '我的主页 · 站长' : user.is_vice_admin ? '我的主页 · 副站长' : '我的主页'}>
                <span className="avatar">{user.username.slice(0, 1).toUpperCase()}</span>
                <span className="user-name header-hide-sm">{user.username}</span>
                {!!user.is_admin && <span className="role-tag small header-hide-sm">站长</span>}
                {!user.is_admin && !!user.is_vice_admin && <span className="role-tag small vice header-hide-sm">副站长</span>}
              </Link>
              <button className="btn ghost small header-hide-sm" onClick={logout}>
                退出
              </button>
            </div>
          ) : (
            <>
              <Link to="/login" className="btn ghost small">
                登录
              </Link>
              <Link to="/register" className="btn primary small">
                注册
              </Link>
            </>
          )}
        </div>
      </header>

      {menuOpen && (
        <button type="button" className="nav-scrim" aria-label="关闭菜单" onClick={closeMenu} />
      )}

      <main className="site-main">
        <Outlet />
      </main>

      {toast && (
        <div className="live-toast" role="status">
          <span className="live-toast-dot" />
          {toast}
        </div>
      )}

      <footer className="site-footer">
        <span>知理实验室 · 用交互把理科知识变得看得见</span>
        <span className="footer-sub">
          物理 · 化学 · 生物 · 光学 · 数学 · <Link to="/contact">联系站长</Link>
        </span>
      </footer>
    </div>
  )
}
