import { useEffect, useMemo, useState } from 'react'

const TICK_MS = 100

function stepDuration(text) {
  const length = String(text || '').length
  return Math.min(9000, Math.max(3200, 1800 + length * 35))
}

function formatSeconds(ms) {
  return `${(Math.max(0, ms) / 1000).toFixed(1)}s`
}

// 图文课程的内嵌“微课放映”：自动逐条讲解知识点，配进度条、字幕、播放/暂停/重播。
export default function LessonDemo({ demo }) {
  const [active, setActive] = useState(0)
  const [playing, setPlaying] = useState(true)
  const [elapsed, setElapsed] = useState(0)
  const knowledge = useMemo(() => demo?.knowledge || [], [demo?.id])

  const lastIndex = Math.max(0, knowledge.length - 1)
  const safeActive = Math.min(active, lastIndex)
  const current = knowledge[safeActive]
  const duration = current ? stepDuration(current.text) : 4000

  // 每 100ms 推进当前知识点的播放时间。
  useEffect(() => {
    if (!playing || !knowledge.length) return undefined
    const timer = setInterval(() => {
      setElapsed((prev) => prev + TICK_MS)
    }, TICK_MS)
    return () => clearInterval(timer)
  }, [playing, active, knowledge.length])

  // 当前知识点播放完毕后自动切到下一条；全部播放完自动暂停在末尾。
  useEffect(() => {
    if (!playing || !current) return
    if (elapsed >= duration) {
      if (safeActive < lastIndex) {
        setActive(safeActive + 1)
        setElapsed(0)
      } else {
        setPlaying(false)
        setElapsed(duration)
      }
    }
  }, [elapsed, playing, current, duration, safeActive, lastIndex])

  if (!demo || knowledge.length === 0) {
    return <div className="empty-state">这节课程的知识点正在整理中。</div>
  }

  const progressInStep = Math.min(1, elapsed / duration)
  const overallPercent = ((safeActive + progressInStep) / knowledge.length) * 100
  const finished = !playing && safeActive === lastIndex && elapsed >= duration

  function goTo(index, autoPlay = true) {
    const next = Math.max(0, Math.min(lastIndex, index))
    setActive(next)
    setElapsed(0)
    setPlaying(autoPlay)
  }

  function togglePlay() {
    if (finished) {
      goTo(0, true)
      return
    }
    setPlaying((value) => !value)
  }

  function replay() {
    goTo(0, true)
  }

  function prevStep() {
    if (safeActive === 0) {
      setElapsed(0)
      return
    }
    goTo(safeActive - 1, playing || finished)
  }

  function nextStep() {
    if (safeActive >= lastIndex) {
      setPlaying(false)
      setElapsed(duration)
      return
    }
    goTo(safeActive + 1, true)
  }

  const prevPoint = safeActive > 0 ? knowledge[safeActive - 1] : null
  const nextPoint = safeActive < lastIndex ? knowledge[safeActive + 1] : null

  return (
    <div className="lesson-lab micro-lesson">
      <header className="lesson-lab-head">
        <span className="lesson-lab-badge">微课放映</span>
        <div>
          <h2>{demo.title}</h2>
          <p>{demo.tagline}</p>
        </div>
      </header>

      <section className={`micro-film${playing ? ' is-playing' : ' is-paused'}`} aria-label="微课放映播放器">
        <div className="micro-film-screen">
          <div className="micro-film-bg" aria-hidden="true">
            <span className="micro-bubble bubble-1" />
            <span className="micro-bubble bubble-2" />
            <span className="micro-bubble bubble-3" />
            <span className="micro-bubble bubble-4" />
            <span className="micro-bubble bubble-5" />
            <span className="micro-grain grain-1" />
            <span className="micro-grain grain-2" />
          </div>

          <div className="micro-film-top">
            <span className="micro-film-scene">
              场景 {String(safeActive + 1).padStart(2, '0')} / {String(knowledge.length).padStart(2, '0')}
            </span>
            <span className={`micro-film-status${playing ? ' live' : ''}`}>
              {finished ? '播放完毕' : playing ? '自动播放中' : '已暂停'}
            </span>
          </div>

          <div className="micro-film-stage" key={`${safeActive}-${demo.id}`}>
            <div className="micro-film-prev">
              {prevPoint ? (
                <>
                  <span>回顾</span>
                  <strong>{prevPoint.term}</strong>
                </>
              ) : (
                <span className="micro-film-placeholder">微课开始</span>
              )}
            </div>
            <div className="micro-film-now" aria-live="polite">
              <span className="micro-film-index">知识点 {safeActive + 1}</span>
              <h3>{current.term}</h3>
              <p className="micro-film-narration">{current.text}</p>
            </div>
            <div className="micro-film-next">
              {nextPoint ? (
                <>
                  <span>下一幕</span>
                  <strong>{nextPoint.term}</strong>
                </>
              ) : (
                <span className="micro-film-placeholder">即将结束</span>
              )}
            </div>
          </div>

          <div className="micro-film-subtitle" aria-live="polite">
            <span className="micro-film-subtitle-tag">字幕</span>
            <span>{current.term}：{current.text}</span>
          </div>

          <div className="micro-film-timeline">
            <div className="micro-film-timeline-track" aria-hidden="true">
              <span style={{ width: `${overallPercent}%` }} />
              {knowledge.map((k, index) => (
                <i
                  key={k.term}
                  className={`micro-film-mark${index < safeActive ? ' done' : index === safeActive ? ' current' : ''}`}
                  style={{ left: `${((index + 1) / knowledge.length) * 100}%` }}
                />
              ))}
            </div>
            <div className="micro-film-step-track" aria-hidden="true">
              <span style={{ width: `${progressInStep * 100}%` }} />
            </div>
          </div>
        </div>

        <div className="micro-film-controls">
          <div className="micro-film-controls-left">
            <button type="button" className="micro-btn" onClick={prevStep} aria-label="上一条知识点">
              ⏮ 上一条
            </button>
            <button
              type="button"
              className="micro-btn primary"
              onClick={togglePlay}
              aria-label={playing ? '暂停播放' : '继续播放'}
            >
              {playing ? '⏸ 暂停' : finished ? '↻ 重新播放' : '▶ 播放'}
            </button>
            <button type="button" className="micro-btn" onClick={nextStep} aria-label="下一条知识点">
              下一条 ⏭
            </button>
            <button type="button" className="micro-btn" onClick={replay} aria-label="从头重播">
              ↺ 重播
            </button>
          </div>
          <div className="micro-film-controls-right">
            <span>
              第 {safeActive + 1} / {knowledge.length} 条 · {formatSeconds(elapsed)} / {formatSeconds(duration)}
            </span>
          </div>
        </div>
      </section>

      <div className="lesson-node-map" role="tablist" aria-label="课程知识点">
        {knowledge.map((k, index) => (
          <button
            key={k.term}
            type="button"
            role="tab"
            aria-selected={index === safeActive}
            className={`lesson-node${index === safeActive ? ' active' : ''}${index < safeActive ? ' watched' : ''}`}
            onClick={() => goTo(index, true)}
          >
            <span className="lesson-node-index">{String(index + 1).padStart(2, '0')}</span>
            <strong>{k.term}</strong>
            <span className="lesson-node-more">
              {index === safeActive ? (playing ? '播放中' : '已选中') : index < safeActive ? '已播放' : '点击播放'}
            </span>
          </button>
        ))}
      </div>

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
