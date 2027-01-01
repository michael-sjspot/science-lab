import { Suspense, lazy, useEffect } from 'react'
import { Link, Navigate, useParams } from 'react-router-dom'
import {
  getDemo,
  getSubject,
  findTwinDemo,
  GRADE_ORDER,
  subjectsForGrade,
  demoAllowedForGrade,
} from '../data/subjects.js'
import { questionsForDemo, countQuestions, buildPracticeSet } from '../data/questions.js'
import { notifyNewBadges } from '../utils/badges.js'
import { notifyEconomy } from '../utils/economy.js'
import { useAuth } from '../auth/AuthContext.jsx'
import { api } from '../api.js'
import { DEMO_COMPONENTS } from '../demos/registry.js'

const LessonDemo = lazy(() => import('../demos/LessonDemo.jsx'))


export default function DemoPage() {
  const { demoId } = useParams()
  const demo = getDemo(demoId)
  const { user } = useAuth()
  // 有年级的用户只能打开自己年级的课程与演示。
  const lockedGrade = user?.grade && GRADE_ORDER.includes(user.grade) ? user.grade : ''
  const allowed = demoAllowedForGrade(demo, lockedGrade)

  useEffect(() => {
    if (user && demo && allowed) {
      api(`/api/progress/${demo.id}`, { method: 'POST' })
        .then((d) => {
          notifyNewBadges(d?.newBadges)
          notifyEconomy(d?.rewards)
        })
        .catch(() => {})
    }
  }, [user, demo?.id, allowed])

  useEffect(() => {
    if (!demo) return undefined
    const subject = getSubject(demo.subjectId)
    const previousTitle = document.title
    document.title = `${demo.title} · ${subject?.name || ''}互动学习 | 知理实验室`
    const setMeta = (selector, attr, content) => {
      let el = document.head.querySelector(selector)
      if (!el) {
        el = document.createElement('meta')
        const key = selector.match(/[a-z-]+(?="\])/)?.[0]
        if (selector.includes('property=')) el.setAttribute('property', key)
        else el.setAttribute('name', key)
        document.head.appendChild(el)
      }
      const previous = el.getAttribute(attr)
      el.setAttribute(attr, content)
      return () => {
        if (previous === null) el.remove()
        else el.setAttribute(attr, previous)
      }
    }
    const restoreUrl = setMeta('link[rel="canonical"]', 'href', `${window.location.origin}/s/${demo.subjectId}/${demo.id}`)
    const restores = [
      setMeta('meta[name="description"]', 'content', `${demo.title}：${demo.tagline} 在知理实验室拖动参数、观察现象，边做边练。`),
      setMeta('meta[property="og:title"]', 'content', `${demo.title} · 知理实验室`),
      setMeta('meta[property="og:description"]', 'content', `${demo.tagline} 免费在线互动演示。`),
      setMeta('meta[property="og:url"]', 'content', `${window.location.origin}/s/${demo.subjectId}/${demo.id}`),
      setMeta('meta[name="twitter:title"]', 'content', `${demo.title} · 知理实验室`),
      setMeta('meta[name="twitter:description"]', 'content', `${demo.tagline}`),
    ]
    return () => {
      document.title = previousTitle
      restoreUrl()
      restores.forEach((fn) => fn())
    }
  }, [demo?.id])

  if (!demo) return <Navigate to="/" replace />

  const subject = getSubject(demo.subjectId)

  if (!allowed) {
    const gradeSubjects = subjectsForGrade(lockedGrade)
    return (
      <div className="page demo-locked-page">
        <nav className="breadcrumb">
          <Link to="/">首页</Link>
          <span>/</span>
          <span>年级限制</span>
        </nav>
        <div className="empty-state grade-locked-card">
          <span className="grade-locked-icon" aria-hidden="true">
            🔒
          </span>
          <h2>这节课不在你的年级范围内</h2>
          <p>
            你当前设置的年级是 <strong>{lockedGrade}</strong>，而《{demo.title}》属于 <strong>{demo.grade}</strong>
            的内容。有年级的账号只能查看自己年级的课程与演示。
          </p>
          <div className="empty-actions">
            <Link to="/" className="btn primary small">
              回到首页看{lockedGrade}的内容
            </Link>
            {(gradeSubjects[0] || subject) && (
              <Link
                to={`/s/${(gradeSubjects[0] || subject).id}?grade=${encodeURIComponent(lockedGrade)}`}
                className="btn ghost small"
              >
                去{lockedGrade}{(gradeSubjects[0] || subject).name}课程表
              </Link>
            )}
            <Link to="/contact" className="btn ghost small">
              年级设置错了？
            </Link>
          </div>
        </div>
      </div>
    )
  }

  const Demo = DEMO_COMPONENTS[demo.id]
  const twin = findTwinDemo(demo)
  const allDemoQuestions = questionsForDemo(demo.id)
  const demoQuestions = lockedGrade
    ? allDemoQuestions.filter((q) => q.grade === lockedGrade)
    : allDemoQuestions
  const practiceCount = demoQuestions.length
    ? buildPracticeSet({
        subjectId: subject.id,
        demoId: demo.id,
        grade: lockedGrade || '全部',
      }).length
    : 0

  return (
    <div className="page demo-page" style={{ '--subject-color': subject.color, '--subject-soft': subject.soft }}>
      <nav className="breadcrumb">
        <Link to="/">首页</Link>
        <span>/</span>
        <Link
          to={
            lockedGrade || demo.grade
              ? `/s/${subject.id}?grade=${encodeURIComponent(lockedGrade || demo.grade)}`
              : `/s/${subject.id}`
          }
        >
          {subject.name}
        </Link>
        <span>/</span>
        <span>{demo.title}</span>
      </nav>

      <header className="demo-header">
        <div>
          <span className="chip" style={{ background: subject.soft, color: subject.color }}>
            {subject.icon} {subject.name}
          </span>
          <h1>{demo.title}</h1>
          <p>{demo.tagline}</p>
        </div>
        {user && <span className="save-hint">已记录到「{user.username}」的学习足迹</span>}
      </header>

      <div className="demo-layout">
        <section className="canvas-panel">
          <Suspense fallback={<div className="empty-state">正在载入演示，请稍候…</div>}>
            {Demo ? (
              <Demo demo={demo} />
            ) : demo.kind === 'lesson' ? (
              <LessonDemo demo={demo} />
            ) : (
              <div className="empty-state">演示组件未找到。</div>
            )}
          </Suspense>
        </section>

        <aside className="demo-side">
          {twin && (
            <div className="side-card twin-card">
              <h3>同一知识点的另一版本</h3>
              <p>
                这篇内容还有一份{twin.kind === 'lesson' ? '视频讲解' : '互动演示'}《{twin.title}》，{twin.kind === 'lesson'
                  ? '可以看分幕动画、逐句字幕和语音朗读来理解知识点。'
                  : '可以拖动参数亲手试一试。'}
              </p>
              <Link
                to={`/s/${subject.id}/${twin.id}${lockedGrade ? `?grade=${encodeURIComponent(lockedGrade)}` : ''}`}
                className="btn ghost small block"
              >
                {twin.kind === 'lesson' ? '去看视频讲解' : '去玩互动演示'}
              </Link>
            </div>
          )}
          <div className="side-card">
            <h3>操作提示</h3>
            <ul className="tips-list">
              {demo.tips.map((t) => (
                <li key={t}>{t}</li>
              ))}
            </ul>
          </div>

          <div className="side-card practice-side-card">
            <h3>随堂小测</h3>
            {practiceCount > 0 ? (
              <p>
                本演示有 <strong>{demoQuestions.length}</strong> 道直接相关的题
                {practiceCount > demoQuestions.length
                  ? `，会再补几道综合题，凑成 ${practiceCount} 题的小测。`
                  : `，正好组成 ${practiceCount} 题完整小测。`}
              </p>
            ) : (
              <p>这个演示暂时没有专属题，可以先练整个{subject.name}的题目。</p>
            )}
            <div className="practice-side-actions">
              {practiceCount > 0 && (
                <Link
                  to={`/practice/${subject.id}?demo=${demo.id}${lockedGrade ? `&grade=${encodeURIComponent(lockedGrade)}` : ''}`}
                  className="btn primary small block"
                >
                  开始随堂小测
                </Link>
              )}
              <Link
                to={`/practice/${subject.id}${lockedGrade ? `?grade=${encodeURIComponent(lockedGrade)}` : ''}`}
                className="btn ghost small block"
              >
                练整个{subject.name}（{countQuestions(subject.id, lockedGrade || '全部')} 题）
              </Link>
            </div>
          </div>

          <div className="side-card">
            <h3>知识点</h3>
            <div className="knowledge-list">
              {demo.knowledge.map((k) => (
                <div key={k.term} className="knowledge-item">
                  <strong>{k.term}</strong>
                  <p>{k.text}</p>
                </div>
              ))}
            </div>
          </div>
        </aside>
      </div>
    </div>
  )
}
