import { useEffect, useMemo, useRef, useState } from 'react'
import { Link, useParams, useSearchParams } from 'react-router-dom'
import { useAuth } from '../auth/AuthContext.jsx'
import { api } from '../api.js'
import { GRADE_ORDER, GRADE_STAGE } from '../data/grades.js'
import { getSubject, getDemo } from '../data/subjects.js'
import { getExamPaper, getExamSubjects } from '../data/exams.js'
import { notifyNewBadges } from '../utils/badges.js'
import { describeRewards, notifyEconomy } from '../utils/economy.js'
import ConfirmDialog from '../components/ConfirmDialog.jsx'

const LETTERS = ['A', 'B', 'C', 'D', 'E', 'F']

function formatClock(ms) {
  const seconds = Math.max(0, Math.floor(ms / 1000))
  const m = Math.floor(seconds / 60)
  const s = seconds % 60
  return `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`
}

function formatDurationText(ms) {
  const seconds = Math.max(0, Math.round(ms / 1000))
  const m = Math.floor(seconds / 60)
  const s = seconds % 60
  return m > 0 ? `${m} 分 ${s} 秒` : `${s} 秒`
}

export default function ExamRun() {
  const { subjectId, paperId } = useParams()
  const [searchParams] = useSearchParams()
  const { user } = useAuth()
  const subject = getSubject(subjectId)

  // 有年级的用户只能作答自己年级、自己学科的试卷。
  const lockedGrade = user?.grade && GRADE_ORDER.includes(user.grade) ? user.grade : ''
  const urlGrade = searchParams.get('grade')
  const grade =
    lockedGrade ||
    (urlGrade && GRADE_ORDER.includes(urlGrade)
      ? urlGrade
      : user?.grade && GRADE_ORDER.includes(user.grade)
        ? user.grade
        : '八年级')

  const gradeHasSubject = useMemo(
    () => GRADE_STAGE[grade] && getExamSubjects(grade).some((s) => s.id === subjectId),
    [grade, subjectId],
  )
  const paper = useMemo(
    () => (subject && gradeHasSubject ? getExamPaper(subjectId, grade, paperId) : null),
    [subjectId, grade, paperId, gradeHasSubject, subject],
  )

  const [activeQuestions, setActiveQuestions] = useState([])
  const [answers, setAnswers] = useState({})
  const [submitted, setSubmitted] = useState(false)
  const [elapsed, setElapsed] = useState(0)
  const [confirmOpen, setConfirmOpen] = useState(false)
  const [saveState, setSaveState] = useState('idle')
  const [saveError, setSaveError] = useState('')
  const [newBadges, setNewBadges] = useState([])
  const [rewards, setRewards] = useState(null)
  const startedRef = useRef(Date.now())
  const savedRef = useRef(false)

  useEffect(() => {
    if (!paper) return
    setActiveQuestions(paper.questions)
    setAnswers({})
    setSubmitted(false)
    setElapsed(0)
    setConfirmOpen(false)
    setSaveState('idle')
    setSaveError('')
    setNewBadges([])
    setRewards(null)
    savedRef.current = false
    startedRef.current = Date.now()
  }, [paper])

  useEffect(() => {
    if (submitted || !paper) return undefined
    const timer = setInterval(() => setElapsed(Date.now() - startedRef.current), 1000)
    return () => clearInterval(timer)
  }, [submitted, paper])

  const total = activeQuestions.length
  const answeredCount = activeQuestions.filter((q) => answers[q.id] !== undefined).length
  const correctCount = activeQuestions.filter((q) => answers[q.id] === q.answer).length
  const percent = total ? Math.round((correctCount / total) * 100) : 0

  useEffect(() => {
    if (!submitted || !user || !paper || savedRef.current || !activeQuestions.length) return
    savedRef.current = true
    setSaveState('saving')
    const correct = activeQuestions.filter((q) => answers[q.id] === q.answer).length
    api('/api/practice/attempts', {
      method: 'POST',
      body: {
        subjectId,
        total: activeQuestions.length,
        correct,
        durationMs: Date.now() - startedRef.current,
        detail: activeQuestions.map((q) => ({ id: q.id, chosen: answers[q.id] ?? -1 })),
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
  }, [submitted, user, paper, activeQuestions, answers, subjectId])

  if (!subject || !GRADE_STAGE[grade]) {
    return (
      <div className="page">
        <div className="empty-state">
          找不到对应的学科或年级。
          <div style={{ marginTop: 14 }}>
            <Link to="/exams" className="btn ghost small">
              返回试卷中心
            </Link>
          </div>
        </div>
      </div>
    )
  }

  if (lockedGrade && !gradeHasSubject) {
    return (
      <div className="page demo-locked-page">
        <nav className="breadcrumb">
          <Link to="/">首页</Link>
          <span>/</span>
          <Link to="/exams">试卷中心</Link>
          <span>/</span>
          <span>年级限制</span>
        </nav>
        <div className="empty-state grade-locked-card">
          <span className="grade-locked-icon" aria-hidden="true">
            🔒
          </span>
          <h2>
            {lockedGrade}没有{subject.name}试卷
          </h2>
          <p>
            你当前设置的年级是 <strong>{lockedGrade}</strong>，有年级的账号只能作答自己年级真实存在的学科试卷。
          </p>
          <div className="empty-actions">
            <Link to="/exams" className="btn primary small">
              查看{lockedGrade}的试卷
            </Link>
            <Link to="/" className="btn ghost small">
              回到首页
            </Link>
          </div>
        </div>
      </div>
    )
  }

  if (!paper) {
    return (
      <div className="page">
        <nav className="breadcrumb">
          <Link to="/">首页</Link>
          <span>/</span>
          <Link to="/exams">试卷中心</Link>
          <span>/</span>
          <span>未找到试卷</span>
        </nav>
        <div className="empty-state">
          {grade}
          {subject.name}暂时没有这份试卷。
          <div style={{ marginTop: 14 }}>
            <Link
              to={`/exams?grade=${encodeURIComponent(grade)}&subject=${subjectId}`}
              className="btn primary small"
            >
              返回{grade}
              {subject.name}试卷列表
            </Link>
          </div>
        </div>
      </div>
    )
  }

  function choose(questionId, optionIndex) {
    if (submitted) return
    setAnswers((prev) => ({ ...prev, [questionId]: optionIndex }))
  }

  function startFresh(list) {
    setActiveQuestions(list)
    setAnswers({})
    setSubmitted(false)
    setElapsed(0)
    setConfirmOpen(false)
    setSaveState('idle')
    setSaveError('')
    setNewBadges([])
    setRewards(null)
    savedRef.current = false
    startedRef.current = Date.now()
  }

  function submitPaper() {
    setConfirmOpen(false)
    setElapsed(Date.now() - startedRef.current)
    setSubmitted(true)
  }

  function scrollToQuestion(questionId) {
    document.getElementById(`exam-q-${questionId}`)?.scrollIntoView({
      behavior: 'smooth',
      block: 'center',
    })
  }

  const wrongQuestions = activeQuestions.filter((q) => answers[q.id] !== q.answer)
  const unansweredCount = total - answeredCount

  return (
    <div
      className="page exam-run-page"
      style={{ '--subject-color': subject.color, '--subject-soft': subject.soft }}
    >
      <nav className="breadcrumb">
        <Link to="/">首页</Link>
        <span>/</span>
        <Link to="/exams">试卷中心</Link>
        <span>/</span>
        <Link to={`/exams?grade=${encodeURIComponent(grade)}&subject=${subjectId}`}>
          {grade}
          {subject.name}
        </Link>
        <span>/</span>
        <span>{paper.typeLabel}</span>
      </nav>

      <header className="exam-run-head">
        <div>
          <span className="chip" style={{ background: subject.soft, color: subject.color }}>
            {subject.icon} {grade}
            {subject.name} · {paper.typeLabel}
          </span>
          <h1>{paper.name}</h1>
          <p>{paper.description}</p>
        </div>
        <div className="exam-run-meta">
          <span>
            <strong>{total}</strong> 题
          </span>
          <span>
            <strong>{total * 5}</strong> 分
          </span>
          <span>
            建议 <strong>{paper.durationMin}</strong> 分钟
          </span>
          {!submitted ? (
            <span className="exam-timer">计时 {formatClock(elapsed)}</span>
          ) : (
            <span>用时 {formatDurationText(elapsed)}</span>
          )}
        </div>
      </header>

      {!submitted && (
        <div className="practice-progress" aria-hidden="true">
          <span
            style={{ width: `${total ? (answeredCount / total) * 100 : 0}%`, background: subject.color }}
          />
        </div>
      )}

      {submitted && (
        <section className={`exam-result-card${percent >= 80 ? ' good' : percent >= 60 ? ' mid' : ' low'}`}>
          <div
            className="score-ring"
            style={{
              '--score': `${percent}%`,
              '--ring-color': percent >= 80 ? '#10b981' : percent >= 60 ? '#f59e0b' : '#ef4444',
            }}
          >
            <div className="score-ring-inner">
              <strong>{percent}</strong>
              <span>分</span>
            </div>
          </div>
          <div className="exam-result-copy">
            <span className="eyebrow" style={{ color: subject.color }}>
              {paper.typeLabel}已提交
            </span>
            <h2>
              {percent >= 80
                ? '这份卷子掌握得很扎实！'
                : percent >= 60
                  ? '基础不错，把错题弄懂就更稳了'
                  : '别灰心，逐题看解析收获最大'}
            </h2>
            <p>
              共 {total} 题，得分 <strong>{correctCount * 5}</strong> / {total * 5} 分，答对{' '}
              <strong>{correctCount}</strong> 题，答错 <strong>{wrongQuestions.length}</strong> 题
              {unansweredCount > 0 ? `（其中 ${unansweredCount} 题未作答）` : ''}，用时{' '}
              {formatDurationText(elapsed)}。
            </p>
            {!user && (
              <p className="form-hint">
                <Link to="/login">登录</Link> 后试卷成绩会保存到账号，还能解锁学习勋章。
              </p>
            )}
            {user && saveState === 'saving' && <p className="form-hint">正在保存成绩…</p>}
            {user && saveState === 'saved' && (
              <p className="form-hint">成绩已保存，可在练习页查看记录。</p>
            )}
            {user && saveState === 'saved' && rewards && (
              <p className="practice-reward">
                本次获得 {describeRewards(rewards)}
                {rewards.levelUp ? ` · 升到 Lv.${rewards.level}` : ''}
              </p>
            )}
            {user && saveState === 'error' && (
              <p className="form-hint">成绩保存失败：{saveError}</p>
            )}
            <div className="practice-result-actions">
              {wrongQuestions.length > 0 && (
                <button
                  type="button"
                  className="btn primary"
                  onClick={() => startFresh(wrongQuestions)}
                >
                  只重做错题（{wrongQuestions.length}）
                </button>
              )}
              <button type="button" className="btn ghost" onClick={() => startFresh(paper.questions)}>
                整套重做
              </button>
              <Link
                to={`/exams?grade=${encodeURIComponent(grade)}&subject=${subjectId}`}
                className="btn ghost"
              >
                返回试卷中心
              </Link>
            </div>
            {newBadges.length > 0 && (
              <div className="badge-mini-row exam-new-badges">
                {newBadges.map((b) => (
                  <Link to="/badges" key={b.id} className={`badge-mini tier-${b.tier}`}>
                    <span>{b.icon}</span>
                    <strong>{b.name}</strong>
                  </Link>
                ))}
              </div>
            )}
          </div>
        </section>
      )}

      <div className="exam-layout">
        <div className="exam-main">
          {activeQuestions.map((q, index) => {
            const mine = answers[q.id]
            const answered = mine !== undefined
            const isRight = mine === q.answer
            const demoInfo = q.demoId ? getDemo(q.demoId) : null
            let cardClass = 'exam-question-card'
            if (submitted) cardClass += isRight ? ' is-right' : ' is-wrong'
            else if (answered) cardClass += ' is-answered'
            return (
              <article key={q.id} id={`exam-q-${q.id}`} className={cardClass}>
                <div className="exam-question-head">
                  <span className="exam-question-number">第 {index + 1} 题</span>
                  {submitted && (
                    <span className={`review-mark ${isRight ? 'ok' : 'bad'}`}>
                      {isRight ? '✓' : '✕'}
                    </span>
                  )}
                  {demoInfo && (
                    <Link
                      to={`/s/${q.subjectId}/${demoInfo.id}${lockedGrade ? `?grade=${encodeURIComponent(lockedGrade)}` : ''}`}
                      className="question-demo"
                    >
                      关联课程 · {demoInfo.title} →
                    </Link>
                  )}
                </div>
                <h2>{q.stem}</h2>
                <div className="question-options">
                  {q.options.map((option, i) => {
                    let cls = 'question-option'
                    if (submitted) {
                      if (i === q.answer) cls += ' correct'
                      else if (i === mine) cls += ' wrong'
                      else cls += ' muted'
                    } else if (mine === i) {
                      cls += ' selected'
                    }
                    return (
                      <button
                        key={option}
                        type="button"
                        className={cls}
                        onClick={() => choose(q.id, i)}
                        disabled={submitted}
                      >
                        <span className="option-letter">{LETTERS[i]}</span>
                        <span>{option}</span>
                        {submitted && i === q.answer && <span className="option-tag">正确答案</span>}
                        {submitted && i === mine && i !== q.answer && (
                          <span className="option-tag">你的选择</span>
                        )}
                      </button>
                    )
                  })}
                </div>
                {submitted && (
                  <div className={`question-explain ${isRight ? 'ok' : 'bad'}`}>
                    <strong>
                      {isRight
                        ? '答对了'
                        : answered
                          ? '答错了，看看解析'
                          : `未作答，正确答案是 ${LETTERS[q.answer]}`}
                    </strong>
                    <p>{q.explanation}</p>
                  </div>
                )}
              </article>
            )
          })}

          {!submitted && (
            <div className="exam-submit-bar">
              <span className="form-hint">
                已答 {answeredCount} / {total} 题
                {unansweredCount > 0 ? `，还有 ${unansweredCount} 题未作答` : '，可以交卷了'}
              </span>
              <button
                type="button"
                className="btn primary"
                onClick={() => setConfirmOpen(true)}
                disabled={total === 0}
              >
                提交试卷并查看成绩
              </button>
            </div>
          )}
        </div>

        <aside className="exam-side">
          <div className="side-card exam-card-sheet">
            <h3>{submitted ? '答题结果' : '答题卡'}</h3>
            {submitted && (
              <div className="exam-side-score">
                <strong>{percent} 分</strong>
                <span>
                  答对 {correctCount} / {total} 题
                </span>
              </div>
            )}
            {!submitted && (
              <p className="exam-card-progress">
                已答 <strong>{answeredCount}</strong> / {total} 题
              </p>
            )}
            <div className="exam-sheet-grid">
              {activeQuestions.map((q, index) => {
                const mine = answers[q.id]
                let cls = ''
                if (submitted) cls = mine === q.answer ? ' right' : ' wrong'
                else if (mine !== undefined) cls = ' done'
                return (
                  <button
                    key={q.id}
                    type="button"
                    className={`exam-sheet-num${cls}`}
                    onClick={() => scrollToQuestion(q.id)}
                    aria-label={`跳到第 ${index + 1} 题`}
                  >
                    {index + 1}
                  </button>
                )
              })}
            </div>
            {!submitted ? (
              <>
                <button
                  type="button"
                  className="btn primary small block"
                  onClick={() => setConfirmOpen(true)}
                  disabled={total === 0}
                >
                  提交试卷
                </button>
                <p className="exam-side-tip">
                  建议用时 {paper.durationMin} 分钟；交卷后会立刻出分并显示逐题解析。
                </p>
              </>
            ) : (
              <div className="exam-side-actions">
                {wrongQuestions.length > 0 && (
                  <button
                    type="button"
                    className="btn primary small block"
                    onClick={() => startFresh(wrongQuestions)}
                  >
                    只重做错题（{wrongQuestions.length}）
                  </button>
                )}
                <button
                  type="button"
                  className="btn ghost small block"
                  onClick={() => startFresh(paper.questions)}
                >
                  整套重做
                </button>
                <Link
                  to={`/exams?grade=${encodeURIComponent(grade)}&subject=${subjectId}`}
                  className="btn ghost small block"
                >
                  返回试卷中心
                </Link>
              </div>
            )}
          </div>
          <div className="side-card">
            <h3>试卷信息</h3>
            <ul className="tips-list">
              <li>类型：{paper.typeLabel}</li>
              <li>年级：{grade}（{GRADE_STAGE[grade]}）</li>
              <li>学科：{subject.name}</li>
              <li>题量：{total} 题，每题 5 分</li>
              <li>建议用时：{paper.durationMin} 分钟</li>
            </ul>
          </div>
        </aside>
      </div>

      <ConfirmDialog
        open={confirmOpen}
        title="提交试卷"
        message={
          unansweredCount > 0
            ? `还有 ${unansweredCount} 题没有作答，确定现在提交吗？提交后就能看到成绩和逐题解析。`
            : '确定提交试卷吗？提交后会立刻出分，并显示每道题的答案与解析。'
        }
        confirmText="提交并查看成绩"
        busy={false}
        onConfirm={submitPaper}
        onCancel={() => setConfirmOpen(false)}
      />
    </div>
  )
}
