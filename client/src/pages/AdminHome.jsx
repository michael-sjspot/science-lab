import { Link } from 'react-router-dom'
import { useAuth } from '../auth/AuthContext.jsx'
import { clearAdminSession } from '../adminSession.js'
import AdminConsole from '../components/AdminConsole.jsx'

const CARDS = [
  {
    to: '/admin/users',
    icon: '📒',
    title: '用户与通讯录',
    desc: '查看全部注册用户、邮箱与在线状态，任命副站长，封禁或解封账号。封禁后对方会被立即踢下线。',
  },
  {
    to: '/admin/rewards',
    icon: '⚙️',
    title: '奖励设置',
    desc: '调整打开课程、完成练习、发帖、评论、保存实验和加好友获得的经验与铜币。',
  },
  {
    to: '/admin/badges',
    icon: '🏆',
    title: '勋章管理',
    desc: '发布、下架、修改或删除自定义勋章，设置达成条件和目标值。',
  },
  {
    to: '/announcements',
    icon: '📣',
    title: '公告管理',
    desc: '发布站内公告，设置置顶、隐藏或重新展示，也可以删除旧公告。',
  },
  {
    to: '/shop',
    icon: '🪙',
    title: '商店管理',
    desc: '在商店页面新增商品、补货、上下架或调整价格与效果。',
  },
  {
    to: '/admin/help',
    icon: '📖',
    title: '帮助文档',
    desc: '了解站长、副站长和开发者调试账号各自能做什么，以及封禁、年级和课程数据的规则。',
  },
]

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
    <div className="page admin-page">
      <section className="page-head">
        <div>
          <span className="eyebrow">管理后台</span>
          <h1>欢迎回来，{user.username}</h1>
          <p>
            当前身份：<strong>{roleLabel(user)}</strong>。副站长拥有站长全部管理权限；站长与副站长不能互相封禁，开发者调试账号也不能被封禁。
            在下方指令台输入 <code>help</code> 可以查看常用指令。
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

      <section className="admin-summary">
        <div className="admin-summary-item">
          <strong>{roleLabel(user)}</strong>
          <span>当前身份</span>
        </div>
        <div className="admin-summary-item">
          <strong>9</strong>
          <span>门学科（含六上全科）</span>
        </div>
        <div className="admin-summary-item">
          <strong>12</strong>
          <span>个年级可选</span>
        </div>
      </section>

      <div className="admin-home-grid">
        {CARDS.map((card) => (
          <Link key={card.to} to={card.to} className="admin-home-card">
            <span className="admin-home-icon" aria-hidden="true">
              {card.icon}
            </span>
            <strong>{card.title}</strong>
            <span>{card.desc}</span>
          </Link>
        ))}
      </div>

      <p className="demo-footnote">
        管理操作会直接生效并写入数据库：封禁账号会立即关闭对方的实时连接，使其退出登录；解除封禁后对方可以重新登录。
      </p>
    </div>
  )
}
