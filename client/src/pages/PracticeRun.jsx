import { useEffect, useMemo, useRef, useState } from 'react'
import { Link, Navigate, useParams, useSearchParams } from 'react-router-dom'
import {
  getSubject,
  getDemo,
  GRADE_ORDER,
  subjectsForGrade,
  demoAllowedForGrade,
} from '../data/subjects.js'
import { buildPracticeSet, countQuestions } from '../data/questions.js'
import { useAuth } from '../auth/AuthContext.jsx'
import { api } from '../api.js'
import { notifyNewBadges } from '../utils/badges.js'
import { describeRewards, notifyEconomy } from '../utils/economy.js'

const LETTERS = ['A', 'B', 'C', 'D', 'E', 'F']

function formatDuration(ms) {
  const seconds = Math.max(0, Math.round(ms / 1000))
  const m = Math.floor(seconds / 60)
  const s = seconds % 60
  return m > 0 ? `${m} 分 ${s} 秒` : `${s} 秒`
}

export default function PracticeRun() {
  const { subjectId } = useParams()
  const [searchParams] = useSearchParams()
  const demoId = searchParams.get('demo') || null
  const grade = searchParams.get('grade') || '全部'
  const { user } = useAuth()
  // 有年级的用户只能练习自己年级的题目。
  const lockedGrade = user?.grade && GRADE_ORDER.includes(user.grade) ? user.grade : ''
  const effectiveGrade = lockedGrade || grade
  const subject = getSubject(subjectId)
  const subjectAllowed =
    !lockedGrade || subjectsForGrade(lockedGrade).some((s) => s.id === subjectId)
  const demo = demoId ? getDemo(demoId) : null
  const effectiveDemoId =
    demo && demo.subjectId === subjectId && demoAllowedForGrade(demo, effectiveGrade)
      ? demoId
      : null

  const baseSet = useMemo(
    () =>
      subject && subjectAllowed
        ? buildPracticeSet({ subjectId: subject.id, demoId: effectiveDemoId, grade: effectiveGrade })
        : [],
    [subject?.id, subjectAllowed, effectiveDemoId, effectiveGrade],
  )

  const [activeSet, setActiveSet] = useState(baseSet)
  const [index, setIndex] = useState(0)
  const [answers, setAnswers] = useState({})
  const [finished, setFinished] = useState(false)
  const [newBadges, setNewBadges] = useState([])
  const [rewards, setRewards] = useState(null)
  const [saveState, setSaveState] = useState('idle')
  const [saveError, setSaveError] = useState('')
  const [elapsed, setElapsed] = useState(0)

  const startedRef = useRef(Date.now())
  const savedRef = useRef(false)

  useEffect(() => {
    setActiveSet(baseSet)
    setIndex(0)
    setAnswers({})
    setFinished(false)
    setNewBadges([])
    setRewards(null)
    setSaveState('idle')
    setSaveError('')
    setElapsed(0)
    savedRef.current = false
    startedRef.current = Date.now()
  }, [baseSet])

  useEffect(() => {
    if (finished) return
    const timer = setInterval(() => setElapsed(Date.now() - startedRef.current), 1000)
    return () => clearInterval(timer)
  }, [finished, baseSet])

  const total = activeSet.length
  const question = activeSet[index]
  const chosen = question ? answers[question.id] : undefined
  const answered = chosen !== undefined
  const answeredCount = Object.keys(answers).length
  const correctCount = activeSet.filter((q) => answers[q.id] === q.answer).length

  const finish = () => {
    setFinished(true)
    setElapsed(Date.now() - startedRef.current)
  }

  useEffect(() => {
    if (!finished || !user || savedRef.current || !total) return
    savedRef.current = true
    setSaveState('saving')
    api('/api/practice/attempts', {
      method: 'POST',
      body: {
        subjectId,
        total,
        correct: correctCount,
        durationMs: Date.now() - startedRef.current,
        detail: activeSet.map((q) => ({ id: q.id, chosen: answers[q.id] ?? -1 })),
      },
    })
      .then((data) => {
        setSaveState('saved')
        if (data.newBadges?.length) {
          setNewBadges(data.newBadges)
          notifyNewBadges(data.newBadges)
        }
        if (data.rewards) {
          setRewards(data.rewards)
          notifyEconomy(data.rewards)
        }
      })
      .catch((err) => {
        setSaveState('error')
        setSaveError(err.message)
      })
  }, [finished, user, total, correctCount, answers, activeSet, subjectId])

  if (!subject || !subjectAllowed) return <Navigate to="/practice" replace />

  const restart = (list = baseSet) => {
    setActiveSet(list)
    setIndex(0)
    setAnswers({})
    setFinished(false)
    setNewBadges([])
    setRewards(null)
    setSaveState('idle')
    setSaveError('')
    setElapsed(0)
    savedRef.current = false
    startedRef.current = Date.now()
  }

  const pick = (optionIndex) => {
    if (!question || answered) return
    setAnswers((prev) => ({ ...prev, [question.id]: optionIndex }))
  }

  const next = () => {
    if (index + 1 >= total) finish()
    else setIndex((i) => i + 1)
  }

  const title = demo && effectiveDemoId
    ? `${demo.title} · ${demo.kind === 'lesson' ? '课程小测' : '随堂小测'}`
    : `${effectiveGrade !== '全部' ? `${effectiveGrade} · ` : ''}${subject.name}随堂练习`
  const percent = total ? Math.round((correctCount / total) * 100) : 0

  if (finished) {
    const wrongList = activeSet.filter((q) => answers[q.id] !== q.answer)
    return (
      <div
        className="page practice-run-page"
        style={{ '--subject-color': subject.color, '--subject-soft': subject.soft }}
      >
        <nav className="breadcrumb">
          <Link to="/">首页</Link>
          <span>/</span>
          <Link to="/practice">练习</Link>
          <span>/</span>
          <span>{title}</span>
        </nav>

        <section className="practice-result-hero">
          <div className="score-ring" style={{ '--score': `${percent}%`, '--ring-color': percent >= 80 ? '#10b981' : percent >= 60 ? '#f59e0b' : '#ef4444' }}>
            <div className="score-ring-inner">
              <strong>{percent}</strong>
              <span>分</span>
            </div>
          </div>
          <div className="practice-result-copy">
            <span className="eyebrow" style={{ color: subject.color }}>
              练习完成
            </span>
            <h1>{percent >= 80 ? '掌握得很扎实' : percent >= 60 ? '再巩固一下就更稳了' : '把错题过一遍，收获最大'}</h1>
            <p>
              共 {total} 题，答对 <strong>{correctCount}</strong> 题，答错 <strong>{total - correctCount}</strong> 题，用时{' '}
              {formatDuration(elapsed)}。
            </p>
            <div className="practice-result-actions">
              <button className="btn primary" onClick={() => restart()}>
                再练一遍
              </button>
              {wrongList.length > 0 && (
                <button className="btn ghost" onClick={() => restart(wrongList)}>
                  只重做错题（{wrongList.length}）
                </button>
              )}
              <Link to="/practice" className="btn ghost">
                返回练习
              </Link>
            </div>
            {!user && (
              <p className="form-hint">
                <Link to="/login">登录</Link> 后成绩会保存到账号，答对整套练习还能解锁「满分答卷」勋章。
              </p>
            )}
            {user && saveState === 'saving' && <p className="form-hint">正在保存成绩…</p>}
            {user && saveState === 'saved' && <p className="form-hint">成绩已保存，可在练习页查看记录。</p>}
            {user && saveState === 'saved' && rewards && (
              <p className="practice-reward">
                本次获得 {describeRewards(rewards)}
                {rewards.levelUp ? ` · 升到 Lv.${rewards.level}` : ''}
              </p>
            )}
            {user && saveState === 'error' && <p className="form-hint">成绩保存失败：{saveError}</p>}
          </div>
        </section>

        {newBadges.length > 0 && (
          <section className="practice-new-badges">
            <h3>🎉 解锁新勋章</h3>
            <div className="badge-mini-row">
              {newBadges.map((b) => (
                <Link to="/badges" key={b.id} className={`badge-mini tier-${b.tier}`}>
                  <span>{b.icon}</span>
                  <strong>{b.name}</strong>
                </Link>
              ))}
            </div>
          </section>
        )}

        <section className="section">
          <div className="section-head">
            <h2>逐题回顾</h2>
            <p>绿色是正确答案，红色是你的选择。每道题都附了解释和对应演示。</p>
          </div>
          <div className="practice-review-list">
            {activeSet.map((q, i) => {
              const mine = answers[q.id]
              const ok = mine === q.answer
              return (
                <article key={q.id} className={`practice-review-item ${ok ? 'is-right' : 'is-wrong'}`}>
                  <div className="practice-review-head">
                    <span className={`review-mark ${ok ? 'ok' : 'bad'}`}>{ok ? '✓' : '✕'}</span>
                    <strong>
                      {i + 1}. {q.stem}
                    </strong>
                  </div>
                  <div className="review-answers">
                    <span className={ok ? 'review-answer ok' : 'review-answer bad'}>
                      你的答案：{mine >= 0 ? `${LETTERS[mine]}. ${q.options[mine]}` : '未作答'}
                    </span>
                    {!ok && (
                      <span className="review-answer ok">
                        正确答案：{LETTERS[q.answer]}. {q.options[q.answer]}
                      </span>
                    )}
                  </div>
                  <p className="review-explain">{q.explanation}</p>
                  {q.demoId && getDemo(q.demoId) && (
                    <Link to={`/s/${q.subjectId}/${q.demoId}`} className="review-demo-link">
                      去「{getDemo(q.demoId)?.title || q.demoId}」演示里看一看 →
                    </Link>
                  )}
                </article>
              )
            })}
          </div>
        </section>
      </div>
    )
  }

  if (!question) {
    return (
      <div className="page">
        <div className="empty-state">
          {lockedGrade
            ? `${lockedGrade}的${subject.name}暂时没有可用的练习题，可以回到练习首页选择其他学科。`
            : '这个学科暂时没有练习题。'}
          <div style={{ marginTop: 14 }}>
            <Link to="/practice" className="btn ghost small">
              返回练习
            </Link>
          </div>
        </div>
      </div>
    )
  }

  const progress = total ? ((index + (answered ? 1 : 0)) / total) * 100 : 0
  const demoInfo = question.demoId ? getDemo(question.demoId) : null

  return (
    <div
      className="page practice-run-page"
      style={{ '--subject-color': subject.color, '--subject-soft': subject.soft }}
    >
      <nav className="breadcrumb">
        <Link to="/">首页</Link>
        <span>/</span>
        <Link to="/practice">练习</Link>
        <span>/</span>
        <Link to={`/s/${subject.id}`}>{subject.name}</Link>
        <span>/</span>
        <span>{title}</span>
      </nav>

      <header className="practice-run-head">
        <div>
          <span className="chip" style={{ background: subject.soft, color: subject.color }}>
            {subject.icon} {subject.name}
          </span>
          <h1>{title}</h1>
          <p>
            {demo ? `本题组围绕「${demo.title}」，共 ${total} 题。` : `覆盖本学科全部课程与综合知识，共 ${total} 题。`}
          </p>
        </div>
        <div className="practice-run-meta">
          <span>
            第 <strong>{index + 1}</strong> / {total} 题
          </span>
          <span>已答 {answeredCount} 题</span>
          <span>{formatDuration(elapsed)}</span>
        </div>
      </header>

      <div className="practice-progress" aria-hidden="true">
        <span style={{ width: `${progress}%`, background: subject.color }} />
      </div>

      <section className="practice-question-card">
        <div className="question-top">
          <span className="question-index">第 {index + 1} 题</span>
          {demoInfo && (
            <Link to={`/s/${question.subjectId}/${question.demoId}`} className="question-demo">
              关联{demoInfo.kind === 'lesson' ? '课程' : '演示'} · {demoInfo.title} →
            </Link>
          )}
        </div>
        <h2>{question.stem}</h2>

        <div className="question-options">
          {question.options.map((option, i) => {
            let cls = 'question-option'
            if (answered) {
              if (i === question.answer) cls += ' correct'
              else if (i === chosen) cls += ' wrong'
              else cls += ' muted'
            }
            return (
              <button key={option} type="button" className={cls} onClick={() => pick(i)} disabled={answered}>
                <span className="option-letter">{LETTERS[i]}</span>
                <span>{option}</span>
                {answered && i === question.answer && <span className="option-tag">正确答案</span>}
                {answered && i === chosen && i !== question.answer && <span className="option-tag">你的选择</span>}
              </button>
            )
          })}
        </div>

        {answered && (
          <div className={`question-explain ${chosen === question.answer ? 'ok' : 'bad'}`}>
            <strong>{chosen === question.answer ? '答对了' : '再想想'}</strong>
            <p>{question.explanation}</p>
          </div>
        )}

        <div className="question-footer">
          <span className="form-hint">
            {answered ? '答案已记录，可以进入下一题。' : '选择一个答案后会出现解析。'}
          </span>
          <button className="btn primary" onClick={next} disabled={!answered}>
            {index + 1 >= total ? '完成练习' : '下一题'} →
          </button>
        </div>
      </section>

      <p className="practice-tip">
        {effectiveGrade !== '全部' ? `${effectiveGrade}` : '本学科'}共 {countQuestions(subject.id, effectiveGrade)} 道题；想换一组可以回到<Link to="/practice">练习首页</Link>。
      </p>
    </div>
  )
}
