import { useEffect, useRef, useState } from 'react'

const H = 460
const KA = 1.8e-5

const SOLUTIONS = {
  hcl: { label: '盐酸', hint: '强酸 HCl', kind: 'acid', strong: true },
  acetic: { label: '醋酸', hint: '弱酸 CH₃COOH', kind: 'acid', strong: false },
  naoh: { label: '氢氧化钠', hint: '强碱 NaOH', kind: 'base', strong: true },
  ammonia: { label: '氨水', hint: '弱碱 NH₃·H₂O', kind: 'base', strong: false },
}

function calcPH(key, c) {
  const s = SOLUTIONS[key]
  if (s.kind === 'acid') {
    if (s.strong) return { ph: -Math.log10(c), h: c, oh: 1e-14 / c }
    const x = (-KA + Math.sqrt(KA * KA + 4 * KA * c)) / 2
    return { ph: -Math.log10(x), h: x, oh: 1e-14 / x }
  }
  if (s.strong) {
    const oh = c
    return { ph: 14 + Math.log10(oh), h: 1e-14 / oh, oh }
  }
  const x = (-KA + Math.sqrt(KA * KA + 4 * KA * c)) / 2
  return { ph: 14 + Math.log10(x), h: 1e-14 / x, oh: x }
}

function lerp(a, b, t) {
  return a + (b - a) * t
}

function phColor(ph) {
  const stops = [
    [0, [220, 38, 38]],
    [2, [239, 68, 68]],
    [4, [249, 115, 22]],
    [6, [250, 204, 21]],
    [7, [34, 197, 94]],
    [9, [20, 184, 166]],
    [11, [59, 130, 246]],
    [13, [139, 92, 246]],
    [14, [126, 34, 206]],
  ]
  const p = Math.max(0, Math.min(14, ph))
  for (let i = 0; i < stops.length - 1; i++) {
    const [p0, c0] = stops[i]
    const [p1, c1] = stops[i + 1]
    if (p >= p0 && p <= p1) {
      const t = (p - p0) / (p1 - p0)
      return `rgb(${Math.round(lerp(c0[0], c1[0], t))}, ${Math.round(lerp(c0[1], c1[1], t))}, ${Math.round(
        lerp(c0[2], c1[2], t),
      )})`
    }
  }
  return 'rgb(139, 92, 246)'
}

function fmtConc(v) {
  if (v >= 0.1) return v.toFixed(2)
  if (v >= 0.01) return v.toFixed(3)
  return v.toExponential(1)
}

function phColorName(ph) {
  if (ph < 3) return '红'
  if (ph < 5) return '橙红'
  if (ph < 6.5) return '黄'
  if (ph <= 7.5) return '绿'
  if (ph < 9) return '青绿'
  if (ph < 11) return '蓝'
  return '紫'
}

export default function PhDemo() {
  const wrapRef = useRef(null)
  const canvasRef = useRef(null)

  const [kind, setKind] = useState('hcl')
  const [pc, setPc] = useState(1)

  const ui = useRef({ kind: 'hcl', pc: 1 })
  useEffect(() => {
    ui.current = { kind, pc }
  }, [kind, pc])

  const concentration = 10 ** -pc
  const { ph, h, oh } = calcPH(kind, concentration)
  const solution = SOLUTIONS[kind]

  useEffect(() => {
    const canvas = canvasRef.current
    const wrap = wrapRef.current
    if (!canvas || !wrap) return

    let raf = 0
    const loop = () => {
      const rect = wrap.getBoundingClientRect()
      const w = Math.max(340, rect.width)
      const dpr = window.devicePixelRatio || 1
      if (canvas.width !== Math.round(w * dpr) || canvas.height !== Math.round(H * dpr)) {
        canvas.width = Math.round(w * dpr)
        canvas.height = Math.round(H * dpr)
        canvas.style.height = `${H}px`
      }
      const ctx = canvas.getContext('2d')
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
      ctx.clearRect(0, 0, w, H)

      const { kind: k, pc: p } = ui.current
      const c = 10 ** -p
      const result = calcPH(k, c)
      const color = phColor(result.ph)
      const s = SOLUTIONS[k]

      ctx.fillStyle = '#0b1220'
      ctx.fillRect(0, 0, w, H)
      ctx.strokeStyle = 'rgba(148, 163, 184, 0.05)'
      for (let x = 0; x < w; x += 38) {
        ctx.beginPath()
        ctx.moveTo(x, 0)
        ctx.lineTo(x, H)
        ctx.stroke()
      }
      for (let y = 0; y < H; y += 38) {
        ctx.beginPath()
        ctx.moveTo(0, y)
        ctx.lineTo(w, y)
        ctx.stroke()
      }

      // ---- 烧杯 ----
      const cx = Math.max(120, w * 0.24)
      const top = 128
      const bottom = 386
      const half = 78

      // 液体
      const liquidTop = 190
      const liquid = ctx.createLinearGradient(0, liquidTop, 0, bottom)
      liquid.addColorStop(0, color)
      liquid.addColorStop(1, 'rgba(15, 23, 42, 0.25)')
      ctx.save()
      ctx.beginPath()
      ctx.moveTo(cx - half + 4, liquidTop)
      ctx.lineTo(cx - half + 10, bottom - 4)
      ctx.lineTo(cx + half - 10, bottom - 4)
      ctx.lineTo(cx + half - 4, liquidTop)
      ctx.closePath()
      ctx.globalAlpha = 0.82
      ctx.fillStyle = liquid
      ctx.fill()
      ctx.restore()

      // 玻璃杯
      ctx.strokeStyle = 'rgba(203, 213, 225, 0.85)'
      ctx.lineWidth = 3
      ctx.beginPath()
      ctx.moveTo(cx - half, top)
      ctx.lineTo(cx - half + 8, bottom)
      ctx.lineTo(cx + half - 8, bottom)
      ctx.lineTo(cx + half, top)
      ctx.stroke()
      ctx.beginPath()
      ctx.ellipse(cx, top, half, 10, 0, 0, Math.PI * 2)
      ctx.stroke()

      // 液面
      ctx.strokeStyle = 'rgba(226, 232, 240, 0.35)'
      ctx.lineWidth = 1.5
      ctx.beginPath()
      ctx.ellipse(cx, liquidTop, half - 4, 8, 0, 0, Math.PI * 2)
      ctx.stroke()

      // 标签
      ctx.fillStyle = 'rgba(226, 232, 240, 0.92)'
      ctx.font = '600 15px "Segoe UI", sans-serif'
      ctx.textAlign = 'center'
      ctx.fillText(s.label, cx, 68)
      ctx.fillStyle = 'rgba(148, 163, 184, 0.8)'
      ctx.font = '12px "Segoe UI", sans-serif'
      ctx.fillText(s.hint, cx, 90)
      ctx.fillText(`c = ${fmtConc(c)} mol/L`, cx, 430)
      ctx.textAlign = 'left'

      // pH 试纸
      const stripX = cx + half + 26
      const stripY = liquidTop - 6
      const stripH = 156
      ctx.fillStyle = color
      ctx.beginPath()
      ctx.roundRect(stripX, stripY, 26, stripH, 4)
      ctx.fill()
      ctx.strokeStyle = 'rgba(226, 232, 240, 0.65)'
      ctx.lineWidth = 1.5
      ctx.stroke()
      ctx.fillStyle = 'rgba(148, 163, 184, 0.85)'
      ctx.font = '11px "Segoe UI", sans-serif'
      ctx.fillText('pH 试纸', stripX - 6, stripY - 10)

      // ---- 右侧 pH 标尺 ----
      const barX = Math.max(w * 0.58, 300)
      const barY = 92
      const barH = H - 170
      const barW = 30

      const grad = ctx.createLinearGradient(0, barY, 0, barY + barH)
      for (let i = 0; i <= 14; i++) {
        grad.addColorStop(i / 14, phColor(i))
      }
      ctx.fillStyle = grad
      ctx.beginPath()
      ctx.roundRect(barX, barY, barW, barH, 8)
      ctx.fill()

      // 刻度
      ctx.textAlign = 'right'
      for (let i = 0; i <= 14; i += 2) {
        const y = barY + (i / 14) * barH
        ctx.fillStyle = 'rgba(148, 163, 184, 0.8)'
        ctx.font = '11px "Segoe UI", sans-serif'
        ctx.fillText(String(i), barX - 10, y + 4)
        ctx.strokeStyle = 'rgba(226, 232, 240, 0.35)'
        ctx.lineWidth = 1
        ctx.beginPath()
        ctx.moveTo(barX - 6, y)
        ctx.lineTo(barX, y)
        ctx.stroke()
      }
      ctx.textAlign = 'left'
      ctx.fillStyle = 'rgba(148, 163, 184, 0.8)'
      ctx.fillText('pH', barX - 10, barY - 12)

      // 当前标记
      const markerY = barY + Math.min(1, Math.max(0, result.ph / 14)) * barH
      ctx.strokeStyle = 'rgba(15, 23, 42, 0.9)'
      ctx.fillStyle = '#f8fafc'
      ctx.lineWidth = 2
      ctx.beginPath()
      ctx.moveTo(barX + barW + 4, markerY)
      ctx.lineTo(barX + barW + 22, markerY - 7)
      ctx.lineTo(barX + barW + 22, markerY + 7)
      ctx.closePath()
      ctx.fill()
      ctx.stroke()

      // 大号 pH
      const infoX = barX + 70
      ctx.fillStyle = color
      ctx.font = '800 58px "Segoe UI", sans-serif'
      ctx.fillText(result.ph.toFixed(2), infoX, barY + 82)
      ctx.fillStyle = 'rgba(148, 163, 184, 0.9)'
      ctx.font = '600 14px "Segoe UI", sans-serif'
      ctx.fillText(
        result.ph < 6.8 ? '酸性' : result.ph > 7.2 ? '碱性' : '接近中性',
        infoX,
        barY + 108,
      )
      ctx.font = '12.5px "Segoe UI", sans-serif'
      ctx.fillStyle = 'rgba(148, 163, 184, 0.85)'
      ctx.fillText(`c(H⁺) = ${fmtConc(result.h)} mol/L`, infoX, barY + 146)
      ctx.fillText(`c(OH⁻) = ${fmtConc(result.oh)} mol/L`, infoX, barY + 170)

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
        <div className="control" style={{ flexBasis: '100%' }}>
          <label>
            <span>溶质</span>
            <strong>{solution.hint}</strong>
          </label>
          <div className="segmented">
            {Object.entries(SOLUTIONS).map(([key, s]) => (
              <button key={key} className={kind === key ? 'active' : ''} onClick={() => setKind(key)}>
                {s.label}
              </button>
            ))}
          </div>
        </div>
        <div className="control" style={{ flexBasis: '100%' }}>
          <label>
            <span>溶液浓度</span>
            <strong>{fmtConc(concentration)} mol/L</strong>
          </label>
          <input
            type="range"
            min={0.5}
            max={3}
            step={0.05}
            value={pc}
            onChange={(e) => setPc(Number(e.target.value))}
          />
        </div>
      </div>

      <div className="readouts">
        <div className="readout">
          <span>pH</span>
          <strong>{ph.toFixed(2)}</strong>
        </div>
        <div className="readout">
          <span>溶液性质</span>
          <strong>{ph < 6.8 ? '酸性' : ph > 7.2 ? '碱性' : '中性'}</strong>
        </div>
        <div className="readout">
          <span>c(H⁺)</span>
          <strong>{fmtConc(h)}</strong>
        </div>
        <div className="readout">
          <span>试纸颜色</span>
          <strong style={{ color: phColor(ph) }}>{phColorName(ph)}</strong>
        </div>
      </div>

      <p className="demo-footnote">
        浓度从 10⁻³ 调到 10⁻⁰·⁵ mol/L。强酸强碱完全电离，pH 随浓度变化明显；醋酸、氨水只部分电离，
        同样稀释 10 倍时 pH 的变化要小得多，这正是弱电解质的特征。
      </p>
    </div>
  )
}
