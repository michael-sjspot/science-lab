import { useEffect, useRef, useState } from 'react'
import { background, label, arrow, DemoShell, Range, Choice, clamp, useCanvas, useTicker } from './shared.jsx'

/* 确定性伪随机：同一帧内不闪烁 */
function pseudo(n) {
  const x = Math.sin(n * 12.9898 + 78.233) * 43758.5453
  return x - Math.floor(x)
}

/* 沿折线运动的粒子 */
function movingDots(ctx, points, count, t, speed, color, size = 2.5) {
  let total = 0
  const segs = []
  for (let i = 1; i < points.length; i++) {
    const len = Math.hypot(points[i][0] - points[i - 1][0], points[i][1] - points[i - 1][1])
    segs.push(len)
    total += len
  }
  if (total < 1) return
  for (let i = 0; i < count; i++) {
    const f = (((t * speed + i / count) % 1) + 1) % 1
    let dist = f * total
    let px = points[0][0]
    let py = points[0][1]
    for (let j = 0; j < segs.length; j++) {
      if (dist <= segs[j]) {
        const r = segs[j] ? dist / segs[j] : 0
        px = points[j][0] + (points[j + 1][0] - points[j][0]) * r
        py = points[j][1] + (points[j + 1][1] - points[j][1]) * r
        break
      }
      dist -= segs[j]
    }
    ctx.fillStyle = color
    ctx.beginPath()
    ctx.arc(px, py, size, 0, Math.PI * 2)
    ctx.fill()
  }
}

/* 画一条染色体：x 为含两条姐妹染色单体的状态 */
function drawChrom(ctx, x, y, len, color, kind = 'x', angle = 0) {
  ctx.save()
  ctx.translate(x, y)
  ctx.rotate(angle)
  ctx.strokeStyle = color
  ctx.lineWidth = 4
  ctx.lineCap = 'round'
  if (kind === 'x') {
    ctx.beginPath()
    ctx.moveTo(-6, -len / 2)
    ctx.bezierCurveTo(-2, -len / 4, 2, len / 4, 6, len / 2)
    ctx.stroke()
    ctx.beginPath()
    ctx.moveTo(6, -len / 2)
    ctx.bezierCurveTo(2, -len / 4, -2, len / 4, -6, len / 2)
    ctx.stroke()
    ctx.fillStyle = 'rgba(226, 232, 240, 0.9)'
    ctx.beginPath()
    ctx.arc(0, 0, 2.2, 0, Math.PI * 2)
    ctx.fill()
  } else {
    ctx.beginPath()
    ctx.moveTo(-3, -len / 2)
    ctx.bezierCurveTo(1, -len / 4, -1, len / 4, 3, len / 2)
    ctx.stroke()
  }
  ctx.restore()
}

/* 1. 显微镜调焦 */
export function MicroscopeUseDemo() {
  const [mag, setMag] = useState(400)
  const [aperture, setAperture] = useState(6)
  const [focus, setFocus] = useState(50)
  const data = useRef({ mag, aperture, focus })
  useEffect(() => {
    data.current = { mag, aperture, focus }
  }, [mag, aperture, focus])

  const brightness = clamp((aperture / 10) * (1 - 0.32 * Math.log10(mag / 100)), 0.05, 1)
  const clarity = Math.exp(-((focus - 50) ** 2) / (2 * 11 ** 2))
  const focusOffset = (focus - 50) * 0.8

  const { wrapRef, canvasRef } = useCanvas(440, ({ ctx, w, h, t }) => {
    background(ctx, w, h)
    const d = data.current
    const b = clamp((d.aperture / 10) * (1 - 0.32 * Math.log10(d.mag / 100)), 0.05, 1)
    const sharp = Math.exp(-((d.focus - 50) ** 2) / (2 * 11 ** 2))
    const viewR = Math.min(78, w * 0.165)
    const viewCX = w - viewR - 18
    const viewCY = 232
    const axisX = Math.min(150, Math.max(84, w * 0.26))
    const baseY = h - 58
    const stageY = h - 202
    const lensY = h - 146

    // 底座与镜臂
    ctx.fillStyle = 'rgba(51, 65, 85, 0.95)'
    ctx.beginPath()
    ctx.roundRect(axisX - 52, baseY - 10, 112, 12, 6)
    ctx.fill()
    ctx.strokeStyle = 'rgba(148, 163, 184, 0.55)'
    ctx.lineWidth = 7
    ctx.beginPath()
    ctx.moveTo(axisX + 34, baseY - 10)
    ctx.lineTo(axisX + 34, 120)
    ctx.quadraticCurveTo(axisX + 34, 92, axisX + 2, 92)
    ctx.stroke()

    // 载物台与装片
    ctx.strokeStyle = 'rgba(148, 163, 184, 0.8)'
    ctx.lineWidth = 6
    ctx.beginPath()
    ctx.moveTo(axisX - 46, stageY)
    ctx.lineTo(axisX + 42, stageY)
    ctx.stroke()
    ctx.fillStyle = 'rgba(186, 230, 253, 0.35)'
    ctx.fillRect(axisX - 20, stageY - 6, 40, 5)
    ctx.fillStyle = 'rgba(74, 222, 128, 0.9)'
    ctx.beginPath()
    ctx.arc(axisX, stageY - 8, 4, 0, Math.PI * 2)
    ctx.fill()

    // 物镜、镜筒、目镜
    ctx.fillStyle = 'rgba(56, 189, 248, 0.3)'
    ctx.strokeStyle = 'rgba(125, 211, 252, 0.85)'
    ctx.lineWidth = 1.6
    ctx.beginPath()
    ctx.moveTo(axisX - 14, stageY - 8)
    ctx.lineTo(axisX - 9, stageY - 48)
    ctx.lineTo(axisX + 9, stageY - 48)
    ctx.lineTo(axisX + 14, stageY - 8)
    ctx.closePath()
    ctx.fill()
    ctx.stroke()
    ctx.strokeStyle = 'rgba(148, 163, 184, 0.85)'
    ctx.lineWidth = 9
    ctx.beginPath()
    ctx.moveTo(axisX, stageY - 48)
    ctx.lineTo(axisX, 118)
    ctx.stroke()
    ctx.strokeStyle = 'rgba(30, 41, 59, 0.9)'
    ctx.lineWidth = 4
    ctx.beginPath()
    ctx.moveTo(axisX, stageY - 48)
    ctx.lineTo(axisX, 118)
    ctx.stroke()
    ctx.fillStyle = 'rgba(251, 191, 36, 0.35)'
    ctx.strokeStyle = 'rgba(251, 191, 36, 0.9)'
    ctx.lineWidth = 1.5
    ctx.beginPath()
    ctx.roundRect(axisX - 14, 92, 28, 24, 5)
    ctx.fill()
    ctx.stroke()

    // 光源与聚光镜
    const glow = ctx.createRadialGradient(axisX, baseY - 18, 2, axisX, baseY - 18, 28)
    glow.addColorStop(0, `rgba(250, 204, 21, ${0.25 + b * 0.5})`)
    glow.addColorStop(1, 'rgba(250, 204, 21, 0)')
    ctx.fillStyle = glow
    ctx.beginPath()
    ctx.arc(axisX, baseY - 18, 28, 0, Math.PI * 2)
    ctx.fill()
    ctx.fillStyle = '#facc15'
    ctx.beginPath()
    ctx.arc(axisX, baseY - 18, 7, 0, Math.PI * 2)
    ctx.fill()
    ctx.strokeStyle = 'rgba(125, 211, 252, 0.8)'
    ctx.lineWidth = 2
    ctx.beginPath()
    ctx.ellipse(axisX, lensY, 14 + d.aperture * 1.5, 5, 0, 0, Math.PI * 2)
    ctx.stroke()

    // 光路
    ctx.strokeStyle = `rgba(250, 204, 21, ${0.12 + b * 0.45})`
    ctx.lineWidth = 1.5
    const spread = 6 + d.aperture * 2.4
    for (const s of [-1, 1]) {
      ctx.beginPath()
      ctx.moveTo(axisX + s * 5, baseY - 20)
      ctx.lineTo(axisX + s * spread, lensY - 2)
      ctx.lineTo(axisX + s * 6, stageY - 8)
      ctx.stroke()
      ctx.beginPath()
      ctx.moveTo(axisX + s * 6, stageY - 12)
      ctx.lineTo(axisX + s * 4, 100)
      ctx.stroke()
    }

    // 观察视野
    ctx.save()
    ctx.beginPath()
    ctx.arc(viewCX, viewCY, viewR, 0, Math.PI * 2)
    ctx.clip()
    const grd = ctx.createRadialGradient(viewCX, viewCY, 2, viewCX, viewCY, viewR)
    grd.addColorStop(0, `rgba(250, 240, 200, ${0.08 + b * 0.24})`)
    grd.addColorStop(0.7, `rgba(190, 210, 160, ${0.05 + b * 0.16})`)
    grd.addColorStop(1, `rgba(60, 72, 60, ${0.18 + b * 0.12})`)
    ctx.fillStyle = grd
    ctx.fillRect(viewCX - viewR, viewCY - viewR, viewR * 2, viewR * 2)

    const scale = d.mag / 100
    const cw = 9 + scale * 2.2
    const chh = cw * 0.62
    const startX = viewCX - viewR - cw
    const startY = viewCY - viewR - chh
    const cols = Math.ceil((viewR * 2) / cw) + 3
    const rows = Math.ceil((viewR * 2) / chh) + 3
    ctx.filter = `blur(${((1 - sharp) * 3.2).toFixed(2)}px)`
    for (let row = 0; row < rows; row++) {
      const yy = startY + row * chh
      const offset = (row % 2) * cw * 0.5
      for (let col = 0; col < cols; col++) {
        const xx = startX + col * cw + offset
        if (Math.hypot(xx + cw / 2 - viewCX, yy + chh / 2 - viewCY) > viewR + cw * 0.7) continue
        ctx.fillStyle = `rgba(134, 239, 172, ${0.04 + sharp * 0.1})`
        ctx.strokeStyle = `rgba(187, 247, 208, ${0.16 + sharp * 0.55})`
        ctx.lineWidth = 1.2
        ctx.beginPath()
        ctx.roundRect(xx + 1, yy + 1, cw - 2, chh - 2, 2)
        ctx.fill()
        ctx.stroke()
        ctx.fillStyle = `rgba(250, 204, 21, ${0.12 + sharp * 0.5})`
        ctx.beginPath()
        ctx.arc(xx + cw / 2, yy + chh / 2, Math.max(1.2, cw * 0.07), 0, Math.PI * 2)
        ctx.fill()
      }
    }
    ctx.filter = 'none'

    const vg = ctx.createRadialGradient(viewCX, viewCY, viewR * 0.28, viewCX, viewCY, viewR)
    vg.addColorStop(0, 'rgba(0, 0, 0, 0)')
    vg.addColorStop(1, `rgba(2, 6, 23, ${0.6 - b * 0.22})`)
    ctx.fillStyle = vg
    ctx.fillRect(viewCX - viewR, viewCY - viewR, viewR * 2, viewR * 2)
    ctx.restore()

    ctx.strokeStyle = 'rgba(148, 163, 184, 0.85)'
    ctx.lineWidth = 3
    ctx.beginPath()
    ctx.arc(viewCX, viewCY, viewR, 0, Math.PI * 2)
    ctx.stroke()
    if (sharp > 0.78) {
      ctx.strokeStyle = `rgba(74, 222, 128, ${0.35 + 0.2 * Math.sin(t * 2.4)})`
      ctx.lineWidth = 1.5
      ctx.beginPath()
      ctx.arc(viewCX, viewCY, viewR + 5, 0, Math.PI * 2)
      ctx.stroke()
    }

    label(ctx, `放大 ${d.mag}× · 光圈 ${d.aperture}`, 16, 26, { size: 12 })
    label(ctx, `视野亮度 ${(b * 100).toFixed(0)}%`, 16, 48, { size: 11, color: '#fbbf24' })
    label(ctx, sharp > 0.8 ? '物像清晰' : sharp > 0.45 ? '轻微模糊' : '物像模糊', w - 16, 26, {
      align: 'right',
      size: 12,
      color: sharp > 0.8 ? '#4ade80' : sharp > 0.45 ? '#fbbf24' : '#f87171',
    })
    label(ctx, '目镜', axisX + 18, 108, { size: 9, color: 'rgba(148, 163, 184, 0.8)' })
    label(ctx, '物镜', axisX + 20, stageY - 26, { size: 9, color: 'rgba(148, 163, 184, 0.8)' })
    label(ctx, '载物台', axisX + 22, stageY + 16, { size: 9, color: 'rgba(148, 163, 184, 0.8)' })
    label(ctx, '光圈', axisX + 30, lensY + 4, { size: 9, color: 'rgba(148, 163, 184, 0.8)' })
    label(ctx, '光源', axisX + 18, baseY - 16, { size: 9, color: 'rgba(148, 163, 184, 0.8)' })
    label(ctx, '观察视野', viewCX, viewCY + viewR + 20, {
      align: 'center',
      size: 10,
      color: 'rgba(148, 163, 184, 0.8)',
    })
  })

  return (
    <DemoShell
      wrapRef={wrapRef}
      canvasRef={canvasRef}
      controls={
        <>
          <Range label="放大倍数" value={mag} unit="×" min={100} max={1000} step={50} onChange={setMag} />
          <Range label="光圈大小" value={aperture} min={2} max={10} step={1} onChange={setAperture} />
          <Range label="调焦位置" value={focus} min={0} max={100} step={1} onChange={setFocus} />
        </>
      }
      readouts={[
        { label: '放大倍数', value: `${mag}×` },
        { label: '视野亮度', value: `${(brightness * 100).toFixed(0)}%`, color: '#fbbf24' },
        { label: '清晰度', value: `${(clarity * 100).toFixed(0)}%`, color: clarity > 0.8 ? '#4ade80' : clarity > 0.45 ? '#fbbf24' : '#f87171' },
        { label: '焦面偏差', value: `${focusOffset.toFixed(1)} μm` },
      ]}
      note="显微镜的物镜成倒立放大的实像，目镜再把它放大，所以视野中的物像是上下、左右都颠倒的。放大倍数越大，视野越暗、范围越小；调焦时要先用低倍镜找到物像，换高倍镜后只能用细准焦螺旋微调。"
    />
  )
}

/* 2. 减数分裂 */
export function MeiosisDemo() {
  const [division, setDivision] = useState('m1')
  const [step, setStep] = useState(0)
  const data = useRef({ division, step })
  useEffect(() => {
    data.current = { division, step }
  }, [division, step])

  const stageNames = {
    m1: ['前期（联会）', '中期（同源染色体排列）', '后期（同源染色体分离）', '末期（两个子细胞）'],
    m2: ['前期', '中期', '后期（姐妹染色单体分开）', '末期（四个子细胞）'],
  }
  const divisionName = division === 'm1' ? '减数第一次分裂' : '减数第二次分裂'

  let chr = 4
  let dna = 8
  let chromatid = 8
  let pairs = 2
  if (division === 'm1' && step === 3) {
    chr = 2
    dna = 4
    chromatid = 4
    pairs = 0
  } else if (division === 'm2') {
    if (step <= 1) {
      chr = 2
      dna = 4
      chromatid = 4
      pairs = 0
    } else if (step === 2) {
      chr = 4
      dna = 4
      chromatid = 0
      pairs = 0
    } else {
      chr = 2
      dna = 2
      chromatid = 0
      pairs = 0
    }
  }

  const { wrapRef, canvasRef } = useCanvas(440, ({ ctx, w, h, t }) => {
    background(ctx, w, h)
    const d = data.current
    const cx = w / 2
    const cy = h * 0.5
    const R = Math.min(112, h * 0.27)
    const drift = Math.sin(t * 1.2) * 1.5
    const small = R * 0.58

    const cell = (x, y, r, alpha = 0.1) => {
      ctx.fillStyle = `rgba(56, 189, 248, ${alpha})`
      ctx.strokeStyle = 'rgba(147, 197, 253, 0.65)'
      ctx.lineWidth = 2
      ctx.beginPath()
      ctx.arc(x, y, r, 0, Math.PI * 2)
      ctx.fill()
      ctx.stroke()
    }
    const pole = (x, y) => {
      ctx.fillStyle = 'rgba(226, 232, 240, 0.75)'
      ctx.beginPath()
      ctx.arc(x, y, 3, 0, Math.PI * 2)
      ctx.fill()
    }

    if (d.division === 'm1') {
      if (d.step <= 1) {
        cell(cx, cy, R)
        if (d.step === 0) {
          drawChrom(ctx, cx - R * 0.32 - 10, cy - 18 + drift, 46, '#f87171', 'x', -0.12)
          drawChrom(ctx, cx - R * 0.32 + 10, cy - 18 + drift, 46, '#60a5fa', 'x', 0.12)
          drawChrom(ctx, cx + R * 0.28 - 10, cy + 28 - drift, 46, '#4ade80', 'x', 0.12)
          drawChrom(ctx, cx + R * 0.28 + 10, cy + 28 - drift, 46, '#c084fc', 'x', -0.12)
          label(ctx, '同源染色体两两配对，形成四分体', cx, cy + R + 22, {
            align: 'center',
            size: 10,
            color: '#7dd3fc',
          })
        } else {
          ctx.setLineDash([5, 6])
          ctx.strokeStyle = 'rgba(148, 163, 184, 0.5)'
          ctx.lineWidth = 1.5
          ctx.beginPath()
          ctx.moveTo(cx, cy - R + 10)
          ctx.lineTo(cx, cy + R - 10)
          ctx.stroke()
          ctx.setLineDash([])
          pole(cx, cy - R + 8)
          pole(cx, cy + R - 8)
          ctx.strokeStyle = 'rgba(148, 163, 184, 0.28)'
          ctx.lineWidth = 1
          for (const off of [-52, 52]) {
            ctx.beginPath()
            ctx.moveTo(cx, cy - R + 8)
            ctx.lineTo(cx - 12, cy + off)
            ctx.moveTo(cx, cy - R + 8)
            ctx.lineTo(cx + 12, cy + off)
            ctx.moveTo(cx, cy + R - 8)
            ctx.lineTo(cx - 12, cy + off)
            ctx.moveTo(cx, cy + R - 8)
            ctx.lineTo(cx + 12, cy + off)
            ctx.stroke()
          }
          drawChrom(ctx, cx - 13, cy - 52 + drift, 46, '#f87171', 'x', -0.08)
          drawChrom(ctx, cx + 13, cy - 52 + drift, 46, '#60a5fa', 'x', 0.08)
          drawChrom(ctx, cx - 13, cy + 52 - drift, 46, '#4ade80', 'x', 0.08)
          drawChrom(ctx, cx + 13, cy + 52 - drift, 46, '#c084fc', 'x', -0.08)
          label(ctx, '同源染色体成对排列在赤道板两侧', cx, cy + R + 22, {
            align: 'center',
            size: 10,
            color: '#7dd3fc',
          })
        }
      } else if (d.step === 2) {
        cell(cx, cy, R)
        pole(cx, cy - R + 8)
        pole(cx, cy + R - 8)
        arrow(ctx, cx - 16, cy - 52, cx - R * 0.48, cy - 52, 'rgba(248, 113, 113, 0.55)', 1.5)
        arrow(ctx, cx + 16, cy - 52, cx + R * 0.48, cy - 52, 'rgba(96, 165, 250, 0.55)', 1.5)
        arrow(ctx, cx - 16, cy + 52, cx - R * 0.48, cy + 52, 'rgba(74, 222, 128, 0.5)', 1.5)
        arrow(ctx, cx + 16, cy + 52, cx + R * 0.48, cy + 52, 'rgba(192, 132, 252, 0.55)', 1.5)
        drawChrom(ctx, cx - R * 0.5, cy - 52 + drift, 46, '#f87171', 'x', -0.18)
        drawChrom(ctx, cx - R * 0.5, cy + 52 - drift, 46, '#4ade80', 'x', 0.18)
        drawChrom(ctx, cx + R * 0.5, cy - 52 + drift, 46, '#60a5fa', 'x', 0.18)
        drawChrom(ctx, cx + R * 0.5, cy + 52 - drift, 46, '#c084fc', 'x', -0.18)
        label(ctx, '同源染色体分离，非同源染色体自由组合', cx, cy + R + 22, {
          align: 'center',
          size: 10,
          color: '#fbbf24',
        })
      } else {
        const c1 = cx - R * 0.55
        const c2 = cx + R * 0.55
        cell(c1, cy, small)
        cell(c2, cy, small)
        drawChrom(ctx, c1 - 10, cy - 14 + drift, 38, '#f87171', 'x', -0.14)
        drawChrom(ctx, c1 + 10, cy + 14 - drift, 38, '#4ade80', 'x', 0.14)
        drawChrom(ctx, c2 - 10, cy - 14 + drift, 38, '#60a5fa', 'x', 0.14)
        drawChrom(ctx, c2 + 10, cy + 14 - drift, 38, '#c084fc', 'x', -0.14)
        label(ctx, '细胞一分为二，染色体数目减半', cx, cy + small + 30, {
          align: 'center',
          size: 10,
          color: '#4ade80',
        })
      }
    } else {
      if (d.step <= 1) {
        const c1 = cx - small * 1.05
        const c2 = cx + small * 1.05
        cell(c1, cy, small)
        cell(c2, cy, small)
        if (d.step === 1) {
          ctx.setLineDash([4, 5])
          ctx.strokeStyle = 'rgba(148, 163, 184, 0.4)'
          ctx.lineWidth = 1
          for (const cc of [c1, c2]) {
            ctx.beginPath()
            ctx.moveTo(cc - small + 6, cy)
            ctx.lineTo(cc + small - 6, cy)
            ctx.stroke()
          }
          ctx.setLineDash([])
        }
        ;[
          [c1, '#f87171', '#4ade80'],
          [c2, '#60a5fa', '#c084fc'],
        ].forEach(([cc, colorA, colorB]) => {
          if (d.step === 0) {
            drawChrom(ctx, cc - 18, cy - 34 + drift, 34, colorA, 'x', -0.18)
            drawChrom(ctx, cc + 18, cy + 34 - drift, 34, colorB, 'x', 0.18)
          } else {
            drawChrom(ctx, cc - 34, cy, 34, colorA, 'x', -0.1)
            drawChrom(ctx, cc + 34, cy, 34, colorB, 'x', 0.1)
          }
        })
        label(ctx, d.step === 0 ? '两个子细胞中无同源染色体' : '着丝粒排列在赤道板上', cx, cy + small + 30, {
          align: 'center',
          size: 10,
          color: '#7dd3fc',
        })
      } else if (d.step === 2) {
        const c1 = cx - small * 1.05
        const c2 = cx + small * 1.05
        cell(c1, cy, small)
        cell(c2, cy, small)
        ;[
          [c1, '#f87171', '#4ade80'],
          [c2, '#60a5fa', '#c084fc'],
        ].forEach(([cc, colorA, colorB]) => {
          arrow(ctx, cc - 10, cy, cc - 10, cy - small * 0.55, 'rgba(148, 163, 184, 0.4)', 1.2)
          arrow(ctx, cc + 10, cy, cc + 10, cy + small * 0.55, 'rgba(148, 163, 184, 0.4)', 1.2)
          drawChrom(ctx, cc - 22, cy - small * 0.58, 30, colorA, 'single', -0.12)
          drawChrom(ctx, cc + 22, cy - small * 0.58, 30, colorA, 'single', 0.12)
          drawChrom(ctx, cc - 22, cy + small * 0.58, 30, colorB, 'single', -0.12)
          drawChrom(ctx, cc + 22, cy + small * 0.58, 30, colorB, 'single', 0.12)
        })
        label(ctx, '姐妹染色单体分开，分别移向两极', cx, cy + small + 30, {
          align: 'center',
          size: 10,
          color: '#fbbf24',
        })
      } else {
        const r2 = R * 0.4
        const spots = [
          [cx - R * 0.5, cy - R * 0.42],
          [cx + R * 0.5, cy - R * 0.42],
          [cx - R * 0.5, cy + R * 0.42],
          [cx + R * 0.5, cy + R * 0.42],
        ]
        const palette = [
          ['#f87171', '#4ade80'],
          ['#60a5fa', '#c084fc'],
          ['#f87171', '#4ade80'],
          ['#60a5fa', '#c084fc'],
        ]
        spots.forEach(([sx, sy], i) => {
          cell(sx, sy, r2, 0.08)
          drawChrom(ctx, sx - 8, sy - 8, 24, palette[i][0], 'single', -0.2)
          drawChrom(ctx, sx + 8, sy + 8, 24, palette[i][1], 'single', 0.2)
        })
        label(ctx, '形成四个子细胞，染色体数为体细胞的一半', cx, cy + R * 0.42 + r2 + 28, {
          align: 'center',
          size: 10,
          color: '#4ade80',
        })
      }
    }

    label(ctx, divisionName, 16, 26, { size: 13 })
    label(ctx, stageNames[d.division][d.step], 16, 48, { size: 11, color: 'rgba(148, 163, 184, 0.9)' })
    label(ctx, '染色体复制一次，细胞连续分裂两次', w - 16, 26, {
      align: 'right',
      size: 10,
      color: 'rgba(148, 163, 184, 0.8)',
    })
  })

  return (
    <DemoShell
      wrapRef={wrapRef}
      canvasRef={canvasRef}
      controls={
        <>
          <Choice
            label="分裂过程"
            value={division}
            onChange={(v) => {
              setDivision(v)
              setStep(0)
            }}
            options={[
              { value: 'm1', label: '减数第一次分裂' },
              { value: 'm2', label: '减数第二次分裂' },
            ]}
          />
          <Range label="分裂阶段" value={step} display={stageNames[division][step]} min={0} max={3} step={1} onChange={setStep} />
        </>
      }
      readouts={[
        { label: '染色体数', value: `${chr} 条` },
        { label: 'DNA 分子数', value: `${dna} 个` },
        { label: '染色单体数', value: `${chromatid} 条` },
        { label: '同源染色体', value: `${pairs} 对` },
        { label: '所在细胞', value: '每个细胞' },
      ]}
      note="减数分裂的关键是“染色体复制一次、细胞连续分裂两次”。减数第一次分裂后期同源染色体分离，使子细胞染色体数目减半；减数第二次分裂后期姐妹染色单体分开，最终形成四个单倍体子细胞。图中以 2 对同源染色体为例，人体体细胞实际有 23 对。"
    />
  )
}

/* 3. 细胞呼吸与发酵 */
export function FermentationDemo() {
  const [mode, setMode] = useState('aerobic')
  const [glucose, setGlucose] = useState(4)
  const data = useRef({ mode, glucose })
  useEffect(() => {
    data.current = { mode, glucose }
  }, [mode, glucose])

  const perGlucose = mode === 'aerobic' ? 30 : 2
  const atp = glucose * perGlucose
  const co2 = mode === 'aerobic' ? glucose * 6 : mode === 'alcohol' ? glucose * 2 : 0
  const productAmount = mode === 'aerobic' ? glucose * 6 : glucose * 2
  const productName = mode === 'aerobic' ? '水（H₂O）' : mode === 'alcohol' ? '酒精（C₂H₅OH）' : '乳酸（C₃H₆O₃）'
  const modeName = mode === 'aerobic' ? '有氧呼吸' : mode === 'alcohol' ? '酒精发酵' : '乳酸发酵'

  const { wrapRef, canvasRef } = useCanvas(440, ({ ctx, w, h, t }) => {
    background(ctx, w, h)
    const d = data.current
    const gx = 18
    const gw = clamp(w * 0.19, 62, 110)
    const mx = gx + gw + 18
    const mw = clamp(w * 0.27, 82, 160)
    const px = mx + mw + 18
    const pw = w - px - 18
    const by = 112
    const bh = 210
    const panel = (x, y, ww, hh, accent) => {
      ctx.fillStyle = 'rgba(15, 23, 42, 0.72)'
      ctx.strokeStyle = accent
      ctx.lineWidth = 1.5
      ctx.beginPath()
      ctx.roundRect(x, y, ww, hh, 12)
      ctx.fill()
      ctx.stroke()
    }

    label(ctx, '葡萄糖', gx + gw / 2, by - 10, { align: 'center', size: 11, color: '#fbbf24' })
    label(ctx, mode === 'aerobic' ? '细胞质基质与线粒体' : '细胞质基质', mx + mw / 2, by - 10, {
      align: 'center',
      size: 10,
      color: '#7dd3fc',
    })
    label(ctx, mode === 'aerobic' ? '线粒体' : '发酵产物', px + pw / 2, by - 10, {
      align: 'center',
      size: 11,
      color: mode === 'aerobic' ? '#4ade80' : '#f87171',
    })

    panel(gx, by, gw, bh, 'rgba(251, 191, 36, 0.5)')
    panel(mx, by, mw, bh, 'rgba(56, 189, 248, 0.45)')
    panel(px, by, pw, bh, mode === 'aerobic' ? 'rgba(74, 222, 128, 0.5)' : 'rgba(248, 113, 113, 0.45)')

    // 葡萄糖分子
    for (let i = 0; i < d.glucose; i++) {
      const col = i % 2
      const row = Math.floor(i / 2)
      ctx.fillStyle = 'rgba(251, 191, 36, 0.85)'
      ctx.beginPath()
      ctx.arc(gx + gw / 2 + (col - 0.5) * 18, by + 22 + row * 17, 4.5, 0, Math.PI * 2)
      ctx.fill()
    }
    label(ctx, `×${d.glucose}`, gx + gw / 2, by + bh - 16, { align: 'center', size: 12, color: '#fde68a' })

    // 糖酵解
    ctx.fillStyle = 'rgba(56, 189, 248, 0.12)'
    ctx.strokeStyle = 'rgba(125, 211, 252, 0.75)'
    ctx.lineWidth = 2
    ctx.beginPath()
    ctx.arc(mx + mw / 2, by + 70, Math.min(30, mw * 0.28), 0, Math.PI * 2)
    ctx.fill()
    ctx.stroke()
    label(ctx, '糖酵解', mx + mw / 2, by + 74, { align: 'center', size: 11, color: '#bae6fd' })
    label(ctx, '2 丙酮酸', mx + mw / 2, by + 118, { align: 'center', size: 10, color: 'rgba(226, 232, 240, 0.8)' })
    ctx.fillStyle = 'rgba(74, 222, 128, 0.16)'
    ctx.strokeStyle = 'rgba(74, 222, 128, 0.8)'
    ctx.lineWidth = 1.2
    ctx.beginPath()
    ctx.roundRect(mx + mw / 2 - 34, by + bh - 46, 68, 24, 12)
    ctx.fill()
    ctx.stroke()
    label(ctx, '净得 2 ATP', mx + mw / 2, by + bh - 30, { align: 'center', size: 10, color: '#86efac' })

    // 产物区
    if (d.mode === 'aerobic') {
      const mcx = px + pw / 2
      const mcy = by + 62
      ctx.fillStyle = 'rgba(74, 222, 128, 0.12)'
      ctx.strokeStyle = 'rgba(74, 222, 128, 0.75)'
      ctx.lineWidth = 2
      ctx.beginPath()
      ctx.ellipse(mcx, mcy, Math.min(36, pw * 0.34), Math.min(22, pw * 0.2), -0.25, 0, Math.PI * 2)
      ctx.fill()
      ctx.stroke()
      ctx.strokeStyle = 'rgba(134, 239, 172, 0.4)'
      ctx.lineWidth = 1
      for (let i = -2; i <= 2; i++) {
        ctx.beginPath()
        ctx.moveTo(mcx - 24, mcy + i * 5)
        ctx.quadraticCurveTo(mcx, mcy + i * 5 + 4, mcx + 24, mcy + i * 5)
        ctx.stroke()
      }
      label(ctx, 'O₂', mcx, by + 20, { align: 'center', size: 10, color: '#7dd3fc' })
      label(ctx, `${d.glucose * 6} CO₂`, mcx, by + 116, { align: 'center', size: 10, color: '#fca5a5' })
      label(ctx, `${d.glucose * 6} H₂O`, mcx, by + 138, { align: 'center', size: 10, color: '#7dd3fc' })
      label(ctx, `约 ${d.glucose * 28} ATP`, mcx, by + 166, { align: 'center', size: 10, color: '#86efac' })
    } else {
      const mcx = px + pw / 2
      const isAlcohol = d.mode === 'alcohol'
      for (let i = 0; i < Math.min(6, d.glucose); i++) {
        const ang = i * 1.7
        ctx.fillStyle = isAlcohol ? 'rgba(248, 113, 113, 0.75)' : 'rgba(251, 191, 36, 0.75)'
        ctx.beginPath()
        ctx.arc(mcx + Math.cos(ang) * 14, by + 64 + Math.sin(ang) * 14, 5, 0, Math.PI * 2)
        ctx.fill()
      }
      label(ctx, isAlcohol ? '酒精' : '乳酸', mcx, by + 112, {
        align: 'center',
        size: 11,
        color: isAlcohol ? '#fca5a5' : '#fde68a',
      })
      label(ctx, `${d.glucose * 2} 分子`, mcx, by + 132, { align: 'center', size: 10, color: 'rgba(226,232,240,0.8)' })
      label(ctx, isAlcohol ? `${d.glucose * 2} CO₂` : '不产生 CO₂', mcx, by + 156, {
        align: 'center',
        size: 10,
        color: isAlcohol ? '#fca5a5' : 'rgba(148, 163, 184, 0.8)',
      })
      label(ctx, '2 ATP / 葡萄糖', mcx, by + 180, { align: 'center', size: 10, color: '#86efac' })
    }

    // 流动箭头
    const pathA = [
      [gx + gw, by + 70],
      [mx, by + 70],
    ]
    const pathB = [
      [mx + mw, by + 70],
      [px, by + 70],
    ]
    arrow(ctx, gx + gw + 2, by + 70, mx - 4, by + 70, 'rgba(251, 191, 36, 0.65)', 2)
    arrow(ctx, mx + mw + 2, by + 70, px - 4, by + 70, 'rgba(56, 189, 248, 0.65)', 2)
    movingDots(ctx, pathA, Math.min(10, 2 + d.glucose), t, 0.32, 'rgba(251, 191, 36, 0.95)', 2.4)
    movingDots(ctx, pathB, Math.min(12, 3 + d.glucose), t, 0.3, 'rgba(125, 211, 252, 0.95)', 2.2)

    if (d.mode === 'aerobic') {
      arrow(ctx, px + pw * 0.8, by + 18, px + pw * 0.62, by + 42, 'rgba(125, 211, 252, 0.7)', 1.5)
    }

    label(ctx, modeName, 16, 26, { size: 13 })
    label(ctx, `葡萄糖 ${d.glucose} 份`, 16, 48, { size: 11, color: 'rgba(148, 163, 184, 0.9)' })
    label(ctx, '细胞呼吸的本质是分解有机物、释放能量', w - 16, 26, {
      align: 'right',
      size: 10,
      color: 'rgba(148, 163, 184, 0.8)',
    })
    label(ctx, d.mode === 'aerobic' ? '氧气充足，有机物被彻底分解' : '缺氧条件下，有机物分解不彻底', w / 2, h - 26, {
      align: 'center',
      size: 10,
      color: d.mode === 'aerobic' ? '#4ade80' : '#fbbf24',
    })
  })

  return (
    <DemoShell
      wrapRef={wrapRef}
      canvasRef={canvasRef}
      controls={
        <>
          <Choice
            label="呼吸方式"
            value={mode}
            onChange={setMode}
            options={[
              { value: 'aerobic', label: '有氧呼吸' },
              { value: 'alcohol', label: '酒精发酵' },
              { value: 'lactate', label: '乳酸发酵' },
            ]}
          />
          <Range label="葡萄糖量" value={glucose} unit=" 份" min={1} max={10} step={1} onChange={setGlucose} />
        </>
      }
      readouts={[
        { label: '每分子葡萄糖 ATP', value: `${perGlucose} 个`, color: mode === 'aerobic' ? '#4ade80' : '#fbbf24' },
        { label: 'ATP 总量', value: `${atp} 个` },
        { label: 'CO₂ 总量', value: `${co2} 分子` },
        { label: '酒精 / 乳酸', value: mode === 'aerobic' ? '不产生' : `${productAmount} 分子` },
        { label: '主要产物', value: mode === 'aerobic' ? 'CO₂ 和 H₂O' : productName },
      ]}
      note="有氧呼吸把葡萄糖彻底氧化分解为二氧化碳和水，一分子葡萄糖可合成约 30 个 ATP；无氧呼吸只在细胞质基质中进行，产物是酒精和二氧化碳或乳酸，每分子葡萄糖只净得 2 个 ATP，能量利用效率低得多。"
    />
  )
}

/* 4. 植物激素 */
export function AuxinDemo() {
  const [conc, setConc] = useState(45)
  const [days, setDays] = useState(7)
  const data = useRef({ conc, days })
  useEffect(() => {
    data.current = { conc, days }
  }, [conc, days])

  const logC = -12 + conc * 0.1
  const response = (log, opt, width) => {
    const x = (log - opt) / width
    const promote = 100 * Math.exp(-x * x)
    const inhibit = 45 * clamp((x - 0.8) / 1.6, 0, 1)
    return promote - inhibit
  }
  const rootR = response(logC, -10, 1.0)
  const budR = response(logC, -8, 1.2)
  const stemR = response(logC, -5, 1.5)
  const concentrate = (v) => (v >= 0 ? `+${v.toFixed(0)}%` : `${v.toFixed(0)}%`)

  const { wrapRef, canvasRef } = useCanvas(440, ({ ctx, w, h, t }) => {
    background(ctx, w, h)
    const d = data.current
    const lc = -12 + d.conc * 0.1
    const rRoot = response(lc, -10, 1.0)
    const rBud = response(lc, -8, 1.2)
    const rStem = response(lc, -5, 1.5)

    const gx = 44
    const gy = 56
    const gw = Math.min(w * 0.56, 330)
    const gh = h - 132
    const yOf = (v) => gy + ((100 - v) / 150) * gh
    const xOf = (l) => gx + ((l + 12) / 10) * gw

    // 网格与坐标轴
    ctx.strokeStyle = 'rgba(148, 163, 184, 0.16)'
    ctx.lineWidth = 1
    for (const v of [100, 50, 0, -50]) {
      const yy = yOf(v)
      ctx.beginPath()
      ctx.moveTo(gx, yy)
      ctx.lineTo(gx + gw, yy)
      ctx.stroke()
      label(ctx, `${v}`, gx - 6, yy + 3, { align: 'right', size: 8, color: 'rgba(148, 163, 184, 0.7)' })
    }
    ctx.strokeStyle = 'rgba(226, 232, 240, 0.55)'
    ctx.lineWidth = 1.5
    ctx.beginPath()
    ctx.moveTo(gx, gy)
    ctx.lineTo(gx, gy + gh)
    ctx.moveTo(gx, yOf(0))
    ctx.lineTo(gx + gw, yOf(0))
    ctx.stroke()
    label(ctx, '促进', gx + 4, gy + 12, { size: 9, color: '#4ade80' })
    label(ctx, '抑制', gx + 4, gy + gh - 4, { size: 9, color: '#f87171' })
    label(ctx, '生长素浓度（mol/L）', gx + gw, gy + gh + 20, { align: 'right', size: 9, color: 'rgba(148, 163, 184, 0.8)' })
    for (const e of [-12, -9, -6, -3]) {
      const xx = xOf(e)
      label(ctx, `10^${e}`, xx, gy + gh + 14, { align: 'center', size: 8, color: 'rgba(148, 163, 184, 0.65)' })
    }

    // 三条反应曲线
    const curves = [
      { opt: -10, width: 1.0, color: 'rgba(56, 189, 248, 0.95)', name: '根' },
      { opt: -8, width: 1.2, color: 'rgba(74, 222, 128, 0.95)', name: '芽' },
      { opt: -5, width: 1.5, color: 'rgba(251, 191, 36, 0.95)', name: '茎' },
    ]
    for (const c of curves) {
      ctx.strokeStyle = c.color
      ctx.lineWidth = 2
      ctx.beginPath()
      for (let i = 0; i <= 120; i++) {
        const l = -12 + (i / 120) * 10
        const v = response(l, c.opt, c.width)
        const xx = xOf(l)
        const yy = yOf(v)
        if (i === 0) ctx.moveTo(xx, yy)
        else ctx.lineTo(xx, yy)
      }
      ctx.stroke()
      const peakX = xOf(c.opt)
      label(ctx, c.name, peakX, yOf(100) - 7, { align: 'center', size: 9, color: c.color })
    }

    // 当前浓度游标
    ctx.setLineDash([4, 5])
    ctx.strokeStyle = 'rgba(226, 232, 240, 0.5)'
    ctx.lineWidth = 1
    ctx.beginPath()
    ctx.moveTo(xOf(lc), gy)
    ctx.lineTo(xOf(lc), gy + gh)
    ctx.stroke()
    ctx.setLineDash([])
    const pts = [
      [rRoot, 'rgba(56, 189, 248, 1)'],
      [rBud, 'rgba(74, 222, 128, 1)'],
      [rStem, 'rgba(251, 191, 36, 1)'],
    ]
    for (const [v, color] of pts) {
      ctx.fillStyle = color
      ctx.beginPath()
      ctx.arc(xOf(lc), yOf(v), 4, 0, Math.PI * 2)
      ctx.fill()
    }

    // 幼苗
    const sx = Math.min(w - 58, gx + gw + 78)
    const soilY = h - 92
    const rootLen = (30 + clamp(rRoot, 0, 100) * 0.5) * (0.5 + d.days * 0.045)
    const stemLen = (76 + clamp(rStem, -50, 100) * 0.5) * (0.5 + d.days * 0.045)
    const tipY = soilY - stemLen
    const sway = Math.sin(t * 1.2) * 3

    ctx.fillStyle = 'rgba(120, 53, 15, 0.5)'
    ctx.fillRect(sx - 46, soilY, 92, 26)

    // 根
    ctx.strokeStyle = rRoot >= 0 ? 'rgba(251, 191, 36, 0.9)' : 'rgba(248, 113, 113, 0.9)'
    ctx.lineWidth = 3
    ctx.lineCap = 'round'
    ctx.beginPath()
    ctx.moveTo(sx, soilY)
    ctx.quadraticCurveTo(sx - 10, soilY + rootLen * 0.55, sx + 4, soilY + rootLen)
    ctx.stroke()
    for (let i = 1; i <= 3; i++) {
      const yy = soilY + (rootLen * i) / 4
      ctx.beginPath()
      ctx.moveTo(sx + (i % 2 ? 1 : 3), yy)
      ctx.lineTo(sx + (i % 2 ? -12 : 14), yy + 8)
      ctx.stroke()
    }

    // 茎
    ctx.strokeStyle = rStem >= 0 ? 'rgba(74, 222, 128, 0.9)' : 'rgba(248, 113, 113, 0.85)'
    ctx.lineWidth = 5
    ctx.beginPath()
    ctx.moveTo(sx, soilY)
    ctx.quadraticCurveTo(sx + sway, soilY - stemLen * 0.5, sx + sway * 1.6, tipY)
    ctx.stroke()

    // 叶片
    for (const side of [-1, 1]) {
      const ly = soilY - stemLen * 0.58
      ctx.save()
      ctx.translate(sx + sway * 0.6, ly)
      ctx.rotate(side * 0.6 + sway * 0.01)
      ctx.fillStyle = rStem >= 0 ? 'rgba(34, 197, 94, 0.75)' : 'rgba(180, 83, 9, 0.75)'
      ctx.beginPath()
      ctx.ellipse(side * 20, 0, 22, 9, 0, 0, Math.PI * 2)
      ctx.fill()
      ctx.restore()
    }

    // 芽
    const budSize = clamp(6 + rBud * 0.05, 3, 12)
    ctx.fillStyle = rBud >= 0 ? 'rgba(134, 239, 172, 0.9)' : 'rgba(248, 113, 113, 0.85)'
    ctx.beginPath()
    ctx.arc(sx + sway * 1.6, tipY - 4, budSize, 0, Math.PI * 2)
    ctx.fill()

    label(ctx, '根', sx - 34, soilY + rootLen * 0.6, { size: 9, color: 'rgba(226, 232, 240, 0.8)' })
    label(ctx, '茎', sx + 8, soilY - stemLen * 0.35, { size: 9, color: 'rgba(226, 232, 240, 0.8)' })
    label(ctx, '芽', sx + 12, tipY + 2, { size: 9, color: 'rgba(226, 232, 240, 0.8)' })

    label(ctx, '生长素浓度', 16, 26, { size: 13 })
    label(ctx, `10^${lc.toFixed(1)} mol/L`, 16, 48, { size: 11, color: '#fbbf24' })
    label(ctx, rRoot >= 0 ? '根被促进' : '根被抑制', w - 16, 26, {
      align: 'right',
      size: 11,
      color: rRoot >= 0 ? '#4ade80' : '#f87171',
    })
  })

  return (
    <DemoShell
      wrapRef={wrapRef}
      canvasRef={canvasRef}
      controls={
        <>
          <Range
            label="生长素浓度"
            value={conc}
            display={`10^${logC.toFixed(1)} mol/L`}
            min={0}
            max={100}
            step={1}
            onChange={setConc}
          />
          <Range label="培养天数" value={days} unit=" 天" min={1} max={14} step={1} onChange={setDays} />
        </>
      }
      readouts={[
        { label: '根的反应', value: concentrate(rootR), color: rootR >= 0 ? '#4ade80' : '#f87171' },
        { label: '芽的反应', value: concentrate(budR), color: budR >= 0 ? '#4ade80' : '#f87171' },
        { label: '茎的反应', value: concentrate(stemR), color: stemR >= 0 ? '#4ade80' : '#f87171' },
        { label: '当前浓度', value: `10^${logC.toFixed(1)} mol/L` },
        { label: '培养天数', value: `${days} 天` },
      ]}
      note="生长素的作用具有两重性：低浓度促进生长，高浓度抑制生长。不同器官的敏感程度不同，根最敏感、芽次之、茎最不敏感，所以同一浓度对根可能已经抑制，对茎却仍在促进。"
    />
  )
}

/* 5. 生态金字塔 */
export function EcopyramidDemo() {
  const [efficiency, setEfficiency] = useState(10)
  const [levels, setLevels] = useState(4)
  const data = useRef({ efficiency, levels })
  useEffect(() => {
    data.current = { efficiency, levels }
  }, [efficiency, levels])

  const effFrac = efficiency / 100
  const energies = []
  const biomasses = []
  for (let i = 0; i < levels; i++) {
    energies.push(100000 * effFrac ** i)
    biomasses.push(1800 * effFrac ** i)
  }
  const topEnergy = energies[levels - 1]
  const topBiomass = biomasses[levels - 1]
  const totalEnergy = energies.reduce((a, b) => a + b, 0)
  const names = ['生产者', '初级消费者', '次级消费者', '三级消费者', '四级消费者', '五级消费者']

  const nice = (v) => {
    if (v >= 10000) return `${(v / 10000).toFixed(1)}×10⁴`
    if (v >= 1000) return `${(v / 1000).toFixed(1)}×10³`
    if (v >= 100) return v.toFixed(0)
    if (v >= 10) return v.toFixed(0)
    return v.toFixed(1)
  }

  const { wrapRef, canvasRef } = useCanvas(450, ({ ctx, w, h, t }) => {
    background(ctx, w, h)
    const d = data.current
    const frac = d.efficiency / 100
    const cx = w / 2
    const topY = 96
    const baseY = h - 62
    const tierH = (baseY - topY) / d.levels
    const maxW = Math.min(w - 150, 340)
    const maxIndex = Math.max(0, d.levels - 1)
    const widthAt = (i) => maxW * Math.pow(frac, i * 0.32)
    const list = []
    for (let i = 0; i < d.levels; i++) {
      list.push(100000 * frac ** i)
    }

    // 太阳
    const sunX = 42
    const sunY = 66
    const pulse = 1 + Math.sin(t * 1.6) * 0.06
    const glow = ctx.createRadialGradient(sunX, sunY, 3, sunX, sunY, 38 * pulse)
    glow.addColorStop(0, 'rgba(250, 204, 21, 0.5)')
    glow.addColorStop(1, 'rgba(250, 204, 21, 0)')
    ctx.fillStyle = glow
    ctx.beginPath()
    ctx.arc(sunX, sunY, 38 * pulse, 0, Math.PI * 2)
    ctx.fill()
    ctx.fillStyle = '#facc15'
    ctx.beginPath()
    ctx.arc(sunX, sunY, 10, 0, Math.PI * 2)
    ctx.fill()
    label(ctx, '太阳能', sunX, sunY + 26, { align: 'center', size: 9, color: '#fde68a' })

    // 金字塔
    const colors = [
      'rgba(34, 197, 94, 0.72)',
      'rgba(132, 204, 22, 0.72)',
      'rgba(250, 204, 21, 0.7)',
      'rgba(251, 146, 60, 0.7)',
      'rgba(248, 113, 113, 0.68)',
    ]
    for (let i = 0; i < d.levels; i++) {
      const wB = widthAt(i)
      const wT = i === d.levels - 1 ? wB * 0.82 : widthAt(i + 1) * 1.02
      const yB = baseY - i * tierH
      const yT = yB - tierH + 5
      ctx.fillStyle = colors[i % colors.length]
      ctx.strokeStyle = 'rgba(226, 232, 240, 0.28)'
      ctx.lineWidth = 1
      ctx.beginPath()
      ctx.moveTo(cx - wB / 2, yB)
      ctx.lineTo(cx - Math.max(8, wT) / 2, yT)
      ctx.lineTo(cx + Math.max(8, wT) / 2, yT)
      ctx.lineTo(cx + wB / 2, yB)
      ctx.closePath()
      ctx.fill()
      ctx.stroke()
      const midY = (yB + yT) / 2
      if (wB > 54) {
        label(ctx, nice(list[i]), cx, midY - 2, {
          align: 'center',
          size: wB > 120 ? 11 : 9,
          color: '#0f172a',
          weight: 700,
        })
        label(ctx, `${nice(1800 * frac ** i)} g/m²`, cx, midY + 14, {
          align: 'center',
          size: 8,
          color: 'rgba(15, 23, 42, 0.78)',
        })
      } else {
        label(ctx, nice(list[i]), cx + wB / 2 + 8, midY + 3, {
          size: 9,
          color: colors[i % colors.length],
        })
      }
    }

    // 呼吸散失箭头
    for (let i = 0; i < d.levels; i++) {
      const yB = baseY - i * tierH
      const xEdge = cx + Math.max(10, widthAt(i)) / 2 + 6
      if (xEdge < w - 30) {
        arrow(ctx, xEdge, yB - 12, Math.min(w - 18, xEdge + 44), yB - 34, 'rgba(248, 113, 113, 0.45)', 1)
      }
    }
    label(ctx, '呼吸作用散失热能', w - 16, topY - 16, {
      align: 'right',
      size: 9,
      color: 'rgba(248, 113, 113, 0.75)',
    })

    label(ctx, `能量金字塔 · 传递效率 ${d.efficiency}%`, 16, 26, { size: 13 })
    label(ctx, `共 ${d.levels} 个营养级`, 16, 48, { size: 11, color: 'rgba(148, 163, 184, 0.9)' })
    label(ctx, '营养级越高，可利用能量越少', w - 16, 26, {
      align: 'right',
      size: 10,
      color: 'rgba(148, 163, 184, 0.82)',
    })
    label(ctx, '每一层标注：同化能量（kJ/m²·a）与生物量（g/m²）', cx, h - 20, {
      align: 'center',
      size: 9,
      color: 'rgba(148, 163, 184, 0.7)',
    })
    label(ctx, '生产者', cx, baseY + 16, { align: 'center', size: 10, color: '#86efac' })
    label(ctx, names[Math.min(maxIndex, 4)], cx, topY - 10, {
      align: 'center',
      size: 9,
      color: 'rgba(226, 232, 240, 0.8)',
    })
  })

  return (
    <DemoShell
      wrapRef={wrapRef}
      canvasRef={canvasRef}
      controls={
        <>
          <Range label="能量传递效率" value={efficiency} unit="%" min={5} max={30} step={1} onChange={setEfficiency} />
          <Range label="营养级数量" value={levels} unit=" 级" min={2} max={5} step={1} onChange={setLevels} />
        </>
      }
      readouts={[
        { label: '传递效率', value: `${efficiency}%` },
        { label: '营养级数', value: `${levels} 级` },
        { label: '顶级消费者能量', value: `${nice(topEnergy)} kJ/(m²·a)`, color: '#f87171' },
        { label: '顶级消费者生物量', value: `${nice(topBiomass)} g/m²` },
        { label: '各营养级总能量', value: `${nice(totalEnergy)} kJ/(m²·a)` },
      ]}
      note="能量沿食物链单向流动、逐级递减，相邻营养级的传递效率通常为 10%—20%。因此能量金字塔一般下宽上窄，营养级越多，顶级消费者获得的能量越少。生物量金字塔在海洋等特殊生态系统中可能出现倒置。图中数值为教学示意。"
    />
  )
}

/* 6. 碳循环 */
export function CarbonCycleDemo() {
  const [photo, setPhoto] = useState(50)
  const [resp, setResp] = useState(80)
  const [burn, setBurn] = useState(50)
  const data = useRef({ photo, resp, burn })
  const atmRef = useRef(800)
  useEffect(() => {
    data.current = { photo, resp, burn }
  }, [photo, resp, burn])
  useTicker(true, 450)

  const pFlux = photo * 1.2
  const rFlux = resp * 0.7
  const bFlux = burn * 0.12
  const net = rFlux + bFlux - pFlux

  const { wrapRef, canvasRef } = useCanvas(440, ({ ctx, w, h, dt, t }) => {
    background(ctx, w, h)
    const d = data.current
    const p = d.photo * 1.2
    const r = d.resp * 0.7
    const b = d.burn * 0.12
    const n = r + b - p
    atmRef.current = clamp(atmRef.current + n * dt * 0.8, 600, 1200)

    const atmX = w / 2
    const atmY = 62
    const atmW = Math.min(172, w * 0.42)
    const plantsX = w * 0.17
    const plantsY = h * 0.46
    const soilX = w * 0.83
    const soilY = h * 0.46
    const fossilX = w * 0.3
    const fossilY = h - 66
    const oceanX = w * 0.72
    const oceanY = h - 66

    // 大气碳库
    const atmLevel = (atmRef.current - 600) / 600
    ctx.fillStyle = `rgba(148, 163, 184, ${0.12 + atmLevel * 0.18})`
    ctx.strokeStyle = 'rgba(226, 232, 240, 0.65)'
    ctx.lineWidth = 2
    ctx.beginPath()
    ctx.roundRect(atmX - atmW / 2, atmY - 26, atmW, 54, 26)
    ctx.fill()
    ctx.stroke()
    for (let i = 0; i < 4; i++) {
      ctx.fillStyle = `rgba(226, 232, 240, ${0.1 + atmLevel * 0.2})`
      ctx.beginPath()
      ctx.arc(atmX - atmW * 0.3 + i * atmW * 0.2, atmY - 18 + (i % 2) * 6, 14 + i * 2, 0, Math.PI * 2)
      ctx.fill()
    }
    label(ctx, '大气 CO₂ 库', atmX, atmY + 4, { align: 'center', size: 11, color: '#f8fafc' })
    label(ctx, `${Math.round(atmRef.current)} GtC`, atmX, atmY + 22, {
      align: 'center',
      size: 10,
      color: n > 0.5 ? '#f87171' : n < -0.5 ? '#4ade80' : '#fbbf24',
    })

    // 四个库
    const box = (x, y, ww, hh, color, title, sub) => {
      ctx.fillStyle = `${color}22`
      ctx.strokeStyle = `${color}aa`
      ctx.lineWidth = 1.6
      ctx.beginPath()
      ctx.roundRect(x - ww / 2, y - hh / 2, ww, hh, 12)
      ctx.fill()
      ctx.stroke()
      label(ctx, title, x, y - 2, { align: 'center', size: 11 })
      label(ctx, sub, x, y + 16, { align: 'center', size: 9, color: 'rgba(148, 163, 184, 0.85)' })
    }
    box(plantsX, plantsY, Math.min(108, w * 0.26), 58, '#4ade80', '植物', '生产者')
    box(soilX, soilY, Math.min(108, w * 0.26), 58, '#fbbf24', '土壤与消费者', '呼吸 / 分解')
    box(fossilX, fossilY, Math.min(116, w * 0.28), 50, '#f87171', '化石燃料', '煤、石油')
    box(oceanX, oceanY, Math.min(108, w * 0.26), 50, '#38bdf8', '海洋', '溶解碳库')

    // 箭头
    const atmL = [atmX - atmW * 0.28, atmY + 30]
    const atmR = [atmX + atmW * 0.28, atmY + 30]
    const plantT = [plantsX, plantsY - 30]
    const soilT = [soilX, soilY - 30]
    const fossilT = [fossilX, fossilY - 26]

    arrow(ctx, atmL[0], atmL[1], plantT[0], plantT[1], 'rgba(74, 222, 128, 0.8)', 1.5 + p / 24)
    label(ctx, '光合作用', (atmL[0] + plantT[0]) / 2 - 26, (atmL[1] + plantT[1]) / 2 - 6, {
      size: 9,
      color: '#4ade80',
    })
    arrow(ctx, plantT[0] + 22, plantT[1] + 6, atmL[0] + 18, atmL[1] - 2, 'rgba(251, 191, 36, 0.7)', 1.2 + r / 36)
    label(ctx, '呼吸作用', plantT[0] + 34, plantT[1] + 24, { size: 9, color: '#fbbf24' })
    arrow(ctx, soilT[0] - 16, soilT[1] + 8, atmR[0] + 8, atmR[1] - 2, 'rgba(251, 191, 36, 0.7)', 1.2 + r / 36)
    label(ctx, '分解与呼吸', soilT[0] - 70, soilT[1] + 24, { size: 9, color: '#fbbf24' })
    arrow(ctx, fossilT[0] + 12, fossilT[1] - 2, atmL[0] - 18, atmL[1] + 4, 'rgba(248, 113, 113, 0.75)', 1.2 + b / 30)
    label(ctx, '燃烧', fossilT[0] + 24, fossilT[1] - 18, { size: 9, color: '#f87171' })

    // 海气交换
    ctx.setLineDash([3, 4])
    ctx.strokeStyle = 'rgba(56, 189, 248, 0.35)'
    ctx.lineWidth = 1
    ctx.beginPath()
    ctx.moveTo(oceanX, oceanY - 26)
    ctx.quadraticCurveTo(w * 0.9, h * 0.28, atmR[0] + 20, atmR[1] + 10)
    ctx.stroke()
    ctx.setLineDash([])

    movingDots(ctx, [atmL, plantT], Math.max(1, Math.round(p / 10)), t, 0.22, 'rgba(74, 222, 128, 0.95)', 2.2)
    movingDots(ctx, [plantT, atmL], Math.max(1, Math.round(r / 12)), t, 0.18, 'rgba(251, 191, 36, 0.95)', 2)
    movingDots(ctx, [soilT, atmR], Math.max(1, Math.round(r / 12)), t, 0.18, 'rgba(251, 191, 36, 0.9)', 2)
    movingDots(ctx, [fossilT, atmL], Math.max(1, Math.round(b / 8)), t, 0.16, 'rgba(248, 113, 113, 0.95)', 2)

    label(ctx, '碳循环', 16, 26, { size: 13 })
    label(ctx, `光合 ${p.toFixed(0)} · 呼吸 ${r.toFixed(0)} · 燃烧 ${b.toFixed(0)} GtC/年`, 16, 48, {
      size: 10,
      color: 'rgba(148, 163, 184, 0.9)',
    })
    label(ctx, n > 0.5 ? '大气碳库上升' : n < -0.5 ? '大气碳库下降' : '大气碳库基本稳定', w - 16, 26, {
      align: 'right',
      size: 11,
      color: n > 0.5 ? '#f87171' : n < -0.5 ? '#4ade80' : '#fbbf24',
    })
  })

  return (
    <DemoShell
      wrapRef={wrapRef}
      canvasRef={canvasRef}
      controls={
        <>
          <Range label="光合作用强度" value={photo} unit="%" min={0} max={100} step={5} onChange={setPhoto} />
          <Range label="呼吸作用强度" value={resp} unit="%" min={0} max={100} step={5} onChange={setResp} />
          <Range label="化石燃料燃烧" value={burn} unit="%" min={0} max={100} step={5} onChange={setBurn} />
          <div className="control control-actions">
            <button className="btn ghost small" onClick={() => { atmRef.current = 800 }}>
              重置碳库
            </button>
          </div>
        </>
      }
      readouts={[
        { label: '光合固定通量', value: `${pFlux.toFixed(1)} GtC/年`, color: '#4ade80' },
        { label: '呼吸释放通量', value: `${rFlux.toFixed(1)} GtC/年`, color: '#fbbf24' },
        { label: '燃烧排放通量', value: `${bFlux.toFixed(1)} GtC/年`, color: '#f87171' },
        { label: '净碳通量', value: `${net > 0 ? '+' : ''}${net.toFixed(1)} GtC/年`, color: net > 0 ? '#f87171' : '#4ade80' },
        { label: '大气碳库', value: `${Math.round(atmRef.current)} GtC` },
      ]}
      note="植物通过光合作用把大气中的二氧化碳固定到有机物中，生物呼吸和分解作用又把碳释放回大气；燃烧化石燃料则把地下封存多年的碳迅速释放出来。当释放量长期大于吸收量时，大气碳库就会上升，温室效应随之增强。图中数值为教学示意。"
    />
  )
}

/* 7. 水循环 */
export function WaterCycleDemo() {
  const [evap, setEvap] = useState(55)
  const [precip, setPrecip] = useState(60)
  const [runoff, setRunoff] = useState(45)
  const data = useRef({ evap, precip, runoff })
  useEffect(() => {
    data.current = { evap, precip, runoff }
  }, [evap, precip, runoff])

  const oceanEvap = evap * 5
  const landPrecip = precip * 4
  const landEvap = evap * 1.4
  const runoffFlow = runoff * 2.6
  const balance = landPrecip - landEvap - runoffFlow

  const { wrapRef, canvasRef } = useCanvas(440, ({ ctx, w, h, t }) => {
    background(ctx, w, h)
    const d = data.current
    const seaY = h * 0.56
    const oceanEv = d.evap * 5
    const landPr = d.precip * 4
    const landEv = d.evap * 1.4
    const run = d.runoff * 2.6
    const bal = landPr - landEv - run

    // 太阳
    const sunX = w * 0.14
    const sunY = 64
    const glow = ctx.createRadialGradient(sunX, sunY, 3, sunX, sunY, 42)
    glow.addColorStop(0, 'rgba(250, 204, 21, 0.5)')
    glow.addColorStop(1, 'rgba(250, 204, 21, 0)')
    ctx.fillStyle = glow
    ctx.beginPath()
    ctx.arc(sunX, sunY, 42, 0, Math.PI * 2)
    ctx.fill()
    ctx.fillStyle = '#facc15'
    ctx.beginPath()
    ctx.arc(sunX, sunY, 11, 0, Math.PI * 2)
    ctx.fill()

    // 海洋
    const og = ctx.createLinearGradient(0, seaY, 0, h)
    og.addColorStop(0, 'rgba(14, 165, 233, 0.45)')
    og.addColorStop(1, 'rgba(12, 74, 110, 0.55)')
    ctx.fillStyle = og
    ctx.fillRect(0, seaY, w * 0.46, h - seaY)
    ctx.strokeStyle = 'rgba(125, 211, 252, 0.55)'
    ctx.lineWidth = 1
    for (let i = 0; i < 4; i++) {
      const yy = seaY + 12 + i * 9 + Math.sin(t * 1.6 + i) * 2
      ctx.beginPath()
      ctx.moveTo(w * 0.04, yy)
      ctx.quadraticCurveTo(w * 0.13, yy - 5, w * 0.22, yy)
      ctx.quadraticCurveTo(w * 0.31, yy + 5, w * 0.4, yy)
      ctx.stroke()
    }
    label(ctx, '海洋', w * 0.18, seaY + 34, { align: 'center', size: 11, color: '#bae6fd' })

    // 陆地
    ctx.fillStyle = 'rgba(22, 101, 52, 0.4)'
    ctx.beginPath()
    ctx.moveTo(w * 0.42, seaY)
    ctx.lineTo(w * 0.58, seaY - 26)
    ctx.lineTo(w * 0.7, seaY - 96)
    ctx.lineTo(w * 0.82, seaY - 44)
    ctx.lineTo(w, seaY - 26)
    ctx.lineTo(w, h)
    ctx.lineTo(w * 0.42, h)
    ctx.closePath()
    ctx.fill()
    ctx.strokeStyle = 'rgba(74, 222, 128, 0.55)'
    ctx.lineWidth = 2
    ctx.beginPath()
    ctx.moveTo(w * 0.42, seaY)
    ctx.lineTo(w * 0.58, seaY - 26)
    ctx.lineTo(w * 0.7, seaY - 96)
    ctx.lineTo(w * 0.82, seaY - 44)
    ctx.lineTo(w, seaY - 26)
    ctx.stroke()

    // 山与树
    ctx.fillStyle = 'rgba(120, 113, 108, 0.65)'
    ctx.beginPath()
    ctx.moveTo(w * 0.64, seaY - 48)
    ctx.lineTo(w * 0.7, seaY - 100)
    ctx.lineTo(w * 0.77, seaY - 48)
    ctx.closePath()
    ctx.fill()
    ctx.fillStyle = 'rgba(226, 232, 240, 0.5)'
    ctx.beginPath()
    ctx.moveTo(w * 0.68, seaY - 84)
    ctx.lineTo(w * 0.7, seaY - 100)
    ctx.lineTo(w * 0.725, seaY - 82)
    ctx.closePath()
    ctx.fill()
    for (let i = 0; i < 3; i++) {
      const tx = w * (0.84 + i * 0.045)
      const ty = seaY - 38 - i * 4
      ctx.strokeStyle = 'rgba(120, 53, 15, 0.8)'
      ctx.lineWidth = 3
      ctx.beginPath()
      ctx.moveTo(tx, ty)
      ctx.lineTo(tx, ty + 14)
      ctx.stroke()
      ctx.fillStyle = 'rgba(34, 197, 94, 0.65)'
      ctx.beginPath()
      ctx.arc(tx, ty - 6, 9, 0, Math.PI * 2)
      ctx.fill()
    }

    // 云
    const cloud = (x, y, s) => {
      ctx.fillStyle = 'rgba(203, 213, 225, 0.24)'
      ctx.strokeStyle = 'rgba(226, 232, 240, 0.5)'
      ctx.lineWidth = 1
      ctx.beginPath()
      ctx.arc(x, y, 16 * s, 0, Math.PI * 2)
      ctx.arc(x + 18 * s, y - 4 * s, 20 * s, 0, Math.PI * 2)
      ctx.arc(x + 40 * s, y + 2 * s, 15 * s, 0, Math.PI * 2)
      ctx.fill()
      ctx.stroke()
    }
    cloud(w * 0.39, 96, 1)
    cloud(w * 0.72, 112, 0.8)

    // 蒸发
    const vapN = Math.round(d.evap / 10)
    const vapPath = [
      [w * 0.2, seaY - 8],
      [w * 0.23, seaY - 70],
      [w * 0.4, 108],
    ]
    arrow(ctx, w * 0.24, seaY - 16, w * 0.3, seaY - 84, 'rgba(125, 211, 252, 0.65)', 1.6)
    movingDots(ctx, vapPath, vapN, t, 0.2, 'rgba(125, 211, 252, 0.9)', 2.2)
    label(ctx, `海洋蒸发 ${oceanEv.toFixed(0)}`, w * 0.05, seaY - 62, { size: 9, color: '#7dd3fc' })

    const landVapPath = [
      [w * 0.8, seaY - 58],
      [w * 0.78, 150],
      [w * 0.74, 122],
    ]
    arrow(ctx, w * 0.8, seaY - 60, w * 0.76, 150, 'rgba(74, 222, 128, 0.55)', 1.3)
    movingDots(ctx, landVapPath, Math.round(d.evap / 14), t, 0.24, 'rgba(134, 239, 172, 0.85)', 2)

    // 降水
    const rainN = Math.round(d.precip / 8)
    for (let i = 0; i < rainN; i++) {
      const rx = w * 0.47 + ((i * 37) % Math.max(40, w * 0.38))
      const fall = (t * 70 + i * 31) % 160
      const ry = 128 + fall
      if (ry < seaY - 10) {
        ctx.strokeStyle = 'rgba(125, 211, 252, 0.7)'
        ctx.lineWidth = 1.4
        ctx.beginPath()
        ctx.moveTo(rx, ry)
        ctx.lineTo(rx - 2, ry + 9)
        ctx.stroke()
      }
    }
    arrow(ctx, w * 0.58, 142, w * 0.6, seaY - 40, 'rgba(56, 189, 248, 0.55)', 1.2)
    label(ctx, `陆地降水 ${landPr.toFixed(0)}`, w * 0.48, 84, { size: 9, color: '#7dd3fc' })

    // 径流
    const runoffPath = [
      [w * 0.66, seaY - 54],
      [w * 0.57, seaY - 18],
      [w * 0.43, seaY - 2],
    ]
    arrow(ctx, w * 0.63, seaY - 42, w * 0.46, seaY - 4, 'rgba(56, 189, 248, 0.7)', 1.8)
    movingDots(ctx, runoffPath, Math.round(d.runoff / 8), t, 0.26, 'rgba(56, 189, 248, 0.95)', 2.4)
    label(ctx, `径流 ${run.toFixed(0)}`, w * 0.5, seaY + 24, { size: 9, color: '#7dd3fc' })

    // 下渗
    arrow(ctx, w * 0.78, seaY - 6, w * 0.73, seaY + 34, 'rgba(148, 163, 184, 0.55)', 1.2)
    label(ctx, '下渗', w * 0.79, seaY + 28, { size: 9, color: 'rgba(148, 163, 184, 0.85)' })

    label(ctx, '水循环', 16, 26, { size: 13 })
    label(ctx, '海陆间循环使陆地水资源不断得到补充', 16, 48, {
      size: 10,
      color: 'rgba(148, 163, 184, 0.9)',
    })
    label(ctx, bal > 5 ? '陆地储水增加' : bal < -5 ? '陆地储水减少' : '陆地水量基本平衡', w - 16, 26, {
      align: 'right',
      size: 11,
      color: bal > 5 ? '#4ade80' : bal < -5 ? '#f87171' : '#fbbf24',
    })
    label(ctx, `水量平衡 ${bal > 0 ? '+' : ''}${bal.toFixed(0)}`, w - 16, 48, {
      align: 'right',
      size: 10,
      color: 'rgba(148, 163, 184, 0.85)',
    })
  })

  return (
    <DemoShell
      wrapRef={wrapRef}
      canvasRef={canvasRef}
      controls={
        <>
          <Range label="蒸发强度" value={evap} unit="%" min={0} max={100} step={5} onChange={setEvap} />
          <Range label="降水强度" value={precip} unit="%" min={0} max={100} step={5} onChange={setPrecip} />
          <Range label="径流强度" value={runoff} unit="%" min={0} max={100} step={5} onChange={setRunoff} />
        </>
      }
      readouts={[
        { label: '海洋蒸发', value: `${oceanEvap.toFixed(0)}（相对单位）`, color: '#7dd3fc' },
        { label: '陆地降水', value: `${landPrecip.toFixed(0)}（相对单位）`, color: '#38bdf8' },
        { label: '陆地蒸腾', value: `${landEvap.toFixed(0)}（相对单位）`, color: '#4ade80' },
        { label: '地表径流', value: `${runoffFlow.toFixed(0)}（相对单位）` },
        { label: '陆地储水变化', value: `${balance > 0 ? '+' : ''}${balance.toFixed(0)}`, color: balance > 5 ? '#4ade80' : balance < -5 ? '#f87171' : '#fbbf24' },
      ]}
      note="水循环包括蒸发、蒸腾、水汽输送、凝结降水、径流和下渗等环节。海陆间循环把海洋水送到陆地，使陆地淡水不断更新。一定区域内，降水与蒸发、径流之差决定储水量变化：收入小于支出时，湖泊萎缩、地下水位下降。"
    />
  )
}

/* 8. 生物多样性 */
export function BiodiversityDemo() {
  const [area, setArea] = useState(70)
  const [disturbance, setDisturbance] = useState(25)
  const data = useRef({ area, disturbance })
  useEffect(() => {
    data.current = { area, disturbance }
  }, [area, disturbance])

  const areaFactor = Math.sqrt(area / 100)
  const richness = Math.max(2, Math.round(3 + 47 * areaFactor * (1 - disturbance / 130)))
  const evenness = clamp(0.96 - disturbance / 220 - (1 - area / 100) * 0.12, 0.3, 0.98)
  const shannon = Math.log(richness) * evenness

  const { wrapRef, canvasRef } = useCanvas(440, ({ ctx, w, h, t }) => {
    background(ctx, w, h)
    const d = data.current
    const af = Math.sqrt(d.area / 100)
    const rich = Math.max(2, Math.round(3 + 47 * af * (1 - d.disturbance / 130)))
    const baseX = 26
    const baseY = 70
    const baseW = w - 52
    const baseH = h - 168
    const mapW = baseW * af
    const mapH = baseH * af
    const mapX = baseX + (baseW - mapW) / 2
    const mapY = baseY + (baseH - mapH) / 2

    // 原栖息地范围
    ctx.setLineDash([5, 6])
    ctx.strokeStyle = 'rgba(148, 163, 184, 0.28)'
    ctx.lineWidth = 1
    ctx.beginPath()
    ctx.roundRect(baseX, baseY, baseW, baseH, 14)
    ctx.stroke()
    ctx.setLineDash([])

    // 现有栖息地
    const grd = ctx.createLinearGradient(mapX, mapY, mapX, mapY + mapH)
    grd.addColorStop(0, 'rgba(22, 101, 52, 0.5)')
    grd.addColorStop(1, 'rgba(20, 83, 45, 0.7)')
    ctx.fillStyle = grd
    ctx.strokeStyle = 'rgba(74, 222, 128, 0.55)'
    ctx.lineWidth = 1.5
    ctx.beginPath()
    ctx.roundRect(mapX, mapY, mapW, mapH, 12)
    ctx.fill()
    ctx.stroke()

    // 干扰斑块
    const patchN = Math.round((d.disturbance / 100) * 6)
    for (let i = 0; i < patchN; i++) {
      const px = mapX + mapW * (0.12 + pseudo(i + 1) * 0.76)
      const py = mapY + mapH * (0.12 + pseudo(i + 9) * 0.76)
      ctx.fillStyle = `rgba(120, 53, 15, ${0.18 + d.disturbance / 260})`
      ctx.beginPath()
      ctx.arc(px, py, 10 + pseudo(i + 4) * mapW * 0.09, 0, Math.PI * 2)
      ctx.fill()
    }

    // 物种分布
    const perSpecies = Math.max(1, Math.round(1 + 4 * af * (1 - d.disturbance / 150)))
    for (let i = 0; i < rich; i++) {
      const color = `hsl(${(i * 47) % 360} 72% 62%)`
      for (let j = 0; j < perSpecies; j++) {
        const rx = mapX + 8 + pseudo(i * 23 + j * 7 + 2) * Math.max(1, mapW - 16)
        const ry = mapY + 8 + pseudo(i * 31 + j * 13 + 5) * Math.max(1, mapH - 16)
        ctx.fillStyle = color
        ctx.beginPath()
        ctx.arc(rx, ry, 2.2 + Math.sin(t * 1.5 + i + j) * 0.4, 0, Math.PI * 2)
        ctx.fill()
      }
    }

    label(ctx, `物种丰富度 ${rich} 种`, mapX + 10, mapY + 20, {
      size: 10,
      color: 'rgba(240, 253, 244, 0.9)',
    })
    label(ctx, `不同颜色代表不同物种`, mapX + 10, mapY + mapH - 12, {
      size: 9,
      color: 'rgba(226, 232, 240, 0.7)',
    })

    label(ctx, '生物多样性', 16, 26, { size: 13 })
    label(ctx, `栖息地面积 ${d.area}% · 人为干扰 ${d.disturbance}%`, 16, 48, {
      size: 10,
      color: 'rgba(148, 163, 184, 0.9)',
    })
    label(ctx, `H′（估算） = ${(Math.log(rich) * clamp(0.96 - d.disturbance / 220 - (1 - d.area / 100) * 0.12, 0.3, 0.98)).toFixed(2)}`, w - 16, 26, {
      align: 'right',
      size: 11,
      color: '#4ade80',
    })
  })

  return (
    <DemoShell
      wrapRef={wrapRef}
      canvasRef={canvasRef}
      controls={
        <>
          <Range label="栖息地面积" value={area} unit="%" min={10} max={100} step={5} onChange={setArea} />
          <Range label="人为干扰强度" value={disturbance} unit="%" min={0} max={100} step={5} onChange={setDisturbance} />
        </>
      }
      readouts={[
        { label: '物种丰富度', value: `${richness} 种`, color: '#4ade80' },
        { label: '多样性指数（估算）', value: shannon.toFixed(2) },
        { label: '物种均匀度', value: `${(evenness * 100).toFixed(0)}%` },
        { label: '栖息地面积', value: `${area}%` },
        { label: '人为干扰强度', value: `${disturbance}%`, color: disturbance > 60 ? '#f87171' : '#fbbf24' },
      ]}
      note="物种丰富度只统计物种数目，多样性指数还考虑个体分布的均匀程度。栖息地面积越大，通常能容纳的物种越多；过度采伐、污染等干扰会破坏栖息地，使丰富度和多样性下降。保护完整栖息地是保护生物多样性的基础。图中的多样性指数为简化估算，实际计算需统计各物种个体比例。"
    />
  )
}

/* 9. 种群密度调查 */
export function SamplingDemo() {
  const [quadrats, setQuadrats] = useState(12)
  const [density, setDensity] = useState(4)
  const [pattern, setPattern] = useState('random')
  const data = useRef({ quadrats, density, pattern })
  useEffect(() => {
    data.current = { quadrats, density, pattern }
  }, [quadrats, density, pattern])

  const COLS = 8
  const ROWS = 5

  function buildCounts(densityValue, patternValue) {
    const weights = []
    for (let i = 0; i < COLS * ROWS; i++) {
      const col = i % COLS
      const row = Math.floor(i / COLS)
      let weight = 1
      if (patternValue === 'random') weight = 0.35 + pseudo(i + 3) * 1.3
      else if (patternValue === 'clumped') {
        weight =
          0.08 +
          2.8 * Math.exp(-(((col - 2) ** 2 + (row - 1) ** 2) / 5)) +
          1.7 * Math.exp(-(((col - 6) ** 2 + (row - 3) ** 2) / 4))
      } else weight = 1 + 0.06 * pseudo(i + 5)
      weights.push(weight)
    }
    const sum = weights.reduce((a, b) => a + b, 0)
    const total = Math.max(COLS * ROWS, Math.round(densityValue * COLS * ROWS))
    const raw = weights.map((x) => (x / sum) * total)
    const counts = raw.map((x) => Math.floor(x))
    let rem = total - counts.reduce((a, b) => a + b, 0)
    const order = raw
      .map((x, i) => ({ i, frac: x - Math.floor(x) }))
      .sort((a, b) => b.frac - a.frac)
    let k = 0
    while (rem > 0) {
      counts[order[k % order.length].i] += 1
      rem -= 1
      k += 1
    }
    return counts
  }

  const counts = buildCounts(density, pattern)
  const sampleOrder = Array.from({ length: COLS * ROWS }, (_, i) => i).sort(
    (a, b) => pseudo(a + 11) - pseudo(b + 11),
  )
  const sampled = new Set(sampleOrder.slice(0, quadrats))
  let sum = 0
  for (const i of sampled) sum += counts[i]
  const estimate = sum / quadrats
  const error = density > 0 ? ((estimate - density) / density) * 100 : 0

  const { wrapRef, canvasRef } = useCanvas(440, ({ ctx, w, h, t }) => {
    background(ctx, w, h)
    const d = data.current
    const cArr = buildCounts(d.density, d.pattern)
    const order = Array.from({ length: COLS * ROWS }, (_, i) => i).sort(
      (a, b) => pseudo(a + 11) - pseudo(b + 11),
    )
    const picked = new Set(order.slice(0, d.quadrats))
    const cell = Math.min((w - 48) / COLS, (h - 240) / ROWS)
    const gridW = cell * COLS
    const gridH = cell * ROWS
    const gx = (w - gridW) / 2
    const gy = 84

    for (let i = 0; i < COLS * ROWS; i++) {
      const col = i % COLS
      const row = Math.floor(i / COLS)
      const x = gx + col * cell
      const y = gy + row * cell
      const isPick = picked.has(i)
      ctx.fillStyle = isPick ? 'rgba(56, 189, 248, 0.16)' : 'rgba(15, 23, 42, 0.55)'
      ctx.fillRect(x + 1, y + 1, cell - 2, cell - 2)
      ctx.strokeStyle = isPick
        ? `rgba(125, 211, 252, ${0.65 + 0.25 * Math.sin(t * 2 + i)})`
        : 'rgba(148, 163, 184, 0.28)'
      ctx.lineWidth = isPick ? 2 : 1
      ctx.strokeRect(x + 1, y + 1, cell - 2, cell - 2)

      const n = cArr[i]
      for (let j = 0; j < n; j++) {
        const px = x + 6 + pseudo(i * 17 + j * 5 + 1) * (cell - 12)
        const py = y + 6 + pseudo(i * 29 + j * 11 + 3) * (cell - 12)
        ctx.fillStyle = isPick ? 'rgba(251, 191, 36, 0.95)' : 'rgba(74, 222, 128, 0.75)'
        ctx.beginPath()
        ctx.arc(px, py, Math.max(1.4, cell * 0.035), 0, Math.PI * 2)
        ctx.fill()
      }
    }

    // 真实与估算柱
    const barX = 30
    const barW = w - 60
    const barY = gy + gridH + 34
    const maxV = Math.max(1, d.density, sum / d.quadrats)
    const rows = [
      { name: '真实密度', v: d.density, color: 'rgba(74, 222, 128, 0.9)' },
      { name: '估算密度', v: sum / d.quadrats, color: 'rgba(251, 191, 36, 0.9)' },
    ]
    rows.forEach((row, i) => {
      const yy = barY + i * 38
      ctx.fillStyle = 'rgba(15, 23, 42, 0.7)'
      ctx.fillRect(barX, yy, barW, 14)
      ctx.fillStyle = row.color
      ctx.fillRect(barX, yy, (barW * row.v) / maxV, 14)
      label(ctx, `${row.name} ${row.v.toFixed(2)} 个/m²`, barX, yy - 6, { size: 9 })
    })

    label(ctx, '种群密度调查', 16, 26, { size: 13 })
    label(ctx, `样方 ${d.quadrats} / ${COLS * ROWS} · 蓝色为已取样方`, 16, 48, {
      size: 10,
      color: 'rgba(148, 163, 184, 0.9)',
    })
    const err = d.density > 0 ? ((sum / d.quadrats - d.density) / d.density) * 100 : 0
    label(ctx, `相对误差 ${err > 0 ? '+' : ''}${err.toFixed(0)}%`, w - 16, 26, {
      align: 'right',
      size: 11,
      color: Math.abs(err) < 10 ? '#4ade80' : Math.abs(err) < 25 ? '#fbbf24' : '#f87171',
    })
  })

  return (
    <DemoShell
      wrapRef={wrapRef}
      canvasRef={canvasRef}
      controls={
        <>
          <Range label="样方数量" value={quadrats} unit=" 个" min={4} max={40} step={1} onChange={setQuadrats} />
          <Range label="真实密度" value={density} unit=" 个/m²" min={1} max={10} step={0.5} onChange={setDensity} />
          <Choice
            label="分布格局"
            value={pattern}
            onChange={setPattern}
            options={[
              { value: 'random', label: '随机' },
              { value: 'uniform', label: '均匀' },
              { value: 'clumped', label: '集群' },
            ]}
          />
        </>
      }
      readouts={[
        { label: '真实密度', value: `${density.toFixed(1)} 个/m²` },
        { label: '估算密度', value: `${estimate.toFixed(2)} 个/m²`, color: '#fbbf24' },
        { label: '相对误差', value: `${error > 0 ? '+' : ''}${error.toFixed(0)}%`, color: Math.abs(error) < 10 ? '#4ade80' : '#f87171' },
        { label: '样方数', value: `${quadrats} / 40` },
        { label: '抽样精度', value: `${clamp(100 - Math.abs(error), 0, 100).toFixed(0)}%` },
      ]}
      note="样方法调查种群密度时，要随机选取若干大小相同的样方，统计后求平均密度。样方数量越多、取样越随机，估算值越接近真实值。集群分布时各样方个体数差异大，抽样误差通常比均匀分布更大。"
    />
  )
}

/* 10. 群落演替 */
export function SuccessionDemo() {
  const [years, setYears] = useState(30)
  const [type, setType] = useState('primary')
  const data = useRef({ years, type })
  useEffect(() => {
    data.current = { years, type }
  }, [years, type])

  const speed = type === 'primary' ? 1 : 1.7
  const progress = clamp((years * speed) / 110, 0, 1)
  const baseRich = type === 'secondary' ? 10 : 3
  const richness = Math.round(baseRich + (40 - baseRich) * progress)
  const biomass = Math.round(20 + 960 / (1 + Math.exp(-8 * (progress - 0.52))))
  const stageIndex = Math.min(4, Math.floor(progress * 5))
  const stageNames = ['裸地 / 地衣', '苔藓', '草本植物', '灌木', '森林']
  const dominant = ['地衣、苔藓', '苔藓、草本', '草本植物', '灌木', '高大乔木'][stageIndex]
  const typeName = type === 'primary' ? '初生演替' : '次生演替'

  const { wrapRef, canvasRef } = useCanvas(440, ({ ctx, w, h, t }) => {
    background(ctx, w, h)
    const d = data.current
    const sp = d.type === 'primary' ? 1 : 1.7
    const p = clamp((d.years * sp) / 110, 0, 1)
    const groundY = h - 118
    const stage = Math.min(4, Math.floor(p * 5))

    // 天空与远山
    const sky = ctx.createLinearGradient(0, 0, 0, groundY)
    sky.addColorStop(0, 'rgba(15, 23, 42, 0)')
    sky.addColorStop(1, 'rgba(30, 64, 90, 0.18)')
    ctx.fillStyle = sky
    ctx.fillRect(0, 50, w, groundY - 50)
    ctx.fillStyle = 'rgba(51, 65, 85, 0.35)'
    ctx.beginPath()
    ctx.moveTo(0, groundY)
    ctx.lineTo(w * 0.22, groundY - 70)
    ctx.lineTo(w * 0.4, groundY - 20)
    ctx.lineTo(w * 0.62, groundY - 86)
    ctx.lineTo(w * 0.84, groundY - 28)
    ctx.lineTo(w, groundY - 54)
    ctx.lineTo(w, groundY)
    ctx.closePath()
    ctx.fill()

    // 土壤
    ctx.fillStyle = 'rgba(69, 45, 27, 0.85)'
    ctx.fillRect(0, groundY, w, h - groundY)
    ctx.fillStyle = 'rgba(120, 83, 45, 0.5)'
    for (let i = 0; i < 12; i++) {
      ctx.fillRect((i * 47) % w, groundY + 14 + ((i * 23) % 40), 26, 3)
    }

    // 裸岩
    if (p < 0.3) {
      for (let i = 0; i < 4; i++) {
        const rx = w * (0.14 + i * 0.22)
        ctx.fillStyle = 'rgba(100, 116, 139, 0.7)'
        ctx.beginPath()
        ctx.ellipse(rx, groundY + 4, 14 + i * 2, 8, 0, Math.PI, Math.PI * 2)
        ctx.fill()
      }
    }

    // 地衣苔藓
    const mossN = Math.round(20 * clamp(p / 0.25, 0, 1))
    for (let i = 0; i < mossN; i++) {
      const mx = 24 + pseudo(i + 7) * (w - 48)
      const my = groundY + 4 + pseudo(i + 21) * 10
      ctx.fillStyle = i % 3 === 0 ? 'rgba(163, 230, 53, 0.55)' : 'rgba(74, 222, 128, 0.45)'
      ctx.beginPath()
      ctx.arc(mx, my, 2 + pseudo(i + 3) * 2, 0, Math.PI * 2)
      ctx.fill()
    }

    // 草本
    const grassN = Math.round(30 * clamp((p - 0.12) / 0.4, 0, 1))
    for (let i = 0; i < grassN; i++) {
      const gx = 18 + pseudo(i + 31) * (w - 36)
      const gh = 7 + pseudo(i + 43) * 13
      ctx.strokeStyle = 'rgba(134, 239, 172, 0.65)'
      ctx.lineWidth = 1.2
      for (const off of [-3, 0, 3]) {
        ctx.beginPath()
        ctx.moveTo(gx + off, groundY + 2)
        ctx.quadraticCurveTo(gx + off + Math.sin(t + i) * 2, groundY - gh * 0.6, gx + off * 1.6, groundY - gh)
        ctx.stroke()
      }
    }

    // 灌木
    const shrubN = Math.round(7 * clamp((p - 0.38) / 0.32, 0, 1))
    for (let i = 0; i < shrubN; i++) {
      const sx = w * 0.1 + pseudo(i + 53) * w * 0.8
      const sy = groundY - 4
      ctx.fillStyle = 'rgba(22, 101, 52, 0.85)'
      ctx.beginPath()
      ctx.arc(sx - 8, sy - 8, 9, 0, Math.PI * 2)
      ctx.arc(sx + 7, sy - 10, 10, 0, Math.PI * 2)
      ctx.arc(sx, sy - 18, 9, 0, Math.PI * 2)
      ctx.fill()
    }

    // 乔木
    const treeN = Math.round(7 * clamp((p - 0.52) / 0.48, 0, 1))
    for (let i = 0; i < treeN; i++) {
      const tx = w * 0.1 + pseudo(i + 71) * w * 0.8
      const th = 36 + 72 * p + pseudo(i + 83) * 14
      const crown = 11 + 17 * p
      ctx.strokeStyle = 'rgba(120, 53, 15, 0.9)'
      ctx.lineWidth = 3 + p * 2
      ctx.beginPath()
      ctx.moveTo(tx, groundY)
      ctx.lineTo(tx, groundY - th)
      ctx.stroke()
      const sway = Math.sin(t * 0.8 + i) * 2
      ctx.fillStyle = 'rgba(21, 128, 61, 0.9)'
      ctx.beginPath()
      ctx.arc(tx + sway, groundY - th - crown * 0.5, crown, 0, Math.PI * 2)
      ctx.arc(tx - crown * 0.65 + sway, groundY - th + crown * 0.1, crown * 0.72, 0, Math.PI * 2)
      ctx.arc(tx + crown * 0.65 + sway, groundY - th + crown * 0.12, crown * 0.7, 0, Math.PI * 2)
      ctx.fill()
      ctx.fillStyle = 'rgba(74, 222, 128, 0.18)'
      ctx.beginPath()
      ctx.arc(tx - crown * 0.2 + sway, groundY - th - crown * 0.8, crown * 0.38, 0, Math.PI * 2)
      ctx.fill()
    }

    // 演替时间轴
    const ty = h - 62
    const tx0 = w * 0.12
    const tx1 = w * 0.88
    ctx.strokeStyle = 'rgba(148, 163, 184, 0.3)'
    ctx.lineWidth = 2
    ctx.beginPath()
    ctx.moveTo(tx0, ty)
    ctx.lineTo(tx1, ty)
    ctx.stroke()
    const stageLabels = ['裸地', '地衣苔藓', '草本', '灌木', '森林']
    for (let i = 0; i < 5; i++) {
      const xx = tx0 + ((tx1 - tx0) * i) / 4
      const active = i === stage
      ctx.fillStyle = active ? '#4ade80' : 'rgba(15, 23, 42, 0.9)'
      ctx.strokeStyle = active ? '#4ade80' : 'rgba(148, 163, 184, 0.55)'
      ctx.lineWidth = active ? 3 : 1.5
      ctx.beginPath()
      ctx.arc(xx, ty, active ? 7 : 5, 0, Math.PI * 2)
      ctx.fill()
      ctx.stroke()
      label(ctx, stageLabels[i], xx, ty + 20, {
        align: 'center',
        size: 8,
        color: active ? '#4ade80' : 'rgba(148, 163, 184, 0.7)',
      })
      if (i < 4) {
        arrow(ctx, xx + 9, ty, xx + (tx1 - tx0) / 4 - 9, ty, 'rgba(148, 163, 184, 0.28)', 1)
      }
    }

    label(ctx, `${d.type === 'primary' ? '初生演替' : '次生演替'} · 第 ${d.years} 年`, 16, 26, { size: 13 })
    label(ctx, `物种丰富度 ${Math.round((d.type === 'secondary' ? 10 : 3) + (40 - (d.type === 'secondary' ? 10 : 3)) * p)} 种`, 16, 48, {
      size: 10,
      color: 'rgba(148, 163, 184, 0.9)',
    })
    label(ctx, ['裸地 / 地衣', '苔藓', '草本植物', '灌木', '森林'][stage], w - 16, 26, {
      align: 'right',
      size: 12,
      color: '#4ade80',
    })
    label(ctx, ['地衣、苔藓', '苔藓、草本', '草本植物', '灌木', '高大乔木'][stage], w - 16, 48, {
      align: 'right',
      size: 10,
      color: 'rgba(148, 163, 184, 0.85)',
    })
  })

  return (
    <DemoShell
      wrapRef={wrapRef}
      canvasRef={canvasRef}
      controls={
        <>
          <Range label="演替时间" value={years} unit=" 年" min={0} max={120} step={1} onChange={setYears} />
          <Choice
            label="演替类型"
            value={type}
            onChange={setType}
            options={[
              { value: 'primary', label: '初生演替' },
              { value: 'secondary', label: '次生演替' },
            ]}
          />
        </>
      }
      readouts={[
        { label: '演替时间', value: `${years} 年` },
        { label: '演替阶段', value: stageNames[stageIndex], color: '#4ade80' },
        { label: '物种丰富度', value: `${richness} 种` },
        { label: '生物量', value: `${biomass} g/m²` },
        { label: '优势种', value: dominant },
      ]}
      note="群落演替是一个群落被另一个群落代替的过程，优势种会随之更替。裸岩上的初生演替速度慢，一般经历地衣、苔藓、草本、灌木到森林阶段；弃耕农田等次生演替保留了土壤和种子，速度更快。"
    />
  )
}