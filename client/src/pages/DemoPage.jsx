import { Suspense, lazy, useEffect } from 'react'
import { Link, Navigate, useParams } from 'react-router-dom'
import { getDemo, getSubject, findTwinDemo } from '../data/subjects.js'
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

  useEffect(() => {
    if (user && demo) {
      api(`/api/progress/${demo.id}`, { method: 'POST' })
        .then((d) => {
          notifyNewBadges(d?.newBadges)
          notifyEconomy(d?.rewards)
        })
        .catch(() => {})
    }
  }, [user, demo?.id])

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
  const Demo = DEMO_COMPONENTS[demo.id]
  const twin = findTwinDemo(demo)
  const demoQuestions = questionsForDemo(demo.id)
  const practiceCount = demoQuestions.length ? buildPracticeSet({ subjectId: subject.id, demoId: demo.id }).length : 0

  return (
    <div className="page demo-page" style={{ '--subject-color': subject.color, '--subject-soft': subject.soft }}>
      <nav className="breadcrumb">
        <Link to="/">首页</Link>
        <span>/</span>
        <Link to={`/s/${subject.id}`}>{subject.name}</Link>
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
                这篇内容还有一份{twin.kind === 'lesson' ? '图文课程' : '互动演示'}《{twin.title}》，{twin.kind === 'lesson'
                  ? '可以对照阅读文字讲解与例题。'
                  : '可以拖动参数亲手试一试。'}
              </p>
              <Link to={`/s/${subject.id}/${twin.id}`} className="btn ghost small block">
                {twin.kind === 'lesson' ? '去读图文课程' : '去玩互动演示'}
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
                本演示有 <strong>{demoQuestions.length}</strong> 道直接相关的题，会再补几道综合题，凑成{' '}
                {practiceCount} 题的小测。
              </p>
            ) : (
              <p>这个演示暂时没有专属题，可以先练整个{subject.name}的题目。</p>
            )}
            <div className="practice-side-actions">
              {practiceCount > 0 && (
                <Link to={`/practice/${subject.id}?demo=${demo.id}`} className="btn primary small block">
                  开始随堂小测
                </Link>
              )}
              <Link to={`/practice/${subject.id}`} className="btn ghost small block">
                练整个{subject.name}（{countQuestions(subject.id)} 题）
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
