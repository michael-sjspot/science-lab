import { useEffect, useRef, useState } from 'react'

export function useTicker(active, ms = 250) {
  const [, setTick] = useState(0)
  useEffect(() => {
    if (!active) return undefined
    const id = setInterval(() => setTick((t) => t + 1), ms)
    return () => clearInterval(id)
  }, [active, ms])
}

export function useCanvas(height, draw) {
  const wrapRef = useRef(null)
  const canvasRef = useRef(null)
  const drawRef = useRef(draw)
  drawRef.current = draw

  useEffect(() => {
    const canvas = canvasRef.current
    const wrap = wrapRef.current
    if (!canvas || !wrap) return

    let raf = 0
    let last = performance.now()
    let elapsed = 0

    const loop = (now) => {
      const dt = Math.min(0.05, Math.max(0, (now - last) / 1000))
      last = now
      elapsed += dt

      const rect = wrap.getBoundingClientRect()
      const w = Math.max(320, rect.width)
      const dpr = window.devicePixelRatio || 1
      if (canvas.width !== Math.round(w * dpr) || canvas.height !== Math.round(height * dpr)) {
        canvas.width = Math.round(w * dpr)
        canvas.height = Math.round(height * dpr)
        canvas.style.height = `${height}px`
      }

      const ctx = canvas.getContext('2d')
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
      ctx.clearRect(0, 0, w, height)
      drawRef.current({ ctx, w, h: height, dt, t: elapsed })
      raf = requestAnimationFrame(loop)
    }

    raf = requestAnimationFrame(loop)
    return () => cancelAnimationFrame(raf)
  }, [height])

  return { wrapRef, canvasRef }
}

export function background(ctx, w, h, step = 40) {
  ctx.fillStyle = '#0b1220'
  ctx.fillRect(0, 0, w, h)
  ctx.strokeStyle = 'rgba(148, 163, 184, 0.05)'
  ctx.lineWidth = 1
  for (let x = 0; x < w; x += step) {
    ctx.beginPath()
    ctx.moveTo(x, 0)
    ctx.lineTo(x, h)
    ctx.stroke()
  }
  for (let y = 0; y < h; y += step) {
    ctx.beginPath()
    ctx.moveTo(0, y)
    ctx.lineTo(w, y)
    ctx.stroke()
  }
}

export function label(ctx, text, x, y, options = {}) {
  const { color = 'rgba(226, 232, 240, 0.92)', size = 12, weight = 600, align = 'left', baseline = 'alphabetic' } = options
  ctx.fillStyle = color
  ctx.font = `${weight} ${size}px "Segoe UI", sans-serif`
  ctx.textAlign = align
  ctx.textBaseline = baseline
  ctx.fillText(text, x, y)
  ctx.textAlign = 'left'
  ctx.textBaseline = 'alphabetic'
}

export function arrow(ctx, x1, y1, x2, y2, color, width = 2) {
  const dx = x2 - x1
  const dy = y2 - y1
  const len = Math.hypot(dx, dy)
  if (len < 1) return
  const ux = dx / len
  const uy = dy / len
  ctx.strokeStyle = color
  ctx.fillStyle = color
  ctx.lineWidth = width
  ctx.beginPath()
  ctx.moveTo(x1, y1)
  ctx.lineTo(x2, y2)
  ctx.stroke()
  ctx.beginPath()
  ctx.moveTo(x2, y2)
  ctx.lineTo(x2 - ux * 9 - uy * 4.5, y2 - uy * 9 + ux * 4.5)
  ctx.lineTo(x2 - ux * 9 + uy * 4.5, y2 - uy * 9 - ux * 4.5)
  ctx.closePath()
  ctx.fill()
}

export function roundRect(ctx, x, y, w, h, r) {
  ctx.beginPath()
  ctx.roundRect(x, y, w, h, r)
}

export function DemoShell({ wrapRef, canvasRef, controls, readouts, note, className = '' }) {
  return (
    <div className={`demo-stage ${className}`.trim()}>
      <div className="canvas-wrap" ref={wrapRef}>
        <canvas ref={canvasRef} className="demo-canvas" />
      </div>
      <div className="controls">{controls}</div>
      <div className="readouts">
        {readouts.map((r) => (
          <div key={r.label} className="readout">
            <span>{r.label}</span>
            <strong style={r.color ? { color: r.color } : undefined}>{r.value}</strong>
          </div>
        ))}
      </div>
      {note && <p className="demo-footnote">{note}</p>}
    </div>
  )
}

export function Range({ label: text, value, display, min, max, step, onChange, unit = '' }) {
  return (
    <div className="control">
      <label>
        <span>{text}</span>
        <strong>{display ?? `${value}${unit}`}</strong>
      </label>
      <input
        type="range"
        min={min}
        max={max}
        step={step}
        value={value}
        onChange={(e) => onChange(Number(e.target.value))}
      />
    </div>
  )
}

export function Choice({ label: text, value, options, onChange }) {
  return (
    <div className="control">
      <label>
        <span>{text}</span>
        <strong>{options.find((o) => o.value === value)?.label}</strong>
      </label>
      <div className="segmented">
        {options.map((o) => (
          <button key={o.value} type="button" className={value === o.value ? 'active' : ''} onClick={() => onChange(o.value)}>
            {o.label}
          </button>
        ))}
      </div>
    </div>
  )
}

export function clamp(v, lo, hi) {
  return Math.min(hi, Math.max(lo, v))
}
