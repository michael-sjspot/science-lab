import { useState } from 'react'

export default function LessonDemo({ demo }) {
  const [active, setActive] = useState(0)
  const knowledge = demo?.knowledge || []
  const current = knowledge[Math.min(active, knowledge.length - 1)]

  if (!demo || knowledge.length === 0) {
    return <div className="empty-state">这节课程的知识点正在整理中。</div>
  }

  return (
    <div className="lesson-lab">
      <header className="lesson-lab-head">
        <span className="lesson-lab-badge">课程实验</span>
        <div>
          <h2>{demo.title}</h2>
          <p>{demo.tagline}</p>
        </div>
      </header>

      <div className="lesson-node-map" role="tablist" aria-label="课程知识点">
        {knowledge.map((k, index) => (
          <button
            key={k.term}
            type="button"
            role="tab"
            aria-selected={index === active}
            className={`lesson-node${index === active ? ' active' : ''}`}
            onClick={() => setActive(index)}
          >
            <span className="lesson-node-index">{String(index + 1).padStart(2, '0')}</span>
            <strong>{k.term}</strong>
            <span className="lesson-node-more">点击展开</span>
          </button>
        ))}
      </div>

      <section className="lesson-detail-card" aria-live="polite">
        <span className="lesson-detail-label">知识点 {active + 1} / {knowledge.length}</span>
        <h3>{current.term}</h3>
        <p>{current.text}</p>
      </section>

      <section className="lesson-tips">
        <h3>学习提示</h3>
        <ul>
          {(demo.tips || []).map((tip) => (
            <li key={tip}>{tip}</li>
          ))}
        </ul>
      </section>
    </div>
  )
}
