import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { useAuth } from '../auth/AuthContext.jsx'
import { clearAdminSession, getAdminSession } from '../adminSession.js'
import { AdminUnlockForm } from './AdminUnlockForm.jsx'

function roleLabel(user) {
  if (user?.is_developer) return '开发者调试'
  if (user?.is_admin) return '站长'
  if (user?.is_vice_admin) return '副站长'
  return ''
}

export default function AdminGate({ children }) {
  const { user, loading, logout } = useAuth()
  const canManage = !!(user && (user.is_admin || user.is_vice_admin || user.is_developer))
  // 直接从 sessionStorage 读取当前标签页的后台验证状态，避免刷新时闪现密码框；
  // rev 仅用于在锁定/解锁后触发重新渲染。
  const [, setRev] = useState(0)
  const unlocked = !!(user && canManage && getAdminSession(user.id))

  useEffect(() => {
    const onLocked = () => {
      clearAdminSession()
      setRev((value) => value + 1)
    }
    window.addEventListener('admin-locked', onLocked)
    return () => window.removeEventListener('admin-locked', onLocked)
  }, [])

  if (loading) {
    return (
      <div className="page">
        <div className="empty-state">正在加载…</div>
      </div>
    )
  }

  if (!user) {
    return (
      <div className="page">
        <nav className="breadcrumb">
          <Link to="/">首页</Link>
          <span>/</span>
          <span>管理后台</span>
        </nav>
        <div className="panel">
          <strong>进入管理后台需要先登录有管理权限的账号</strong>
          <p>请使用站长、副站长或开发者调试账号登录，登录后还需要再次输入该账号的登录密码。</p>
          <div className="panel-actions">
            <Link to="/login" className="btn primary small">
              去登录
            </Link>
            <Link to="/" className="btn ghost small">
              返回首页
            </Link>
          </div>
        </div>
      </div>
    )
  }

  if (!canManage) {
    return (
      <div className="page">
        <nav className="breadcrumb">
          <Link to="/">首页</Link>
          <span>/</span>
          <span>管理后台</span>
        </nav>
        <div className="panel">
          <strong>只有站长、副站长或开发者调试账号可以进入管理后台</strong>
          <p>如果你认为这是误判，可以在「联系站长」里说明情况。</p>
          <div className="panel-actions">
            <Link to="/contact" className="btn primary small">
              联系站长
            </Link>
            <Link to="/" className="btn ghost small">
              返回首页
            </Link>
          </div>
        </div>
      </div>
    )
  }

  if (!unlocked) {
    return (
      <div className="auth-page admin-gate">
        <div className="auth-card">
          <Link to="/" className="auth-brand">
            知理实验室 · 管理后台
          </Link>
          <h1>请输入登录密码</h1>
          <p className="auth-sub">
            当前账号：<strong>{user.username}</strong>（{roleLabel(user)}）。进入后台需要再次输入该账号的登录密码，验证结果只保存在当前标签页，关闭标签页或锁定后需要重新输入。
          </p>
          <AdminUnlockForm user={user} onUnlocked={() => setRev((value) => value + 1)} />
          <div className="auth-footer admin-gate-links">
            <Link to="/">返回首页</Link>
            <button type="button" className="link-button" onClick={() => logout()}>
              退出登录
            </button>
          </div>
        </div>
      </div>
    )
  }

  return children
}
