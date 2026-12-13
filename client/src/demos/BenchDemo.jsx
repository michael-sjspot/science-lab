import { useCallback, useEffect, useRef, useState } from 'react'

const H = 480
const BASE_CM = 60
const PAD = 64
const OBJECT_CM = 3
const LENS_HALF_CM = 4

const clamp = (v, min, max) => Math.min(max, Math.max(min, v))
const round05 = (v) => Math.round(v * 2) / 2

function line(ctx, x1, y1, x2, y2) {
  ctx.beginPath()
  ctx.moveTo(x1, y1)
  ctx.lineTo(x2, y2)
  ctx.stroke()
}

export default function BenchDemo() {
  const wrapRef = useRef(null)
  const canvasRef = useRef(null)
  const dragRef = useRef(null)

  const [f, setF] = useState(10)
  const [candleCm, setCandleCm] = useState(8)
  const [lensCm, setLensCm] = useState(30)
  const [screenCm, setScreenCm] = useState(55)

  const u = lensCm - candleCm
  const v = Math.abs(u - f) < 0.05 ? null : (u * f) / (u - f)
  const imageCm = v == null ? null : lensCm + v
  const screenDist = screenCm - lensCm
  const blur = v != null && v > 0 ? Math.abs(screenCm - imageCm) : null
  const isClear = blur != null && blur < 0.25

  const draw = useCallback(
    (ctx, W) => {
      const x0 = PAD
      const scale = (W - PAD * 2) / BASE_CM
      const X = (cm) => x0 + cm * scale
      const groundY = H - 56
      const axisY = groundY - 9.5 * scale
      const cx = X(candleCm)
      const lx = X(lensCm)
      const sx = X(screenCm)
      const yTop = axisY - OBJECT_CM * scale
      const hPx = OBJECT_CM * scale

      ctx.fillStyle = '#0b1220'
      ctx.fillRect(0, 0, W, H)

      // 网格
      ctx.strokeStyle = 'rgba(148, 163, 184, 0.06)'
      ctx.lineWidth = 1
      for (let x = 0; x < W; x += 40) line(ctx, x, 0, x, H)
      for (let y = 0; y < H; y += 40) line(ctx, 0, y, W, y)

      // 光轴
      ctx.strokeStyle = 'rgba(148, 163, 184, 0.4)'
      ctx.setLineDash([6, 6])
      line(ctx, 8, axisY, W - 8, axisY)
      ctx.setLineDash([])

      // 光具座
      ctx.fillStyle = 'rgba(51, 65, 85, 0.9)'
      ctx.fillRect(x0 - 14, groundY, BASE_CM * scale + 28, 9)
      ctx.fillStyle = 'rgba(71, 85, 105, 0.9)'
      ctx.fillRect(x0 - 14, groundY, BASE_CM * scale + 28, 3)

      // 刻度
      ctx.font = '10px "Segoe UI", sans-serif'
      for (let cm = 0; cm <= BASE_CM; cm += 2) {
        const x = X(cm)
        const major = cm % 10 === 0
        ctx.strokeStyle = major ? 'rgba(203, 213, 225, 0.6)' : 'rgba(148, 163, 184, 0.28)'
        ctx.lineWidth = 1
        line(ctx, x, groundY + 9, x, groundY + (major ? 18 : 13))
        if (major) {
          ctx.fillStyle = 'rgba(148, 163, 184, 0.8)'
          ctx.fillText(String(cm), x - 5, groundY + 30)
        }
      }
      ctx.fillStyle = 'rgba(148, 163, 184, 0.5)'
      ctx.fillText('cm', X(BASE_CM) + 6, groundY + 30)

      // 透镜支架
      ctx.strokeStyle = 'rgba(100, 116, 139, 0.85)'
      ctx.lineWidth = 3
      line(ctx, lx, axisY + LENS_HALF_CM * scale, lx, groundY)
      ctx.fillStyle = 'rgba(100, 116, 139, 0.85)'
      ctx.fillRect(lx - 18, groundY - 4, 36, 6)

      // 光屏支架
      ctx.strokeStyle = 'rgba(100, 116, 139, 0.85)'
      line(ctx, sx, axisY + 5 * scale, sx, groundY)
      ctx.fillRect(sx - 18, groundY - 4, 36, 6)

      // 光线
      if (v != null) {
        const fpx = f * scale
        const imgX = X(imageCm)
        const real = v > 0

        ctx.save()
        ctx.lineWidth = 1.6

        // 平行光线
        ctx.strokeStyle = 'rgba(253, 224, 71, 0.95)'
        ctx.setLineDash([])
        line(ctx, cx, yTop, lx, yTop)
        const d1x = fpx
        const d1y = axisY - yTop
        line(ctx, lx, yTop, lx + d1x * 40, yTop + d1y * 40)
        if (!real) {
          ctx.setLineDash([6, 6])
          ctx.strokeStyle = 'rgba(192, 132, 252, 0.85)'
          ctx.lineWidth = 1.2
          const t = Math.min(-v / f, 200)
          line(ctx, lx, yTop, lx - d1x * t, yTop - d1y * t)
        }

        // 过光心
        ctx.strokeStyle = 'rgba(94, 234, 212, 0.95)'
        ctx.lineWidth = 1.6
        ctx.setLineDash([])
        const d2x = lx - cx
        const d2y = axisY - yTop
        line(ctx, cx, yTop, cx + d2x * 60, yTop + d2y * 60)
        if (!real) {
          ctx.setLineDash([6, 6])
          ctx.strokeStyle = 'rgba(192, 132, 252, 0.85)'
          ctx.lineWidth = 1.2
          line(ctx, lx, axisY, imgX - 20, axisY + ((axisY - yTop) / d2x) * (imgX - 20 - lx))
        }

        // 过焦点
        if (u > f + 0.3) {
          ctx.setLineDash([])
          ctx.strokeStyle = 'rgba(251, 146, 60, 0.85)'
          ctx.lineWidth = 1.6
          const fx = lx - fpx
          const dx = lx - fx
          if (dx > 0) {
            const t = (lx - cx) / (fx - cx)
            const yHit = yTop + (axisY - yTop) * t
            if (yHit > 6 && yHit < H - 6) {
              line(ctx, cx, yTop, lx, yHit)
              line(ctx, lx, yHit, W, yHit)
            }
          }
        }
        ctx.restore()

        // 像
        const hImg = -hPx * (v / u)
        const yImgTip = axisY - hImg
        if (imgX > -30 && imgX < W + 30 && Math.abs(yImgTip - axisY) < H) {
          ctx.save()
          ctx.strokeStyle = real ? '#4ade80' : '#c084fc'
          ctx.fillStyle = real ? '#4ade80' : '#c084fc'
          ctx.lineWidth = 2.5
          ctx.setLineDash(real ? [] : [6, 5])
          line(ctx, imgX, axisY, imgX, yImgTip)
          const dir = Math.sign(yImgTip - axisY) || -1
          ctx.beginPath()
          ctx.moveTo(imgX, yImgTip)
          ctx.lineTo(imgX - 5, yImgTip - dir * 9)
          ctx.lineTo(imgX + 5, yImgTip - dir * 9)
          ctx.closePath()
          ctx.fill()
          ctx.restore()
        }
      }

      // 透镜
      ctx.save()
      ctx.strokeStyle = 'rgba(125, 211, 252, 0.95)'
      ctx.fillStyle = 'rgba(56, 189, 248, 0.14)'
      ctx.lineWidth = 2
      ctx.beginPath()
      ctx.moveTo(lx, axisY - LENS_HALF_CM * scale)
      ctx.quadraticCurveTo(lx + 20, axisY, lx, axisY + LENS_HALF_CM * scale)
      ctx.quadraticCurveTo(lx - 20, axisY, lx, axisY - LENS_HALF_CM * scale)
      ctx.closePath()
      ctx.fill()
      ctx.stroke()
      ctx.fillStyle = 'rgba(125, 211, 252, 0.9)'
      ctx.font = '11px "Segoe UI", sans-serif'
      ctx.fillText(`f = ${f} cm`, lx - 20, axisY - LENS_HALF_CM * scale - 10)
      ctx.restore()

      // 焦点
      ctx.strokeStyle = 'rgba(250, 204, 21, 0.55)'
      ctx.lineWidth = 1
      for (const cm of [lensCm - f, lensCm + f]) {
        const x = X(cm)
        if (x < 0 || x > W) continue
        line(ctx, x, axisY - 8, x, axisY + 8)
      }

      // 蜡烛
      const candleTopY = axisY - 0.5 * scale
      ctx.fillStyle = '#fde68a'
      ctx.fillRect(cx - 5, candleTopY, 10, groundY - candleTopY)
      ctx.fillStyle = 'rgba(254, 243, 199, 0.55)'
      ctx.fillRect(cx - 5, candleTopY, 4, groundY - candleTopY)

      const flameBase = candleTopY - 2
      const flameTip = yTop
      const flameGrad = ctx.createLinearGradient(cx, flameTip, cx, flameBase)
      flameGrad.addColorStop(0, '#fef08a')
      flameGrad.addColorStop(0.45, '#fb923c')
      flameGrad.addColorStop(1, 'rgba(239, 68, 68, 0.65)')
      ctx.fillStyle = flameGrad
      ctx.beginPath()
      ctx.moveTo(cx, flameTip)
      ctx.quadraticCurveTo(cx + 7, flameBase - (flameBase - flameTip) * 0.45, cx, flameBase)
      ctx.quadraticCurveTo(cx - 7, flameBase - (flameBase - flameTip) * 0.45, cx, flameTip)
      ctx.fill()

      ctx.fillStyle = 'rgba(248, 113, 113, 0.85)'
      ctx.font = '11px "Segoe UI", sans-serif'
      ctx.fillText('蜡烛', cx - 16, groundY + 30)

      // 光屏
      ctx.fillStyle = 'rgba(226, 232, 240, 0.92)'
      ctx.fillRect(sx - 3.5, axisY - 5 * scale, 7, 10 * scale)
      ctx.strokeStyle = 'rgba(148, 163, 184, 0.8)'
      ctx.lineWidth = 1
      ctx.strokeRect(sx - 3.5, axisY - 5 * scale, 7, 10 * scale)
      ctx.fillStyle = 'rgba(148, 163, 184, 0.85)'
      ctx.font = '11px "Segoe UI", sans-serif'
      ctx.fillText('光屏', sx - 13, groundY + 30)

      // 光屏上的光斑
      if (v != null && v > 0) {
        const spotCm = (LENS_HALF_CM * Math.abs(screenCm - imageCm)) / v
        const spotPx = Math.max(1.4, spotCm * scale)
        const hImg = -hPx * (v / u)
        const cy = axisY - hImg / 2
        const alpha = Math.max(0.1, Math.min(0.62, 0.62 - spotCm * 0.45))
        ctx.save()
        ctx.shadowColor = 'rgba(253, 230, 138, 0.9)'
        ctx.shadowBlur = isClear ? 14 : 4
        ctx.fillStyle = `rgba(253, 230, 138, ${alpha})`
        ctx.beginPath()
        ctx.arc(sx, clamp(cy, axisY - 5 * scale, axisY + 5 * scale), spotPx, 0, Math.PI * 2)
        ctx.fill()
        ctx.restore()
      }

      // 结论
      ctx.textAlign = 'right'
      ctx.fillStyle = '#e2e8f0'
      ctx.font = '600 14px "Segoe UI", sans-serif'
      let verdict
      if (v == null) verdict = '物距等于焦距，不成像'
      else if (v < 0) verdict = '虚像：光屏接不到'
      else if (isClear) verdict = '光屏上出现清晰的像'
      else verdict = '光屏上是模糊光斑'
      ctx.fillText(verdict, W - 18, 28)
      ctx.textAlign = 'left'

      // 提示拖动
      if (!dragRef.current) {
        ctx.fillStyle = 'rgba(148, 163, 184, 0.5)'
        ctx.font = '11px "Segoe UI", sans-serif'
        ctx.fillText('拖动蜡烛 / 透镜 / 光屏', 16, 24)
      }
    },
    [candleCm, lensCm, screenCm, f, u, v, imageCm, blur, isClear],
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
      draw(ctx, w)
    }

    render()
    const ro = new ResizeObserver(render)
    ro.observe(wrap)
    return () => ro.disconnect()
  }, [draw])

  const toCm = (clientX) => {
    const canvas = canvasRef.current
    if (!canvas) return 0
    const rect = canvas.getBoundingClientRect()
    const w = rect.width
    const scale = (w - PAD * 2) / BASE_CM
    return clamp((clientX - rect.left - PAD) / scale, 0, BASE_CM)
  }

  const updateDrag = (id, cm) => {
    const val = round05(cm)
    if (id === 'candle') setCandleCm(clamp(val, 2, lensCm - 4))
    else if (id === 'lens') setLensCm(clamp(val, candleCm + 4, screenCm - 4))
    else setScreenCm(clamp(val, lensCm + 4, 58))
  }

  const onPointerDown = (e) => {
    const cm = toCm(e.clientX)
    const dists = [
      { id: 'candle', d: Math.abs(cm - candleCm) },
      { id: 'lens', d: Math.abs(cm - lensCm) },
      { id: 'screen', d: Math.abs(cm - screenCm) },
    ].sort((a, b) => a.d - b.d)
    if (dists[0].d < 3.2) {
      dragRef.current = dists[0].id
      e.currentTarget.setPointerCapture(e.pointerId)
      updateDrag(dists[0].id, cm)
    }
  }

  const onPointerMove = (e) => {
    if (!dragRef.current) return
    updateDrag(dragRef.current, toCm(e.clientX))
  }

  const onPointerUp = () => {
    dragRef.current = null
  }

  const autoFocus = () => {
    if (v == null || v <= 0) return
    const target = round05(lensCm + v)
    if (target >= lensCm + 4 && target <= 58) setScreenCm(target)
  }

  const reset = () => {
    setF(10)
    setCandleCm(8)
    setLensCm(30)
    setScreenCm(55)
  }

  const statusText =
    v == null
      ? '不成像'
      : v < 0
        ? '虚像（光屏接不到）'
        : isClear
          ? '清晰'
          : `模糊（偏离 ${blur.toFixed(1)} cm）`

  return (
    <div className="demo-stage">
      <div className="canvas-wrap" ref={wrapRef}>
        <canvas
          ref={canvasRef}
          className="demo-canvas bench-canvas"
          onPointerDown={onPointerDown}
          onPointerMove={onPointerMove}
          onPointerUp={onPointerUp}
          onPointerCancel={onPointerUp}
        />
      </div>

      <div className="controls">
        <div className="control">
          <label>
            <span>凸透镜焦距</span>
            <strong>{f} cm</strong>
          </label>
          <div className="segmented">
            {[5, 10, 15].map((val) => (
              <button key={val} className={f === val ? 'active' : ''} onClick={() => setF(val)}>
                {val} cm
              </button>
            ))}
          </div>
        </div>
        <div className="control control-actions">
          <button className="btn primary small" onClick={autoFocus} disabled={v == null || v <= 0}>
            自动对焦
          </button>
          <button className="btn ghost small" onClick={reset}>
            重置
          </button>
        </div>
      </div>

      <div className="readouts">
        <div className="readout">
          <span>物距 u</span>
          <strong>{u.toFixed(1)} cm</strong>
        </div>
        <div className="readout">
          <span>像距 v</span>
          <strong>{v == null ? '∞' : `${v.toFixed(1)} cm`}</strong>
        </div>
        <div className="readout">
          <span>光屏到透镜</span>
          <strong>{screenDist.toFixed(1)} cm</strong>
        </div>
        <div className="readout">
          <span>光屏上的像</span>
          <strong>{statusText}</strong>
        </div>
      </div>

      <p className="demo-footnote">
        先不要看数字：固定蜡烛和透镜，左右移动光屏，直到屏上的光斑最小最亮。再点「自动对焦」检查你找到的位置——这就是实验中「找像」的过程。
      </p>
    </div>
  )
}
