import { useEffect, useMemo, useState } from 'react'
import { createPortal } from 'react-dom'
import { Link, Navigate, useParams, useSearchParams } from 'react-router-dom'
import {
  getSubject,
  demosOfSubject,
  gradesOfSubject,
  GRADE_ORDER,
  GRADE_STAGE,
  subjectsForGrade,
  groupCourseRows,
} from '../data/subjects.js'
import { countQuestions, questionsForDemo } from '../data/questions.js'
import {
  textbookVersionsFor,
  buildTextbook,
  getSavedTextbookVersion,
  saveTextbookVersion,
} from '../data/textbooks.js'
import { useAuth } from '../auth/AuthContext.jsx'
import Select from '../components/Select.jsx'
import { runOnEscape, useScrollLock } from '../utils/compat.js'

export default function SubjectPage() {
  const { subjectId } = useParams()
  const [searchParams, setSearchParams] = useSearchParams()
  const { user } = useAuth()
  const subject = getSubject(subjectId)
  const [expandedId, setExpandedId] = useState(null)
  const [knowledgeDetail, setKnowledgeDetail] = useState(null)
  const [textbookId, setTextbookId] = useState('')

  // 有年级的用户只能看到自己年级真实存在的学科与课程。
  const lockedGrade = user?.grade && GRADE_ORDER.includes(user.grade) ? user.grade : ''
  const paramGrade = searchParams.get('grade')
  const grades = useMemo(() => (subject ? gradesOfSubject(subjectId) : []), [subject, subjectId])
  const gradeAllowed = !lockedGrade || grades.includes(lockedGrade)
  const userGrade = user?.grade && grades.includes(user.grade) ? user.grade : '全部'
  const activeGrade = lockedGrade
    ? lockedGrade
    : paramGrade === '全部'
      ? '全部'
      : paramGrade && grades.includes(paramGrade)
        ? paramGrade
        : userGrade
  const allDemos = useMemo(() => (subject ? demosOfSubject(subjectId) : []), [subject, subjectId])
  const demos = useMemo(
    () => (subject && gradeAllowed ? demosOfSubject(subjectId, activeGrade) : []),
    [subject, subjectId, activeGrade, gradeAllowed],
  )
  const interactiveCount = (activeGrade === '全部' ? allDemos : demos).filter(
    (d) => d.kind !== 'lesson',
  ).length
  const allGroups = useMemo(() => (subject ? groupCourseRows(allDemos) : []), [subject, allDemos])
  const groups = useMemo(() => (subject ? groupCourseRows(demos) : []), [subject, demos])
  const topicCount = activeGrade === '全部' ? allGroups.length : groups.length

  const textbookChoices = useMemo(
    () =>
      subject && gradeAllowed && activeGrade !== '全部'
        ? textbookVersionsFor(activeGrade, subjectId)
        : [],
    [subject, subjectId, activeGrade, gradeAllowed],
  )

  useEffect(() => {
    if (!textbookChoices.length) {
      setTextbookId('')
      return
    }
    const saved = getSavedTextbookVersion(activeGrade, subjectId)
    setTextbookId(
      textbookChoices.some((v) => v.id === saved) ? saved : textbookChoices[0].id,
    )
  }, [textbookChoices, activeGrade, subjectId])

  const activeTextbookVersion = useMemo(
    () => textbookChoices.find((v) => v.id === textbookId) || textbookChoices[0] || null,
    [textbookChoices, textbookId],
  )
  const textbook = useMemo(
    () =>
      activeTextbookVersion && gradeAllowed
        ? buildTextbook(activeTextbookVersion, activeGrade, subjectId)
        : null,
    [activeTextbookVersion, activeGrade, subjectId, gradeAllowed],
  )

  useScrollLock(!!knowledgeDetail)

  useEffect(() => {
    if (!knowledgeDetail) return undefined
    const onKeyDown = (event) => {
      runOnEscape(event, () => setKnowledgeDetail(null))
    }
    window.addEventListener('keydown', onKeyDown)
    return () => window.removeEventListener('keydown', onKeyDown)
  }, [knowledgeDetail])

  if (!subject) return <Navigate to="/" replace />

  function chooseGrade(grade) {
    if (lockedGrade) return
    setExpandedId(null)
    setSearchParams({ grade }, { replace: true })
  }

  function chooseTextbook(id) {
    setTextbookId(id)
    saveTextbookVersion(activeGrade, subjectId, id)
  }

  const gradeQuery = activeGrade !== '全部' && gradeAllowed ? activeGrade : ''
  const practiceCount = countQuestions(subject.id, activeGrade)
  const gradeSubjects = lockedGrade ? subjectsForGrade(lockedGrade) : []

  return (
    <div
      className="page subject-page"
      style={{ '--subject-color': subject.color, '--subject-soft': subject.soft }}
    >
      <nav className="breadcrumb">
        <Link to="/">首页</Link>
        <span>/</span>
        <span>{subject.name}</span>
      </nav>

      <header className="subject-hero">
        <div className="subject-hero-icon">{subject.icon}</div>
        <div>
          <span className="eyebrow" style={{ color: subject.color }}>
            {subject.name}
          </span>
          <h1>{subject.name}课程表</h1>
          <p>{subject.intro}</p>
          <div className="subject-hero-stats">
            <span>
              <strong>{topicCount}</strong> 个知识主题
            </span>
            {interactiveCount > 0 && (
              <span>
                <strong>{interactiveCount}</strong> 个互动实验
              </span>
            )}
            <span>
              <strong>{practiceCount}</strong> 道带解析精选题
            </span>
            <span>
              <strong>{grades.length}</strong> 个年级
            </span>
          </div>
        </div>
      </header>

      {lockedGrade && !gradeAllowed ? (
        <section className="section">
          <div className="empty-state grade-locked-card">
            <span className="grade-locked-icon" aria-hidden="true">
              🔒
            </span>
            <h2>
              {lockedGrade}没有{subject.name}课程
            </h2>
            <p>
              你当前设置的年级是 <strong>{lockedGrade}</strong>，{subject.name}在{lockedGrade}暂时没有课程内容。
              有年级的账号只能查看自己年级真实存在的学科与课程。
            </p>
            <div className="empty-actions">
              <Link to="/" className="btn primary small">
                回到首页看{lockedGrade}的学科
              </Link>
              {gradeSubjects.slice(0, 3).map((s) => (
                <Link
                  key={s.id}
                  to={`/s/${s.id}?grade=${encodeURIComponent(lockedGrade)}`}
                  className="btn ghost small"
                >
                  {s.name}
                </Link>
              ))}
            </div>
          </div>
        </section>
      ) : (
        <>
          <section className="section">
            <div className="subject-practice-banner">
              <div>
                <span className="eyebrow" style={{ color: subject.color }}>
                  课程练习与试卷
                </span>
                <h3>
                  {subject.name}题库 · {practiceCount} 道题
                </h3>
                <p>
                  先选一门课程，再练这门课程下面的题；也可以挑战整个学科的综合练习，或到试卷中心做单元卷、期中卷、期末卷与增强卷。
                  {subject.id === 'chinese' && '还可以到语文识字与生字词：一至六年级按课文认字，六、七年级练重点词语。'}
                </p>
              </div>
              <div className="subject-practice-actions">
                <Link
                  to={
                    activeGrade !== '全部'
                      ? `/practice/${subject.id}?grade=${encodeURIComponent(activeGrade)}`
                      : `/practice/${subject.id}`
                  }
                  className="btn primary"
                >
                  {activeGrade !== '全部' ? `${activeGrade}练习` : '综合练习'}
                </Link>
                {subject.id === 'chinese' && (
                  <Link to="/chinese-words" className="btn ghost">
                    识字与生字词
                  </Link>
                )}
                <Link
                  to={
                    activeGrade !== '全部'
                      ? `/exams?subject=${subject.id}&grade=${encodeURIComponent(activeGrade)}`
                      : `/exams?subject=${subject.id}`
                  }
                  className="btn ghost"
                >
                  试卷中心
                </Link>
                <Link to="/practice" className="btn ghost">
                  按课程选择
                </Link>
              </div>
            </div>

            <div className="section-head course-table-head">
              <div>
                <h2>课程与实验</h2>
                <p>
                  {lockedGrade
                    ? `已按你的年级（${lockedGrade}）锁定，只显示${lockedGrade}的课程与实验。`
                    : '按年级筛选；同一知识点的互动演示与视频讲解合并在一行，可分别打开。视频讲解带动态画面、逐句字幕和语音朗读。点「知识点」展开查看详细解释。'}
                </p>
              </div>
              <span className="course-table-count">{groups.length} 个知识主题</span>
            </div>

            {lockedGrade ? (
              <div className="grade-lock-bar">
                <span className="grade-lock-icon" aria-hidden="true">
                  🔒
                </span>
                <span>
                  已锁定为 <strong>{lockedGrade}</strong>，只显示{lockedGrade}的课程与实验；可以在右上角「更多」里修改年级。
                </span>
              </div>
            ) : (
              <>
                <div className="grade-tabs" role="tablist" aria-label="按年级筛选">
                  <button
                    type="button"
                    role="tab"
                    aria-selected={activeGrade === '全部'}
                    className={`grade-tab${activeGrade === '全部' ? ' active' : ''}`}
                    onClick={() => chooseGrade('全部')}
                  >
                    全部年级
                    <span>{allDemos.length}</span>
                  </button>
                  {grades.map((grade) => (
                    <button
                      key={grade}
                      type="button"
                      role="tab"
                      aria-selected={activeGrade === grade}
                      className={`grade-tab${activeGrade === grade ? ' active' : ''}`}
                      onClick={() => chooseGrade(grade)}
                    >
                      {grade}
                      <span>{allDemos.filter((d) => d.grade === grade).length}</span>
                    </button>
                  ))}
                </div>

                {activeGrade !== '全部' && (
                  <p className="grade-hint">
                    正在查看 <strong>{GRADE_STAGE[activeGrade]}</strong> · {activeGrade} 的内容，共{' '}
                    {groups.length} 个知识主题（{demos.length} 节课程与实验）。
                    <button type="button" onClick={() => chooseGrade('全部')}>
                      查看全部
                    </button>
                  </p>
                )}
              </>
            )}

            {activeGrade !== '全部' && gradeAllowed && (
              <div className="subject-textbook-bar">
                <div className="textbook-picker">
                  <label htmlFor="subject-textbook-select">📚 教材版本</label>
                  {textbookChoices.length > 0 ? (
                    <>
                      <Select
                        id="subject-textbook-select"
                        value={activeTextbookVersion?.id || ''}
                        onChange={(e) => chooseTextbook(e.target.value)}
                        aria-label="教材版本"
                        sheetTitle="选择教材版本"
                      >
                        {textbookChoices.map((v) => (
                          <option key={v.id} value={v.id}>
                            {v.name} · {v.publisher}
                          </option>
                        ))}
                      </Select>
                      <span className="textbook-picker-hint">
                        {activeTextbookVersion?.intro}（选择会自动记住）
                      </span>
                    </>
                  ) : (
                    <span className="textbook-picker-hint">这个年级暂时没有可选教材。</span>
                  )}
                </div>
                {activeTextbookVersion && (
                  <Link
                    to={`/textbooks?grade=${encodeURIComponent(activeGrade)}&subject=${subjectId}&version=${activeTextbookVersion.id}`}
                    className="btn ghost small"
                  >
                    在教材中心打开完整目录 →
                  </Link>
                )}
              </div>
            )}

            {textbook && (
              <details className="subject-textbook-outline">
                <summary>
                  📖 {textbook.versionName} · {activeGrade}
                  {subject.name}教材目录（{textbook.volumes.length} 册 · {textbook.unitCount} 单元 ·{' '}
                  {textbook.lessonCount} 课）
                </summary>
                <div className="textbook-outline-body">
                  {textbook.volumes.map((volume) => (
                    <div key={volume.id} className="textbook-outline-volume">
                      <strong>{volume.name}</strong>
                      {volume.units.map((unit) => (
                        <div key={unit.id} className="textbook-outline-unit">
                          <span className="textbook-outline-unit-title">{unit.title}</span>
                          <div className="textbook-outline-lessons">
                            {unit.lessons.map((lesson) => (
                              <Link
                                key={lesson.id}
                                to={`/s/${subjectId}/${lesson.id}${gradeQuery ? `?grade=${encodeURIComponent(gradeQuery)}` : ''}`}
                              >
                                {lesson.title}
                              </Link>
                            ))}
                          </div>
                        </div>
                      ))}
                    </div>
                  ))}
                </div>
              </details>
            )}

            {demos.length === 0 ? (
              <div className="empty-state">
                {activeGrade !== '全部'
                  ? `${activeGrade}暂时没有${subject.name}课程，切换其他年级看看。`
                  : '这个学科暂时没有课程。'}
              </div>
            ) : (
              <div className="course-table-wrap">
                <table className="course-table">
                  <thead>
                    <tr>
                      <th scope="col">序号</th>
                      <th scope="col">课程 / 实验</th>
                      <th scope="col">年级</th>
                      <th scope="col">类型</th>
                      <th scope="col">知识点</th>
                      <th scope="col">练习</th>
                      <th scope="col">操作</th>
                    </tr>
                  </thead>
                  <tbody>
                    {groups.map((group, index) => {
                      const expanded = expandedId === group.key
                      return (
                        <CourseRow
                          key={group.key}
                          group={group}
                          index={index}
                          expanded={expanded}
                          onToggle={() => setExpandedId(expanded ? null : group.key)}
                          onKnowledge={(point) =>
                            setKnowledgeDetail({ demo: group.primary, point })
                          }
                          subject={subject}
                          gradeParam={gradeQuery}
                        />
                      )
                    })}
                  </tbody>
                </table>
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
                aria-labelledby="knowledge-modal-title"
                onClick={(e) => e.stopPropagation()}
              >
                <span className="eyebrow" style={{ color: subject.color }}>
                  {knowledgeDetail.demo.title} · {knowledgeDetail.demo.grade}
                </span>
                <h2 id="knowledge-modal-title">{knowledgeDetail.point.term}</h2>
                <p>{knowledgeDetail.point.text}</p>
                <div className="knowledge-modal-actions">
                  <Link
                    to={`/s/${subject.id}/${knowledgeDetail.demo.id}${gradeQuery ? `?grade=${encodeURIComponent(gradeQuery)}` : ''}`}
                    className="btn primary small"
                  >
                    进入这节课程
                  </Link>
                  <button
                    className="btn ghost small"
                    type="button"
                    onClick={() => setKnowledgeDetail(null)}
                  >
                    关闭
                  </button>
                </div>
              </article>
            </div>,
            document.body,
            )}
        </>
      )}
    </div>
  )
}

function CourseRow({ group, index, expanded, onToggle, onKnowledge, subject, gradeParam }) {
  const { demo, lesson, primary } = group
  const questionCount = questionsForDemo(primary.id).length
  const knowledge = primary.knowledge || []
  const gradeSuffix = gradeParam ? `?grade=${encodeURIComponent(gradeParam)}` : ''
  return (
    <>
      <tr className={`course-row${expanded ? ' expanded' : ''}`}>
        <td className="course-index">{String(index + 1).padStart(2, '0')}</td>
        <td>
          <button type="button" className="course-name" onClick={onToggle} aria-expanded={expanded}>
            <strong>{group.title}</strong>
            <span>{primary.tagline}</span>
          </button>
        </td>
        <td>
          <span className="course-grade">{group.grade}</span>
        </td>
        <td>
          <div className="course-types">
            {demo && <span className="course-type interactive">互动</span>}
            {lesson && <span className="course-type lesson">视频讲解</span>}
          </div>
        </td>
        <td>
          <button
            type="button"
            className="course-knowledge-toggle"
            onClick={onToggle}
            aria-expanded={expanded}
          >
            {knowledge.length} 个
            <span>{expanded ? '收起' : '展开'}</span>
          </button>
        </td>
        <td>
          {questionCount > 0 ? (
            <Link
              to={`/practice/${subject.id}?demo=${primary.id}${gradeParam ? `&grade=${encodeURIComponent(gradeParam)}` : ''}`}
              className="course-practice-link"
            >
              {questionCount} 道 · 去练习
            </Link>
          ) : (
            <span className="course-muted">暂无专属题</span>
          )}
        </td>
        <td>
          <div className="course-actions">
            {demo && (
              <Link to={`/s/${subject.id}/${demo.id}${gradeSuffix}`} className="btn primary small">
                玩互动
              </Link>
            )}
            {lesson && (
              <Link to={`/s/${subject.id}/${lesson.id}${gradeSuffix}`} className="btn ghost small">
                {demo ? '看视频' : '看视频讲解'}
              </Link>
            )}
          </div>
        </td>
      </tr>
      {expanded && (
        <tr className="course-knowledge-row">
          <td />
          <td colSpan={6}>
            <div className="course-knowledge-panel">
              <span className="course-knowledge-label">点击知识点查看详细解释</span>
              <div className="course-knowledge-chips">
                {knowledge.map((point, pointIndex) => (
                  <button
                    key={point.term}
                    type="button"
                    className="knowledge-chip"
                    onClick={() => onKnowledge(point)}
                  >
                    <span>{String(pointIndex + 1).padStart(2, '0')}</span>
                    {point.term}
                  </button>
                ))}
              </div>
            </div>
          </td>
        </tr>
      )}
    </>
  )
}
