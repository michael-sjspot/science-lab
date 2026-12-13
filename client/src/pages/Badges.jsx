import { useEffect, useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import { useAuth } from '../auth/AuthContext.jsx'
import { api } from '../api.js'
import { formatTime } from '../utils/time.js'

const GROUPS = ['学习', '练习', '社区', '工坊', '社交']

const GROUP_HINT = {
  学习: '打开演示、探索学科',
  练习: '完成随堂练习、拿到满分',
  社区: '发帖与获得认可',
  工坊: '保存自己的自由实验',
  社交: '和同学一起学习',
}

const TIER_NAME = { bronze: '铜', silver: '银', gold: '金' }

export default function Badges() {
  const { user } = useAuth()
  const [data, setData] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  useEffect(() => {
    setLoading(true)
    api('/api/badges')
      .then((d) => setData(d))
      .catch((err) => setError(err.message))
      .finally(() => setLoading(false))
  }, [user])

  const earned = useMemo(() => (data?.badges || []).filter((b) => b.earned), [data])
  const grouped = useMemo(() => {
    const map = {}
    for (const group of GROUPS) map[group] = []
    for (const badge of data?.badges || []) {
      if (!map[badge.group]) map[badge.group] = []
      map[badge.group].push(badge)
    }
    return map
  }, [data])

  const nextBadges = useMemo(
    () =>
      (data?.badges || [])
        .filter((b) => !b.earned)
        .map((b) => ({ ...b, ratio: b.goal ? b.value / b.goal : 0 }))
        .sort((a, b) => b.ratio - a.ratio)
        .slice(0, 3),
    [data],
  )

  const total = data?.badges?.length || 0
  const percent = total ? Math.round((earned.length / total) * 100) : 0

  if (loading && !data) {
    return (
      <div className="page">
        <div className="empty-state">正在加载勋章墙…</div>
      </div>
    )
  }

  return (
    <div className="page badges-page">
      <nav className="breadcrumb">
        <Link to="/">首页</Link>
        <span>/</span>
        <span>勋章</span>
      </nav>

      <header className="badges-hero">
        <div className="badges-hero-copy">
          <span className="eyebrow">成就勋章</span>
          <h1>
            每一个小进步，
            <br />
            都值得一枚<span className="grad-text">勋章</span>。
          </h1>
          <p>
            {user
              ? `已经点亮 ${earned.length} / ${total} 枚勋章。继续做练习、看演示、发帖和搭实验，就能解锁更多。`
              : '勋章会记录在账号里。登录后，看演示、做练习和参与社区都会帮你点亮勋章。'}
          </p>
          <div className="hero-actions">
            <Link to="/practice" className="btn primary">
              去做练习
            </Link>
            <Link to="/workshop" className="btn ghost">
              去工坊搭实验
            </Link>
          </div>
        </div>

        <div className="badges-hero-panel">
          <div className="badges-ring" style={{ '--percent': `${percent}%` }}>
            <div>
              <strong>{earned.length}</strong>
              <span>/ {total}</span>
            </div>
          </div>
          <div className="badges-hero-meta">
            <span>勋章收集度 {percent}%</span>
            {user ? <span>{TIER_NAME.bronze} · {TIER_NAME.silver} · {TIER_NAME.gold} 三档难度</span> : <span>登录后开始收集</span>}
          </div>
        </div>
      </header>

      {error && <p className="form-hint">{error}</p>}

      {!user && (
        <div className="panel badges-login-hint">
          <div>
            <strong>登录后才能获得勋章</strong>
            <p>成绩、演示足迹和社区数据都会汇总到你的账号，换设备也不会丢。</p>
          </div>
          <div className="panel-actions">
            <Link to="/login" className="btn primary small">
              登录
            </Link>
            <Link to="/register" className="btn ghost small">
              注册
            </Link>
          </div>
        </div>
      )}

      {user && nextBadges.length > 0 && (
        <section className="section badges-next">
          <div className="section-head">
            <h2>离你最近的勋章</h2>
            <p>进度按当前账号的数据实时计算。</p>
          </div>
          <div className="badges-next-grid">
            {nextBadges.map((b) => (
              <div key={b.id} className={`badge-next-card tier-${b.tier}`}>
                <span className="badge-next-icon">{b.icon}</span>
                <div>
                  <strong>{b.name}</strong>
                  <p>{b.desc}</p>
                  <div className="badge-progress">
                    <span style={{ width: `${Math.min(100, Math.round(b.ratio * 100))}%` }} />
                  </div>
                  <span className="badge-progress-text">
                    {b.value} / {b.goal}
                  </span>
                </div>
              </div>
            ))}
          </div>
        </section>
      )}

      {GROUPS.map((group) => (
        <section className="section badges-group" key={group}>
          <div className="section-head">
            <h2>{group}勋章</h2>
            <p>{GROUP_HINT[group]}</p>
          </div>
          <div className="badge-grid">
            {grouped[group].map((badge) => (
              <article
                key={badge.id}
                className={`badge-card tier-${badge.tier} ${badge.earned ? 'is-earned' : 'is-locked'}`}
              >
                <div className="badge-icon">{badge.earned ? badge.icon : '🔒'}</div>
                <div className="badge-body">
                  <div className="badge-name-row">
                    <h3>{badge.name}</h3>
                    <span className={`badge-tier tier-${badge.tier}`}>{TIER_NAME[badge.tier]}</span>
                  </div>
                  <p>{badge.desc}</p>
                  {badge.earned ? (
                    <span className="badge-earned-at">已获得 · {formatTime(badge.earnedAt)}</span>
                  ) : (
                    <div className="badge-locked-progress">
                      <div className="badge-progress">
                        <span style={{ width: `${Math.min(100, Math.round((badge.value / badge.goal) * 100))}%` }} />
                      </div>
                      <span className="badge-progress-text">
                        {badge.value} / {badge.goal}
                      </span>
                    </div>
                  )}
                </div>
              </article>
            ))}
          </div>
        </section>
      ))}

      <p className="demo-footnote">
        勋章由服务端根据学习记录自动评定，同一枚勋章只会获得一次；取消好友或删除帖子不会收回已获得的勋章。
      </p>
    </div>
  )
}
