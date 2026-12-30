import { useMemo, useState } from 'react'
import { Link, Navigate, useParams, useSearchParams } from 'react-router-dom'
import { getSubject, demosOfSubject, gradesOfSubject, GRADE_STAGE, groupCourseRows } from '../data/subjects.js'
import { countQuestions, questionsForDemo } from '../data/questions.js'
import { useAuth } from '../auth/AuthContext.jsx'

export default function SubjectPage() {
  const { subjectId } = useParams()
  const [searchParams, setSearchParams] = useSearchParams()
  const { user } = useAuth()
  const subject = getSubject(subjectId)
  const [expandedId, setExpandedId] = useState(null)
  const [knowledgeDetail, setKnowledgeDetail] = useState(null)

  const paramGrade = searchParams.get('grade')
  const grades = useMemo(() => (subject ? gradesOfSubject(subjectId) : []), [subject, subjectId])
  const userGrade = user?.grade && grades.includes(user.grade) ? user.grade : '全部'
  const activeGrade =
    paramGrade === '全部'
      ? '全部'
      : paramGrade && grades.includes(paramGrade)
        ? paramGrade
        : userGrade
  const allDemos = useMemo(() => (subject ? demosOfSubject(subjectId) : []), [subject, subjectId])
  const demos = useMemo(
    () => (subject ? demosOfSubject(subjectId, activeGrade) : []),
    [subject, subjectId, activeGrade],
  )
  const interactiveCount = allDemos.filter((d) => d.kind !== 'lesson').length
  const allGroups = useMemo(() => (subject ? groupCourseRows(allDemos) : []), [subject, allDemos])
  const groups = useMemo(() => (subject ? groupCourseRows(demos) : []), [subject, demos])

  if (!subject) return <Navigate to="/" replace />

  function chooseGrade(grade) {
    setExpandedId(null)
    setSearchParams({ grade }, { replace: true })
  }

  return (
    <div className="page subject-page" style={{ '--subject-color': subject.color, '--subject-soft': subject.soft }}>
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
            <span><strong>{allGroups.length}</strong> 个知识主题</span>
            {interactiveCount > 0 && <span><strong>{interactiveCount}</strong> 个互动实验</span>}
            <span><strong>{countQuestions(subject.id)}</strong> 道带解析精选题</span>
            <span><strong>{grades.length}</strong> 个年级</span>
          </div>
        </div>
      </header>

      <section className="section">
        <div className="subject-practice-banner">
          <div>
            <span className="eyebrow" style={{ color: subject.color }}>
              课程练习
            </span>
            <h3>{subject.name}题库 · {countQuestions(subject.id)} 道题</h3>
            <p>先选一门课程，再练这门课程下面的题；也可以一次挑战整个学科的综合练习。</p>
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
            <Link to="/practice" className="btn ghost">
              按课程选择
            </Link>
          </div>
        </div>

        <div className="section-head course-table-head">
          <div>
            <h2>课程与实验</h2>
            <p>按年级筛选；同一知识点的互动演示与图文课程合并在一行，可分别打开。点「知识点」展开查看详细解释。</p>
          </div>
          <span className="course-table-count">{groups.length} 个知识主题</span>
        </div>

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
            正在查看 <strong>{GRADE_STAGE[activeGrade]}</strong> · {activeGrade} 的内容，
            共 {groups.length} 个知识主题（{demos.length} 节课程与实验）。
            <button type="button" onClick={() => chooseGrade('全部')}>查看全部</button>
          </p>
        )}

        {demos.length === 0 ? (
          <div className="empty-state">这个年级暂时没有课程，切换其他年级看看。</div>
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
                      onKnowledge={(point) => setKnowledgeDetail({ demo: group.primary, point })}
                      subject={subject}
                    />
                  )
                })}
              </tbody>
            </table>
          </div>
        )}
      </section>

      {knowledgeDetail && (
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
                to={`/s/${subject.id}/${knowledgeDetail.demo.id}`}
                className="btn primary small"
              >
                进入这节课程
              </Link>
              <button className="btn ghost small" type="button" onClick={() => setKnowledgeDetail(null)}>
                关闭
              </button>
            </div>
          </article>
        </div>
      )}
    </div>
  )
}

function CourseRow({ group, index, expanded, onToggle, onKnowledge, subject }) {
  const { demo, lesson, primary } = group
  const questionCount = questionsForDemo(primary.id).length
  const knowledge = primary.knowledge || []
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
            {lesson && <span className="course-type lesson">图文</span>}
          </div>
        </td>
        <td>
          <button type="button" className="course-knowledge-toggle" onClick={onToggle} aria-expanded={expanded}>
            {knowledge.length} 个
            <span>{expanded ? '收起' : '展开'}</span>
          </button>
        </td>
        <td>
          {questionCount > 0 ? (
            <Link to={`/practice/${subject.id}?demo=${primary.id}`} className="course-practice-link">
              {questionCount} 道 · 去练习
            </Link>
          ) : (
            <span className="course-muted">暂无专属题</span>
          )}
        </td>
        <td>
          <div className="course-actions">
            {demo && (
              <Link to={`/s/${subject.id}/${demo.id}`} className="btn primary small">
                玩互动
              </Link>
            )}
            {lesson && (
              <Link to={`/s/${subject.id}/${lesson.id}`} className="btn ghost small">
                {demo ? '读图文' : '开始学习'}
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
