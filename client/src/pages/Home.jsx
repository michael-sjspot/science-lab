import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { useAuth } from '../auth/AuthContext.jsx'
import { api } from '../api.js'
import {
  SUBJECTS,
  DEMOS,
  DEMO_LIST,
  GRADE_ORDER,
  GRADE_STAGE,
  TOPIC_COUNT,
  INTERACTIVE_COUNT,
  groupCourseRows,
  subjectsForGrade,
} from '../data/subjects.js'
import { ALL_QUESTIONS } from '../data/questions.js'
import { useLive } from '../live/LiveContext.jsx'

const RECOMMEND_GRADES = ['八年级', '九年级', '高一', '高二', '高三']

function nearestGradeFor(subject, target) {
  const targetIndex = GRADE_ORDER.indexOf(target)
  const available = GRADE_ORDER.filter((g) => subject.demos.some((id) => DEMOS[id]?.grade === g))
  if (!available.length) return ''
  return [...available].sort(
    (a, b) => Math.abs(GRADE_ORDER.indexOf(a) - targetIndex) - Math.abs(GRADE_ORDER.indexOf(b) - targetIndex),
  )[0]
}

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
  const [grade, setGrade] = useState(() =>
    user?.grade && GRADE_ORDER.includes(user.grade) ? user.grade : '全部',
  )
  const [today, setToday] = useState(null)
  // 账号设置了年级后，首页只展示该年级真实存在的学科与课程，且不能再切到别的年级。
  const lockedGrade = user?.grade && GRADE_ORDER.includes(user.grade) ? user.grade : ''
  const effectiveGrade = lockedGrade || grade

  useEffect(() => {
    setGrade(user?.grade && GRADE_ORDER.includes(user.grade) ? user.grade : '全部')
  }, [user?.grade])

  useEffect(() => {
    if (!user) {
      setProgress([])
      setToday(null)
      return
    }
    api('/api/progress')
      .then((data) => setProgress(data.progress))
      .catch(() => setProgress([]))
    const loadToday = () => {
      api('/api/today')
        .then(setToday)
        .catch(() => setToday(null))
    }
    loadToday()
    window.addEventListener('economy-changed', loadToday)
    return () => window.removeEventListener('economy-changed', loadToday)
  }, [user])

  useEffect(() => {
    api('/api/announcements')
      .then((data) => {
        const pinned = data.announcements.find((a) => a.pinned) || data.announcements[0] || null
        setNotice(pinned)
      })
      .catch(() => setNotice(null))
  }, [])

  const gradeCounts = {}
  const gradeSubjects = {}
  for (const demo of DEMO_LIST) {
    gradeCounts[demo.grade] = (gradeCounts[demo.grade] || 0) + 1
    if (!gradeSubjects[demo.grade]) gradeSubjects[demo.grade] = new Set()
    gradeSubjects[demo.grade].add(demo.subjectId)
  }
  const applicableSubjects = (g) =>
    subjectsForGrade(g).filter((s) => !s.stages || s.stages.includes(GRADE_STAGE[g]))
  const partialGrades = GRADE_ORDER.filter((g) =>
    applicableSubjects(g).some((s) => !s.demos.some((id) => DEMOS[id] && DEMOS[id].grade === g)),
  )
  const gradeDemos =
    effectiveGrade === '全部' ? DEMO_LIST : DEMO_LIST.filter((d) => d.grade === effectiveGrade)
  const gradeTopicCount = groupCourseRows(gradeDemos).length
  const gradeSubjectsList =
    effectiveGrade === '全部' ? SUBJECTS : subjectsForGrade(effectiveGrade)
  const availableSubjectCount = gradeSubjectsList.filter((s) =>
    s.demos.some(
      (id) => DEMOS[id] && (effectiveGrade === '全部' || DEMOS[id].grade === effectiveGrade),
    ),
  ).length
  const missingSubjectCount = gradeSubjectsList.length - availableSubjectCount
  const recommendGrades = RECOMMEND_GRADES.filter(
    (g) => g !== effectiveGrade && (gradeCounts[g] || 0) >= 60,
  ).slice(0, 3)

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
          <span className="eyebrow">交互式学习平台</span>
          <h1>
            看得见的现象，
            <br />
            记得住的<span className="grad-text">知识</span>。
          </h1>
          <p className="hero-desc">
            不用死记结论。从小学到高中，亲手把{SUBJECTS.map((s) => s.name).join('、')}里的知识试一试；每个知识主题都配有视频讲解、互动实验和带解析精选题。
          </p>
          <div className="hero-actions">
            {lockedGrade ? (
              <Link
                to={`/s/${(subjectsForGrade(lockedGrade)[0] || SUBJECTS[0]).id}?grade=${encodeURIComponent(lockedGrade)}`}
                className="btn primary"
              >
                从{lockedGrade}的第一门学科开始
              </Link>
            ) : (
              <Link to="/s/physics/lens" className="btn primary">
                从凸透镜成像开始
              </Link>
            )}
            {!user && (
              <Link to="/register" className="btn ghost">
                注册保存学习记录
              </Link>
            )}
          </div>
          <div className="hero-stats">
            <div>
              <strong>{SUBJECTS.length}</strong>
              <span>门学科</span>
            </div>
            <div>
              <strong>{INTERACTIVE_COUNT}</strong>
              <span>个互动实验</span>
            </div>
            <div>
              <strong>{TOPIC_COUNT}</strong>
              <span>个知识主题</span>
            </div>
            <div>
              <strong>{ALL_QUESTIONS.length}</strong>
              <span>道带解析精选题</span>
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

        <div className="hero-art hero-art-core" aria-hidden="true">
          <div className="hero-aura hero-aura-a" />
          <div className="hero-aura hero-aura-b" />
          <div className="hero-aura hero-aura-c" />
          <div className="orbit orbit-cn">
            <span className="orbit-slot">
              <span className="orbit-core">语</span>
            </span>
          </div>
          <div className="orbit orbit-math">
            <span className="orbit-slot">
              <span className="orbit-core">数</span>
            </span>
          </div>
          <div className="orbit orbit-en">
            <span className="orbit-slot">
              <span className="orbit-core">英</span>
            </span>
          </div>
          <span className="orbit-star star-1">✦</span>
          <span className="orbit-star star-2">✧</span>
          <span className="orbit-star star-3">✦</span>
          <span className="orbit-star star-4">✧</span>
          <div className="hero-grid" />
        </div>
      </section>

      <section className={`today-card${today?.completed === today?.total ? ' all-done' : ''}`}>
        <div className="today-card-head">
          <div>
            <span className="eyebrow">今日任务</span>
            <h2>
              {user
                ? today
                  ? today.completed === today.total
                    ? '今日任务全部完成，太棒了！'
                    : `今天已完成 ${today.completed}/${today.total} 项`
                  : '正在读取今日进度…'
                : '登录后记录今日任务'}
            </h2>
            <p>看一个演示、做一组练习、分享或保存一次实验，三件小事让知识真正留下来。</p>
          </div>
          {user && today && (
            <div className="today-progress" aria-label={`今日进度 ${today.completed}/${today.total}`}>
              <span style={{ width: `${Math.round((today.completed / today.total) * 100)}%` }} />
            </div>
          )}
        </div>
        {user ? (
          today && (
            <div className="today-task-list">
              {today.tasks.map((task) => (
                <Link
                  key={task.key}
                  to={task.url}
                  className={`today-task${task.done ? ' done' : ''}`}
                >
                  <span className="today-task-mark">{task.done ? '✓' : task.count}</span>
                  <span className="today-task-text">
                    <strong>{task.label}</strong>
                    <span>{task.done ? '已完成' : `${task.count}/${task.target}`}</span>
                  </span>
                  <span className="today-task-go">{task.done ? '再做一次' : '去完成'} →</span>
                </Link>
              ))}
            </div>
          )
        ) : (
          <div className="today-task-guest">
            <span>登录后会自动统计今天的学习、练习和分享进度。</span>
            <div className="empty-actions">
              <Link to="/login" className="btn primary small">
                登录
              </Link>
              <Link to="/register" className="btn ghost small">
                注册新账号
              </Link>
            </div>
          </div>
        )}
      </section>

      <section className="section">
        <div className="section-head">
          <div>
            <h2>按年级选择学科</h2>
            <p>
              年级覆盖小学到高中，先选年级再进入对应学科；内容还在陆续补齐的年级与学科会标注「筹备中」。
              {lockedGrade
                ? ` 当前已按你的年级（${lockedGrade}）锁定，只显示${lockedGrade}真实存在的学科与课程；可随时在右上角「更多」里修改年级。`
                : ''}
            </p>
          </div>
          <span className="course-table-count">
            {gradeDemos.length} 节课程 · {gradeTopicCount} 个知识主题
          </span>
        </div>

        {lockedGrade ? (
          <div className="grade-lock-bar">
            <span className="grade-lock-icon" aria-hidden="true">
              🔒
            </span>
            <span>
              已锁定为 <strong>{lockedGrade}</strong>（{GRADE_STAGE[lockedGrade]}），下面只显示
              {lockedGrade}真实存在的学科和课程。
            </span>
          </div>
        ) : (
          <div className="grade-tabs home-grade-tabs" role="tablist" aria-label="选择年级">
            <button
              type="button"
              role="tab"
              aria-selected={grade === '全部'}
              className={`grade-tab${grade === '全部' ? ' active' : ''}`}
              onClick={() => setGrade('全部')}
            >
              全部年级
              <span>{TOPIC_COUNT}</span>
            </button>
            {GRADE_ORDER.map((g) => {
              const partial = partialGrades.includes(g)
              return (
                <button
                  key={g}
                  type="button"
                  role="tab"
                  aria-selected={grade === g}
                  className={`grade-tab${grade === g ? ' active' : ''}${partial ? ' partial' : ''}`}
                  title={partial ? `${GRADE_STAGE[g]}阶段部分学科正在筹备中` : undefined}
                  onClick={() => setGrade(g)}
                >
                  {g}
                  <span>{gradeCounts[g] || 0}</span>
                  {partial && <em className="grade-tab-soon">部分筹备</em>}
                </button>
              )
            })}
          </div>
        )}

        {effectiveGrade !== '全部' && missingSubjectCount > 0 && !lockedGrade && (
          <div className="grade-stage-hint">
            <span>
              <strong>{effectiveGrade}</strong>（{GRADE_STAGE[effectiveGrade]}）已上线{' '}
              {availableSubjectCount} 门学科，还有 {missingSubjectCount} 门正在筹备中。
            </span>
            {recommendGrades.map((g) => (
              <button key={g} type="button" onClick={() => setGrade(g)}>
                改看{g}（{gradeCounts[g]} 节）
              </button>
            ))}
          </div>
        )}

        <div className="subject-grid">
          {(effectiveGrade === '全部' ? SUBJECTS : applicableSubjects(effectiveGrade)).map((s) => {
            const allDemos = s.demos.map((id) => DEMOS[id]).filter(Boolean)
            const demos =
              effectiveGrade === '全部'
                ? allDemos
                : allDemos.filter((d) => d.grade === effectiveGrade)
            const grades = GRADE_ORDER.filter((g) => allDemos.some((d) => d.grade === g))
            if (!demos.length) {
              const nearest = nearestGradeFor(s, effectiveGrade)
              return (
                <div
                  key={s.id}
                  className="subject-card pending"
                  style={{ '--subject-color': s.color, '--subject-soft': s.soft }}
                >
                  <span className="pending-badge">筹备中</span>
                  <div className="subject-icon">{s.icon}</div>
                  <h3>{s.name}</h3>
                  <p>{s.intro}</p>
                  <div className="subject-grade-line">
                    <span className="subject-grade-now">{effectiveGrade} · 筹备中</span>
                    <span className="subject-grade-range">
                      已上线 {grades[0]}—{grades[grades.length - 1]}
                    </span>
                  </div>
                  <Link
                    to={nearest ? `/s/${s.id}?grade=${encodeURIComponent(nearest)}` : `/s/${s.id}`}
                    className="card-arrow"
                  >
                    {nearest ? `先去${nearest}看看 →` : '先看全部年级 →'}
                  </Link>
                </div>
              )
            }
            return (
              <Link
                key={s.id}
                to={
                  effectiveGrade === '全部'
                    ? `/s/${s.id}`
                    : `/s/${s.id}?grade=${encodeURIComponent(effectiveGrade)}`
                }
                className="subject-card"
                style={{ '--subject-color': s.color, '--subject-soft': s.soft }}
              >
                <div className="subject-icon">{s.icon}</div>
                <h3>{s.name}</h3>
                <p>{s.intro}</p>
                <div className="subject-grade-line">
                  <span className="subject-grade-now">
                    {effectiveGrade === '全部'
                      ? `${groupCourseRows(allDemos).length} 个知识主题`
                      : `${effectiveGrade} · ${groupCourseRows(demos).length} 个知识主题`}
                  </span>
                  <span className="subject-grade-range">
                    {grades[0]}—{grades[grades.length - 1]}
                  </span>
                </div>
                <div className="subject-meta">
                  {demos.slice(0, 4).map((d) => (
                    <span key={d.id} className="chip">
                      {d.title}
                    </span>
                  ))}
                  {demos.length > 4 && <span className="chip chip-more">+{demos.length - 4} 项</span>}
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
          <p>在工坊里把器材拖进实验台，自由搭光路、电路、斜面或反应装置；到试卷中心挑战单元卷、期中卷、期末卷和增强卷，玩一局知识闯关，或者打开教材中心按自己的教材自学。</p>
        </div>

        <div className="feature-grid">
          <Link to="/textbooks" className="feature-card feature-textbooks">
            <span className="feature-icon">📚</span>
            <div>
              <h3>教材中心</h3>
              <p>人教 / 统编、北师大、苏教、外研、湘教等版本按年级、学科、册次、单元整理，选好教材就能自学。</p>
              <span className="feature-cta">打开教材中心 →</span>
            </div>
          </Link>
          <Link to="/exams" className="feature-card feature-exams">
            <span className="feature-icon">📝</span>
            <div>
              <h3>试卷中心</h3>
              <p>按单元、期中、期末组卷，还有难度更高的增强卷；提交后立刻出分并逐题解析。</p>
              <span className="feature-cta">去挑战试卷 →</span>
            </div>
          </Link>
          <Link to="/game" className="feature-card feature-game">
            <span className="feature-icon">🎮</span>
            <div>
              <h3>知识闯关</h3>
              <p>限时答题、连击加分、三条生命值，支持按你的年级出题，看看最高分能冲到多高。</p>
              <span className="feature-cta">开始闯关 →</span>
            </div>
          </Link>
          <Link to="/chinese-words" className="feature-card feature-chinese-words">
            <span className="feature-icon">✍️</span>
            <div>
              <h3>语文识字与生字词</h3>
              <p>一至六年级识字卡按课文一一对应，带拼音、部首、笔画、结构和组词；六、七年级还能练重点词语，自动生成读音、字形和释义练习。</p>
              <span className="feature-cta">去识字练词 →</span>
            </div>
          </Link>
          <Link to="/workshop" className="feature-card feature-workshop">
            <span className="feature-icon">⚗️</span>
            <div>
              <h3>自主实验工坊</h3>
              <p>多学科器材自由拖拽、自由连线，搭成什么样就看到什么样的结果。</p>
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
              <p>在线状态实时刷新，好友之间可以进入独立私聊页面直接对话，消息会即时送达。</p>
              <span className="feature-cta">去找好友私聊 →</span>
            </div>
          </Link>
          <Link to="/practice" className="feature-card feature-practice">
            <span className="feature-icon">✏️</span>
            <div>
              <h3>随堂练习</h3>
              <p>{ALL_QUESTIONS.length} 道带解析精选题覆盖全部课程与演示，答完立刻看解析，还能跳回课程验证。</p>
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
              <div style={{ marginTop: 12 }}>
                <Link to="/s/physics" className="btn primary small">
                  去物理挑一个实验
                </Link>
              </div>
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
