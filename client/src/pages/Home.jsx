import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { useAuth } from '../auth/AuthContext.jsx'
import { api } from '../api.js'
import { SUBJECTS, DEMOS, DEMO_LIST, GRADE_ORDER } from '../data/subjects.js'
import { ALL_QUESTIONS } from '../data/questions.js'
import { useLive } from '../live/LiveContext.jsx'

function formatTime(iso) {
  if (!iso) return ''
  const d = new Date(iso.replace(' ', 'T') + 'Z')
  if (Number.isNaN(d.getTime())) return iso
  return d.toLocaleString('zh-CN', { month: 'numeric', day: 'numeric', hour: '2-digit', minute: '2-digit' })
}

export default function Home() {
  const { user } = useAuth()
  const { online } = useLive()
  const [progress, setProgress] = useState([])
  const [notice, setNotice] = useState(null)
  const [grade, setGrade] = useState('全部')

  useEffect(() => {
    if (!user) {
      setProgress([])
      return
    }
    api('/api/progress')
      .then((data) => setProgress(data.progress))
      .catch(() => setProgress([]))
  }, [user])

  useEffect(() => {
    api('/api/announcements')
      .then((data) => {
        const pinned = data.announcements.find((a) => a.pinned) || data.announcements[0] || null
        setNotice(pinned)
      })
      .catch(() => setNotice(null))
  }, [])

  return (
    <div className="page home-page">
      {notice && (
        <Link to="/announcements" className="home-notice">
          <span className="home-notice-tag">{notice.pinned ? '置顶公告' : '最新公告'}</span>
          <strong>{notice.title}</strong>
          <span className="home-notice-more">查看全部公告 →</span>
        </Link>
      )}

      <section className="hero">
        <div className="hero-copy">
          <span className="eyebrow">交互式理科学习平台</span>
          <h1>
            看得见的现象，
            <br />
            才记得住的<span className="grad-text">知识</span>。
          </h1>
          <p className="hero-desc">
            不用背结论。拖动滑块、改变参数，亲手把物理、化学、生物、光学和数学里的规律试出来。
          </p>
          <div className="hero-actions">
            <Link to="/s/optics/lens" className="btn primary">
              从凸透镜成像开始
            </Link>
            {!user && (
              <Link to="/register" className="btn ghost">
                注册保存学习记录
              </Link>
            )}
          </div>
          <div className="hero-stats">
            <div>
              <strong>{SUBJECTS.length}</strong>
              <span>大学科</span>
            </div>
            <div>
              <strong>{DEMO_LIST.length}</strong>
              <span>节课程与实验</span>
            </div>
            <div>
              <strong>∞</strong>
              <span>可调参数</span>
            </div>
            <div>
              <strong>{ALL_QUESTIONS.length}</strong>
              <span>道课程题</span>
            </div>
          </div>

          <Link to="/friends" className="live-strip">
            <span className="live-strip-dot" />
            <span className="live-strip-text">
              {user
                ? `联机中 · ${Math.max(0, online.length - 1)} 位同学在线`
                : '联机自习室 · 登录后和同学一起学'}
            </span>
            <span className="live-strip-avatars">
              {online
                .filter((u) => u.id !== user?.id)
                .slice(0, 4)
                .map((u) => (
                  <span key={u.id} className="live-avatar" title={u.username}>
                    {u.username.slice(0, 1).toUpperCase()}
                  </span>
                ))}
            </span>
            <span className="live-strip-arrow">去好友页 →</span>
          </Link>
        </div>

        <div className="hero-art" aria-hidden="true">
          <div className="orbit orbit-1">
            <span className="orbit-slot">
              <span className="orbit-core">光</span>
            </span>
          </div>
          <div className="orbit orbit-2">
            <span className="orbit-slot">
              <span className="orbit-core">力</span>
            </span>
          </div>
          <div className="orbit orbit-3">
            <span className="orbit-slot">
              <span className="orbit-core">生</span>
            </span>
          </div>
          <div className="orbit orbit-4">
            <span className="orbit-slot">
              <span className="orbit-core">数</span>
            </span>
          </div>
          <div className="orbit orbit-5">
            <span className="orbit-slot">
              <span className="orbit-core">化</span>
            </span>
          </div>
          <div className="hero-grid" />
        </div>
      </section>

      <section className="section">
        <div className="section-head">
          <div>
            <h2>按年级选择学科</h2>
            <p>先选一个年级，再进入对应学科；每门学科都按七年级到高三整理好课程。</p>
          </div>
          <span className="course-table-count">
            {grade === '全部' ? `${DEMO_LIST.length} 节课程` : `${DEMO_LIST.filter((d) => d.grade === grade).length} 节课程`}
          </span>
        </div>

        <div className="grade-tabs home-grade-tabs" role="tablist" aria-label="选择年级">
          <button
            type="button"
            role="tab"
            aria-selected={grade === '全部'}
            className={`grade-tab${grade === '全部' ? ' active' : ''}`}
            onClick={() => setGrade('全部')}
          >
            全部年级
          </button>
          {GRADE_ORDER.map((g) => (
            <button
              key={g}
              type="button"
              role="tab"
              aria-selected={grade === g}
              className={`grade-tab${grade === g ? ' active' : ''}`}
              onClick={() => setGrade(g)}
            >
              {g}
            </button>
          ))}
        </div>

        <div className="subject-grid">
          {SUBJECTS.map((s) => {
            const allDemos = s.demos.map((id) => DEMOS[id]).filter(Boolean)
            const demos = grade === '全部' ? allDemos : allDemos.filter((d) => d.grade === grade)
            if (!demos.length) return null
            const grades = Array.from(new Set(allDemos.map((d) => d.grade)))
            return (
              <Link
                key={s.id}
                to={grade === '全部' ? `/s/${s.id}` : `/s/${s.id}?grade=${encodeURIComponent(grade)}`}
                className="subject-card"
                style={{ '--subject-color': s.color, '--subject-soft': s.soft }}
              >
                <div className="subject-icon">{s.icon}</div>
                <h3>{s.name}</h3>
                <p>{s.intro}</p>
                <div className="subject-grade-line">
                  <span className="subject-grade-now">{grade === '全部' ? `${allDemos.length} 节课程` : `${grade} · ${demos.length} 节`}</span>
                  <span className="subject-grade-range">{grades[0]}—{grades[grades.length - 1]}</span>
                </div>
                <div className="subject-meta">
                  {demos.slice(0, 4).map((d) => (
                    <span key={d.id} className="chip">
                      {d.title}
                    </span>
                  ))}
                  {demos.length > 4 && <span className="chip chip-more">+{demos.length - 4} 节课程</span>}
                </div>
                <span className="card-arrow">进入学科 →</span>
              </Link>
            )
          })}
        </div>
      </section>

      <section className="section">
        <div className="section-head">
          <h2>动手做，也一起检验</h2>
          <p>在工坊里把器材拖进实验台，自由搭光路、电路、斜面或反应装置，把结果保存下来；做一组随堂练习检验理解，再收集几枚勋章。</p>
        </div>

        <div className="feature-grid">
          <Link to="/workshop" className="feature-card feature-workshop">
            <span className="feature-icon">⚗️</span>
            <div>
              <h3>自主实验工坊</h3>
              <p>五大学科器材自由拖拽、自由连线，搭成什么样就看到什么样的结果。</p>
              <span className="feature-cta">进入工坊 →</span>
            </div>
          </Link>
          <Link to="/community" className="feature-card feature-community">
            <span className="feature-icon">💬</span>
            <div>
              <h3>学习社区</h3>
              <p>分享实验心得、讨论卡住的地方，还能一键复现别人贴出的实验配置。</p>
              <span className="feature-cta">去社区看看 →</span>
            </div>
          </Link>
          <Link to="/friends" className="feature-card feature-live">
            <span className="feature-icon">🟢</span>
            <div>
              <h3>好友联机</h3>
              <p>在线状态实时刷新，好友之间可以打开聊天窗口直接对话，消息会即时送达。</p>
              <span className="feature-cta">去找好友聊天 →</span>
            </div>
          </Link>
          <Link to="/practice" className="feature-card feature-practice">
            <span className="feature-icon">✏️</span>
            <div>
              <h3>随堂练习</h3>
              <p>{ALL_QUESTIONS.length} 道课程题覆盖全部课程与演示，答完立刻看解析，还能跳回课程验证。</p>
              <span className="feature-cta">开始练习 →</span>
            </div>
          </Link>
          <Link to="/badges" className="feature-card feature-badges">
            <span className="feature-icon">🏅</span>
            <div>
              <h3>成就勋章</h3>
              <p>看课程、做练习、发帖、搭实验都会积累进度，点亮铜、银、金三档勋章。</p>
              <span className="feature-cta">查看勋章墙 →</span>
            </div>
          </Link>
          <Link to="/shop" className="feature-card feature-shop">
            <span className="feature-icon">🪙</span>
            <div>
              <h3>科学商店</h3>
              <p>学习、练习和分享都能赚经验和铜币，到商店换一件实验小物，放进自己的背包。</p>
              <span className="feature-cta">去商店逛逛 →</span>
            </div>
          </Link>
        </div>
      </section>

      {user && (
        <section className="section">
          <div className="section-head">
            <h2>我的学习记录</h2>
            <p>打开过的课程与演示会自动记录，换设备登录后依然保留。</p>
          </div>

          {progress.length === 0 ? (
            <div className="empty-state">
              还没有记录。去任意学科打开一节课程或演示试试，这里就会出现你的学习足迹。
            </div>
          ) : (
            <div className="progress-list">
              {progress.map((p) => {
                const demo = DEMOS[p.demo_id]
                const subject = demo ? SUBJECTS.find((s) => s.id === demo.subjectId) : null
                return (
                  <div key={p.demo_id} className="progress-item">
                    <span className="progress-dot" style={{ background: subject?.color || '#94a3b8' }} />
                    <div className="progress-info">
                      <strong>{demo?.title || p.demo_id}</strong>
                      <span>
                        {subject?.name || ''} · 打开 {p.visits} 次 · {formatTime(p.last_seen_at)}
                      </span>
                    </div>
                    {demo && (
                      <Link to={`/s/${demo.subjectId}/${demo.id}`} className="btn ghost small">
                        继续
                      </Link>
                    )}
                  </div>
                )
              })}
            </div>
          )}
        </section>
      )}
    </div>
  )
}
