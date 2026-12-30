import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import LessonVideoScene from './LessonVideoScene.jsx'

const TICK_MS = 100
const MIN_SENTENCE_MS = 1500
const MAX_SENTENCE_MS = 6800
const TONE_PER_CHAR_MS = 215

function splitSentences(text) {
  const clean = String(text || '').replace(/\s+/g, ' ').trim()
  if (!clean) return ['']
  const chunks = []
  let buffer = ''
  for (const char of clean) {
    buffer += char
    if ('。！？；!?;'.includes(char)) {
      if (buffer.trim()) chunks.push(buffer.trim())
      buffer = ''
    }
  }
  if (buffer.trim()) chunks.push(buffer.trim())

  const sentences = []
  for (const chunk of chunks) {
    if (chunk.length <= 30) {
      sentences.push(chunk)
      continue
    }
    // 太长的句子按逗号/顿号/冒号拆成字幕行，每行尽量不超过 30 字。
    const pieces = chunk
      .split(/(?<=[，、：,])/)
      .map((part) => part.trim())
      .filter(Boolean)
    if (pieces.length <= 1) {
      sentences.push(chunk)
      continue
    }
    let merged = ''
    for (const piece of pieces) {
      if (merged && (merged + piece).length > 30) {
        sentences.push(merged)
        merged = piece
      } else {
        merged += piece
      }
    }
    if (merged.trim()) sentences.push(merged.trim())
  }
  return sentences.length ? sentences : [clean]
}

function sentenceDuration(text) {
  const spoken = text.replace(/[\s，。！？；、：,.!?;:'"“”‘’（）()《》]/g, '').length
  return Math.min(MAX_SENTENCE_MS, Math.max(MIN_SENTENCE_MS, 520 + spoken * TONE_PER_CHAR_MS))
}

function formatClock(ms) {
  const total = Math.max(0, Math.round(ms / 1000))
  const minutes = Math.floor(total / 60)
  const seconds = total % 60
  return `${minutes}:${String(seconds).padStart(2, '0')}`
}

function sceneKindLabel(kind) {
  if (kind === 'intro') return '课程导入'
  if (kind === 'outro') return '本课小结'
  return '知识讲解'
}

function getSynthesis() {
  if (typeof window === 'undefined') return null
  return 'speechSynthesis' in window ? window.speechSynthesis : null
}

function pickChineseVoice(synthesis) {
  if (!synthesis) return null
  try {
    const voices = synthesis.getVoices() || []
    return (
      voices.find((voice) => /^zh-CN/i.test(voice.lang)) ||
      voices.find((voice) => /^zh/i.test(voice.lang)) ||
      null
    )
  } catch {
    return null
  }
}

// 图文课程的“视频讲解”：分幕动态画面 + 逐句字幕 + 语音讲解，可播放、暂停、重播、拖动时间轴与全屏。
export default function LessonDemo({ demo }) {
  const [active, setActive] = useState(0)
  const [playing, setPlaying] = useState(true)
  const [elapsed, setElapsed] = useState(0)
  const [voiceOn, setVoiceOn] = useState(true)
  const [voiceEpoch, setVoiceEpoch] = useState(0)
  const [fullscreen, setFullscreen] = useState(false)
  const screenRef = useRef(null)
  const spokenRef = useRef('')
  const synthesis = getSynthesis()
  const voiceAvailable = !!synthesis

  const timeline = useMemo(() => {
    if (!demo) return []
    const raw = []
    raw.push({
      kind: 'intro',
      term: demo.title,
      text: demo.tagline || `这节课我们来学习《${demo.title}》。`,
    })
    for (const point of demo.knowledge || []) {
      raw.push({ kind: 'knowledge', term: point.term, text: point.text })
    }
    const tips = demo.tips || []
    raw.push({
      kind: 'outro',
      term: `${demo.title} · 小结`,
      text: tips.length
        ? `本课小结：${tips.join(' ')}`
        : `我们已经学完《${demo.title}》的主要内容，记得做几道练习题巩固一下。`,
    })
    return raw.map((scene, index) => {
      const sentences = splitSentences(scene.text).map((text) => ({
        text,
        duration: sentenceDuration(text),
      }))
      const duration = sentences.reduce((sum, sentence) => sum + sentence.duration, 0)
      return { ...scene, id: `${demo.id}-scene-${index}`, sentences, duration }
    })
  }, [demo?.id])

  const totalScenes = timeline.length
  const lastIndex = Math.max(0, totalScenes - 1)
  const safeActive = Math.min(active, lastIndex)
  const current = timeline[safeActive]
  const duration = current?.duration || 4000
  const totalDuration = useMemo(
    () => timeline.reduce((sum, scene) => sum + scene.duration, 0),
    [timeline],
  )

  // 每 100ms 推进当前幕的播放时间。
  useEffect(() => {
    if (!playing || !current) return undefined
    const timer = setInterval(() => setElapsed((prev) => prev + TICK_MS), TICK_MS)
    return () => clearInterval(timer)
  }, [playing, safeActive, current])

  // 当前幕播完自动切到下一幕；整节课播完后停在最后一幕。
  useEffect(() => {
    if (!playing || !current) return
    if (elapsed >= current.duration) {
      if (safeActive < lastIndex) {
        setActive(safeActive + 1)
        setElapsed(0)
      } else {
        setPlaying(false)
        setElapsed(current.duration)
      }
    }
  }, [elapsed, playing, current, safeActive, lastIndex])

  const sentenceInfo = useMemo(() => {
    if (!current) return { index: 0, sentence: '' }
    let cursor = 0
    for (let i = 0; i < current.sentences.length; i += 1) {
      const item = current.sentences[i]
      if (elapsed < cursor + item.duration || i === current.sentences.length - 1) {
        return { index: i, sentence: item.text }
      }
      cursor += item.duration
    }
    return { index: 0, sentence: current.sentences[0]?.text || '' }
  }, [current, elapsed])

  const speakKey = current ? `${current.id}|${sentenceInfo.index}` : ''

  // 语音讲解：按字幕逐句朗读；暂停/继续时同步暂停/恢复朗读。
  useEffect(() => {
    if (!synthesis) return
    if (!voiceOn) {
      try {
        synthesis.cancel()
      } catch {
        /* 忽略 */
      }
      spokenRef.current = ''
      return
    }
    if (!playing) {
      try {
        if (synthesis.speaking) synthesis.pause()
      } catch {
        /* 忽略 */
      }
      return
    }
    try {
      if (synthesis.paused) synthesis.resume()
    } catch {
      /* 忽略 */
    }
    if (!sentenceInfo.sentence) return
    if (spokenRef.current === speakKey) return
    try {
      synthesis.cancel()
      const utterance = new SpeechSynthesisUtterance(sentenceInfo.sentence)
      utterance.lang = 'zh-CN'
      utterance.rate = 1.05
      utterance.pitch = 1.02
      const voice = pickChineseVoice(synthesis)
      if (voice) utterance.voice = voice
      spokenRef.current = speakKey
      synthesis.speak(utterance)
    } catch {
      /* 浏览器不支持或朗读被拦截时静默降级为字幕 */
    }
  }, [speakKey, sentenceInfo.sentence, voiceOn, playing, synthesis, voiceEpoch])

  // 离开页面时停止朗读。
  useEffect(
    () => () => {
      try {
        synthesis?.cancel()
      } catch {
        /* 忽略 */
      }
    },
    [synthesis],
  )

  // 全屏状态同步。
  useEffect(() => {
    const onChange = () => setFullscreen(!!document.fullscreenElement)
    document.addEventListener('fullscreenchange', onChange)
    return () => document.removeEventListener('fullscreenchange', onChange)
  }, [])

  const refreshVoices = useCallback(() => {
    try {
      synthesis?.getVoices()
    } catch {
      /* 忽略 */
    }
  }, [synthesis])

  useEffect(() => {
    refreshVoices()
  }, [refreshVoices])

  if (!demo || !timeline.length) {
    return <div className="empty-state">这节课程的视频讲解正在整理中。</div>
  }

  const finished = !playing && safeActive === lastIndex && elapsed >= duration
  const overallMs = Math.min(
    totalDuration,
    timeline.slice(0, safeActive).reduce((sum, scene) => sum + scene.duration, 0) + Math.min(elapsed, duration),
  )
  const overallPercent = totalDuration ? (overallMs / totalDuration) * 100 : 0
  const sentenceCount = current.sentences.length
  const stepStart = current.sentences
    .slice(0, sentenceInfo.index)
    .reduce((sum, sentence) => sum + sentence.duration, 0)
  const stepPercent = duration ? Math.min(100, (elapsed / duration) * 100) : 0

  function resetVoice() {
    try {
      synthesis?.cancel()
    } catch {
      /* 忽略 */
    }
    spokenRef.current = ''
    setVoiceEpoch((value) => value + 1)
  }

  function goTo(index, autoPlay = true) {
    const next = Math.max(0, Math.min(lastIndex, index))
    resetVoice()
    setActive(next)
    setElapsed(0)
    setPlaying(autoPlay)
  }

  function togglePlay() {
    if (finished) {
      goTo(0, true)
      return
    }
    if (!playing) {
      try {
        if (synthesis?.paused) synthesis.resume()
      } catch {
        /* 忽略 */
      }
    }
    setPlaying((value) => !value)
  }

  function replay() {
    goTo(0, true)
  }

  function prevScene() {
    if (safeActive === 0) {
      setElapsed(0)
      resetVoice()
      return
    }
    goTo(safeActive - 1, playing || finished)
  }

  function nextScene() {
    if (safeActive >= lastIndex) {
      setPlaying(false)
      setElapsed(duration)
      return
    }
    goTo(safeActive + 1, true)
  }

  function toggleVoice() {
    if (voiceOn) resetVoice()
    setVoiceOn((value) => !value)
  }

  function seekByRatio(ratio) {
    const clamped = Math.max(0, Math.min(1, ratio))
    let targetMs = clamped * totalDuration
    let index = 0
    while (index < lastIndex && targetMs >= timeline[index].duration) {
      targetMs -= timeline[index].duration
      index += 1
    }
    const nextElapsed = Math.min(timeline[index].duration, targetMs)
    resetVoice()
    setActive(index)
    setElapsed(nextElapsed)
    if (clamped >= 1) setPlaying(false)
  }

  function onTimelineClick(event) {
    const rect = event.currentTarget.getBoundingClientRect()
    if (!rect.width) return
    seekByRatio((event.clientX - rect.left) / rect.width)
  }

  async function toggleFullscreen() {
    try {
      if (document.fullscreenElement) await document.exitFullscreen()
      else await screenRef.current?.requestFullscreen?.()
    } catch {
      /* 浏览器不支持全屏时忽略 */
    }
  }

  return (
    <div className="lesson-lab micro-lesson video-lesson">
      <header className="lesson-lab-head">
        <span className="lesson-lab-badge video-badge">🎬 视频讲解</span>
        <div>
          <h2>{demo.title}</h2>
          <p>{demo.tagline}</p>
        </div>
      </header>

      <section
        ref={screenRef}
        className={`video-player${playing ? ' is-playing' : ' is-paused'}${fullscreen ? ' is-fullscreen' : ''}`}
        aria-label="视频讲解播放器"
      >
        <div className="video-screen">
          <div className="video-screen-stage" key={current.id}>
            <LessonVideoScene
              subjectId={demo.subjectId}
              sceneIndex={safeActive}
              sceneKind={current.kind}
              term={current.term}
              playing={playing}
            />
          </div>

          <div className="video-screen-top">
            <span className="video-scene-counter">
              第 {String(safeActive + 1).padStart(2, '0')} 幕 / 共 {String(totalScenes).padStart(2, '0')} 幕 ·{' '}
              {sceneKindLabel(current.kind)}
            </span>
            <span className={`video-status${playing ? ' live' : ''}`}>
              {finished ? '播放完毕' : playing ? (voiceOn && voiceAvailable ? '视频讲解中 · 语音' : '视频讲解中') : '已暂停'}
            </span>
          </div>

          <div className="video-sentence-chip" key={`${current.id}-${sentenceInfo.index}`}>
            <span>字幕 {sentenceInfo.index + 1}/{sentenceCount}</span>
            <strong>{current.term}</strong>
          </div>

          <div className="video-subtitle" aria-live="polite">
            <span className="video-subtitle-tag">讲解</span>
            <p>{sentenceInfo.sentence}</p>
          </div>

          <div className="video-timeline" role="slider" aria-label="视频播放进度" aria-valuemin={0} aria-valuemax={100} aria-valuenow={Math.round(overallPercent)} tabIndex={0} onClick={onTimelineClick} onKeyDown={(event) => {
            if (event.key === 'ArrowRight') seekByRatio(Math.min(1, overallMs / totalDuration + 0.05))
            if (event.key === 'ArrowLeft') seekByRatio(Math.max(0, overallMs / totalDuration - 0.05))
          }}>
            <div className="video-timeline-track" aria-hidden="true">
              <span style={{ width: `${overallPercent}%` }} />
              {timeline.map((scene, index) => (
                <i
                  key={scene.id}
                  className={`video-timeline-mark${index < safeActive ? ' done' : index === safeActive ? ' current' : ''}`}
                  style={{
                    left: `${
                      (timeline.slice(0, index).reduce((sum, item) => sum + item.duration, 0) / totalDuration) * 100
                    }%`,
                  }}
                />
              ))}
            </div>
            <div className="video-step-track" aria-hidden="true">
              <span style={{ width: `${stepPercent}%` }} />
            </div>
          </div>
        </div>

        <div className="video-controls">
          <div className="video-controls-left">
            <button type="button" className="video-btn" onClick={prevScene} aria-label="上一幕">
              ⏮ 上一幕
            </button>
            <button
              type="button"
              className="video-btn primary"
              onClick={togglePlay}
              aria-label={playing ? '暂停播放' : finished ? '重新播放' : '继续播放'}
            >
              {playing ? '⏸ 暂停' : finished ? '↻ 重新播放' : '▶ 播放'}
            </button>
            <button type="button" className="video-btn" onClick={nextScene} aria-label="下一幕">
              下一幕 ⏭
            </button>
            <button type="button" className="video-btn" onClick={replay} aria-label="从头重播">
              ↺ 重播
            </button>
          </div>
          <div className="video-controls-right">
            <button
              type="button"
              className={`video-btn video-voice-btn${voiceOn && voiceAvailable ? ' active' : ''}`}
              onClick={toggleVoice}
              disabled={!voiceAvailable}
              title={voiceAvailable ? '使用浏览器语音朗读字幕讲解' : '当前浏览器不支持语音朗读，可看字幕学习'}
              aria-pressed={voiceOn && voiceAvailable}
            >
              {voiceOn && voiceAvailable ? '🔊 语音讲解：开' : '🔇 语音讲解：关'}
            </button>
            {typeof document !== 'undefined' && document.fullscreenEnabled && (
              <button type="button" className="video-btn" onClick={toggleFullscreen} aria-label="切换全屏">
                {fullscreen ? '⛶ 退出全屏' : '⛶ 全屏'}
              </button>
            )}
            <span className="video-clock">
              {formatClock(overallMs)} / {formatClock(totalDuration)}
            </span>
          </div>
        </div>
        <div className="video-step-caption">
          第 {sentenceInfo.index + 1}/{sentenceCount} 句 · 本幕已播放 {formatClock(elapsed)} / {formatClock(duration)}
          {stepStart > 0 ? ` · 已讲 ${formatClock(stepStart)}` : ''}
        </div>
      </section>

      <div className="lesson-node-map" role="tablist" aria-label="视频讲解分幕">
        {timeline.map((scene, index) => (
          <button
            key={scene.id}
            type="button"
            role="tab"
            aria-selected={index === safeActive}
            className={`lesson-node video-scene-node${index === safeActive ? ' active' : ''}${
              index < safeActive ? ' watched' : ''
            }`}
            onClick={() => goTo(index, true)}
          >
            <span className="lesson-node-index">{String(index + 1).padStart(2, '0')}</span>
            <strong>{scene.term}</strong>
            <span className="lesson-node-more">
              {index === safeActive ? (playing ? '播放中' : '已选中') : index < safeActive ? '已播放' : `第 ${index + 1} 幕`}
            </span>
          </button>
        ))}
      </div>

      <section className="lesson-tips">
        <h3>看完视频后试一试</h3>
        <ul>
          {(demo.tips || []).map((tip) => (
            <li key={tip}>{tip}</li>
          ))}
        </ul>
      </section>
    </div>
  )
}
