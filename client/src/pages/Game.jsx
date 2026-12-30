import { useEffect, useMemo, useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import { useAuth } from '../auth/AuthContext.jsx'
import { GRADE_ORDER, GRADE_STAGE } from '../data/grades.js'
import { subjectsForGrade, getDemo } from '../data/subjects.js'
import { questionsForGrade } from '../data/questions.js'

const LETTERS = ['A', 'B', 'C', 'D', 'E', 'F']
const QUESTION_TIME_MS = 15000
const MAX_QUESTIONS = 12
const MAX_LIVES = 3

function shuffle(list) {
  const arr = [...list]
  for (let i = arr.length - 1; i > 0; i -= 1) {
    const j = Math.floor(Math.random() * (i + 1))
    ;[arr[i], arr[j]] = [arr[j], arr[i]]
  }
  return arr
}

function bestKey(grade, subjectId) {
  return `zhili:game:best:${grade}:${subjectId}`
}

function readBest(grade, subjectId) {
  if (typeof window === 'undefined' || !grade || !subjectId) return 0
  try {
    return Number(window.localStorage.getItem(bestKey(grade, subjectId)) || 0) || 0
  } catch {
    return 0
  }
}

function writeBest(grade, subjectId, score) {
  if (typeof window === 'undefined' || !grade || !subjectId) return
  try {
    window.localStorage.setItem(bestKey(grade, subjectId), String(score))
  } catch {
    /* 存储不可用时忽略 */
  }
}

function rankTitle(score, cleared) {
  if (cleared && score >= 220) return '知识战神'
  if (score >= 160) return '答题高手'
  if (score >= 100) return '闯关达人'
  if (score >= 50) return '学习先锋'
  return '勇敢挑战者'
}

function availableSubjectsFor(grade) {
  return subjectsForGrade(grade).filter(
    (subject) => questionsForGrade(subject.id, grade).length > 0,
  )
}

function defaultSubjectId(grade) {
  return availableSubjectsFor(grade)[0]?.id || ''
}

export default function Game() {
  const { user } = useAuth()
  const lockedGrade = user?.grade && GRADE_ORDER.includes(user.grade) ? user.grade : ''
  const [grade, setGrade] = useState(() => lockedGrade || '八年级')
  const [subjectId, setSubjectId] = useState(() => defaultSubjectId(lockedGrade || '八年级'))
  const [phase, setPhase] = useState('idle')
  const [deck, setDeck] = useState([])
  const [questionIndex, setQuestionIndex] = useState(0)
  const [selected, setSelected] = useState(null)
  const [score, setScore] = useState(0)
  const [combo, setCombo] = useState(0)
  const [bestCombo, setBestCombo] = useState(0)
  const [lives, setLives] = useState(MAX_LIVES)
  const [correctCount, setCorrectCount] = useState(0)
  const [timeLeft, setTimeLeft] = useState(QUESTION_TIME_MS)
  const [gain, setGain] = useState(0)
  const [bestScore, setBestScore] = useState(0)
  const [newRecord, setNewRecord] = useState(false)
  const [cleared, setCleared] = useState(false)
  const lockedRef = useRef(false)
  const deadlineRef = useRef(Date.now() + QUESTION_TIME_MS)

  const gradeSubjects = useMemo(() => availableSubjectsFor(grade), [grade])
  const activeSubject = gradeSubjects.find((s) => s.id === subjectId) || gradeSubjects[0] || null
  const activeSubjectId = activeSubject?.id || ''
  const current = deck[questionIndex] || null

  // 有年级时，年级固定为账号年级；同时确保学科始终有效。
  useEffect(() => {
    if (lockedGrade && grade !== lockedGrade) {
      setGrade(lockedGrade)
    }
  }, [lockedGrade, grade])

  useEffect(() => {
    const subjects = availableSubjectsFor(grade)
    if (!subjects.some((s) => s.id === subjectId)) {
      setSubjectId(subjects[0]?.id || '')
    }
  }, [grade, subjectId])

  // 切换年级/学科时读取对应的本机最高分。
  useEffect(() => {
    setBestScore(readBest(grade, activeSubjectId))
  }, [grade, activeSubjectId])

  // 每题倒计时：时间耗尽自动判为超时未作答。
  useEffect(() => {
    if (phase !== 'playing' || selected !== null) return undefined
    const timer = setInterval(() => {
      const remain = Math.max(0, deadlineRef.current - Date.now())
      setTimeLeft(remain)
      if (remain <= 0) {
        clearInterval(timer)
        resolveAnswer(-1)
      }
    }, 100)
    return () => clearInterval(timer)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [phase, selected, questionIndex])

  // 结束时写入本机最高分。
  useEffect(() => {
    if (phase !== 'over') return
    const previous = readBest(grade, activeSubjectId)
    if (score > previous) {
      writeBest(grade, activeSubjectId, score)
      setBestScore(score)
      setNewRecord(true)
    } else {
      setBestScore(previous)
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [phase])

  function startGame() {
    if (!activeSubjectId) return
    const pool = questionsForGrade(activeSubjectId, grade)
    if (!pool.length) return
    const nextDeck = shuffle(pool).slice(0, MAX_QUESTIONS)
    setDeck(nextDeck)
    setQuestionIndex(0)
    setSelected(null)
    setScore(0)
    setCombo(0)
    setBestCombo(0)
    setLives(MAX_LIVES)
    setCorrectCount(0)
    setGain(0)
    setNewRecord(false)
    setCleared(false)
    setPhase('playing')
    lockedRef.current = false
    deadlineRef.current = Date.now() + QUESTION_TIME_MS
    setTimeLeft(QUESTION_TIME_MS)
  }

  function resolveAnswer(optionIndex) {
    if (lockedRef.current || !current) return
    lockedRef.current = true
    const isCorrect = optionIndex === current.answer
    if (isCorrect) {
      const nextCombo = combo + 1
      const timeBonus = Math.min(5, Math.floor(timeLeft / 2500))
      const points = 10 + Math.min(10, combo * 2) + timeBonus
      setScore((value) => value + points)
      setCombo(nextCombo)
      setBestCombo((value) => Math.max(value, nextCombo))
      setCorrectCount((value) => value + 1)
      setGain(points)
    } else {
      setCombo(0)
      setLives((value) => value - 1)
      setGain(0)
    }
    setSelected(optionIndex)
  }

  function nextQuestion() {
    if (lives <= 0) {
      setCleared(false)
      setPhase('over')
      return
    }
    if (questionIndex + 1 >= deck.length) {
      setCleared(true)
      setPhase('over')
      return
    }
    setQuestionIndex((index) => index + 1)
    setSelected(null)
    setGain(0)
    lockedRef.current = false
    deadlineRef.current = Date.now() + QUESTION_TIME_MS
    setTimeLeft(QUESTION_TIME_MS)
  }

  if (phase === 'playing' && current) {
    const answered = selected !== null
    const isRight = selected === current.answer
    const timedOut = selected === -1
    const timePercent = Math.max(0, Math.min(100, (timeLeft / QUESTION_TIME_MS) * 100))
    const urgent = timeLeft <= 5000
    const demoInfo = current.demoId ? getDemo(current.demoId) : null
    return (
      <div className="page game-page">
        <nav className="breadcrumb">
          <Link to="/">首页</Link>
          <span>/</span>
          <span>知识闯关</span>
        </nav>

        <header className="game-hud">
          <div className="game-hud-lives" aria-label={`剩余生命 ${lives} / ${MAX_LIVES}`}>
            {Array.from({ length: MAX_LIVES }).map((_, i) => (
              <span key={i} className={i < lives ? 'game-heart alive' : 'game-heart lost'}>
                {i < lives ? '❤️' : '🖤'}
              </span>
            ))}
          </div>
          <div className="game-hud-stats">
            <span>
              得分 <strong>{score}</strong>
            </span>
            <span className={combo >= 2 ? 'game-combo hot' : 'game-combo'}>
              连击 <strong>x{combo}</strong>
            </span>
            <span>
              第 <strong>{questionIndex + 1}</strong> / {deck.length} 题
            </span>
            <span className="game-hud-subject">
              {activeSubject?.icon} {grade}
              {activeSubject?.name}
            </span>
          </div>
        </header>

        <div className={`game-timer${urgent ? ' urgent' : ''}`}>
          <div className="game-timer-track">
            <span style={{ width: `${timePercent}%` }} />
          </div>
          <span className="game-timer-text">
            {answered ? '已作答' : `⏱ ${(timeLeft / 1000).toFixed(1)} 秒`}
          </span>
        </div>

        <section className="game-question-card">
          <div className="game-question-top">
            <span className="game-question-badge">第 {questionIndex + 1} 关</span>
            {demoInfo && (
              <Link
                to={`/s/${current.subjectId}/${demoInfo.id}${lockedGrade ? `?grade=${encodeURIComponent(lockedGrade)}` : ''}`}
                className="question-demo"
              >
                关联课程 · {demoInfo.title} →
              </Link>
            )}
          </div>
          <h1>{current.stem}</h1>
          <div className="question-options game-options">
            {current.options.map((option, i) => {
              let cls = 'question-option'
              if (answered) {
                if (i === current.answer) cls += ' correct'
                else if (i === selected) cls += ' wrong'
                else cls += ' muted'
              }
              return (
                <button
                  key={option}
                  type="button"
                  className={cls}
                  onClick={() => resolveAnswer(i)}
                  disabled={answered}
                >
                  <span className="option-letter">{LETTERS[i]}</span>
                  <span>{option}</span>
                  {answered && i === current.answer && <span className="option-tag">正确答案</span>}
                  {answered && i === selected && i !== current.answer && (
                    <span className="option-tag">你的选择</span>
                  )}
                </button>
              )
            })}
          </div>

          {answered && (
            <div className={`game-feedback ${isRight ? 'ok' : 'bad'}`}>
              <div className="game-feedback-head">
                <strong>
                  {isRight
                    ? `✅ 答对了！+${gain} 分${combo >= 2 ? ` · 连击 x${combo}` : ''}`
                    : timedOut
                      ? '⏰ 时间到，本题未作答'
                      : '❌ 答错了，连击中断'}
                </strong>
                {!isRight && (
                  <span>
                    正确答案：{LETTERS[current.answer]}. {current.options[current.answer]}
                  </span>
                )}
              </div>
              <p>{current.explanation}</p>
              <div className="game-feedback-actions">
                <button type="button" className="btn primary" onClick={nextQuestion} autoFocus>
                  {lives <= 0
                    ? '生命耗尽，查看结果'
                    : questionIndex + 1 >= deck.length
                      ? '完成闯关，查看结果'
                      : '下一关 →'}
                </button>
              </div>
            </div>
          )}
        </section>
      </div>
    )
  }

  if (phase === 'over') {
    return (
      <div className="page game-page">
        <nav className="breadcrumb">
          <Link to="/">首页</Link>
          <span>/</span>
          <span>知识闯关</span>
        </nav>

        <section className={`game-result-card${cleared ? ' cleared' : ''}`}>
          <span className="eyebrow">知识闯关 · {cleared ? '通关成功' : '挑战结束'}</span>
          <h1>
            {cleared ? '🎉 你闯过了全部关卡！' : '❤️ 生命值耗尽，下次再来！'}
          </h1>
          <p>
            {grade}
            {activeSubject?.name} · 答对 {correctCount} / {deck.length} 题 · 最高连击 x{bestCombo}
          </p>
          <div className="game-result-score">
            <strong>{score}</strong>
            <span>本局得分</span>
          </div>
          <div className="game-result-meta">
            <span>
              本机最高分 <strong>{bestScore}</strong>
            </span>
            {newRecord && <span className="game-new-record">🏆 新纪录！</span>}
            <span>
              称号 <strong>{rankTitle(score, cleared)}</strong>
            </span>
          </div>
          <div className="game-result-actions">
            <button type="button" className="btn primary" onClick={startGame}>
              再玩一局
            </button>
            <button
              type="button"
              className="btn ghost"
              onClick={() => {
                setPhase('idle')
                setDeck([])
                setSelected(null)
              }}
            >
              换学科 / 换年级
            </button>
            <Link to="/exams" className="btn ghost">
              去试卷中心检测
            </Link>
            <Link to="/practice" className="btn ghost">
              回到随堂练习
            </Link>
          </div>
        </section>
      </div>
    )
  }

  return (
    <div className="page game-page">
      <nav className="breadcrumb">
        <Link to="/">首页</Link>
        <span>/</span>
        <span>知识闯关</span>
      </nav>

      <header className="game-hero">
        <div>
          <span className="eyebrow">学习游戏</span>
          <h1>
            知识<span className="grad-text">闯关</span>：
            <br />
            限时答题，连击冲高分。
          </h1>
          <p>
            每局最多 {MAX_QUESTIONS} 关，每题限时 {QUESTION_TIME_MS / 1000} 秒。答对得分并累积连击，连击越高加分越多；答错或超时扣一颗心，{MAX_LIVES} 颗心用完挑战结束。题目全部来自你所选年级与学科的题库。
          </p>
          <div className="hero-actions">
            <Link to="/textbooks" className="btn ghost">
              先去教材中心复习
            </Link>
            <Link to="/practice" className="btn ghost">
              去随堂练习热身
            </Link>
          </div>
        </div>
        <div className="game-hero-art" aria-hidden="true">
          <span className="game-art-orb orb-1">🎯</span>
          <span className="game-art-orb orb-2">⚡</span>
          <span className="game-art-orb orb-3">🧠</span>
          <span className="game-art-orb orb-4">🏆</span>
        </div>
      </header>

      <section className="section game-setup">
        <div className="section-head">
          <div>
            <h2>开始前先选好题库</h2>
            <p>
              {lockedGrade
                ? `已按你的年级（${lockedGrade}）锁定，只能使用${lockedGrade}的学科题库；可以在右上角「更多」里修改我的年级。`
                : '没有设置年级时可以自由选择年级和学科；有年级的账号会自动锁定自己的年级。'}
            </p>
          </div>
          <span className="course-table-count">
            {grade}（{GRADE_STAGE[grade]}）· {gradeSubjects.length} 门学科
          </span>
        </div>

        {lockedGrade ? (
          <div className="grade-lock-bar">
            <span className="grade-lock-icon" aria-hidden="true">
              🔒
            </span>
            <span>
              已锁定为 <strong>{lockedGrade}</strong>，题目只来自{lockedGrade}的课程。
            </span>
          </div>
        ) : (
          <div className="grade-tabs" role="tablist" aria-label="选择闯关年级">
            {GRADE_ORDER.filter((g) => availableSubjectsFor(g).length > 0).map((g) => (
              <button
                key={g}
                type="button"
                role="tab"
                aria-selected={grade === g}
                className={`grade-tab${grade === g ? ' active' : ''}`}
                onClick={() => setGrade(g)}
              >
                {g}
                <span>{availableSubjectsFor(g).length}</span>
              </button>
            ))}
          </div>
        )}

        <div className="game-subject-grid" role="tablist" aria-label="选择闯关学科">
          {gradeSubjects.map((subject) => (
            <button
              key={subject.id}
              type="button"
              role="tab"
              aria-selected={activeSubjectId === subject.id}
              className={`game-subject-card${activeSubjectId === subject.id ? ' active' : ''}`}
              style={{ '--subject-color': subject.color, '--subject-soft': subject.soft }}
              onClick={() => setSubjectId(subject.id)}
            >
              <span className="game-subject-icon">{subject.icon}</span>
              <span className="game-subject-text">
                <strong>{subject.name}</strong>
                <span>{questionsForGrade(subject.id, grade).length} 道题可选</span>
              </span>
            </button>
          ))}
        </div>

        {activeSubject ? (
          <div className="game-start-panel" style={{ '--subject-color': activeSubject.color }}>
            <div className="game-start-info">
              <span className="game-start-label">即将挑战</span>
              <h3>
                {grade}
                {activeSubject.name}闯关
              </h3>
              <p>
                从 {questionsForGrade(activeSubjectId, grade).length} 道题中随机抽取最多 {MAX_QUESTIONS} 题，每题 {QUESTION_TIME_MS / 1000} 秒，{MAX_LIVES} 颗心。
              </p>
              <div className="game-best-line">
                🏆 本机最高分：<strong>{bestScore || '还没有记录'}</strong>
              </div>
            </div>
            <div className="game-start-rules">
              <div>
                <strong>❤️ {MAX_LIVES} 条生命</strong>
                <span>答错或超时扣一颗心</span>
              </div>
              <div>
                <strong>⚡ 连击加分</strong>
                <span>连续答对，单题加分越来越高</span>
              </div>
              <div>
                <strong>⏱ 快速作答</strong>
                <span>剩余时间越多，时间奖励越高</span>
              </div>
              <div>
                <strong>🏅 最高分</strong>
                <span>保存在本机，同一题库自动记录</span>
              </div>
            </div>
            <button type="button" className="btn primary game-start-btn" onClick={startGame}>
              🚀 开始闯关
            </button>
          </div>
        ) : (
          <div className="empty-state">这个年级暂时没有可用题库，换一个年级看看。</div>
        )}
      </section>
    </div>
  )
}
