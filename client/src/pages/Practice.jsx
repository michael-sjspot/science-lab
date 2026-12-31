import { useEffect, useMemo, useState } from 'react'
import { createPortal } from 'react-dom'
import { Link, useSearchParams } from 'react-router-dom'
import { useAuth } from '../auth/AuthContext.jsx'
import { api } from '../api.js'
import {
  SUBJECTS,
  GRADE_ORDER,
  subjectsForGrade,
  demosOfSubject,
  gradesOfSubject,
  knowledgeOfSubject,
  groupCourseRows,
} from '../data/subjects.js'
import { countQuestions, questionsForDemo, ALL_QUESTIONS } from '../data/questions.js'
import { formatTime } from '../utils/time.js'
import { runOnEscape, useScrollLock } from '../utils/compat.js'

function accuracy(correct, total) {
  if (!total) return 0
  return Math.round((correct / total) * 100)
}

export default function Practice() {
  const { user } = useAuth()
  const [searchParams] = useSearchParams()
  const [data, setData] = useState(null)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const [activeSubject, setActiveSubject] = useState(SUBJECTS[0].id)
  const [knowledgeQuery, setKnowledgeQuery] = useState('')
  const [knowledgeDetail, setKnowledgeDetail] = useState(null)
  const [grade, setGrade] = useState(
    () => searchParams.get('grade') || user?.grade || '全部',
  )
  // 有年级的用户只能看到自己年级真实存在的学科与课程。
  const lockedGrade = user?.grade && GRADE_ORDER.includes(user.grade) ? user.grade : ''
  const practiceSubjects = useMemo(
    () => (lockedGrade ? subjectsForGrade(lockedGrade) : SUBJECTS),
    [lockedGrade],
  )

  useEffect(() => {
    const fromUrl = searchParams.get('grade')
    setGrade(fromUrl || user?.grade || '全部')
  }, [user?.grade, searchParams])

  useEffect(() => {
    if (!practiceSubjects.length) return
    if (!practiceSubjects.some((s) => s.id === activeSubject)) {
      setActiveSubject(practiceSubjects[0].id)
    }
  }, [practiceSubjects, activeSubject])

  useEffect(() => {
    if (!user) {
      setData(null)
      return
    }
    setLoading(true)
    api('/api/practice/stats')
      .then((d) => setData(d))
      .catch((err) => setError(err.message))
      .finally(() => setLoading(false))
  }, [user])

  useScrollLock(!!knowledgeDetail)

  useEffect(() => {
    if (!knowledgeDetail) return undefined
    const onKeyDown = (event) => {
      runOnEscape(event, () => setKnowledgeDetail(null))
    }
    window.addEventListener('keydown', onKeyDown)
    return () => window.removeEventListener('keydown', onKeyDown)
  }, [knowledgeDetail])

  const bySubject = useMemo(() => {
    const map = new Map()
    for (const row of data?.subjects || []) map.set(row.subject_id, row)
    return map
  }, [data])

  const active = practiceSubjects.find((s) => s.id === activeSubject) || practiceSubjects[0] || SUBJECTS[0]
  const activeGrades = useMemo(() => gradesOfSubject(active.id), [active.id])
  const effectiveGrade = lockedGrade
    ? lockedGrade
    : grade === '全部'
      ? '全部'
      : activeGrades.includes(grade)
        ? grade
        : '全部'
  const activeDemos = useMemo(() => {
    const list = demosOfSubject(active.id)
    return effectiveGrade === '全部' ? list : list.filter((d) => d.grade === effectiveGrade)
  }, [active.id, effectiveGrade])
  const activeKnowledge = useMemo(
    () =>
      knowledgeOfSubject(active.id).filter(
        (k) => effectiveGrade === '全部' || k.grade === effectiveGrade,
      ),
    [active.id, effectiveGrade],
  )
  const filteredKnowledge = useMemo(() => {
    const q = knowledgeQuery.trim().toLowerCase()
    if (!q) return activeKnowledge
    return activeKnowledge.filter(
      (k) =>
        k.term.toLowerCase().includes(q) ||
        k.courseTitle.toLowerCase().includes(q) ||
        k.text.toLowerCase().includes(q),
    )
  }, [activeKnowledge, knowledgeQuery])

  useEffect(() => {
    setKnowledgeQuery('')
  }, [activeSubject])

  function chooseSubject(subjectId) {
    setActiveSubject(subjectId)
    requestAnimationFrame(() => {
      document.getElementById('course-practice')?.scrollIntoView({ behavior: 'smooth', block: 'start' })
    })
  }

  const overall = data?.stats
  const overallAccuracy = overall ? accuracy(overall.practiceCorrect, overall.practiceQuestions) : 0

  return (
    <div className="page practice-page">
      <nav className="breadcrumb">
        <Link to="/">首页</Link>
        <span>/</span>
        <span>练习</span>
      </nav>

      <header className="practice-hero">
        <div className="practice-hero-copy">
          <span className="eyebrow">随堂练习</span>
          <h1>
            把看过的现象，
            <br />
            变成自己的<span className="grad-text">结论</span>。
          </h1>
          <p>
            先选择学科，再选择一门课程，练习这门课程下面的题。答完立刻看解析，还能跳回对应课程重新观察。
            {user ? '成绩会保存到你的账号，并记录勋章进度。' : '登录后可以保存成绩、查看记录并收集勋章。'}
          </p>
          <div className="hero-actions">
            <Link
              to={
                effectiveGrade !== '全部'
                  ? `/practice/${active.id}?grade=${encodeURIComponent(effectiveGrade)}`
                  : `/practice/${active.id}`
              }
              className="btn primary"
            >
              开始{active.name}{effectiveGrade !== '全部' ? effectiveGrade : ''}综合练习
            </Link>
            <Link to="/exams" className="btn ghost">
              试卷中心（单元 / 期中 / 期末 / 增强卷）
            </Link>
            <Link to="/badges" className="btn ghost">
              查看勋章
            </Link>
          </div>
        </div>

        <div className="practice-hero-panel">
          <div className="practice-hero-number">
            <strong>{ALL_QUESTIONS.length}</strong>
            <span>道带解析精选题</span>
          </div>
          <div className="practice-hero-number">
            <strong>{SUBJECTS.length}</strong>
            <span>个学科题库</span>
          </div>
          <div className="practice-hero-number">
            <strong>{overall ? overall.practiceAttempts : '—'}</strong>
            <span>已完成练习</span>
          </div>
          <div className="practice-hero-number">
            <strong>{overall ? `${overallAccuracy}%` : '—'}</strong>
            <span>累计正确率</span>
          </div>
        </div>
      </header>

      {error && <p className="form-hint">{error}</p>}

      <section className="section">
        <div className="section-head">
          <h2>选择学科</h2>
          <p>
            {lockedGrade
              ? `已按你的年级（${lockedGrade}）锁定，下面只显示${lockedGrade}真实存在的学科与课程。`
              : '先选学科，再在下面挑选具体课程；也可以直接做该学科的综合练习。'}
          </p>
        </div>

        {lockedGrade && (
          <div className="grade-lock-bar">
            <span className="grade-lock-icon" aria-hidden="true">
              🔒
            </span>
            <span>
              已锁定为 <strong>{lockedGrade}</strong>，只显示{lockedGrade}的学科与课程；可以在右上角「更多」里修改年级。
            </span>
          </div>
        )}

        <div className="practice-subject-grid">
          {practiceSubjects.map((subject) => {
            const row = bySubject.get(subject.id)
            const attempts = row?.attempts || 0
            const acc = row ? accuracy(row.correct, row.total) : 0
            const subjectGrade = lockedGrade || '全部'
            const subjectDemos = demosOfSubject(subject.id, subjectGrade)
            const subjectKnowledge = knowledgeOfSubject(subject.id).filter(
              (k) => subjectGrade === '全部' || k.grade === subjectGrade,
            )
            return (
              <article
                key={subject.id}
                className={`practice-subject-card${activeSubject === subject.id ? ' active' : ''}`}
                style={{ '--subject-color': subject.color, '--subject-soft': subject.soft }}
              >
                <div className="practice-subject-top">
                  <span className="practice-subject-icon">{subject.icon}</span>
                  <div>
                    <h3>{subject.name}练习</h3>
                    <p>{countQuestions(subject.id, subjectGrade)} 道精选题 · {groupCourseRows(subjectDemos).length} 个知识主题 · {subjectKnowledge.length} 个知识点</p>
                  </div>
                </div>

                <div className="practice-subject-stats">
                  {attempts ? (
                    <>
                      <span>
                        已练 <strong>{attempts}</strong> 次
                      </span>
                      <span>
                        正确率 <strong style={{ color: acc >= 80 ? '#059669' : acc >= 60 ? '#d97706' : '#dc2626' }}>{acc}%</strong>
                      </span>
                    </>
                  ) : (
                    <span className="practice-subject-empty">{user ? '还没有练习记录' : '登录后记录成绩'}</span>
                  )}
                </div>

                <div className="practice-subject-actions">
                  <Link
                    to={
                      subjectGrade !== '全部'
                        ? `/practice/${subject.id}?grade=${encodeURIComponent(subjectGrade)}`
                        : `/practice/${subject.id}`
                    }
                    className="btn primary small"
                  >
                    {attempts ? '综合再练' : '综合练习'}
                  </Link>
                  <button type="button" className="btn ghost small" onClick={() => chooseSubject(subject.id)}>
                    按课程练习
                  </button>
                  <Link
                    to={
                      subjectGrade !== '全部'
                        ? `/s/${subject.id}?grade=${encodeURIComponent(subjectGrade)}`
                        : `/s/${subject.id}`
                    }
                    className="btn ghost small"
                  >
                    看课程表
                  </Link>
                </div>
              </article>
            )
          })}
        </div>
      </section>

      <section className="section course-practice-section" id="course-practice">
        <div className="section-head">
          <div>
            <h2>按课程练习</h2>
            <p>选择学科后，点课程右侧的「练本课程」，只练这门课程相关的题目；默认按你的年级展示，也可以切换「全部年级」。</p>
          </div>
          <div className="course-practice-tabs" role="tablist" aria-label="选择练习学科">
            {practiceSubjects.map((subject) => (
              <button
                key={subject.id}
                type="button"
                role="tab"
                aria-selected={active.id === subject.id}
                className={`course-practice-tab${active.id === subject.id ? ' active' : ''}`}
                style={{ '--tab-color': subject.color, '--tab-soft': subject.soft }}
                onClick={() => setActiveSubject(subject.id)}
              >
                {subject.icon} {subject.name}
              </button>
            ))}
          </div>
        </div>

        {!lockedGrade && (
          <div className="grade-tabs practice-grade-tabs" role="tablist" aria-label="按年级筛选练习课程">
            <button
              type="button"
              role="tab"
              aria-selected={effectiveGrade === '全部'}
              className={`grade-tab${effectiveGrade === '全部' ? ' active' : ''}`}
              onClick={() => setGrade('全部')}
            >
              全部年级
              <span>{demosOfSubject(active.id).length}</span>
            </button>
            {activeGrades.map((g) => (
              <button
                key={g}
                type="button"
                role="tab"
                aria-selected={effectiveGrade === g}
                className={`grade-tab${effectiveGrade === g ? ' active' : ''}`}
                onClick={() => setGrade(g)}
              >
                {g}
                <span>{demosOfSubject(active.id, g).length}</span>
              </button>
            ))}
          </div>
        )}
        {!lockedGrade && effectiveGrade === '全部' && grade !== '全部' && (
          <p className="grade-hint">
            {active.name}暂无「{grade}」的内容，已显示全部年级；可以在右上角「更多」里调整我的年级。
          </p>
        )}

        <div className="practice-course-table-wrap">
          <table className="practice-course-table">
            <thead>
              <tr>
                <th scope="col">序号</th>
                <th scope="col">课程</th>
                <th scope="col">知识点</th>
                <th scope="col">本课程练习题</th>
                <th scope="col">操作</th>
              </tr>
            </thead>
            <tbody>
              {activeDemos.map((demo, index) => {
                const ownCount = questionsForDemo(demo.id).length
                return (
                  <tr key={demo.id}>
                    <td>{String(index + 1).padStart(2, '0')}</td>
                    <td>
                      <strong>{demo.title}</strong>
                      <span className="practice-course-tagline">{demo.tagline}</span>
                    </td>
                    <td>{demo.knowledge.length} 个</td>
                    <td>{ownCount > 0 ? `${ownCount} 道` : '暂无'}</td>
                    <td className="practice-course-actions">
                      <Link
                        to={`/practice/${active.id}?demo=${demo.id}${effectiveGrade !== '全部' ? `&grade=${encodeURIComponent(effectiveGrade)}` : ''}`}
                        className="btn primary small"
                      >
                        练本课程
                      </Link>
                      <Link
                        to={`/s/${active.id}/${demo.id}${effectiveGrade !== '全部' ? `?grade=${encodeURIComponent(effectiveGrade)}` : ''}`}
                        className="btn ghost small"
                      >
                        去学习
                      </Link>
                    </td>
                  </tr>
                )
              })}
            </tbody>
          </table>
        </div>
      </section>

      <section className="section knowledge-lookup" id="knowledge-lookup">
        <div className="section-head">
          <div>
            <h2>知识点速查</h2>
            <p>
              {effectiveGrade === '全部' ? '当前学科' : `${effectiveGrade} ${active.name}`}共有{' '}
              <strong>{activeKnowledge.length}</strong> 个知识点，按课程顺序排列；
              点击任意知识点可以直接查看解释。
            </p>
          </div>
          <div className="knowledge-search">
            <input
              type="search"
              value={knowledgeQuery}
              onChange={(e) => setKnowledgeQuery(e.target.value)}
              placeholder={`搜索${active.name}知识点或课程…`}
              aria-label="搜索知识点"
              enterKeyHint="search"
              autoComplete="off"
              autoCorrect="off"
              autoCapitalize="off"
              spellCheck={false}
            />
            {knowledgeQuery && (
              <button type="button" onClick={() => setKnowledgeQuery('')}>
                清空
              </button>
            )}
          </div>
        </div>

        {filteredKnowledge.length === 0 ? (
          <div className="empty-state">
            {knowledgeQuery ? '没有找到匹配的知识点，换个关键词试试。' : '当前年级暂时没有这个学科的知识点，切换其他年级或「全部年级」看看。'}
          </div>
        ) : (
          <div className="knowledge-grid">
            {filteredKnowledge.map((point) => (
              <button
                key={point.id}
                type="button"
                className="knowledge-card"
                style={{ '--subject-color': active.color, '--subject-soft': active.soft }}
                onClick={() => setKnowledgeDetail(point)}
              >
                <span className="knowledge-card-term">{point.term}</span>
                <span className="knowledge-card-course">
                  {point.courseTitle} · {point.grade}
                </span>
                <span className="knowledge-card-text">{point.text}</span>
              </button>
            ))}
          </div>
        )}
      </section>

      {knowledgeDetail &&
        createPortal(
        <div
          className="knowledge-modal-backdrop"
          role="presentation"
          onClick={() => setKnowledgeDetail(null)}
        >
          <article
            className="knowledge-modal"
            role="dialog"
            aria-modal="true"
            aria-labelledby="practice-knowledge-title"
            onClick={(e) => e.stopPropagation()}
          >
            <span className="eyebrow" style={{ color: active.color }}>
              {knowledgeDetail.courseTitle} · {knowledgeDetail.grade}
            </span>
            <h2 id="practice-knowledge-title">{knowledgeDetail.term}</h2>
            <p>{knowledgeDetail.text}</p>
            <div className="knowledge-modal-actions">
              <Link
                to={`/s/${active.id}/${knowledgeDetail.demoId}${effectiveGrade !== '全部' ? `?grade=${encodeURIComponent(effectiveGrade)}` : ''}`}
                className="btn primary small"
              >
                进入这节课程
              </Link>
              <Link
                to={`/practice/${active.id}?demo=${knowledgeDetail.demoId}${effectiveGrade !== '全部' ? `&grade=${encodeURIComponent(effectiveGrade)}` : ''}`}
                className="btn ghost small"
              >
                练本课程
              </Link>
              <button className="btn ghost small" type="button" onClick={() => setKnowledgeDetail(null)}>
                关闭
              </button>
            </div>
          </article>
        </div>,
        document.body,
        )}

      {user && (
        <section className="section">
          <div className="section-head">
            <h2>我的练习记录</h2>
            <p>最近 12 次练习，只记录得分、题量和时间，不会公开你的具体选项。</p>
          </div>

          {loading && !data ? (
            <div className="empty-state">正在加载练习记录…</div>
          ) : !data?.recent?.length ? (
            <div className="empty-state">
              <p>还没有完成过练习。选一个学科做一组，成绩会自动记录在这里。</p>
              <div className="empty-actions">
                <Link
                  to={
                    lockedGrade
                      ? `/practice/${(practiceSubjects[0] || SUBJECTS[0]).id}?grade=${encodeURIComponent(lockedGrade)}`
                      : '/practice/physics'
                  }
                  className="btn primary small"
                >
                  {lockedGrade ? `去做${lockedGrade}${(practiceSubjects[0] || SUBJECTS[0]).name}练习` : '去做物理练习'}
                </Link>
                <Link to="/exams" className="btn ghost small">
                  去试卷中心挑战试卷
                </Link>
              </div>
            </div>
          ) : (
            <div className="practice-history">
              {data.recent.map((row) => {
                const subject = SUBJECTS.find((s) => s.id === row.subject_id)
                const acc = accuracy(row.correct, row.total)
                return (
                  <div key={row.id} className="practice-history-row">
                    <span
                      className="practice-history-dot"
                      style={{ background: subject?.color || '#94a3b8' }}
                    />
                    <div className="practice-history-main">
                      <strong>{subject?.name || row.subject_id}练习</strong>
                      <span>
                        答对 {row.correct} / {row.total} 题 · {formatTime(row.created_at)}
                      </span>
                    </div>
                    <span className={`practice-history-score ${acc >= 80 ? 'good' : acc >= 60 ? 'mid' : 'low'}`}>
                      {acc}%
                    </span>
                    <Link to={`/practice/${row.subject_id}`} className="btn ghost small">
                      再练
                    </Link>
                  </div>
                )
              })}
            </div>
          )}
        </section>
      )}

      <section className="section">
        <div className="section-head">
          <h2>练习怎么用</h2>
        </div>
        <div className="practice-howto">
          <div>
            <strong>1. 先选课程</strong>
            <p>在「按课程练习」里选择学科和课程，先看课程表和知识点。</p>
          </div>
          <div>
            <strong>2. 再练本课程</strong>
            <p>点「练本课程」，系统会取出这门课程下面的题，并补几道综合题。</p>
          </div>
          <div>
            <strong>3. 看解析、回课程</strong>
            <p>答错不用急，解析下方有链接，可以直接回到对应课程里重新观察。</p>
          </div>
          <div>
            <strong>4. 攒勋章</strong>
            <p>完成练习、拿满分、探索全部课程，都会点亮不同勋章。</p>
          </div>
        </div>
      </section>
    </div>
  )
}
