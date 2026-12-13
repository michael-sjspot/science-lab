import { useCallback, useEffect, useMemo, useRef, useState } from 'react'

const H = 470
const H_OBJECT = 70 // 物高（像素）

const clamp = (v, min, max) => Math.min(max, Math.max(min, v))

function line(ctx, x1, y1, x2, y2) {
  ctx.beginPath()
  ctx.moveTo(x1, y1)
  ctx.lineTo(x2, y2)
  ctx.stroke()
}

function drawArrow(ctx, x, yBase, yTip, color, dashed) {
  const dir = Math.sign(yTip - yBase) || -1
  ctx.save()
  ctx.strokeStyle = color
  ctx.fillStyle = color
  ctx.lineWidth = 3
  ctx.setLineDash(dashed ? [7, 6] : [])
  line(ctx, x, yBase, x, yTip)
  ctx.beginPath()
  ctx.moveTo(x, yTip)
  ctx.lineTo(x - 6, yTip - dir * 10)
  ctx.lineTo(x + 6, yTip - dir * 10)
  ctx.closePath()
  ctx.fill()
  ctx.restore()
}

export default function LensDemo() {
  const wrapRef = useRef(null)
  const canvasRef = useRef(null)
  const dragging = useRef(false)

  const [f, setF] = useState(80)
  const [u, setU] = useState(210)
  const [showThird, setShowThird] = useState(true)

  const stats = useMemo(() => {
    const eps = 0.8
    const uCm = u / 10
    const fCm = f / 10
    if (Math.abs(u - f) < eps) {
      return { uCm, fCm, vCm: null, m: null, name: '不成像', detail: '物距等于焦距，出射光线平行，像在无穷远' }
    }
    const v = (u * f) / (u - f)
    const m = v / u
    let name, detail
    if (u < f) {
      name = '正立、放大的虚像'
      detail = '与物同侧，光屏承接不到 —— 放大镜原理'
    } else if (Math.abs(u - 2 * f) < eps) {
      name = '倒立、等大的实像'
      detail = '物距等于二倍焦距'
    } else if (u < 2 * f) {
      name = '倒立、放大的实像'
      detail = 'f < u < 2f —— 投影仪原理'
    } else {
      name = '倒立、缩小的实像'
      detail = 'u > 2f —— 照相机原理'
    }
    return { uCm, fCm, vCm: v / 10, m, name, detail }
  }, [f, u])

  const draw = useCallback(
    (ctx, W) => {
      const cx = W / 2
      const axisY = H / 2
      const uu = Math.min(u, cx - 24)
      const xo = cx - uu
      const yTop = axisY - H_OBJECT
      const realF = Math.min(f, cx * 0.24)

      ctx.fillStyle = '#0b1220'
      ctx.fillRect(0, 0, W, H)

      // 网格
      ctx.strokeStyle = 'rgba(148, 163, 184, 0.08)'
      ctx.lineWidth = 1
      for (let x = 0; x < W; x += 40) line(ctx, x, 0, x, H)
      for (let y = 0; y < H; y += 40) line(ctx, 0, y, W, y)

      // 主光轴
      ctx.strokeStyle = 'rgba(148, 163, 184, 0.45)'
      ctx.lineWidth = 1
      ctx.setLineDash([])
      line(ctx, 0, axisY, W, axisY)
      ctx.fillStyle = 'rgba(148,163,184,0.6)'
      ctx.font = '11px "Segoe UI", sans-serif'
      ctx.fillText('主光轴', W - 58, axisY - 8)

      // 透镜
      ctx.save()
      ctx.strokeStyle = 'rgba(125, 211, 252, 0.95)'
      ctx.fillStyle = 'rgba(56, 189, 248, 0.12)'
      ctx.lineWidth = 2
      ctx.beginPath()
      ctx.moveTo(cx, axisY - 105)
      ctx.quadraticCurveTo(cx + 30, axisY, cx, axisY + 105)
      ctx.quadraticCurveTo(cx - 30, axisY, cx, axisY - 105)
      ctx.closePath()
      ctx.fill()
      ctx.stroke()
      // 光心
      ctx.fillStyle = '#7dd3fc'
      ctx.beginPath()
      ctx.arc(cx, axisY, 3.5, 0, Math.PI * 2)
      ctx.fill()
      ctx.fillStyle = 'rgba(125, 211, 252, 0.85)'
      ctx.font = '12px "Segoe UI", sans-serif'
      ctx.fillText('O', cx + 8, axisY + 18)
      ctx.restore()

      // 焦点与二倍焦距标记
      const marks = [
        { x: cx - realF, label: 'F', main: true },
        { x: cx + realF, label: "F'", main: true },
        { x: cx - realF * 2, label: '2F', main: false },
        { x: cx + realF * 2, label: "2F'", main: false },
      ]
      for (const mk of marks) {
        if (mk.x < 12 || mk.x > W - 12) continue
        ctx.strokeStyle = mk.main ? 'rgba(250, 204, 21, 0.7)' : 'rgba(148, 163, 184, 0.4)'
        ctx.lineWidth = mk.main ? 1.5 : 1
        ctx.setLineDash(mk.main ? [] : [4, 5])
        line(ctx, mk.x, axisY - 14, mk.x, axisY + 14)
        if (mk.main) {
          ctx.fillStyle = 'rgba(250, 204, 21, 0.9)'
        } else {
          ctx.fillStyle = 'rgba(148, 163, 184, 0.7)'
        }
        ctx.font = '11px "Segoe UI", sans-serif'
        ctx.fillText(mk.label, mk.x - (mk.label.length > 1 ? 10 : 4), axisY - 20)
      }

      // 物体
      drawArrow(ctx, xo, axisY, yTop, '#f87171', false)
      ctx.fillStyle = 'rgba(248, 113, 113, 0.9)'
      ctx.font = '12px "Segoe UI", sans-serif'
      ctx.fillText('物体', xo - 16, yTop - 12)

      const v = Math.abs(uu - realF) < 1 ? null : (uu * realF) / (uu - realF)
      const real = v != null && v > 0
      const xImg = v != null ? cx + v : null

      ctx.save()
      ctx.lineWidth = 1.6

      // 光线 1：平行主轴 → 过右焦点
      ctx.strokeStyle = 'rgba(253, 224, 71, 0.95)'
      ctx.setLineDash([])
      line(ctx, xo, yTop, cx, yTop)
      const d1x = realF
      const d1y = axisY - yTop
      line(ctx, cx, yTop, cx + d1x * 40, yTop + d1y * 40)
      // 反向延长线（虚像时）
      if (v != null && v < 0) {
        ctx.setLineDash([6, 6])
        ctx.strokeStyle = 'rgba(192, 132, 252, 0.85)'
        ctx.lineWidth = 1.2
        const t = Math.min(-v / realF, 200)
        line(ctx, cx, yTop, cx - d1x * t, yTop - d1y * t)
      }

      // 光线 2：过光心，方向不变
      ctx.strokeStyle = 'rgba(94, 234, 212, 0.95)'
      ctx.lineWidth = 1.6
      ctx.setLineDash([])
      const d2x = cx - xo
      const d2y = axisY - yTop
      line(ctx, xo, yTop, xo + d2x * 60, yTop + d2y * 60)
      if (v != null && v < 0) {
        ctx.setLineDash([6, 6])
        ctx.strokeStyle = 'rgba(192, 132, 252, 0.85)'
        ctx.lineWidth = 1.2
        line(ctx, cx, axisY, cx + v - 30, axisY + ((axisY - yTop) / d2x) * (v - 30))
      }

      // 光线 3：过左焦点 → 折射后平行主轴
      if (showThird && uu > realF + 4) {
        ctx.setLineDash([])
        ctx.strokeStyle = 'rgba(251, 146, 60, 0.85)'
        ctx.lineWidth = 1.6
        const dx = cx - realF - xo
        const dy = axisY - yTop
        if (dx > 0) {
          const t = (cx - xo) / dx
          const yHit = yTop + dy * t
          if (yHit > 8 && yHit < H - 8) {
            line(ctx, xo, yTop, cx, yHit)
            line(ctx, cx, yHit, W, yHit)
          }
        }
      }
      ctx.restore()

      // 像
      if (v != null && Math.abs(xImg - cx) < 4000) {
        const hi = -H_OBJECT * (v / uu)
        const yTip = axisY - hi
        const inView = xImg > -40 && xImg < W + 40 && yTip > -40 && yTip < H + 40
        if (inView) {
          drawArrow(ctx, xImg, axisY, yTip, real ? '#4ade80' : '#c084fc', !real)
          ctx.fillStyle = real ? 'rgba(74, 222, 128, 0.95)' : 'rgba(192, 132, 252, 0.95)'
          ctx.font = '12px "Segoe UI", sans-serif'
          ctx.fillText(real ? '实像' : '虚像', xImg + 10, yTip - 8)
        }
      }

      // 左上角图例
      ctx.font = '11px "Segoe UI", sans-serif'
      const legend = [
        ['rgba(253, 224, 71, 0.95)', '平行光线'],
        ['rgba(94, 234, 212, 0.95)', '过光心'],
        ['rgba(251, 146, 60, 0.85)', '过焦点'],
        ['rgba(192, 132, 252, 0.85)', '虚像延长线'],
      ]
      legend.forEach(([c, t], i) => {
        const y = 20 + i * 18
        ctx.strokeStyle = c
        ctx.lineWidth = 2
        ctx.setLineDash([])
        line(ctx, 16, y - 4, 38, y - 4)
        ctx.fillStyle = 'rgba(226, 232, 240, 0.75)'
        ctx.fillText(t, 44, y)
      })

      // 右上角结论
      ctx.textAlign = 'right'
      ctx.fillStyle = '#e2e8f0'
      ctx.font = '600 14px "Segoe UI", sans-serif'
      ctx.fillText(stats.name, W - 18, 26)
      ctx.fillStyle = 'rgba(148, 163, 184, 0.85)'
      ctx.font = '11px "Segoe UI", sans-serif'
      ctx.fillText(stats.detail, W - 18, 46)
      ctx.textAlign = 'left'
    },
    [f, u, showThird, stats],
  )

  useEffect(() => {
    const wrap = wrapRef.current
    const canvas = canvasRef.current
    if (!wrap || !canvas) return

    const render = () => {
      const rect = wrap.getBoundingClientRect()
      const w = Math.max(320, rect.width)
      const dpr = window.devicePixelRatio || 1
      canvas.width = Math.round(w * dpr)
      canvas.height = Math.round(H * dpr)
      canvas.style.height = `${H}px`
      const ctx = canvas.getContext('2d')
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
      ctx.clearRect(0, 0, w, H)
      draw(ctx, w, H)
    }

    render()
    const ro = new ResizeObserver(render)
    ro.observe(wrap)
    return () => ro.disconnect()
  }, [draw])

  const moveTo = useCallback((clientX) => {
    const canvas = canvasRef.current
    if (!canvas) return
    const rect = canvas.getBoundingClientRect()
    const cx = rect.width / 2
    const x = clientX - rect.left
    setU(clamp(cx - x, 40, Math.min(430, cx - 30)))
  }, [])

  const onPointerDown = (e) => {
    dragging.current = true
    e.currentTarget.setPointerCapture(e.pointerId)
    moveTo(e.clientX)
  }
  const onPointerMove = (e) => {
    if (dragging.current) moveTo(e.clientX)
  }
  const onPointerUp = () => {
    dragging.current = false
  }

  return (
    <div className="demo-stage">
      <div className="canvas-wrap" ref={wrapRef}>
        <canvas
          ref={canvasRef}
          className="demo-canvas lens-canvas"
          onPointerDown={onPointerDown}
          onPointerMove={onPointerMove}
          onPointerUp={onPointerUp}
          onPointerCancel={onPointerUp}
        />
        <span className="canvas-badge">← 拖动画面改变物距 →</span>
      </div>

      <div className="controls">
        <div className="control">
          <label>
            <span>焦距 f</span>
            <strong>{(f / 10).toFixed(0)} cm</strong>
          </label>
          <input type="range" min="40" max="120" step="5" value={f} onChange={(e) => setF(Number(e.target.value))} />
        </div>
        <div className="control">
          <label>
            <span>物距 u</span>
            <strong>{(Math.min(u, 430) / 10).toFixed(1)} cm</strong>
          </label>
          <input
            type="range"
            min="40"
            max="430"
            step="5"
            value={u}
            onChange={(e) => setU(Number(e.target.value))}
          />
        </div>
        <div className="control control-actions">
          <label className="switch">
            <input type="checkbox" checked={showThird} onChange={(e) => setShowThird(e.target.checked)} />
            <span>第三条光线</span>
          </label>
          <button
            className="btn ghost small"
            onClick={() => {
              setF(80)
              setU(210)
            }}
          >
            重置
          </button>
        </div>
      </div>

      <div className="readouts">
        <div className="readout">
          <span>物距 u</span>
          <strong>{stats.uCm.toFixed(1)} cm</strong>
        </div>
        <div className="readout">
          <span>焦距 f</span>
          <strong>{stats.fCm.toFixed(0)} cm</strong>
        </div>
        <div className="readout">
          <span>像距 v</span>
          <strong>{stats.vCm == null ? '∞' : `${stats.vCm.toFixed(1)} cm`}</strong>
        </div>
        <div className="readout">
          <span>放大率 |v/u|</span>
          <strong>{stats.m == null ? '—' : stats.m.toFixed(2)}</strong>
        </div>
      </div>
    </div>
  )
}
