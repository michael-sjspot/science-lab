import { useEffect, useMemo, useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import { useAuth } from '../auth/AuthContext.jsx'
import { api } from '../api.js'
import { GRADE_ORDER } from '../data/subjects.js'
import {
  CHINESE_WORD_BOOKS,
  WORD_GRADE_ORDER,
  wordBooksForGrade,
  collectWords,
  buildWordQuiz,
  wordStats,
} from '../data/chineseWords.js'
import { notifyNewBadges } from '../utils/badges.js'
import { describeRewards, notifyEconomy } from '../utils/economy.js'

const LETTERS = ['A', 'B', 'C', 'D', 'E', 'F']
const QUIZ_SIZE = 10
const PREVIEW_LIMIT = 36

function formatDuration(ms) {
  const seconds = Math.max(0, Math.round(ms / 1000))
  const m = Math.floor(seconds / 60)
  const s = seconds % 60
  return m > 0 ? `${m} 分 ${s} 秒` : `${s} 秒`
}

function speakText(text) {
  if (typeof window === 'undefined' || !('speechSynthesis' in window)) return
  try {
    const synthesis = window.speechSynthesis
    synthesis.cancel()
    const utterance = new SpeechSynthesisUtterance(text)
    utterance.lang = 'zh-CN'
    utterance.rate = 0.9
    synthesis.speak(utterance)
  } catch {
    /* 浏览器不支持朗读时忽略 */
  }
}

export default function ChineseWords() {
  const { user } = useAuth()
  const lockedGrade = user?.grade && GRADE_ORDER.includes(user.grade) ? user.grade : ''
  const gradeFixed = lockedGrade && WORD_GRADE_ORDER.includes(lockedGrade)
  const [grade, setGrade] = useState(() => (gradeFixed ? lockedGrade : '六年级'))
  const [bookId, setBookId] = useState('all')
  const [unitId, setUnitId] = useState('all')
  const [showAllWords, setShowAllWords] = useState(false)

  const [phase, setPhase] = useState('setup')
  const [quiz, setQuiz] = useState([])
  const [index, setIndex] = useState(0)
  const [answers, setAnswers] = useState({})
  const [finished, setFinished] = useState(false)
  const [elapsed, setElapsed] = useState(0)
  const [newBadges, setNewBadges] = useState([])
  const [rewards, setRewards] = useState(null)
  const [saveState, setSaveState] = useState('idle')
  const [saveError, setSaveError] = useState('')

  const startedRef = useRef(Date.now())
  const savedRef = useRef(false)

  // 有对应词库年级的用户固定练自己年级的字词。
  useEffect(() => {
    if (gradeFixed && grade !== lockedGrade) setGrade(lockedGrade)
  }, [gradeFixed, lockedGrade, grade])

  const books = useMemo(
    () => (grade === '全部' ? CHINESE_WORD_BOOKS : wordBooksForGrade(grade)),
    [grade],
  )
  const activeBook = books.find((book) => book.id === bookId) || null

  // 切换年级或册次后修正非法筛选。
  useEffect(() => {
    if (bookId !== 'all' && !books.some((book) => book.id === bookId)) {
      setBookId('all')
      setUnitId('all')
    }
  }, [books, bookId])

  useEffect(() => {
    if (unitId === 'all') return
    const unitExists = books.some(
      (book) =>
        (bookId === 'all' || book.id === bookId) &&
        book.units.some((unit) => unit.id === unitId),
    )
    if (!unitExists) setUnitId('all')
  }, [books, bookId, unitId])

  useEffect(() => {
    setShowAllWords(false)
  }, [grade, bookId, unitId])

  const filter = useMemo(
    () => ({
      bookId: bookId === 'all' ? 'all' : bookId,
      unitId: unitId === 'all' ? 'all' : unitId,
      grade: grade === '全部' ? '' : grade,
    }),
    [grade, bookId, unitId],
  )
  const words = useMemo(() => collectWords(filter), [filter])
  const unitGroups = useMemo(
    () =>
      books
        .filter((book) => bookId === 'all' || book.id === bookId)
        .map((book) => ({ book, units: book.units })),
    [books, bookId],
  )
  const stats = useMemo(() => wordStats(), [])

  // 答题计时。
  useEffect(() => {
    if (phase !== 'quiz' || finished) return undefined
    const timer = setInterval(() => setElapsed(Date.now() - startedRef.current), 1000)
    return () => clearInterval(timer)
  }, [phase, finished])

  const total = quiz.length
  const question = quiz[index] || null
  const chosen = question ? answers[question.id] : undefined
  const answered = chosen !== undefined
  const correctCount = quiz.filter((q) => answers[q.id] === q.answer).length

  // 完成后保存成绩到练习记录（subjectId = chinese）。
  useEffect(() => {
    if (phase !== 'done' || !finished || !user || savedRef.current || !total) return
    savedRef.current = true
    setSaveState('saving')
    api('/api/practice/attempts', {
      method: 'POST',
      body: {
        subjectId: 'chinese',
        total,
        correct: correctCount,
        durationMs: Date.now() - startedRef.current,
        detail: quiz.map((q) => ({ id: q.id, chosen: answers[q.id] ?? -1 })),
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
  }, [phase, finished, user, total, correctCount, quiz, answers])

  function startQuiz(list) {
    const next = Array.isArray(list) ? list : buildWordQuiz({ ...filter, count: QUIZ_SIZE })
    if (!next.length) return
    setQuiz(next)
    setIndex(0)
    setAnswers({})
    setFinished(false)
    setElapsed(0)
    setNewBadges([])
    setRewards(null)
    setSaveState('idle')
    setSaveError('')
    savedRef.current = false
    startedRef.current = Date.now()
    setPhase('quiz')
    if (typeof window !== 'undefined') window.scrollTo({ top: 0, behavior: 'smooth' })
  }

  function pick(optionIndex) {
    if (!question || answered) return
    setAnswers((prev) => ({ ...prev, [question.id]: optionIndex }))
  }

  function next() {
    if (index + 1 >= total) {
      setFinished(true)
      setElapsed(Date.now() - startedRef.current)
      setPhase('done')
      if (typeof window !== 'undefined') window.scrollTo({ top: 0, behavior: 'smooth' })
    } else {
      setIndex((i) => i + 1)
    }
  }

  function backToSetup() {
    setPhase('setup')
    setQuiz([])
    setIndex(0)
    setAnswers({})
    setFinished(false)
  }

  if (phase === 'done') {
    const percent = total ? Math.round((correctCount / total) * 100) : 0
    const wrongList = quiz.filter((q) => answers[q.id] !== q.answer)
    return (
      <div className="page chinese-words-page">
        <nav className="breadcrumb">
          <Link to="/">首页</Link>
          <span>/</span>
          <Link to="/practice">练习</Link>
          <span>/</span>
          <span>语文生字词</span>
        </nav>

        <section className="practice-result-hero">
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
          <div className="practice-result-copy">
            <span className="eyebrow" style={{ color: '#2563eb' }}>
              字词练习完成
            </span>
            <h1>
              {percent >= 80 ? '字词掌握得很扎实' : percent >= 60 ? '再读两遍就更稳了' : '把错词过一遍，收获最大'}
            </h1>
            <p>
              共 {total} 题，答对 <strong>{correctCount}</strong> 题，答错 <strong>{total - correctCount}</strong> 题，用时{' '}
              {formatDuration(elapsed)}。
            </p>
            <div className="practice-result-actions">
              <button className="btn primary" onClick={() => startQuiz()}>
                再练一组
              </button>
              {wrongList.length > 0 && (
                <button className="btn ghost" onClick={() => startQuiz(wrongList)}>
                  只重做错题（{wrongList.length}）
                </button>
              )}
              <button className="btn ghost" onClick={backToSetup}>
                换册次 / 单元
              </button>
            </div>
            {!user && (
              <p className="form-hint">
                <Link to="/login">登录</Link> 后成绩会保存到练习记录，还能解锁勋章和奖励。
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
            <p>绿色是正确答案，红色是你的选择。每道题都带读音、释义和易错提示。</p>
          </div>
          <div className="practice-review-list">
            {quiz.map((q, i) => {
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
                  <p className="cw-review-source">
                    {q.grade} · {q.bookName} · {q.unitName}
                  </p>
                </article>
              )
            })}
          </div>
        </section>
      </div>
    )
  }

  if (phase === 'quiz' && question) {
    const progress = total ? ((index + (answered ? 1 : 0)) / total) * 100 : 0
    return (
      <div className="page chinese-words-page chinese-words-quiz">
        <nav className="breadcrumb">
          <Link to="/">首页</Link>
          <span>/</span>
          <Link to="/practice">练习</Link>
          <span>/</span>
          <Link to="/chinese-words" onClick={(e) => { e.preventDefault(); backToSetup() }}>
            语文生字词
          </Link>
          <span>/</span>
          <span>{question.typeLabel}</span>
        </nav>

        <header className="practice-run-head">
          <div>
            <span className="chip cw-chip">✍️ 语文生字词</span>
            <h1>{question.typeLabel}专项</h1>
            <p>
              {grade === '全部' ? '六、七年级' : grade}重点字词 · 共 {total} 题，每题作答后立刻看解析。
            </p>
          </div>
          <div className="practice-run-meta">
            <span>
              第 <strong>{index + 1}</strong> / {total} 题
            </span>
            <span>已答 {Object.keys(answers).length} 题</span>
            <span>{formatDuration(elapsed)}</span>
          </div>
        </header>

        <div className="practice-progress" aria-hidden="true">
          <span style={{ width: `${progress}%`, background: '#2563eb' }} />
        </div>

        <section className="practice-question-card cw-question-card">
          <div className="question-top">
            <span className="question-index">第 {index + 1} 题</span>
            <span className="cw-question-source">
              {question.bookName} · {question.unitName}
            </span>
          </div>
          <h2>
            {question.stem}
            {question.type === 'pinyin-to-word' || question.type === 'char-pinyin' ? (
              <button
                type="button"
                className="cw-speak-btn"
                onClick={() => speakText(question.word)}
                title="听一听这个词语的读音"
              >
                🔊 听读音
              </button>
            ) : null}
          </h2>

          <div className="question-options cw-options">
            {question.options.map((option, i) => {
              let cls = 'question-option cw-option'
              if (answered) {
                if (i === question.answer) cls += ' correct'
                else if (i === chosen) cls += ' wrong'
                else cls += ' muted'
              }
              return (
                <button key={option} type="button" className={cls} onClick={() => pick(i)} disabled={answered}>
                  <span className="option-letter">{LETTERS[i]}</span>
                  <span className={question.type === 'word-to-pinyin' || question.type === 'char-pinyin' ? 'cw-pinyin-option' : 'cw-word-option'}>
                    {option}
                  </span>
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
              <div className="cw-word-card-inline">
                <div className="cw-word-inline-head">
                  <strong className="cw-word-inline">{question.word}</strong>
                  <span className="cw-pinyin-inline">{question.pinyin}</span>
                  <button
                    type="button"
                    className="cw-speak-btn"
                    onClick={() => speakText(`${question.word}，${question.pinyin}`)}
                  >
                    🔊 朗读
                  </button>
                </div>
                <p>{question.meaning}</p>
                {question.tip && <p className="cw-tip-inline">易错提示：{question.tip}</p>}
              </div>
            </div>
          )}

          <div className="question-footer">
            <span className="form-hint">
              {answered ? '答案已记录，可以进入下一题。' : '选出你认为正确的答案，作答后会出现读音与解析。'}
            </span>
            <button className="btn primary" onClick={next} disabled={!answered}>
              {index + 1 >= total ? '完成练习' : '下一题'} →
            </button>
          </div>
        </section>
      </div>
    )
  }

  const visibleWords = showAllWords ? words : words.slice(0, PREVIEW_LIMIT)
  const wordCount = words.length
  const canGradeSwitch = !gradeFixed
  const gradeHint =
    lockedGrade && !gradeFixed
      ? `你的年级是${lockedGrade}，目前字词库覆盖六、七年级，可以任选一册来练字词基础。`
      : ''

  return (
    <div className="page chinese-words-page">
      <nav className="breadcrumb">
        <Link to="/">首页</Link>
        <span>/</span>
        <Link to="/practice">练习</Link>
        <span>/</span>
        <span>语文生字词</span>
      </nav>

      <section className="cw-hero">
        <div className="cw-hero-copy">
          <span className="eyebrow">✍️ 语文专项练习</span>
          <h1>语文生字词</h1>
          <p>
            按年级、册次和单元整理课文重点生字词，每个词都带拼音、释义和易错提示。练习会自动生成看拼音选词、词语读音、生字读音、词语释义、看释义选词五种题型，适合课前预习、课后巩固和听写前复习。
          </p>
          <div className="cw-hero-stats">
            <span>
              <strong>{stats.books}</strong> 册
            </span>
            <span>
              <strong>{stats.units}</strong> 个单元
            </span>
            <span>
              <strong>{stats.words}</strong> 个重点字词
            </span>
          </div>
        </div>
        <div className="cw-hero-art" aria-hidden="true">
          <span className="cw-art-char">字</span>
          <span className="cw-art-char cw-art-char-2">词</span>
          <span className="cw-art-char cw-art-char-3">读</span>
          <span className="cw-art-char cw-art-char-4">写</span>
          <span className="cw-art-seal">语文</span>
        </div>
      </section>

      {gradeHint && <p className="cw-grade-hint">{gradeHint}</p>}

      <section className="cw-filter-card">
        <div className="cw-filter-row">
          <span className="cw-filter-label">年级</span>
          <div className="cw-filter-options">
            {!gradeFixed && (
              <button
                type="button"
                className={`cw-filter-chip${grade === '全部' ? ' active' : ''}`}
                onClick={() => {
                  setGrade('全部')
                  setBookId('all')
                  setUnitId('all')
                }}
              >
                全部
              </button>
            )}
            {WORD_GRADE_ORDER.map((item) => {
              const disabled = gradeFixed && lockedGrade !== item
              return (
                <button
                  key={item}
                  type="button"
                  className={`cw-filter-chip${grade === item ? ' active' : ''}`}
                  disabled={disabled}
                  onClick={() => {
                    setGrade(item)
                    setBookId('all')
                    setUnitId('all')
                  }}
                >
                  {item}
                  {gradeFixed && lockedGrade === item ? ' · 我的年级' : ''}
                </button>
              )
            })}
          </div>
        </div>

        <div className="cw-filter-row">
          <span className="cw-filter-label">册次</span>
          <div className="cw-filter-options">
            <button
              type="button"
              className={`cw-filter-chip${bookId === 'all' ? ' active' : ''}`}
              onClick={() => {
                setBookId('all')
                setUnitId('all')
              }}
            >
              全部册次
            </button>
            {books.map((book) => (
              <button
                key={book.id}
                type="button"
                className={`cw-filter-chip${bookId === book.id ? ' active' : ''}`}
                onClick={() => {
                  setBookId(book.id)
                  setUnitId('all')
                }}
              >
                {book.name}
              </button>
            ))}
          </div>
        </div>

        <div className="cw-filter-row">
          <span className="cw-filter-label">单元</span>
          <div className="cw-filter-options cw-unit-options">
            <button
              type="button"
              className={`cw-filter-chip${unitId === 'all' ? ' active' : ''}`}
              onClick={() => setUnitId('all')}
            >
              全部单元
            </button>
            {unitGroups.map(({ book, units }) => (
              <span key={book.id} className="cw-unit-group">
                {bookId === 'all' && <em className="cw-unit-book">{book.short}</em>}
                {units.map((unit) => (
                  <button
                    key={unit.id}
                    type="button"
                    className={`cw-filter-chip${unitId === unit.id ? ' active' : ''}`}
                    onClick={() => {
                      setUnitId(unit.id)
                      if (bookId !== 'all' && bookId !== book.id) setBookId(book.id)
                    }}
                  >
                    {unit.name.split(' · ')[0]}
                    <small>{unit.words.length}</small>
                  </button>
                ))}
              </span>
            ))}
          </div>
        </div>

        <div className="cw-start-row">
          <div>
            <strong>当前筛选：{wordCount} 个词语</strong>
            <span>
              {wordCount >= 4
                ? `可以随机生成 ${QUIZ_SIZE} 题一组生字词练习，做完立刻判分并保存成绩。`
                : wordCount === 0
                  ? '当前筛选没有词语，换一个册次或单元试试。'
                  : '词语太少，暂时无法生成 4 个选项的题目，请换一个范围。'}
            </span>
          </div>
          <div className="cw-start-actions">
            <button
              type="button"
              className="btn primary cw-start-btn"
              disabled={wordCount < 4}
              onClick={() => startQuiz()}
            >
              ▶ 开始生字词练习（{QUIZ_SIZE} 题）
            </button>
          </div>
        </div>
      </section>

      <section className="section cw-words-section">
        <div className="section-head">
          <h2>当前范围词表</h2>
          <p>
            {grade === '全部' ? '六、七年级' : grade}
            {activeBook ? ` · ${activeBook.name}` : ''}
            {unitId !== 'all'
              ? ` · ${words[0]?.unitName || ''}`
              : '的全部重点字词'}
            ，点击 🔊 可以听标准读音。
          </p>
        </div>
        {words.length === 0 ? (
          <div className="empty-state">当前筛选下还没有字词，换一个册次或单元看看。</div>
        ) : (
          <>
            <div className="cw-word-grid">
              {visibleWords.map((item, i) => (
                <article key={`${item.bookId}-${item.word}`} className="cw-word-card">
                  <div className="cw-word-card-head">
                    <div>
                      <strong className="cw-word">{item.word}</strong>
                      <span className="cw-pinyin">{item.pinyin}</span>
                    </div>
                    <button
                      type="button"
                      className="cw-speak-btn"
                      onClick={() => speakText(`${item.word}，${item.pinyin}`)}
                      aria-label={`朗读 ${item.word}`}
                    >
                      🔊
                    </button>
                  </div>
                  <p className="cw-meaning">{item.meaning}</p>
                  {item.tip && <p className="cw-tip">{item.tip}</p>}
                  <span className="cw-source">
                    {String(i + 1).padStart(2, '0')} · {item.bookName} · {item.unitName.split(' · ')[0]}
                  </span>
                </article>
              ))}
            </div>
            {words.length > PREVIEW_LIMIT && (
              <div className="cw-more-row">
                <button type="button" className="btn ghost small" onClick={() => setShowAllWords((v) => !v)}>
                  {showAllWords ? '收起词表' : `展开全部 ${words.length} 个词语`}
                </button>
              </div>
            )}
          </>
        )}
      </section>
    </div>
  )
}
