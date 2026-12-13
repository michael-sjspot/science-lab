import { useEffect, useRef, useState } from 'react'

const H = 460
const TARGET_M = 70

export default function ProjectileDemo() {
  const wrapRef = useRef(null)
  const canvasRef = useRef(null)

  const [v0, setV0] = useState(20)
  const [angle, setAngle] = useState(45)
  const [g, setG] = useState(9.8)
  const [firing, setFiring] = useState(false)
  const [result, setResult] = useState(null)

  const params = useRef({ v0: 20, angle: 45, g: 9.8 })
  const anim = useRef({ active: false, t: 0, trail: [], landed: false })

  useEffect(() => {
    params.current = { v0, angle, g }
    anim.current = { active: false, t: 0, trail: [], landed: false }
    setResult(null)
    setFiring(false)
  }, [v0, angle, g])

  const rad = (angle * Math.PI) / 180
  const range = (v0 * v0 * Math.sin(2 * rad)) / g
  const maxHeight = (v0 * v0 * Math.sin(rad) ** 2) / (2 * g)
  const flight = (2 * v0 * Math.sin(rad)) / g

  const fire = () => {
    if (anim.current.active) return
    anim.current = { active: true, t: 0, trail: [], landed: false }
    setResult(null)
    setFiring(true)
  }

  const reset = () => {
    anim.current = { active: false, t: 0, trail: [], landed: false }
    setResult(null)
    setFiring(false)
  }

  useEffect(() => {
    const canvas = canvasRef.current
    const wrap = wrapRef.current
    if (!canvas || !wrap) return
    let raf = 0
    let last = performance.now()

    const loop = (now) => {
      const dt = Math.min(0.05, (now - last) / 1000)
      last = now

      const rect = wrap.getBoundingClientRect()
      const w = Math.max(320, rect.width)
      const dpr = window.devicePixelRatio || 1
      if (canvas.width !== Math.round(w * dpr) || canvas.height !== Math.round(H * dpr)) {
        canvas.width = Math.round(w * dpr)
        canvas.height = Math.round(H * dpr)
        canvas.style.height = `${H}px`
      }
      const ctx = canvas.getContext('2d')
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
      ctx.clearRect(0, 0, w, H)

      const p = params.current
      const a = anim.current
      const th = (p.angle * Math.PI) / 180
      const vx = p.v0 * Math.cos(th)
      const vy = p.v0 * Math.sin(th)
      const rangeTheory = (p.v0 * p.v0 * Math.sin(2 * th)) / p.g
      const worldW = Math.max(80, rangeTheory * 1.18, TARGET_M + 6)
      const originX = 62
      const groundY = H - 58
      const pxPerM = (w - 130) / worldW

      // 天空
      const sky = ctx.createLinearGradient(0, 0, 0, groundY)
      sky.addColorStop(0, '#0b1220')
      sky.addColorStop(1, '#111f38')
      ctx.fillStyle = sky
      ctx.fillRect(0, 0, w, H)

      // 网格
      ctx.strokeStyle = 'rgba(148, 163, 184, 0.06)'
      ctx.lineWidth = 1
      for (let x = 0; x < w; x += 40) {
        ctx.beginPath()
        ctx.moveTo(x, 0)
        ctx.lineTo(x, H)
        ctx.stroke()
      }

      // 地面
      ctx.fillStyle = 'rgba(15, 23, 42, 0.95)'
      ctx.fillRect(0, groundY, w, H - groundY)
      ctx.strokeStyle = 'rgba(56, 189, 248, 0.55)'
      ctx.lineWidth = 1.5
      ctx.beginPath()
      ctx.moveTo(0, groundY)
      ctx.lineTo(w, groundY)
      ctx.stroke()

      // 距离刻度
      ctx.fillStyle = 'rgba(148, 163, 184, 0.75)'
      ctx.font = '10.5px "Segoe UI", sans-serif'
      for (let m = 0; m <= worldW; m += 10) {
        const x = originX + m * pxPerM
        if (x > w - 4) break
        ctx.strokeStyle = 'rgba(148, 163, 184, 0.35)'
        ctx.lineWidth = 1
        ctx.beginPath()
        ctx.moveTo(x, groundY)
        ctx.lineTo(x, groundY + 7)
        ctx.stroke()
        ctx.fillText(`${m}m`, x - (m === 0 ? 0 : 8), groundY + 20)
      }

      // 靶子（70m 处地面靶环）
      if (TARGET_M < worldW + 4) {
        const tx = originX + TARGET_M * pxPerM
        const baseR = Math.max(7, 1.6 * pxPerM)
        const rings = [
          { r: baseR, c: 'rgba(248, 113, 113, 0.9)' },
          { r: baseR * 0.66, c: 'rgba(248, 250, 252, 0.92)' },
          { r: baseR * 0.34, c: 'rgba(248, 113, 113, 0.95)' },
        ]
        for (const ring of rings) {
          ctx.fillStyle = ring.c
          ctx.beginPath()
          ctx.ellipse(tx, groundY + 2, ring.r, ring.r * 0.28, 0, 0, Math.PI * 2)
          ctx.fill()
        }
        ctx.fillStyle = 'rgba(248, 113, 113, 0.85)'
        ctx.font = '11px "Segoe UI", sans-serif'
        ctx.textAlign = 'center'
        ctx.fillText('靶心', tx, groundY - 10)
        ctx.textAlign = 'left'
      }

      // 物理推进
      if (a.active) {
        a.t += dt * 0.75
        const x = vx * a.t
        const y = vy * a.t - 0.5 * p.g * a.t * a.t
        if (y <= 0 && a.t > 0.02) {
          const T = (2 * vy) / p.g
          const R = vx * T
          a.active = false
          a.landed = true
          a.t = T
          a.trail.push({ x: R, y: 0 })
          setResult({ range: R, error: R - TARGET_M })
          setFiring(false)
        } else {
          a.trail.push({ x, y })
        }
      }

      // 轨迹
      if (a.trail.length > 1) {
        ctx.strokeStyle = 'rgba(56, 189, 248, 0.75)'
        ctx.lineWidth = 2
        ctx.setLineDash([5, 5])
        ctx.beginPath()
        a.trail.forEach((pt, i) => {
          const px = originX + pt.x * pxPerM
          const py = groundY - pt.y * pxPerM
          if (i === 0) ctx.moveTo(px, py)
          else ctx.lineTo(px, py)
        })
        ctx.stroke()
        ctx.setLineDash([])
      }

      // 炮台
      ctx.save()
      ctx.translate(originX, groundY)
      ctx.rotate(-th)
      const tube = ctx.createLinearGradient(0, -5, 0, 5)
      tube.addColorStop(0, '#94a3b8')
      tube.addColorStop(0.5, '#475569')
      tube.addColorStop(1, '#1e293b')
      ctx.fillStyle = tube
      ctx.beginPath()
      ctx.roundRect(0, -5, 38, 10, 4)
      ctx.fill()
      ctx.restore()

      ctx.fillStyle = '#475569'
      ctx.beginPath()
      ctx.arc(originX, groundY, 12, Math.PI, 0)
      ctx.fill()
      ctx.fillStyle = '#64748b'
      ctx.beginPath()
      ctx.arc(originX, groundY, 6, Math.PI, 0)
      ctx.fill()

      // 炮弹
      let bx = null
      let by = null
      if (a.active) {
        bx = originX + vx * a.t * pxPerM
        by = groundY - (vy * a.t - 0.5 * p.g * a.t * a.t) * pxPerM
      }
      if (a.landed && a.trail.length) {
        const lastPt = a.trail[a.trail.length - 1]
        bx = originX + lastPt.x * pxPerM
        by = groundY
      }
      if (bx != null) {
        ctx.save()
        ctx.shadowColor = 'rgba(250, 204, 21, 0.9)'
        ctx.shadowBlur = 16
        ctx.fillStyle = '#facc15'
        ctx.beginPath()
        ctx.arc(bx, by, a.landed ? 5 : 7, 0, Math.PI * 2)
        ctx.fill()
        ctx.restore()
        ctx.strokeStyle = 'rgba(254, 249, 195, 0.9)'
        ctx.lineWidth = 1.5
        ctx.beginPath()
        ctx.arc(bx, by, a.landed ? 5 : 7, 0, Math.PI * 2)
        ctx.stroke()
      }

      // 理论数据
      ctx.fillStyle = 'rgba(226, 232, 240, 0.9)'
      ctx.font = '600 13px "Segoe UI", sans-serif'
      ctx.fillText(`理论射程 R = ${rangeTheory.toFixed(1)} m`, 18, 28)
      ctx.fillStyle = 'rgba(148, 163, 184, 0.9)'
      ctx.font = '12px "Segoe UI", sans-serif'
      ctx.fillText(`最大高度 H = ${((p.v0 * p.v0 * Math.sin(th) ** 2) / (2 * p.g)).toFixed(1)} m`, 18, 48)
      ctx.fillText(`飞行时间 T = ${((2 * p.v0 * Math.sin(th)) / p.g).toFixed(2)} s`, 18, 66)

      // 命中提示
      if (a.landed) {
        const lastPt = a.trail[a.trail.length - 1]
        const err = lastPt.x - TARGET_M
        const hit = Math.abs(err) < 1.5
        ctx.textAlign = 'right'
        ctx.fillStyle = hit ? '#4ade80' : '#fbbf24'
        ctx.font = '700 16px "Segoe UI", sans-serif'
        ctx.fillText(hit ? '命中靶心！' : err < 0 ? `落在靶心左侧 ${Math.abs(err).toFixed(1)} m` : `落在靶心右侧 ${err.toFixed(1)} m`, w - 18, 32)
        ctx.textAlign = 'left'
      }

      raf = requestAnimationFrame(loop)
    }

    raf = requestAnimationFrame(loop)
    return () => cancelAnimationFrame(raf)
  }, [])

  return (
    <div className="demo-stage">
      <div className="canvas-wrap" ref={wrapRef}>
        <canvas ref={canvasRef} className="demo-canvas" />
      </div>

      <div className="controls">
        <div className="control">
          <label>
            <span>初速度 v₀</span>
            <strong>{v0.toFixed(0)} m/s</strong>
          </label>
          <input type="range" min="5" max="30" step="1" value={v0} onChange={(e) => setV0(Number(e.target.value))} />
        </div>
        <div className="control">
          <label>
            <span>发射角 θ</span>
            <strong>{angle}°</strong>
          </label>
          <input type="range" min="10" max="80" step="1" value={angle} onChange={(e) => setAngle(Number(e.target.value))} />
        </div>
        <div className="control">
          <label>
            <span>重力 g</span>
            <strong>{g.toFixed(1)} m/s²</strong>
          </label>
          <input type="range" min="1.6" max="20" step="0.1" value={g} onChange={(e) => setG(Number(e.target.value))} />
        </div>
        <div className="control control-actions">
          <button className="btn primary small" onClick={fire} disabled={firing}>
            {firing ? '飞行中…' : '发射'}
          </button>
          <button className="btn ghost small" onClick={reset}>
            清除轨迹
          </button>
        </div>
      </div>

      <div className="readouts">
        <div className="readout">
          <span>理论射程 R</span>
          <strong>{range.toFixed(1)} m</strong>
        </div>
        <div className="readout">
          <span>最大高度 H</span>
          <strong>{maxHeight.toFixed(1)} m</strong>
        </div>
        <div className="readout">
          <span>飞行时间 T</span>
          <strong>{flight.toFixed(2)} s</strong>
        </div>
        <div className="readout">
          <span>实战落点</span>
          <strong>{result ? `${result.range.toFixed(1)} m` : '—'}</strong>
        </div>
      </div>

      <p className="demo-footnote">
        靶心固定在 70 m 处。试试 20 m/s 时哪个角度能命中；再把 g 调到 1.6（月球），同样的发射会飞多远？
      </p>
    </div>
  )
}
