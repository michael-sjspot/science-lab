import { useCallback, useEffect, useRef, useState } from 'react'
import { Link, NavLink, Outlet, useLocation } from 'react-router-dom'
import { useAuth } from '../auth/AuthContext.jsx'
import { useLive } from '../live/LiveContext.jsx'
import { api } from '../api.js'
import { SUBJECTS, subjectsForGrade } from '../data/subjects.js'
import { GRADE_ORDER } from '../data/grades.js'
import { SITE_VERSION } from '../version.js'
import { describeRewards } from '../utils/economy.js'
export default function Layout() {
  const { user, logout, updateUser } = useAuth()
  const isManager = !!(user && (user.is_admin || user.is_vice_admin || user.is_developer))
  const navSubjects = user?.grade ? subjectsForGrade(user.grade) : SUBJECTS

  const changeGrade = async (grade) => {
    if (!user) return
    try {
      const d = await api('/api/auth/profile', { method: 'PATCH', body: { grade } })
      updateUser(d.user)
      setToast(grade ? `已切换为${grade}，首页与学科页会只显示对应内容` : '已清除年级设置')
    } catch (err) {
      setToast(err.message)
    }
  }
  const location = useLocation()
  const { notification, online, chatEvent } = useLive()
  const [pending, setPending] = useState(0)
  const [unread, setUnread] = useState(0)
  const [chatUnread, setChatUnread] = useState(0)
  const [toast, setToast] = useState('')
  const [rewardModal, setRewardModal] = useState(null)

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
      if (!names.length) return
      setRewardModal((prev) => ({ ...(prev || {}), badges: names }))
    }
    window.addEventListener('badges-earned', onBadgesEarned)
    return () => window.removeEventListener('badges-earned', onBadgesEarned)
  }, [])

  useEffect(() => {
    const onEconomyChanged = (event) => {
      const rewards = event.detail
      const gain = describeRewards(rewards)
      if (!gain && !rewards?.levelUp) return
      setRewardModal((prev) => ({
        ...(prev || {}),
        exp: rewards.exp || 0,
        coins: rewards.coins || 0,
        levelUp: !!rewards.levelUp,
        level: rewards.level,
        levelTitle: rewards.levelInfo?.title || '',
      }))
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
    if (!chatEvent) return undefined
    refreshChatUnread()
    let viewing = false
    try {
      viewing = decodeURIComponent(location.pathname) === `/chat/${chatEvent.from}`
    } catch {
      viewing = location.pathname === `/chat/${encodeURIComponent(chatEvent.from)}`
    }
    if (viewing) return undefined
    setToast(`${chatEvent.from} 发来消息：${chatEvent.body}`)
    const timer = setTimeout(() => setToast(''), 4500)
    return () => clearTimeout(timer)
  }, [chatEvent, refreshChatUnread, location.pathname])

  const onlineCount = user ? online.filter((u) => u.id !== user.id).length : 0
  const isChatRoute = location.pathname.startsWith('/chat/')

  const [menuOpen, setMenuOpen] = useState(false)
  const [moreOpen, setMoreOpen] = useState(false)
  const moreRef = useRef(null)
  const closeMenu = useCallback(() => setMenuOpen(false), [])

  useEffect(() => {
    setMenuOpen(false)
    setMoreOpen(false)
  }, [location.pathname])

  useEffect(() => {
    if (!moreOpen) return undefined
    const onPointerDown = (event) => {
      if (moreRef.current && !moreRef.current.contains(event.target)) setMoreOpen(false)
    }
    const onKeyDown = (event) => {
      if (event.key === 'Escape') setMoreOpen(false)
    }
    document.addEventListener('pointerdown', onPointerDown)
    window.addEventListener('keydown', onKeyDown)
    return () => {
      document.removeEventListener('pointerdown', onPointerDown)
      window.removeEventListener('keydown', onKeyDown)
    }
  }, [moreOpen])

  useEffect(() => {
    if (menuOpen) setMoreOpen(false)
  }, [menuOpen])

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
    <div className={`app-shell${isChatRoute ? ' chat-route' : ''}`}>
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
          {navSubjects.map((s) => (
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

          <div className="nav-sheet-extra">
            <Link to="/workshop" className="nav-sheet-link" onClick={closeMenu}>
              工坊
            </Link>
            <Link to="/practice" className="nav-sheet-link" onClick={closeMenu}>
              练习
            </Link>
            <Link to="/community" className="nav-sheet-link" onClick={closeMenu}>
              社区
            </Link>
            <Link to="/exams" className="nav-sheet-link" onClick={closeMenu}>
              试卷中心
            </Link>
            <Link to="/game" className="nav-sheet-link" onClick={closeMenu}>
              知识闯关
            </Link>
            <Link to="/textbooks" className="nav-sheet-link" onClick={closeMenu}>
              教材中心
            </Link>
            <Link to="/chinese-words" className="nav-sheet-link" onClick={closeMenu}>
              语文识字与生字词
            </Link>
            <Link to="/announcements" className="nav-sheet-link" onClick={closeMenu}>
              公告
            </Link>
            <Link to="/badges" className="nav-sheet-link" onClick={closeMenu}>
              勋章
            </Link>
            {user && (
              <Link to="/friends" className="nav-sheet-link" onClick={closeMenu}>
                好友
                {onlineCount > 0 && <span className="online-count">{onlineCount}</span>}
                {pending > 0 && <span className="nav-badge">{pending}</span>}
                {chatUnread > 0 && <span className="nav-badge chat-badge">{chatUnread}</span>}
              </Link>
            )}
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
                我的信箱
                {unread > 0 && <span className="nav-badge">{unread}</span>}
              </Link>
            )}
            {user && (
              <Link to="/contact" className="nav-sheet-link" onClick={closeMenu}>
                反馈建议
              </Link>
            )}
            {isManager && (
              <>
                <Link to="/admin" className="nav-sheet-link" onClick={closeMenu}>
                  管理后台
                </Link>
                <Link to="/admin/help" className="nav-sheet-link" onClick={closeMenu}>
                  帮助文档
                </Link>
                <Link to="/admin/users" className="nav-sheet-link" onClick={closeMenu}>
                  通讯录
                </Link>
                <Link to="/admin/rewards" className="nav-sheet-link" onClick={closeMenu}>
                  奖励设置
                </Link>
                <Link to="/admin/badges" className="nav-sheet-link" onClick={closeMenu}>
                  勋章管理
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
              <div className="header-icons header-hide-sm">
                <Link to="/announcements" className="icon-btn" title="公告" aria-label="公告">
                  <span aria-hidden="true">📣</span>
                </Link>
                <Link to="/mail" className="icon-btn" title="站内信箱 / 私信" aria-label="站内信箱">
                  <span aria-hidden="true">✉️</span>
                  {unread > 0 && <span className="nav-badge">{unread > 99 ? '99+' : unread}</span>}
                </Link>
                <Link to="/friends" className="icon-btn" title="好友与联机" aria-label="好友">
                  <span aria-hidden="true">👥</span>
                  {onlineCount > 0 && <span className="icon-online-dot" aria-hidden="true" />}
                  {pending > 0 && <span className="nav-badge">{pending > 9 ? '9+' : pending}</span>}
                  {chatUnread > 0 && <span className="nav-badge chat-badge">{chatUnread > 9 ? '9+' : chatUnread}</span>}
                </Link>
              </div>
              <Link
                to={`/u/${encodeURIComponent(user.username)}`}
                className="user-link"
                title={
                  user.is_developer
                    ? '我的主页 · 开发者调试'
                    : user.is_admin
                      ? '我的主页 · 站长'
                      : user.is_vice_admin
                        ? '我的主页 · 副站长'
                        : '我的主页'
                }
              >
                <span className="avatar">{user.username.slice(0, 1).toUpperCase()}</span>
                <span className="user-name header-hide-sm">{user.username}</span>
                {!!user.is_developer && <span className="role-tag small dev header-hide-sm">开发者</span>}
                {!user.is_developer && !!user.is_admin && (
                  <span className="role-tag small header-hide-sm">站长</span>
                )}
                {!user.is_developer && !user.is_admin && !!user.is_vice_admin && (
                  <span className="role-tag small vice header-hide-sm">副站长</span>
                )}
              </Link>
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
          <div className="more-menu header-hide-sm" ref={moreRef}>
            <button
              type="button"
              className={`btn ghost small more-trigger${moreOpen ? ' active' : ''}`}
              aria-haspopup="menu"
              aria-expanded={moreOpen}
              onClick={() => setMoreOpen((value) => !value)}
            >
              更多 <span className="more-caret" aria-hidden="true">▾</span>
            </button>
            {moreOpen && (
              <div className="more-dropdown" role="menu" onClick={() => setMoreOpen(false)}>
                <div className="more-group">
                  <span className="more-label">学习与发现</span>
                  <Link to="/workshop" className="more-item" role="menuitem">
                    <span aria-hidden="true">⚗️</span> 工坊
                  </Link>
                  <Link to="/practice" className="more-item" role="menuitem">
                    <span aria-hidden="true">✏️</span> 练习
                  </Link>
                  <Link to="/exams" className="more-item" role="menuitem">
                    <span aria-hidden="true">📝</span> 试卷中心
                  </Link>
                  <Link to="/community" className="more-item" role="menuitem">
                    <span aria-hidden="true">💬</span> 社区
                  </Link>
                  <Link to="/game" className="more-item" role="menuitem">
                    <span aria-hidden="true">🎮</span> 知识闯关
                  </Link>
                  <Link to="/textbooks" className="more-item" role="menuitem">
                    <span aria-hidden="true">📚</span> 教材中心
                  </Link>
                  <Link to="/chinese-words" className="more-item" role="menuitem">
                    <span aria-hidden="true">✍️</span> 语文识字与生字词
                  </Link>
                  <Link to="/announcements" className="more-item" role="menuitem">
                    <span aria-hidden="true">📣</span> 公告
                  </Link>
                  <Link to="/badges" className="more-item" role="menuitem">
                    <span aria-hidden="true">🏅</span> 勋章
                  </Link>
                  <Link to="/contact" className="more-item" role="menuitem">
                    <span aria-hidden="true">📮</span> 反馈建议
                  </Link>
                </div>
                {user && (
                  <div className="more-group">
                    <span className="more-label">我的空间</span>
                    <Link
                      to={`/u/${encodeURIComponent(user.username)}`}
                      className="more-item"
                      role="menuitem"
                    >
                      <span aria-hidden="true">👤</span> 我的主页
                    </Link>
                    <Link to="/mail" className="more-item" role="menuitem">
                      <span aria-hidden="true">✉️</span> 我的信箱
                      {unread > 0 && <span className="more-badge">{unread > 99 ? '99+' : unread}</span>}
                    </Link>
                    <Link to="/friends" className="more-item" role="menuitem">
                      <span aria-hidden="true">👥</span> 好友
                    </Link>
                    <Link to="/shop" className="more-item" role="menuitem">
                      <span aria-hidden="true">🪙</span> 商店
                    </Link>
                    <Link to="/inventory" className="more-item" role="menuitem">
                      <span aria-hidden="true">🎒</span> 背包
                    </Link>
                    <label className="grade-select-inline" onClick={(e) => e.stopPropagation()}>
                      我的年级
                      <select
                        value={user.grade || ''}
                        onChange={(e) => changeGrade(e.target.value)}
                        aria-label="切换我的年级"
                      >
                        <option value="">未设置</option>
                        {GRADE_ORDER.map((g) => (
                          <option key={g} value={g}>
                            {g}
                          </option>
                        ))}
                      </select>
                    </label>
                  </div>
                )}
                {isManager && (
                  <div className="more-group">
                    <span className="more-label">管理后台</span>
                    <Link to="/admin" className="more-item" role="menuitem">
                      <span aria-hidden="true">🧭</span> 管理后台
                    </Link>
                    <Link to="/admin/help" className="more-item" role="menuitem">
                      <span aria-hidden="true">📖</span> 帮助文档
                    </Link>
                    <Link to="/admin/users" className="more-item" role="menuitem">
                      <span aria-hidden="true">📒</span> 通讯录
                    </Link>
                    <Link to="/admin/rewards" className="more-item" role="menuitem">
                      <span aria-hidden="true">⚙️</span> 奖励设置
                    </Link>
                    <Link to="/admin/badges" className="more-item" role="menuitem">
                      <span aria-hidden="true">🏆</span> 勋章管理
                    </Link>
                  </div>
                )}
                {user ? (
                  <div className="more-group">
                    <button type="button" className="more-item danger" role="menuitem" onClick={logout}>
                      退出登录
                    </button>
                  </div>
                ) : (
                  <div className="more-group">
                    <Link to="/login" className="more-item" role="menuitem">
                      <span aria-hidden="true">🔑</span> 登录
                    </Link>
                    <Link to="/register" className="more-item" role="menuitem">
                      <span aria-hidden="true">✨</span> 注册
                    </Link>
                  </div>
                )}
              </div>
            )}
          </div>
        </div>
      </header>

      {menuOpen && (
        <button type="button" className="nav-scrim" aria-label="关闭菜单" onClick={closeMenu} />
      )}

      <main className="site-main">
        <Outlet />
      </main>

      {rewardModal && (
        <div
          className="reward-modal-backdrop"
          role="presentation"
          onClick={() => setRewardModal(null)}
        >
          <div
            className="reward-modal"
            role="dialog"
            aria-modal="true"
            aria-labelledby="reward-modal-title"
            onClick={(e) => e.stopPropagation()}
          >
            <span className="reward-modal-icon" aria-hidden="true">
              {rewardModal.levelUp ? '🎉' : rewardModal.badges?.length && !rewardModal.exp ? '🏅' : '✨'}
            </span>
            <h3 id="reward-modal-title">
              {rewardModal.levelUp
                ? `升到 Lv.${rewardModal.level}${rewardModal.levelTitle ? ` · ${rewardModal.levelTitle}` : ''}`
                : rewardModal.exp || rewardModal.coins
                  ? '获得奖励'
                  : '解锁新勋章'}
            </h3>
            {(rewardModal.exp > 0 || rewardModal.coins > 0) && (
              <div className="reward-modal-grid">
                {rewardModal.exp > 0 && (
                  <div>
                    <strong>+{rewardModal.exp}</strong>
                    <span>经验</span>
                  </div>
                )}
                {rewardModal.coins > 0 && (
                  <div>
                    <strong>+{rewardModal.coins}</strong>
                    <span>铜币</span>
                  </div>
                )}
              </div>
            )}
            {rewardModal.badges?.length > 0 && (
              <div className="reward-modal-badges">
                <span>解锁新勋章</span>
                <div>
                  {rewardModal.badges.map((name) => (
                    <span key={name} className="badge-mini">
                      <strong>{name}</strong>
                    </span>
                  ))}
                </div>
              </div>
            )}
            <button
              type="button"
              className="btn primary small"
              onClick={() => setRewardModal(null)}
            >
              知道了
            </button>
          </div>
        </div>
      )}

      {toast && (
        <div className="live-toast" role="status">
          <span className="live-toast-dot" />
          {toast}
        </div>
      )}

      <footer className="site-footer">
        <span>
          知理实验室 · 用交互把知识变得看得见 <em className="site-version">v{SITE_VERSION}</em>
        </span>
        <span className="footer-sub">
          {SUBJECTS.map((s) => s.name).join(' · ')} · <Link to="/contact">反馈建议</Link> ·{' '}
          <Link to="/mail">我的信箱</Link>
        </span>
      </footer>
    </div>
  )
}
