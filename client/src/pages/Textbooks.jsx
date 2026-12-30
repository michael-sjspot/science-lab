import { useMemo } from 'react'
import { Link, useNavigate, useSearchParams } from 'react-router-dom'
import { useAuth } from '../auth/AuthContext.jsx'
import { GRADE_ORDER, GRADE_STAGE } from '../data/grades.js'
import { subjectsForGrade } from '../data/subjects.js'
import {
  TEXTBOOK_VERSIONS,
  TEXTBOOK_SUBJECTS,
  textbooksForGrade,
  saveTextbookVersion,
} from '../data/textbooks.js'

function defaultGrade(userGrade, urlGrade) {
  if (urlGrade && GRADE_ORDER.includes(urlGrade)) return urlGrade
  if (userGrade && GRADE_ORDER.includes(userGrade)) return userGrade
  return '六年级'
}

export default function Textbooks() {
  const { user } = useAuth()
  const navigate = useNavigate()
  const [searchParams, setSearchParams] = useSearchParams()
  const lockedGrade = user?.grade && GRADE_ORDER.includes(user.grade) ? user.grade : ''
  const grade = lockedGrade || defaultGrade(user?.grade, searchParams.get('grade'))
  const gradeBooks = useMemo(() => textbooksForGrade(grade), [grade])

  const subjectOptions = useMemo(() => {
    const ids = new Set(gradeBooks.map((book) => book.subjectId))
    return subjectsForGrade(grade).filter((subject) => ids.has(subject.id))
  }, [gradeBooks, grade])

  const requestedSubject = searchParams.get('subject') || ''
  const activeSubject = subjectOptions.some((s) => s.id === requestedSubject)
    ? requestedSubject
    : ''
  const requestedVersion = searchParams.get('version') || ''
  const versionPool = useMemo(
    () =>
      TEXTBOOK_VERSIONS.filter((version) =>
        gradeBooks.some(
          (book) =>
            book.versionId === version.id &&
            (!activeSubject || book.subjectId === activeSubject),
        ),
      ),
    [gradeBooks, activeSubject],
  )
  const allVersions = requestedVersion === 'all'
  const activeVersion = allVersions
    ? 'all'
    : versionPool.some((v) => v.id === requestedVersion)
      ? requestedVersion
      : versionPool.find((v) => v.id === 'renjiao')?.id || versionPool[0]?.id || ''

  const visibleBooks = useMemo(
    () =>
      gradeBooks.filter(
        (book) =>
          (!activeSubject || book.subjectId === activeSubject) &&
          (allVersions || book.versionId === activeVersion),
      ),
    [gradeBooks, activeSubject, allVersions, activeVersion],
  )

  const groupedBooks = useMemo(() => {
    const sections = []
    for (const subject of subjectOptions) {
      const books = visibleBooks.filter((book) => book.subjectId === subject.id)
      if (books.length) sections.push({ subject, books })
    }
    return sections
  }, [subjectOptions, visibleBooks])

  const textbookCountForGrade = gradeBooks.length
  const versionCountForGrade = new Set(gradeBooks.map((b) => b.versionId)).size

  function updateQuery(nextGrade, nextSubject, nextVersion) {
    const params = {}
    if (nextGrade) params.grade = nextGrade
    if (nextSubject) params.subject = nextSubject
    if (nextVersion) params.version = nextVersion
    setSearchParams(params, { replace: true })
  }

  function chooseGrade(nextGrade) {
    if (lockedGrade) return
    updateQuery(nextGrade, '', 'renjiao')
  }

  function chooseSubject(subjectId) {
    updateQuery(grade, subjectId, allVersions ? 'all' : activeVersion)
  }

  function chooseVersion(versionId) {
    updateQuery(grade, activeSubject, versionId)
  }

  function useThisTextbook(subjectId, versionId) {
    saveTextbookVersion(grade, subjectId, versionId)
    navigate(`/s/${subjectId}?grade=${encodeURIComponent(grade)}`)
  }

  return (
    <div className="page textbooks-page">
      <nav className="breadcrumb">
        <Link to="/">首页</Link>
        <span>/</span>
        <span>教材中心</span>
      </nav>

      <header className="textbooks-hero">
        <div>
          <span className="eyebrow">教材中心</span>
          <h1>
            选一本自己的教材，
            <br />
            按册次、单元<span className="grad-text">自学</span>。
          </h1>
          <p>
            这里汇总了 {TEXTBOOK_VERSIONS.length} 个常见教材版本，覆盖
            {TEXTBOOK_SUBJECTS.length} 门学科、小学到高中全部 {GRADE_ORDER.length} 个年级。
            每本教材都把对应年级与学科的课程按「册次 → 单元 → 课程」整理好，点开任意一课就能进入视频讲解、互动演示和随堂练习。
          </p>
          <div className="hero-actions">
            {groupedBooks[0]?.books[0] && (
              <Link
                to={`/s/${groupedBooks[0].subject.id}/${groupedBooks[0].books[0].volumes[0].units[0].lessons[0].id}?grade=${encodeURIComponent(grade)}`}
                className="btn primary"
              >
                从{groupedBooks[0].books[0].versionName}第一课开始
              </Link>
            )}
            <Link to="/exams" className="btn ghost">
              学完去试卷中心检测
            </Link>
            <Link to="/practice" className="btn ghost">
              去随堂练习
            </Link>
          </div>
        </div>
        <div className="textbooks-hero-stats">
          <div>
            <strong>{TEXTBOOK_VERSIONS.length}</strong>
            <span>个教材版本</span>
          </div>
          <div>
            <strong>{GRADE_ORDER.length}</strong>
            <span>个年级全覆盖</span>
          </div>
          <div>
            <strong>{TEXTBOOK_SUBJECTS.length}</strong>
            <span>门学科</span>
          </div>
          <div>
            <strong>{textbookCountForGrade}</strong>
            <span>套{grade}教材</span>
          </div>
        </div>
      </header>

      <section className="section">
        <div className="section-head">
          <div>
            <h2>选择年级</h2>
            <p>
              {lockedGrade
                ? `已按你的年级（${lockedGrade}）锁定，只显示${lockedGrade}的教材；可以在右上角「更多」里修改我的年级。`
                : '先选年级，再按学科和教材版本筛选；每个年级只显示该年级真实存在的学科教材。'}
            </p>
          </div>
          <span className="course-table-count">
            {grade}（{GRADE_STAGE[grade]}）· {textbookCountForGrade} 套教材 · {versionCountForGrade} 个版本
          </span>
        </div>

        {lockedGrade ? (
          <div className="grade-lock-bar">
            <span className="grade-lock-icon" aria-hidden="true">
              🔒
            </span>
            <span>
              已锁定为 <strong>{lockedGrade}</strong>，只显示{lockedGrade}的教材与课程。
            </span>
          </div>
        ) : (
          <div className="grade-tabs" role="tablist" aria-label="选择教材年级">
            {GRADE_ORDER.map((item) => {
              const count = textbooksForGrade(item).length
              return (
                <button
                  key={item}
                  type="button"
                  role="tab"
                  aria-selected={grade === item}
                  className={`grade-tab${grade === item ? ' active' : ''}`}
                  onClick={() => chooseGrade(item)}
                >
                  {item}
                  <span>{count}</span>
                </button>
              )
            })}
          </div>
        )}

        <div className="textbook-filter-row">
          <span className="textbook-filter-label">学科</span>
          <div className="textbook-chips" role="tablist" aria-label="筛选教材学科">
            <button
              type="button"
              role="tab"
              aria-selected={activeSubject === ''}
              className={`textbook-chip${activeSubject === '' ? ' active' : ''}`}
              onClick={() => chooseSubject('')}
            >
              全部学科
              <em>{textbookCountForGrade}</em>
            </button>
            {subjectOptions.map((subject) => (
              <button
                key={subject.id}
                type="button"
                role="tab"
                aria-selected={activeSubject === subject.id}
                className={`textbook-chip${activeSubject === subject.id ? ' active' : ''}`}
                style={{ '--chip-color': subject.color, '--chip-soft': subject.soft }}
                onClick={() => chooseSubject(subject.id)}
              >
                {subject.icon} {subject.name}
                <em>{gradeBooks.filter((b) => b.subjectId === subject.id).length}</em>
              </button>
            ))}
          </div>
        </div>

        <div className="textbook-filter-row">
          <span className="textbook-filter-label">教材版本</span>
          <div className="textbook-chips" role="tablist" aria-label="筛选教材版本">
            <button
              type="button"
              role="tab"
              aria-selected={allVersions}
              className={`textbook-chip${allVersions ? ' active' : ''}`}
              onClick={() => chooseVersion('all')}
            >
              全部版本
              <em>
                {gradeBooks.filter((b) => !activeSubject || b.subjectId === activeSubject).length}
              </em>
            </button>
            {versionPool.map((version) => (
              <button
                key={version.id}
                type="button"
                role="tab"
                aria-selected={!allVersions && activeVersion === version.id}
                className={`textbook-chip${!allVersions && activeVersion === version.id ? ' active' : ''}`}
                style={{ '--chip-color': version.color }}
                onClick={() => chooseVersion(version.id)}
                title={`${version.publisher} · ${version.intro}`}
              >
                {version.name}
              </button>
            ))}
          </div>
        </div>

        <div className="textbook-tip">
          <span aria-hidden="true">💡</span>
          <span>
            不同教材版本对同一套课程的单元编排不同；在学科页选择过的教材会自动记住。点击卡片里的「在学科页使用此教材」可以把当前教材设为默认，再从第一课开始自学。
          </span>
        </div>
      </section>

      {groupedBooks.length === 0 ? (
        <div className="empty-state">
          {grade}暂时没有符合筛选条件的教材，换一个学科或教材版本看看。
          <div style={{ marginTop: 14 }}>
            <button
              type="button"
              className="btn ghost small"
              onClick={() => updateQuery(grade, '', 'renjiao')}
            >
              重置筛选
            </button>
          </div>
        </div>
      ) : (
        groupedBooks.map(({ subject, books }) => (
          <section key={subject.id} className="section textbook-subject-section">
            <div className="section-head">
              <div>
                <h2>
                  {subject.icon} {grade}
                  {subject.name}教材
                </h2>
                <p>
                  {subject.intro} 当前显示 {books.length} 套教材
                  {activeSubject === '' ? `（${books.map((b) => b.versionName).join('、')}）` : ''}。
                </p>
              </div>
              <Link
                to={`/s/${subject.id}?grade=${encodeURIComponent(grade)}`}
                className="btn ghost small"
              >
                看{subject.name}课程表 →
              </Link>
            </div>
            <div className="textbook-grid">
              {books.map((book) => {
                const version = TEXTBOOK_VERSIONS.find((v) => v.id === book.versionId)
                const firstLesson = book.volumes[0]?.units[0]?.lessons[0]
                return (
                  <article
                    key={`${book.subjectId}-${book.versionId}`}
                    className="textbook-card"
                    style={{
                      '--subject-color': subject.color,
                      '--subject-soft': subject.soft,
                      '--textbook-color': version?.color || subject.color,
                    }}
                  >
                    <div className="textbook-card-top">
                      <span className="textbook-subject-chip">
                        {subject.icon} {subject.name}
                      </span>
                      <span className="textbook-grade-chip">{grade}</span>
                    </div>
                    <h3>
                      {book.versionName}
                      <span> · {grade}
                        {subject.name}
                      </span>
                    </h3>
                    <span className="textbook-publisher">{book.publisher}</span>
                    <p className="textbook-intro">{version?.intro}</p>
                    <div className="textbook-meta">
                      <span>
                        <strong>{book.volumes.length}</strong> 册
                      </span>
                      <span>
                        <strong>{book.unitCount}</strong> 单元
                      </span>
                      <span>
                        <strong>{book.lessonCount}</strong> 课
                      </span>
                    </div>
                    <details className="textbook-outline">
                      <summary>
                        查看教材目录（{book.volumes.map((v) => v.name).join(' / ')}）
                      </summary>
                      <div className="textbook-outline-body">
                        {book.volumes.map((volume) => (
                          <div key={volume.id} className="textbook-outline-volume">
                            <strong>{volume.name}</strong>
                            {volume.units.map((unit) => (
                              <div key={unit.id} className="textbook-outline-unit">
                                <span className="textbook-outline-unit-title">{unit.title}</span>
                                <div className="textbook-outline-lessons">
                                  {unit.lessons.map((lesson) => (
                                    <Link
                                      key={lesson.id}
                                      to={`/s/${subject.id}/${lesson.id}?grade=${encodeURIComponent(grade)}`}
                                    >
                                      {lesson.kind === 'lesson' ? '📖' : '🧪'} {lesson.title}
                                    </Link>
                                  ))}
                                </div>
                              </div>
                            ))}
                          </div>
                        ))}
                      </div>
                    </details>
                    <div className="textbook-actions">
                      {firstLesson && (
                        <Link
                          to={`/s/${subject.id}/${firstLesson.id}?grade=${encodeURIComponent(grade)}`}
                          className="btn primary small"
                        >
                          从第一课开始自学
                        </Link>
                      )}
                      <button
                        type="button"
                        className="btn ghost small"
                        onClick={() => useThisTextbook(subject.id, book.versionId)}
                      >
                        在学科页使用此教材
                      </button>
                    </div>
                  </article>
                )
              })}
            </div>
          </section>
        ))
      )}
    </div>
  )
}
