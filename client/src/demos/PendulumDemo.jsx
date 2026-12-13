import { useEffect, useRef, useState } from 'react'

const H = 500
const PX_PER_M = 120
const PIVOT_Y = 72

function line(ctx, x1, y1, x2, y2) {
  ctx.beginPath()
  ctx.moveTo(x1, y1)
  ctx.lineTo(x2, y2)
  ctx.stroke()
}

export default function PendulumDemo() {
  const wrapRef = useRef(null)
  const canvasRef = useRef(null)

  const [L, setL] = useState(1.2)
  const [g, setG] = useState(9.8)
  const [ang, setAng] = useState(30)
  const [damping, setDamping] = useState(false)
  const [running, setRunning] = useState(true)
  const [nonce, setNonce] = useState(0)

  const params = useRef({ L: 1.2, g: 9.8, damping: false, running: true })
  const sim = useRef({ theta: Math.PI / 6, omega: 0, t: 0, trail: [], E0: 1 })

  useEffect(() => {
    params.current = { L, g, damping, running }
  }, [L, g, damping, running])

  useEffect(() => {
    const theta = (ang * Math.PI) / 180
    sim.current = {
      theta,
      omega: 0,
      t: 0,
      trail: [],
      E0: Math.max(1e-6, g * L * (1 - Math.cos(theta))),
    }
  }, [ang, L, g, nonce])

  useEffect(() => {
    const canvas = canvasRef.current
    const wrap = wrapRef.current
    if (!canvas || !wrap) return
    let raf = 0
    let last = performance.now()

    const draw = (ctx, W) => {
      const p = params.current
      const s = sim.current
      const cx = W / 2
      const Lpx = p.L * PX_PER_M
      const bx = cx + Lpx * Math.sin(s.theta)
      const by = PIVOT_Y + Lpx * Math.cos(s.theta)

      ctx.fillStyle = '#0b1220'
      ctx.fillRect(0, 0, W, H)

      ctx.strokeStyle = 'rgba(148, 163, 184, 0.08)'
      ctx.lineWidth = 1
      for (let x = 0; x < W; x += 40) line(ctx, x, 0, x, H)
      for (let y = 0; y < H; y += 40) line(ctx, 0, y, W, y)

      // 竖直参考线
      ctx.strokeStyle = 'rgba(148, 163, 184, 0.35)'
      ctx.setLineDash([5, 6])
      line(ctx, cx, PIVOT_Y, cx, PIVOT_Y + Lpx + 26)
      ctx.setLineDash([])

      // 轨迹
      if (s.trail.length > 1) {
        ctx.strokeStyle = 'rgba(56, 189, 248, 0.28)'
        ctx.lineWidth = 1.5
        ctx.beginPath()
        ctx.moveTo(s.trail[0].x, s.trail[0].y)
        for (let i = 1; i < s.trail.length; i++) ctx.lineTo(s.trail[i].x, s.trail[i].y)
        ctx.stroke()
      }

      // 角度弧
      const r = 52
      ctx.strokeStyle = 'rgba(250, 204, 21, 0.7)'
      ctx.lineWidth = 1.5
      ctx.beginPath()
      ctx.arc(cx, PIVOT_Y, r, Math.PI / 2, Math.PI / 2 - s.theta, s.theta > 0)
      ctx.stroke()

      // 摆线
      ctx.strokeStyle = 'rgba(203, 213, 225, 0.85)'
      ctx.lineWidth = 2
      line(ctx, cx, PIVOT_Y, bx, by)

      // 支点
      ctx.fillStyle = '#64748b'
      ctx.beginPath()
      ctx.arc(cx, PIVOT_Y, 8, 0, Math.PI * 2)
      ctx.fill()
      ctx.fillStyle = '#94a3b8'
      ctx.beginPath()
      ctx.arc(cx, PIVOT_Y, 3, 0, Math.PI * 2)
      ctx.fill()

      // 摆球
      const grad = ctx.createRadialGradient(bx - 5, by - 6, 2, bx, by, 20)
      grad.addColorStop(0, '#bae6fd')
      grad.addColorStop(0.5, '#38bdf8')
      grad.addColorStop(1, '#0369a1')
      ctx.fillStyle = grad
      ctx.beginPath()
      ctx.arc(bx, by, 17, 0, Math.PI * 2)
      ctx.fill()
      ctx.strokeStyle = 'rgba(186, 230, 253, 0.6)'
      ctx.lineWidth = 1.5
      ctx.stroke()

      // 角度文字
      ctx.fillStyle = 'rgba(250, 204, 21, 0.9)'
      ctx.font = '12px "Segoe UI", sans-serif'
      ctx.fillText(`θ = ${(s.theta * 180 / Math.PI).toFixed(1)}°`, cx + 62, PIVOT_Y + 20)

      // 右上角数据
      const period = 2 * Math.PI * Math.sqrt(p.L / p.g)
      ctx.textAlign = 'right'
      ctx.fillStyle = '#e2e8f0'
      ctx.font = '600 14px "Segoe UI", sans-serif'
      ctx.fillText(`周期 T = ${period.toFixed(2)} s`, W - 18, 28)
      ctx.fillStyle = 'rgba(148, 163, 184, 0.9)'
      ctx.font = '12px "Segoe UI", sans-serif'
      ctx.fillText(`摆长 L = ${p.L.toFixed(2)} m`, W - 18, 50)
      ctx.fillText(`重力 g = ${p.g.toFixed(1)} m/s²`, W - 18, 68)
      ctx.fillText(`速度 v = ${Math.abs(p.L * s.omega).toFixed(2)} m/s`, W - 18, 86)
      ctx.textAlign = 'left'

      // 能量条
      const Ek = (0.5 * Math.pow(p.L * s.omega, 2)) / Math.max(s.E0, 1e-6)
      const Ep = (p.g * p.L * (1 - Math.cos(s.theta))) / Math.max(s.E0, 1e-6)
      const barW = 130
      const bx0 = 20
      const by0 = H - 58
      ctx.font = '11px "Segoe UI", sans-serif'
      ctx.fillStyle = 'rgba(148, 163, 184, 0.9)'
      ctx.fillText('能量', bx0, by0 - 10)

      ctx.fillStyle = 'rgba(148, 163, 184, 0.15)'
      ctx.fillRect(bx0, by0, barW, 8)
      ctx.fillRect(bx0, by0 + 22, barW, 8)

      ctx.fillStyle = '#38bdf8'
      ctx.fillRect(bx0, by0, barW * Math.min(1, Ek), 8)
      ctx.fillStyle = '#f59e0b'
      ctx.fillRect(bx0, by0 + 22, barW * Math.min(1, Ep), 8)

      ctx.fillStyle = 'rgba(148, 163, 184, 0.75)'
      ctx.fillText('动能', bx0 + barW + 8, by0 + 8)
      ctx.fillText('势能', bx0 + barW + 8, by0 + 30)

      if (!p.running) {
        ctx.fillStyle = 'rgba(226, 232, 240, 0.75)'
        ctx.font = '600 13px "Segoe UI", sans-serif'
        ctx.fillText('已暂停', W / 2 - 22, H - 20)
      }
    }

    const loop = (now) => {
      const dtFrame = Math.min(0.05, (now - last) / 1000)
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
      const s = sim.current
      if (p.running) {
        const steps = 8
        const dt = dtFrame / steps
        for (let i = 0; i < steps; i++) {
          const alpha = -(p.g / p.L) * Math.sin(s.theta) - (p.damping ? 0.6 : 0) * s.omega
          s.omega += alpha * dt
          s.theta += s.omega * dt
        }
        s.t += dtFrame
        const cx = w / 2
        const Lpx = p.L * PX_PER_M
        s.trail.push({
          x: cx + Lpx * Math.sin(s.theta),
          y: PIVOT_Y + Lpx * Math.cos(s.theta),
        })
        if (s.trail.length > 160) s.trail.shift()
      }

      draw(ctx, w)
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
            <span>摆长 L</span>
            <strong>{L.toFixed(2)} m</strong>
          </label>
          <input type="range" min="0.5" max="2.5" step="0.05" value={L} onChange={(e) => setL(Number(e.target.value))} />
        </div>
        <div className="control">
          <label>
            <span>重力 g</span>
            <strong>{g.toFixed(1)} m/s²</strong>
          </label>
          <input type="range" min="1" max="20" step="0.1" value={g} onChange={(e) => setG(Number(e.target.value))} />
        </div>
        <div className="control">
          <label>
            <span>初始角度</span>
            <strong>{ang}°</strong>
          </label>
          <input type="range" min="5" max="60" step="1" value={ang} onChange={(e) => setAng(Number(e.target.value))} />
        </div>
        <div className="control control-actions">
          <label className="switch">
            <input type="checkbox" checked={damping} onChange={(e) => setDamping(e.target.checked)} />
            <span>阻尼</span>
          </label>
          <button className="btn ghost small" onClick={() => setRunning((r) => !r)}>
            {running ? '暂停' : '继续'}
          </button>
          <button className="btn ghost small" onClick={() => setNonce((n) => n + 1)}>
            重置
          </button>
        </div>
      </div>

      <p className="demo-footnote">
        周期只由摆长 L 和重力 g 决定，与摆球质量无关。试着把 g 调成 1.6，看看“月球上的单摆”会慢多少。
      </p>
    </div>
  )
}
