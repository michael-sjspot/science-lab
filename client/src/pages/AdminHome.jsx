import { Link } from 'react-router-dom'
import { useAuth } from '../auth/AuthContext.jsx'
import { clearAdminSession } from '../adminSession.js'
import AdminConsole from '../components/AdminConsole.jsx'

function roleLabel(user) {
  if (user?.is_developer) return '开发者调试'
  if (user?.is_admin) return '站长'
  if (user?.is_vice_admin) return '副站长'
  return ''
}

export default function AdminHome() {
  const { user, loading } = useAuth()
  const canManage = !!(user && (user.is_admin || user.is_vice_admin || user.is_developer))

  if (loading) {
    return (
      <div className="page">
        <div className="empty-state">正在加载…</div>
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
            <Link to="/login" className="btn primary small">
              去登录
            </Link>
            <Link to="/contact" className="btn ghost small">
              联系站长
            </Link>
          </div>
        </div>
      </div>
    )
  }

  const lockAdmin = () => {
    clearAdminSession()
    window.dispatchEvent(new Event('admin-locked'))
  }

  return (
    <div className="page admin-page admin-console-only">
      <section className="page-head">
        <div>
          <span className="eyebrow">管理后台</span>
          <h1>欢迎回来，{user.username}</h1>
          <p>
            当前身份：<strong>{roleLabel(user)}</strong>。管理操作都在下方指令台完成，输入 <code>help</code> 可以查看全部指令。
            封禁网站后所有用户（包括普通账号和访客）都会停留在锁站登录页，只有管理员账号密码才能解锁。
          </p>
        </div>
        <div className="page-head-actions">
          <Link to="/admin/help" className="btn ghost small">
            查看帮助文档
          </Link>
          <button type="button" className="btn ghost small" onClick={lockAdmin}>
            锁定后台
          </button>
          <Link to="/" className="btn ghost small">
            返回首页
          </Link>
        </div>
      </section>

      <AdminConsole user={user} />
    </div>
  )
}
