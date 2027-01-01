import { useMemo } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import { useAuth } from '../auth/AuthContext.jsx'
import { GRADE_ORDER, GRADE_STAGE } from '../data/grades.js'
import {
  EXAM_TYPES,
  getExamSubjects,
  getExamPapers,
  countPapersForGrade,
} from '../data/exams.js'

function defaultGrade(userGrade, urlGrade) {
  if (urlGrade && GRADE_ORDER.includes(urlGrade)) return urlGrade
  if (userGrade && GRADE_ORDER.includes(userGrade)) return userGrade
  return '八年级'
}

export default function Exams() {
  const { user } = useAuth()
  const [searchParams, setSearchParams] = useSearchParams()
  const lockedGrade = user?.grade && GRADE_ORDER.includes(user.grade) ? user.grade : ''
  const selectedGrade = lockedGrade || defaultGrade(user?.grade, searchParams.get('grade'))
  const examGrades = useMemo(
    () => GRADE_ORDER.filter((grade) => getExamSubjects(grade).length > 0),
    [],
  )
  const gradeSubjects = useMemo(() => getExamSubjects(selectedGrade), [selectedGrade])
  const urlSubject = searchParams.get('subject')
  const activeSubject =
    gradeSubjects.find((s) => s.id === urlSubject) || gradeSubjects[0] || null
  const papers = useMemo(
    () => (activeSubject ? getExamPapers(activeSubject.id, selectedGrade) : []),
    [activeSubject?.id, selectedGrade],
  )
  const totalPapers = useMemo(() => countPapersForGrade(selectedGrade), [selectedGrade])

  function updateQuery(nextGrade, nextSubject) {
    const params = {}
    if (nextGrade && nextGrade !== '全部') params.grade = nextGrade
    if (nextSubject) params.subject = nextSubject
    setSearchParams(params, { replace: true })
  }

  function chooseGrade(grade) {
    if (lockedGrade) return
    const subjects = getExamSubjects(grade)
    const subjectId = subjects[0]?.id || ''
    updateQuery(grade, subjectId)
  }

  function chooseSubject(subjectId) {
    updateQuery(selectedGrade, subjectId)
  }

  const unitPapers = papers.filter((p) => p.type === 'unit')
  const stagePapers = papers.filter((p) => p.type !== 'unit')

  return (
    <div className="page exams-page">
      <nav className="breadcrumb">
        <Link to="/">首页</Link>
        <span>/</span>
        <span>试卷中心</span>
      </nav>

      <header className="exams-hero">
        <div>
          <span className="eyebrow">试卷中心</span>
          <h1>
            按单元、期中、期末组卷，
            <br />
            还有更过瘾的<span className="grad-text">增强卷</span>。
          </h1>
          <p>
            试卷只使用你所选年级该学科的题目：单元卷、期中卷、期末卷都是 20 题 100 分整卷，跟着课程进度整套检测；增强卷是 30 题 150 分整卷，题量更大、综合题更多。
            提交后立刻出分，并逐题给出答案与解析。
            {user ? ' 完成试卷会自动保存到你的练习记录。' : ' 登录后可以保存成绩、刷新最高分并积累奖励。'}
          </p>
          <div className="hero-actions">
            {activeSubject && (
              <Link
                to={`/exams/${activeSubject.id}/${papers[0]?.id || 'final'}?grade=${encodeURIComponent(selectedGrade)}`}
                className="btn primary"
              >
                从{selectedGrade}{activeSubject.name}开始考
              </Link>
            )}
            <Link to="/practice" className="btn ghost">
              回到随堂练习
            </Link>
            <Link to="/game" className="btn ghost">
              去玩知识闯关
            </Link>
          </div>
        </div>
        <div className="exams-hero-stats">
          <div>
            <strong>{examGrades.length}</strong>
            <span>个年级有试卷</span>
          </div>
          <div>
            <strong>{gradeSubjects.length}</strong>
            <span>门{selectedGrade}学科</span>
          </div>
          <div>
            <strong>{totalPapers}</strong>
            <span>份{selectedGrade}试卷</span>
          </div>
          <div>
            <strong>{papers.length}</strong>
            <span>份当前学科试卷</span>
          </div>
        </div>
      </header>

      <section className="section">
        <div className="section-head">
          <div>
            <h2>选择年级</h2>
            <p>
              {lockedGrade
                ? `已按你的年级（${lockedGrade}）锁定，只能查看和作答${lockedGrade}的试卷。`
                : '先选年级，再选学科；每个年级只显示该年级真实存在的学科与课程题目。'}
            </p>
          </div>
          <span className="course-table-count">
            {selectedGrade}（{GRADE_STAGE[selectedGrade]}）
          </span>
        </div>

        {lockedGrade ? (
          <div className="grade-lock-bar">
            <span className="grade-lock-icon" aria-hidden="true">
              🔒
            </span>
            <span>
              已锁定为 <strong>{lockedGrade}</strong>；可以在右上角「更多」里修改我的年级。
            </span>
          </div>
        ) : (
          <div className="grade-tabs" role="tablist" aria-label="选择试卷年级">
            {examGrades.map((grade) => (
              <button
                key={grade}
                type="button"
                role="tab"
                aria-selected={selectedGrade === grade}
                className={`grade-tab${selectedGrade === grade ? ' active' : ''}`}
                onClick={() => chooseGrade(grade)}
              >
                {grade}
                <span>{countPapersForGrade(grade)}</span>
              </button>
            ))}
          </div>
        )}

        {gradeSubjects.length > 0 ? (
          <div className="course-practice-tabs exams-subject-tabs" role="tablist" aria-label="选择试卷学科">
            {gradeSubjects.map((subject) => (
              <button
                key={subject.id}
                type="button"
                role="tab"
                aria-selected={activeSubject?.id === subject.id}
                className={`course-practice-tab${activeSubject?.id === subject.id ? ' active' : ''}`}
                style={{ '--tab-color': subject.color, '--tab-soft': subject.soft }}
                onClick={() => chooseSubject(subject.id)}
              >
                {subject.icon} {subject.name}
              </button>
            ))}
          </div>
        ) : (
          <div className="empty-state">
            {selectedGrade}暂时没有可用试卷，换一个年级看看。
          </div>
        )}
      </section>

      {activeSubject && papers.length > 0 && (
        <>
          <section className="section exam-type-legend">
            <div className="exam-type-grid">
              {EXAM_TYPES.map((type) => (
                <div key={type.id} className={`exam-type-card type-${type.id}`}>
                  <span className="exam-type-icon" aria-hidden="true">
                    {type.icon}
                  </span>
                  <div>
                    <strong>{type.label}</strong>
                    <p>{type.desc}</p>
                  </div>
                </div>
              ))}
            </div>
          </section>

          {unitPapers.length > 0 && (
            <section className="section">
              <div className="section-head">
                <div>
                  <h2>📘 单元检测卷</h2>
                  <p>
                    按教材单元划分，{selectedGrade}
                    {activeSubject.name}共 {unitPapers.length} 个单元卷；每份都是 20 题 100 分整卷，只覆盖对应单元的知识点。
                  </p>
                </div>
                <span className="course-table-count">{unitPapers.length} 份</span>
              </div>
              <div className="exam-paper-grid">
                {unitPapers.map((paper) => (
                  <ExamPaperCard
                    key={paper.id}
                    paper={paper}
                    subject={activeSubject}
                    grade={selectedGrade}
                  />
                ))}
              </div>
            </section>
          )}

          <section className="section">
            <div className="section-head">
              <div>
                <h2>📗 期中 · 期末 · 增强卷</h2>
                <p>期中、期末为 20 题 100 分整卷；增强卷为 30 题 150 分整卷，适合想再拔高一步的同学。</p>
              </div>
              <span className="course-table-count">{stagePapers.length} 份</span>
            </div>
            <div className="exam-paper-grid exam-paper-grid-stage">
              {stagePapers.map((paper) => (
                <ExamPaperCard
                  key={paper.id}
                  paper={paper}
                  subject={activeSubject}
                  grade={selectedGrade}
                />
              ))}
            </div>
          </section>
        </>
      )}

      <section className="section">
        <div className="section-head">
          <h2>怎么用试卷中心</h2>
        </div>
        <div className="practice-howto">
          <div>
            <strong>1. 选年级与学科</strong>
            <p>有年级的账号会自动锁定自己的年级；未设置年级可以自由切换年级查看。</p>
          </div>
          <div>
            <strong>2. 选一份试卷</strong>
            <p>单元卷适合学完一单元马上检测；期中、期末卷用于阶段复习；增强卷用来挑战高分。</p>
          </div>
          <div>
            <strong>3. 作答并提交</strong>
            <p>答题过程中可以标记不确定的题，答完提交后立刻出分，并逐题展示正确答案与解析。</p>
          </div>
          <div>
            <strong>4. 回看与再练</strong>
            <p>登录账号的成绩会保存到练习记录，错题可以只重做错题，或者回到对应课程再看一遍。</p>
          </div>
        </div>
      </section>
    </div>
  )
}

function ExamPaperCard({ paper, subject, grade }) {
  return (
    <article
      className={`exam-paper-card${paper.enhanced ? ' enhanced' : ''}`}
      style={{ '--subject-color': subject.color, '--subject-soft': subject.soft }}
    >
      <div className="exam-paper-top">
        <span className={`exam-paper-badge type-${paper.type}`}>{paper.typeLabel}</span>
        {paper.unitLabel && <span className="exam-paper-unit">{paper.unitLabel}</span>}
        <span className="exam-paper-badge">📄 {paper.questionCount} 题整卷</span>
        {paper.enhanced && <span className="exam-paper-hot">🔥 冲高分</span>}
      </div>
      <h3>{paper.name}</h3>
      <p>{paper.description}</p>
      <div className="exam-paper-meta">
        <span>
          <strong>{paper.questionCount}</strong> 题
        </span>
        <span>
          <strong>{paper.totalScore}</strong> 分
        </span>
        <span>
          建议 <strong>{paper.durationMin}</strong> 分钟
        </span>
      </div>
      <Link
        to={`/exams/${subject.id}/${paper.id}?grade=${encodeURIComponent(grade)}`}
        className={`btn small block${paper.enhanced ? ' primary' : ''}`}
      >
        开始答题 →
      </Link>
    </article>
  )
}
