import { useEffect, useRef, useState } from 'react'
import { background, label, arrow, DemoShell, Range, Choice, clamp, useCanvas } from './shared.jsx'

const TAU = Math.PI * 2

function rgba(r, g, b, a = 1) {
  return `rgba(${Math.round(r)}, ${Math.round(g)}, ${Math.round(b)}, ${a})`
}

function wavelengthColor(nm, alpha = 1, gain = 1) {
  let r = 0
  let g = 0
  let b = 0
  if (nm < 380 || nm > 780) {
    r = 40
    g = 40
    b = 40
  } else if (nm < 440) {
    r = -(nm - 440) / 60
    b = 1
  } else if (nm < 490) {
    g = (nm - 440) / 50
    b = 1
  } else if (nm < 510) {
    g = 1
    b = -(nm - 510) / 20
  } else if (nm < 580) {
    r = (nm - 510) / 70
    g = 1
  } else if (nm < 645) {
    r = 1
    g = -(nm - 645) / 65
  } else {
    r = 1
  }
  return rgba(r * 245 * gain, g * 235 * gain, b * 225 * gain, alpha)
}

const HEAT_STOPS = [
  [0, [18, 32, 96]],
  [0.3, [122, 34, 132]],
  [0.55, [220, 62, 72]],
  [0.75, [245, 150, 42]],
  [0.9, [250, 225, 100]],
  [1, [255, 255, 235]],
]

function heatColor(k, alpha = 1) {
  const x = clamp(k, 0, 1)
  for (let i = 1; i < HEAT_STOPS.length; i++) {
    const [p1, c1] = HEAT_STOPS[i - 1]
    const [p2, c2] = HEAT_STOPS[i]
    if (x <= p2) {
      const f = (x - p1) / (p2 - p1)
      return rgba(
        c1[0] + (c2[0] - c1[0]) * f,
        c1[1] + (c2[1] - c1[1]) * f,
        c1[2] + (c2[2] - c1[2]) * f,
        alpha,
      )
    }
  }
  return rgba(255, 255, 235, alpha)
}

function doubleArrow(ctx, x, y, angle, len, color) {
  const dx = (Math.cos(angle) * len) / 2
  const dy = (Math.sin(angle) * len) / 2
  arrow(ctx, x - dx, y - dy, x + dx, y + dy, color, 2)
  arrow(ctx, x + dx, y + dy, x - dx, y - dy, color, 2)
}

/* 1. 光强调制与光通信 */
export function OpticalModulationDemo() {
  const [freq, setFreq] = useState(10)
  const [depth, setDepth] = useState(70)
  const data = useRef({ freq, depth })

  useEffect(() => {
    data.current = { freq, depth }
  }, [freq, depth])

  const m = depth / 100
  const erDb = 10 * Math.log10((1 + m) / (1 - m))
  const bitrate = freq * 2

  const { wrapRef, canvasRef } = useCanvas(440, ({ ctx, w, h, t }) => {
    background(ctx, w, h)
    const d = data.current
    const mm = d.depth / 100
    const srcX = 56
    const srcY = 92
    const fiberStart = srcX + 42
    const rxX = w - 74
    const fiberEnd = rxX - 46

    // 光源
    ctx.fillStyle = 'rgba(15, 23, 42, 0.92)'
    ctx.strokeStyle = 'rgba(148, 163, 184, 0.6)'
    ctx.lineWidth = 2
    ctx.beginPath()
    ctx.roundRect(srcX - 26, srcY - 28, 52, 56, 8)
    ctx.fill()
    ctx.stroke()
    const glow = ctx.createRadialGradient(srcX, srcY, 2, srcX, srcY, 24)
    glow.addColorStop(0, 'rgba(254, 240, 138, 0.95)')
    glow.addColorStop(1, 'rgba(251, 191, 36, 0)')
    ctx.fillStyle = glow
    ctx.beginPath()
    ctx.arc(srcX, srcY, 24, 0, TAU)
    ctx.fill()
    ctx.fillStyle = '#fde68a'
    ctx.beginPath()
    ctx.arc(srcX, srcY, 6, 0, TAU)
    ctx.fill()
    label(ctx, '激光器', srcX, srcY + 48, { size: 10, align: 'center', color: 'rgba(226, 232, 240, 0.8)' })

    // 光纤
    ctx.strokeStyle = 'rgba(56, 189, 248, 0.16)'
    ctx.lineWidth = 18
    ctx.beginPath()
    ctx.moveTo(fiberStart, srcY)
    ctx.lineTo(fiberEnd, srcY)
    ctx.stroke()
    ctx.strokeStyle = 'rgba(125, 211, 252, 0.55)'
    ctx.lineWidth = 2
    ctx.beginPath()
    ctx.moveTo(fiberStart, srcY)
    ctx.lineTo(fiberEnd, srcY)
    ctx.stroke()

    const pulseCount = Math.max(4, Math.round(4 + d.freq * 0.14))
    for (let i = 0; i < pulseCount; i++) {
      const p = (t * (0.12 + d.freq * 0.012) + i / pulseCount) % 1
      const x = fiberStart + (fiberEnd - fiberStart) * p
      const wave = 0.5 + 0.5 * Math.sin(p * TAU * 3 - t * d.freq * 0.55)
      ctx.fillStyle = `rgba(253, 224, 71, ${0.22 + 0.68 * wave * (0.45 + 0.55 * mm)})`
      ctx.beginPath()
      ctx.arc(x, srcY, 3.2, 0, TAU)
      ctx.fill()
    }
    label(ctx, '光纤', (fiberStart + fiberEnd) / 2, srcY - 20, {
      size: 10,
      align: 'center',
      color: 'rgba(125, 211, 252, 0.85)',
    })

    // 接收端
    ctx.fillStyle = 'rgba(15, 23, 42, 0.92)'
    ctx.strokeStyle = 'rgba(74, 222, 128, 0.65)'
    ctx.lineWidth = 2
    ctx.beginPath()
    ctx.roundRect(rxX - 28, srcY - 30, 56, 60, 8)
    ctx.fill()
    ctx.stroke()
    ctx.fillStyle = 'rgba(74, 222, 128, 0.85)'
    ctx.beginPath()
    ctx.moveTo(rxX - 12, srcY - 10)
    ctx.lineTo(rxX + 12, srcY)
    ctx.lineTo(rxX - 12, srcY + 10)
    ctx.closePath()
    ctx.fill()
    label(ctx, '光接收机', rxX, srcY + 50, { size: 10, align: 'center', color: 'rgba(134, 239, 172, 0.9)' })

    // 波形面板
    ctx.fillStyle = 'rgba(15, 23, 42, 0.55)'
    ctx.strokeStyle = 'rgba(148, 163, 184, 0.18)'
    ctx.lineWidth = 1
    ctx.beginPath()
    ctx.roundRect(38, 206, w - 76, 212, 10)
    ctx.fill()
    ctx.stroke()

    const x0 = 62
    const x1 = w - 42
    const yOpt = 286
    const yRx = 382
    const amp = 42
    const amp2 = 22
    const cycles = 2.2 + d.freq * 0.16

    ctx.strokeStyle = 'rgba(148, 163, 184, 0.18)'
    ctx.setLineDash([4, 6])
    for (let i = -1; i <= 1; i++) {
      ctx.beginPath()
      ctx.moveTo(x0, yOpt + i * amp)
      ctx.lineTo(x1, yOpt + i * amp)
      ctx.stroke()
    }
    ctx.setLineDash([])

    ctx.strokeStyle = 'rgba(251, 191, 36, 0.95)'
    ctx.lineWidth = 2
    ctx.beginPath()
    for (let i = 0; i <= 180; i++) {
      const p = i / 180
      const x = x0 + (x1 - x0) * p
      const phase = p * TAU * cycles - t * d.freq * 0.55
      const y = yOpt - Math.sin(phase) * amp * mm
      if (i === 0) ctx.moveTo(x, y)
      else ctx.lineTo(x, y)
    }
    ctx.stroke()
    label(ctx, '光强 I(t)', x0, yOpt - amp - 12, { size: 11, color: 'rgba(253, 224, 71, 0.9)' })

    ctx.strokeStyle = 'rgba(56, 189, 248, 0.95)'
    ctx.lineWidth = 2
    ctx.beginPath()
    for (let i = 0; i <= 180; i++) {
      const p = i / 180
      const x = x0 + (x1 - x0) * p
      const phase = p * TAU * cycles - t * d.freq * 0.55
      const y = yRx - Math.tanh(Math.sin(phase) * 3.2) * amp2 * mm
      if (i === 0) ctx.moveTo(x, y)
      else ctx.lineTo(x, y)
    }
    ctx.stroke()
    label(ctx, '接收信号', x0, yRx - amp2 - 10, { size: 11, color: 'rgba(125, 211, 252, 0.9)' })

    label(ctx, `调制频率 ${d.freq} MHz`, 18, 28, { size: 13 })
    label(ctx, `调制深度 ${d.depth}%`, 18, 50, { size: 11, color: 'rgba(148, 163, 184, 0.85)' })
    label(ctx, '强度调制 · 直接检测', w - 18, 28, {
      align: 'right',
      size: 12,
      color: '#fbbf24',
    })
  })

  return (
    <DemoShell
      wrapRef={wrapRef}
      canvasRef={canvasRef}
      controls={
        <>
          <Range label="调制频率" value={freq} unit=" MHz" min={1} max={50} step={1} onChange={setFreq} />
          <Range label="调制深度" value={depth} unit="%" min={20} max={95} step={5} onChange={setDepth} />
        </>
      }
      readouts={[
        { label: '调制频率', value: `${freq} MHz` },
        { label: '调制深度', value: `${depth}%` },
        { label: '消光比', value: `${erDb.toFixed(1)} dB` },
        { label: '可承载码率', value: `${bitrate} Mb/s` },
      ]}
      note="光强调制让激光的亮度随电信号起伏，接收端用光电二极管把光强变化还原成电流。调制深度越大，明暗差别越明显，但过深会让光强接近零；频率越高，能承载的信息速率越大。"
    />
  )
}

/* 2. 激光 */
const LASER_MEDIA = {
  ruby: { label: '红宝石', lambda: 694.3, width: 0.1, threshold: 32, slope: 3.4 },
  ndyag: { label: 'Nd:YAG', lambda: 1064, width: 0.45, threshold: 24, slope: 4.2 },
  hene: { label: '氦氖', lambda: 632.8, width: 0.002, threshold: 18, slope: 1.6 },
}

export function LaserDemo() {
  const [pump, setPump] = useState(60)
  const [cavity, setCavity] = useState(0.8)
  const [medium, setMedium] = useState('ruby')
  const data = useRef({ pump, cavity, medium })

  useEffect(() => {
    data.current = { pump, cavity, medium }
  }, [pump, cavity, medium])

  const media = LASER_MEDIA[medium]
  const power = pump > media.threshold ? ((pump - media.threshold) / (100 - media.threshold)) * media.slope : 0
  const coherence = (media.lambda ** 2 / media.width) / 1e6
  const modeGap = 150 / cavity

  const { wrapRef, canvasRef } = useCanvas(440, ({ ctx, w, h, t }) => {
    background(ctx, w, h)
    const d = data.current
    const md = LASER_MEDIA[d.medium]
    const pwr = d.pump > md.threshold ? ((d.pump - md.threshold) / (100 - md.threshold)) * md.slope : 0
    const left = 64
    const span = clamp(168 + ((d.cavity - 0.2) / 1.3) * (w - 268), 168, w - 128)
    const right = left + span
    const axis = 148
    const activeX = (left + right) / 2

    // 谐振腔反射镜
    ctx.strokeStyle = 'rgba(148, 163, 184, 0.85)'
    ctx.lineWidth = 5
    ctx.beginPath()
    ctx.moveTo(left, axis - 74)
    ctx.lineTo(left, axis + 74)
    ctx.moveTo(right, axis - 74)
    ctx.lineTo(right, axis + 74)
    ctx.stroke()
    ctx.strokeStyle = 'rgba(56, 189, 248, 0.55)'
    ctx.lineWidth = 1
    for (let i = -70; i <= 70; i += 10) {
      ctx.beginPath()
      ctx.moveTo(left - 6, axis + i)
      ctx.lineTo(left + 6, axis + i + 8)
      ctx.stroke()
    }
    label(ctx, '全反射镜', left, axis - 84, { size: 10, align: 'center', color: 'rgba(148, 163, 184, 0.85)' })
    label(ctx, '输出镜', right, axis - 84, { size: 10, align: 'center', color: 'rgba(148, 163, 184, 0.85)' })

    // 增益介质
    const glow = ctx.createRadialGradient(activeX, axis, 4, activeX, axis, 72)
    glow.addColorStop(0, `rgba(248, 113, 113, ${0.18 + 0.55 * clamp(pwr / 4, 0, 1)})`)
    glow.addColorStop(1, 'rgba(248, 113, 113, 0)')
    ctx.fillStyle = glow
    ctx.fillRect(activeX - 80, axis - 60, 160, 120)
    ctx.fillStyle = 'rgba(244, 114, 182, 0.18)'
    ctx.strokeStyle = 'rgba(251, 113, 133, 0.85)'
    ctx.lineWidth = 2
    ctx.beginPath()
    ctx.roundRect(activeX - 42, axis - 54, 84, 108, 8)
    ctx.fill()
    ctx.stroke()
    ctx.fillStyle = 'rgba(251, 113, 133, 0.5)'
    for (let i = 0; i < 15; i++) {
      const px = activeX - 32 + ((i * 23) % 64)
      const py = axis - 42 + ((i * 37) % 84)
      ctx.beginPath()
      ctx.arc(px, py, 1.8, 0, TAU)
      ctx.fill()
    }
    label(ctx, md.label, activeX, axis + 76, { size: 11, align: 'center', color: '#fda4af' })

    // 腔内光子往返
    if (pwr > 0.02) {
      const n = 4 + Math.round(pwr * 1.6)
      const speed = 70 + pwr * 20
      for (let i = 0; i < n; i++) {
        const p = ((t * speed + i * 91) % (span * 2)) / span
        const x = p <= 1 ? left + span * p : right - span * (p - 1)
        const y = axis + ((i % 4) - 1.5) * 9
        ctx.fillStyle = `rgba(254, 240, 138, ${0.35 + 0.6 * clamp(pwr / 4, 0, 1)})`
        ctx.beginPath()
        ctx.arc(x, y, 2.6, 0, TAU)
        ctx.fill()
      }
    }

    // 泵浦
    ctx.strokeStyle = 'rgba(56, 189, 248, 0.85)'
    ctx.lineWidth = 4
    ctx.beginPath()
    ctx.moveTo(activeX - 56, 268)
    ctx.lineTo(activeX - 56, axis + 66)
    ctx.moveTo(activeX + 56, 268)
    ctx.lineTo(activeX + 56, axis + 66)
    ctx.stroke()
    arrow(ctx, activeX - 56, 278, activeX - 56, axis + 60, 'rgba(56, 189, 248, 0.9)', 3)
    arrow(ctx, activeX + 56, 278, activeX + 56, axis + 60, 'rgba(56, 189, 248, 0.9)', 3)
    label(ctx, '泵浦光', activeX, 292, { size: 10, align: 'center', color: '#7dd3fc' })

    // 输出光束
    if (pwr > 0.02) {
      arrow(ctx, right, axis, w - 18, axis, `rgba(254, 240, 138, ${0.25 + 0.7 * clamp(pwr / 4, 0, 1)})`, 4)
      label(ctx, `P = ${pwr.toFixed(1)} W`, w - 20, axis - 14, {
        align: 'right',
        size: 11,
        color: '#fde68a',
      })
    } else {
      label(ctx, '低于阈值，无激光输出', right + 8, axis - 14, {
        size: 10,
        color: 'rgba(248, 113, 113, 0.9)',
      })
    }

    // 能级图
    const ex = 72
    const ew = Math.min(120, w * 0.22)
    const e2 = 318
    const e1 = 360
    const e0 = 404
    ctx.strokeStyle = 'rgba(226, 232, 240, 0.85)'
    ctx.lineWidth = 3
    for (const yy of [e2, e1, e0]) {
      ctx.beginPath()
      ctx.moveTo(ex, yy)
      ctx.lineTo(ex + ew, yy)
      ctx.stroke()
    }
    label(ctx, 'E₂', ex + ew + 10, e2 + 4, { size: 10, color: 'rgba(226, 232, 240, 0.85)' })
    label(ctx, 'E₁', ex + ew + 10, e1 + 4, { size: 10, color: 'rgba(226, 232, 240, 0.85)' })
    label(ctx, 'E₀', ex + ew + 10, e0 + 4, { size: 10, color: 'rgba(226, 232, 240, 0.85)' })
    arrow(ctx, ex + 22, e0 - 3, ex + 22, e2 + 3, 'rgba(56, 189, 248, 0.9)', 2)
    label(ctx, '泵浦', ex + 30, 378, { size: 9, color: '#7dd3fc' })
    ctx.setLineDash([4, 5])
    arrow(ctx, ex + 62, e2 + 3, ex + 62, e1 - 3, 'rgba(148, 163, 184, 0.75)', 1.5)
    ctx.setLineDash([])
    arrow(ctx, ex + 98, e1 - 3, ex + 98, e0 + 3, 'rgba(248, 113, 113, 0.95)', 2)
    label(ctx, '受激辐射', ex + 66, 398, { size: 9, color: '#fca5a5' })

    // 输出功率条
    const bx = Math.max(ex + ew + 40, w * 0.46)
    const bw = Math.min(170, w - bx - 30)
    const by = 340
    ctx.fillStyle = 'rgba(15, 23, 42, 0.75)'
    ctx.fillRect(bx, by, bw, 18)
    ctx.fillStyle = 'rgba(251, 191, 36, 0.9)'
    ctx.fillRect(bx, by, bw * clamp(pwr / 4.5, 0, 1), 18)
    label(ctx, '输出功率', bx, by - 10, { size: 10, color: 'rgba(226, 232, 240, 0.85)' })
    label(ctx, `${pwr.toFixed(2)} W`, bx + bw, by + 34, {
      align: 'right',
      size: 11,
      color: '#fbbf24',
    })
    label(ctx, `腔长 ${d.cavity.toFixed(1)} m · 纵模间隔 ${(150 / d.cavity).toFixed(0)} MHz`, bx, by + 58, {
      size: 9,
      color: 'rgba(148, 163, 184, 0.75)',
    })

    label(ctx, `泵浦强度 ${d.pump}%`, 18, 28, { size: 13 })
    label(ctx, `中心波长 ${md.lambda} nm`, 18, 50, { size: 11, color: 'rgba(148, 163, 184, 0.85)' })
    label(ctx, pwr > 0.02 ? '达到阈值，形成激光振荡' : '未达到阈值', w - 18, 28, {
      align: 'right',
      size: 12,
      color: pwr > 0.02 ? '#4ade80' : '#f87171',
    })
  })

  return (
    <DemoShell
      wrapRef={wrapRef}
      canvasRef={canvasRef}
      controls={
        <>
          <Range label="泵浦强度" value={pump} unit="%" min={0} max={100} step={1} onChange={setPump} />
          <Range
            label="谐振腔长度"
            value={cavity}
            display={`${cavity.toFixed(1)} m`}
            min={0.2}
            max={1.5}
            step={0.1}
            onChange={setCavity}
          />
          <Choice
            label="增益介质"
            value={medium}
            onChange={setMedium}
            options={[
              { value: 'ruby', label: '红宝石' },
              { value: 'ndyag', label: 'Nd:YAG' },
              { value: 'hene', label: '氦氖' },
            ]}
          />
        </>
      }
      readouts={[
        { label: '输出功率', value: `${power.toFixed(2)} W` },
        { label: '阈值泵浦', value: `${media.threshold}%` },
        { label: '相干长度', value: coherence >= 10 ? `${(coherence / 10).toFixed(1)} cm` : `${coherence.toFixed(1)} mm` },
        { label: '纵模间隔', value: `${modeGap.toFixed(0)} MHz` },
        { label: '中心波长', value: `${media.lambda} nm` },
      ]}
      note="泵浦把原子送到高能级，形成粒子数反转后，受激辐射使光在谐振腔中往返放大。泵浦低于阈值时只有自发辐射；超过阈值，输出功率随泵浦近似线性增长。谱线越窄，相干长度越长。"
    />
  )
}

/* 3. 荧光与磷光 */
const FLUOR_MATERIALS = {
  fluorescein: { label: '荧光素', absorb: 490, emit: 520, tau: 4e-9, kind: '荧光' },
  chlorophyll: { label: '叶绿素', absorb: 430, emit: 680, tau: 6e-9, kind: '荧光' },
  zns: { label: '硫化锌', absorb: 365, emit: 480, tau: 0.65, kind: '磷光' },
}

export function FluorescenceDemo() {
  const [material, setMaterial] = useState('fluorescein')
  const [excitation, setExcitation] = useState(490)
  const data = useRef({ material, excitation })

  useEffect(() => {
    data.current = { material, excitation }
  }, [material, excitation])

  const mat = FLUOR_MATERIALS[material]
  const match = Math.exp(-(((excitation - mat.absorb) / 28) ** 2))
  const stokes = mat.emit - mat.absorb

  const { wrapRef, canvasRef } = useCanvas(440, ({ ctx, w, h, t }) => {
    background(ctx, w, h)
    const d = data.current
    const m = FLUOR_MATERIALS[d.material]
    const fit = Math.exp(-(((d.excitation - m.absorb) / 28) ** 2))
    const phase = t % 3.2
    const decay = m.tau > 0.01 ? 0.95 : 0.2
    const pulse = 0.55 + 0.45 * Math.exp(-phase / decay)
    const glow = fit * pulse
    const cx = w * 0.28
    const cy = 128

    // 激发光束
    ctx.strokeStyle = wavelengthColor(d.excitation, 0.45 + 0.45 * fit)
    ctx.lineWidth = 7
    ctx.beginPath()
    ctx.moveTo(28, cy - 18)
    ctx.lineTo(cx - 40, cy - 10)
    ctx.stroke()
    ctx.strokeStyle = wavelengthColor(d.excitation, 0.25)
    ctx.lineWidth = 1
    for (let i = 0; i < 5; i++) {
      ctx.beginPath()
      ctx.moveTo(36, cy - 24 + i * 9)
      ctx.lineTo(cx - 42, cy - 22 + i * 9)
      ctx.stroke()
    }
    label(ctx, '激发光', 32, cy - 40, { size: 10, color: wavelengthColor(d.excitation, 0.9) })

    // 样品池
    const cuvetteW = 62
    const cuvetteH = 96
    ctx.fillStyle = 'rgba(15, 23, 42, 0.7)'
    ctx.strokeStyle = 'rgba(148, 163, 184, 0.65)'
    ctx.lineWidth = 2
    ctx.beginPath()
    ctx.roundRect(cx - cuvetteW / 2, cy - cuvetteH / 2, cuvetteW, cuvetteH, 6)
    ctx.fill()
    ctx.stroke()
    const lq = ctx.createRadialGradient(cx, cy, 4, cx, cy, 60)
    lq.addColorStop(0, wavelengthColor(m.emit, 0.15 + 0.75 * glow))
    lq.addColorStop(1, wavelengthColor(m.emit, 0))
    ctx.fillStyle = lq
    ctx.beginPath()
    ctx.arc(cx, cy, 60, 0, TAU)
    ctx.fill()
    ctx.fillStyle = wavelengthColor(m.emit, 0.2 + 0.5 * glow)
    ctx.fillRect(cx - cuvetteW / 2 + 5, cy - cuvetteH / 2 + 8, cuvetteW - 10, cuvetteH - 16)
    label(ctx, m.label, cx, cy + cuvetteH / 2 + 20, { size: 11, align: 'center', color: '#f8fafc' })
    label(ctx, `${m.kind} · 发射 ${m.emit} nm`, cx, cy + cuvetteH / 2 + 38, {
      size: 9,
      align: 'center',
      color: wavelengthColor(m.emit, 0.95),
    })

    // 能级图
    const ex = w * 0.56
    const ew = Math.min(126, w * 0.24)
    const e2 = 82
    const e1 = 132
    const e0 = 206
    ctx.strokeStyle = 'rgba(226, 232, 240, 0.85)'
    ctx.lineWidth = 3
    for (const yy of [e2, e1, e0]) {
      ctx.beginPath()
      ctx.moveTo(ex, yy)
      ctx.lineTo(ex + ew, yy)
      ctx.stroke()
    }
    label(ctx, 'E₂', ex + ew + 8, e2 + 4, { size: 9, color: 'rgba(226, 232, 240, 0.8)' })
    label(ctx, 'E₁', ex + ew + 8, e1 + 4, { size: 9, color: 'rgba(226, 232, 240, 0.8)' })
    label(ctx, 'E₀', ex + ew + 8, e0 + 4, { size: 9, color: 'rgba(226, 232, 240, 0.8)' })
    arrow(ctx, ex + 26, e0 - 3, ex + 26, e2 + 3, wavelengthColor(d.excitation, 0.95), 2.5)
    label(ctx, '吸收', ex + 34, 152, { size: 9, color: wavelengthColor(d.excitation, 0.9) })
    ctx.setLineDash([4, 5])
    arrow(ctx, ex + 64, e2 + 3, ex + 64, e1 - 3, 'rgba(148, 163, 184, 0.75)', 1.5)
    ctx.setLineDash([])
    label(ctx, '无辐射', ex + 70, 114, { size: 8, color: 'rgba(148, 163, 184, 0.8)' })
    arrow(ctx, ex + 102, e1 - 3, ex + 102, e0 + 3, wavelengthColor(m.emit, 0.95), 2.5)
    label(ctx, '发光', ex + 108, 176, { size: 9, color: wavelengthColor(m.emit, 0.9) })
    if (d.material === 'zns') {
      ctx.setLineDash([3, 4])
      ctx.strokeStyle = 'rgba(251, 191, 36, 0.7)'
      ctx.lineWidth = 2
      ctx.beginPath()
      ctx.moveTo(ex - 8, 166)
      ctx.lineTo(ex + ew - 4, 166)
      ctx.stroke()
      ctx.setLineDash([])
      label(ctx, '亚稳态陷阱', ex + 2, 162, { size: 8, color: 'rgba(251, 191, 36, 0.85)' })
    }

    // 光谱
    const sx0 = 54
    const sx1 = w - 34
    const sy = 410
    const stop = 282
    ctx.fillStyle = 'rgba(15, 23, 42, 0.55)'
    ctx.strokeStyle = 'rgba(148, 163, 184, 0.16)'
    ctx.beginPath()
    ctx.roundRect(40, 252, w - 80, 176, 10)
    ctx.fill()
    ctx.stroke()
    const mapX = (nm) => sx0 + ((clamp(nm, 300, 720) - 300) / 420) * (sx1 - sx0)
    ctx.strokeStyle = 'rgba(148, 163, 184, 0.25)'
    ctx.lineWidth = 1
    ctx.beginPath()
    ctx.moveTo(sx0, sy)
    ctx.lineTo(sx1, sy)
    ctx.stroke()
    for (const nm of [400, 500, 600, 700]) {
      const x = mapX(nm)
      ctx.beginPath()
      ctx.moveTo(x, sy)
      ctx.lineTo(x, sy + 5)
      ctx.stroke()
      label(ctx, `${nm}`, x, sy + 17, { size: 8, align: 'center', color: 'rgba(148, 163, 184, 0.65)' })
    }
    const curve = (center, color) => {
      ctx.strokeStyle = color
      ctx.lineWidth = 2
      ctx.beginPath()
      for (let i = 0; i <= 120; i++) {
        const nm = 300 + (420 * i) / 120
        const y = sy - 88 * Math.exp(-(((nm - center) / 30) ** 2))
        const x = mapX(nm)
        if (i === 0) ctx.moveTo(x, y)
        else ctx.lineTo(x, y)
      }
      ctx.stroke()
    }
    curve(m.absorb, wavelengthColor(m.absorb, 0.75))
    curve(m.emit, wavelengthColor(m.emit, 0.95))
    const vx = mapX(d.excitation)
    ctx.setLineDash([4, 5])
    ctx.strokeStyle = wavelengthColor(d.excitation, 0.8)
    ctx.lineWidth = 1.5
    ctx.beginPath()
    ctx.moveTo(vx, stop)
    ctx.lineTo(vx, sy)
    ctx.stroke()
    ctx.setLineDash([])
    label(ctx, '激发谱', mapX(m.absorb) + 6, stop - 6, { size: 9, color: wavelengthColor(m.absorb, 0.9) })
    label(ctx, '发射谱', mapX(m.emit) + 6, stop - 24, { size: 9, color: wavelengthColor(m.emit, 0.95) })

    label(ctx, `激发波长 ${d.excitation} nm`, 18, 28, { size: 13 })
    label(ctx, `匹配度 ${(fit * 100).toFixed(0)}%`, 18, 50, {
      size: 11,
      color: fit > 0.6 ? '#4ade80' : 'rgba(148, 163, 184, 0.85)',
    })
    label(ctx, `${m.kind}：${m.tau > 0.01 ? `余辉约 ${(m.tau * 1000).toFixed(0)} ms` : '发光几乎瞬时停止'}`, w - 18, 28, {
      align: 'right',
      size: 11,
      color: wavelengthColor(m.emit, 0.95),
    })
  })

  return (
    <DemoShell
      wrapRef={wrapRef}
      canvasRef={canvasRef}
      controls={
        <>
          <Choice
            label="发光材料"
            value={material}
            onChange={setMaterial}
            options={[
              { value: 'fluorescein', label: '荧光素' },
              { value: 'chlorophyll', label: '叶绿素' },
              { value: 'zns', label: '硫化锌' },
            ]}
          />
          <Range label="激发波长" value={excitation} unit=" nm" min={300} max={520} step={5} onChange={setExcitation} />
        </>
      }
      readouts={[
        { label: '激发波长', value: `${excitation} nm` },
        { label: '发射峰值', value: `${mat.emit} nm` },
        { label: '斯托克斯位移', value: `${stokes} nm` },
        {
          label: '余辉时间',
          value: mat.tau > 0.01 ? `${(mat.tau * 1000).toFixed(0)} ms` : `${(mat.tau * 1e9).toFixed(0)} ns`,
        },
        { label: '发光类型', value: mat.kind },
      ]}
      note="材料吸收合适波长的光子后跃迁到激发态，再通过辐射跃迁发光。荧光寿命只有纳秒量级，激发停止后立即变暗；磷光先被亚稳态陷阱“存住”能量，再缓慢释放，所以能看到较长余辉。"
    />
  )
}

/* 4. 红外测温 */
export function InfraredTempDemo() {
  const [temp, setTemp] = useState(120)
  const [emissivity, setEmissivity] = useState(0.95)
  const data = useRef({ temp, emissivity })

  useEffect(() => {
    data.current = { temp, emissivity }
  }, [temp, emissivity])

  const tk = temp + 273.15
  const peak = 2898 / tk
  const emittance = (5.67e-8 * tk ** 4) / 1000
  const measured = tk * emissivity ** 0.25 - 273.15
  const error = measured - temp

  const { wrapRef, canvasRef } = useCanvas(440, ({ ctx, w, h, t }) => {
    background(ctx, w, h)
    const d = data.current
    const tK = d.temp + 273.15
    const k = clamp((d.temp + 20) / 520, 0, 1)
    const mT = tK * d.emissivity ** 0.25 - 273.15
    const imgX = 36
    const imgY = 64
    const imgW = w - 148
    const imgH = 270

    // 热像视野
    ctx.fillStyle = 'rgba(10, 16, 30, 0.9)'
    ctx.strokeStyle = 'rgba(148, 163, 184, 0.35)'
    ctx.lineWidth = 2
    ctx.beginPath()
    ctx.roundRect(imgX, imgY, imgW, imgH, 8)
    ctx.fill()
    ctx.stroke()

    // 背景温度
    const bg = ctx.createLinearGradient(imgX, imgY, imgX, imgY + imgH)
    bg.addColorStop(0, 'rgba(18, 32, 76, 0.9)')
    bg.addColorStop(1, 'rgba(30, 44, 92, 0.55)')
    ctx.fillStyle = bg
    ctx.fillRect(imgX + 2, imgY + 2, imgW - 4, imgH - 4)

    // 桌面
    ctx.fillStyle = 'rgba(30, 41, 90, 0.7)'
    ctx.fillRect(imgX + 6, imgY + imgH - 52, imgW - 12, 46)

    // 被测物体：杯子
    const cx = imgX + imgW * 0.46
    const cy = imgY + imgH * 0.56
    const mugW = 108
    const mugH = 104
    const grad = ctx.createRadialGradient(cx - 10, cy - 18, 6, cx, cy, 96)
    grad.addColorStop(0, heatColor(k, 1))
    grad.addColorStop(0.55, heatColor(k * 0.82 + 0.04, 0.95))
    grad.addColorStop(1, heatColor(k * 0.45 + 0.04, 0.25))
    ctx.fillStyle = grad
    ctx.beginPath()
    ctx.roundRect(cx - mugW / 2, cy - mugH / 2, mugW, mugH, 14)
    ctx.fill()
    ctx.strokeStyle = heatColor(k * 0.7 + 0.05, 0.85)
    ctx.lineWidth = 12
    ctx.beginPath()
    ctx.arc(cx + mugW / 2 + 4, cy, 34, -1.15, 1.15)
    ctx.stroke()
    ctx.fillStyle = 'rgba(8, 12, 24, 0.55)'
    ctx.beginPath()
    ctx.ellipse(cx, cy - mugH / 2 + 4, mugW * 0.42, 8, 0, 0, TAU)
    ctx.fill()
    // 蒸汽
    for (let i = 0; i < 4; i++) {
      const sy = cy - mugH / 2 - 18 - i * 12
      ctx.strokeStyle = `rgba(255, 255, 255, ${0.12 - i * 0.02})`
      ctx.lineWidth = 3
      ctx.beginPath()
      ctx.moveTo(cx - 20 + i * 9, sy)
      ctx.quadraticCurveTo(cx - 8 + i * 9 + Math.sin(t * 1.4 + i) * 6, sy - 12, cx - 20 + i * 9, sy - 24)
      ctx.stroke()
    }

    // 低发射率时画面变暗
    if (d.emissivity < 0.9) {
      ctx.fillStyle = `rgba(2, 6, 23, ${(0.9 - d.emissivity) * 0.75})`
      ctx.fillRect(imgX + 2, imgY + 2, imgW - 4, imgH - 4)
    }

    // 扫描线
    const scanY = imgY + 10 + ((t * 46) % (imgH - 20))
    ctx.strokeStyle = 'rgba(226, 232, 240, 0.28)'
    ctx.lineWidth = 1
    ctx.beginPath()
    ctx.moveTo(imgX + 6, scanY)
    ctx.lineTo(imgX + imgW - 6, scanY)
    ctx.stroke()

    // 色带
    const barX = w - 92
    const barY = imgY
    const barW = 22
    const barH = imgH
    const barGrad = ctx.createLinearGradient(0, barY + barH, 0, barY)
    for (let i = 0; i <= 10; i++) {
      barGrad.addColorStop(i / 10, heatColor(i / 10))
    }
    ctx.fillStyle = barGrad
    ctx.fillRect(barX, barY, barW, barH)
    ctx.strokeStyle = 'rgba(148, 163, 184, 0.4)'
    ctx.lineWidth = 1
    ctx.strokeRect(barX, barY, barW, barH)
    const yOf = (T) => barY + barH - clamp((T + 20) / 520, 0, 1) * barH
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.95)'
    ctx.lineWidth = 1.5
    ctx.beginPath()
    ctx.moveTo(barX - 5, yOf(d.temp))
    ctx.lineTo(barX + barW + 4, yOf(d.temp))
    ctx.stroke()
    ctx.strokeStyle = 'rgba(251, 191, 36, 0.95)'
    ctx.setLineDash([3, 3])
    ctx.beginPath()
    ctx.moveTo(barX - 5, yOf(mT))
    ctx.lineTo(barX + barW + 4, yOf(mT))
    ctx.stroke()
    ctx.setLineDash([])
    for (const value of [0, 100, 200, 300, 400, 500]) {
      const y = yOf(value)
      ctx.strokeStyle = 'rgba(148, 163, 184, 0.4)'
      ctx.beginPath()
      ctx.moveTo(barX + barW, y)
      ctx.lineTo(barX + barW + 5, y)
      ctx.stroke()
      label(ctx, `${value}`, barX + barW + 8, y + 3, {
        size: 8,
        color: 'rgba(148, 163, 184, 0.7)',
      })
    }
    label(ctx, '℃', barX + barW / 2, barY - 8, { size: 9, align: 'center', color: 'rgba(148, 163, 184, 0.8)' })

    label(ctx, '红外热像', imgX + 8, imgY - 8, { size: 11, color: 'rgba(226, 232, 240, 0.9)' })
    label(ctx, `发射率 ε=${d.emissivity.toFixed(2)}`, imgX + 8, imgY + imgH + 20, {
      size: 10,
      color: 'rgba(148, 163, 184, 0.85)',
    })
    label(ctx, '白线：真实温度', barX - 4, imgY + imgH + 38, { size: 9, color: 'rgba(255, 255, 255, 0.9)' })
    label(ctx, '黄线：测温读数', barX - 4, imgY + imgH + 54, { size: 9, color: '#fbbf24' })

    label(ctx, `物体温度 ${d.temp.toFixed(0)} ℃`, 18, 28, { size: 13 })
    label(ctx, `峰值波长 ${(2898 / tK).toFixed(2)} μm`, 18, 50, {
      size: 11,
      color: 'rgba(148, 163, 184, 0.85)',
    })
    label(ctx, `读数 ${mT.toFixed(1)} ℃`, w - 18, 28, {
      align: 'right',
      size: 13,
      color: Math.abs(mT - d.temp) < 2 ? '#4ade80' : '#fbbf24',
    })
  })

  return (
    <DemoShell
      wrapRef={wrapRef}
      canvasRef={canvasRef}
      controls={
        <>
          <Range label="物体温度" value={temp} unit=" ℃" min={-20} max={500} step={5} onChange={setTemp} />
          <Range
            label="表面发射率 ε"
            value={emissivity}
            display={emissivity.toFixed(2)}
            min={0.1}
            max={1}
            step={0.01}
            onChange={setEmissivity}
          />
        </>
      }
      readouts={[
        { label: '峰值波长', value: `${peak.toFixed(2)} μm` },
        { label: '辐射出射度', value: `${emittance.toFixed(2)} kW/m²` },
        { label: '测温读数', value: `${measured.toFixed(1)} ℃` },
        { label: '读数误差', value: `${error >= 0 ? '+' : ''}${error.toFixed(1)} ℃` },
      ]}
      note="红外测温先接收物体辐射的红外功率，再按斯忒藩—玻尔兹曼定律换算温度。峰值波长满足 λmaxT=2.898×10⁻³ m·K，温度越高峰值越短。发射率设得比实际高时，读数会偏低，所以测金属表面常需贴黑胶带修正。"
    />
  )
}

/* 5. 紫外线杀菌 */
export function UvSterilizeDemo() {
  const [wavelength, setWavelength] = useState(254)
  const [intensity, setIntensity] = useState(70)
  const [time, setTime] = useState(30)
  const data = useRef({ wavelength, intensity, time })

  useEffect(() => {
    data.current = { wavelength, intensity, time }
  }, [wavelength, intensity, time])

  const factor = Math.exp(-(((wavelength - 254) / 18) ** 2))
  const dose = (intensity / 100) * time * 3.0 * factor
  const kill = 1 - Math.exp(-dose / 35)
  const alive = Math.round(1000 * (1 - kill))

  const { wrapRef, canvasRef } = useCanvas(440, ({ ctx, w, h, t }) => {
    background(ctx, w, h)
    const d = data.current
    const f = Math.exp(-(((d.wavelength - 254) / 18) ** 2))
    const dse = (d.intensity / 100) * d.time * 3.0 * f
    const kr = 1 - Math.exp(-dse / 35)
    const survive = 1 - kr
    const remain = Math.round(60 * survive)
    const cx = w / 2

    // 紫外灯
    ctx.fillStyle = 'rgba(15, 23, 42, 0.95)'
    ctx.strokeStyle = 'rgba(148, 163, 184, 0.6)'
    ctx.lineWidth = 2
    ctx.beginPath()
    ctx.roundRect(cx - 108, 42, 216, 26, 8)
    ctx.fill()
    ctx.stroke()
    const lampGlow = ctx.createLinearGradient(cx - 100, 54, cx + 100, 54)
    lampGlow.addColorStop(0, 'rgba(167, 139, 250, 0.45)')
    lampGlow.addColorStop(0.5, `rgba(196, 181, 253, ${0.65 + 0.3 * (d.intensity / 100)})`)
    lampGlow.addColorStop(1, 'rgba(167, 139, 250, 0.45)')
    ctx.fillStyle = lampGlow
    ctx.beginPath()
    ctx.roundRect(cx - 98, 46, 196, 18, 9)
    ctx.fill()
    ctx.strokeStyle = 'rgba(139, 92, 246, 0.6)'
    ctx.stroke()
    label(ctx, `UVC 灯管 ${d.wavelength} nm`, cx, 32, { size: 11, align: 'center', color: '#c4b5fd' })

    // 紫外光线
    for (let i = 0; i < 11; i++) {
      const x = cx - 90 + i * 18
      ctx.setLineDash([5, 7])
      ctx.lineDashOffset = -(t * 44 + i * 3) % 12
      ctx.strokeStyle = `rgba(167, 139, 250, ${0.12 + 0.55 * (d.intensity / 100) * f})`
      ctx.lineWidth = 1.6
      ctx.beginPath()
      ctx.moveTo(x, 72)
      ctx.lineTo(x + (i - 5) * 2, 238)
      ctx.stroke()
    }
    ctx.setLineDash([])
    ctx.lineDashOffset = 0

    // 培养皿
    const dishY = 310
    const rx = 158
    const ry = 42
    ctx.fillStyle = 'rgba(15, 23, 42, 0.6)'
    ctx.strokeStyle = 'rgba(148, 163, 184, 0.55)'
    ctx.lineWidth = 2
    ctx.beginPath()
    ctx.ellipse(cx, dishY, rx, ry, 0, 0, TAU)
    ctx.fill()
    ctx.stroke()
    ctx.fillStyle = 'rgba(56, 189, 248, 0.08)'
    ctx.beginPath()
    ctx.ellipse(cx, dishY, rx - 8, ry - 6, 0, 0, TAU)
    ctx.fill()
    ctx.strokeStyle = 'rgba(125, 211, 252, 0.25)'
    ctx.stroke()

    // 微生物
    for (let i = 0; i < 60; i++) {
      const ang = i * 2.399
      const rr = Math.sqrt((i + 0.5) / 60)
      const x = cx + Math.cos(ang) * rr * (rx - 24)
      const y = dishY + Math.sin(ang) * rr * (ry - 12)
      const aliveDot = i < remain
      if (aliveDot) {
        ctx.fillStyle = `rgba(74, 222, 128, ${0.55 + 0.35 * Math.sin(t * 2 + i)})`
        ctx.beginPath()
        ctx.ellipse(x, y + Math.sin(t * 1.8 + i) * 1.6, 4.2, 2.8, ang, 0, TAU)
        ctx.fill()
      } else {
        ctx.strokeStyle = 'rgba(148, 163, 184, 0.42)'
        ctx.lineWidth = 1.2
        ctx.beginPath()
        ctx.moveTo(x - 3, y - 3)
        ctx.lineTo(x + 3, y + 3)
        ctx.moveTo(x + 3, y - 3)
        ctx.lineTo(x - 3, y + 3)
        ctx.stroke()
      }
    }
    label(ctx, '培养皿中的微生物', cx, dishY + 62, {
      size: 10,
      align: 'center',
      color: 'rgba(148, 163, 184, 0.8)',
    })

    // 剂量条
    const barX = w - 74
    const barY = 112
    const barW = 18
    const barH = 180
    ctx.fillStyle = 'rgba(15, 23, 42, 0.7)'
    ctx.fillRect(barX, barY, barW, barH)
    ctx.fillStyle = 'rgba(167, 139, 250, 0.85)'
    ctx.fillRect(barX, barY + barH - barH * clamp(dse / 100, 0, 1), barW, barH * clamp(dse / 100, 0, 1))
    ctx.strokeStyle = 'rgba(148, 163, 184, 0.4)'
    ctx.strokeRect(barX, barY, barW, barH)
    label(ctx, '剂量', barX + barW / 2, barY - 8, { size: 9, align: 'center', color: 'rgba(226, 232, 240, 0.8)' })
    label(ctx, `${dse.toFixed(0)}`, barX + barW / 2, barY + barH + 15, {
      size: 9,
      align: 'center',
      color: '#c4b5fd',
    })

    label(ctx, `波长 ${d.wavelength} nm`, 18, 28, { size: 13 })
    label(ctx, `强度 ${d.intensity}% · 时间 ${d.time} s`, 18, 50, {
      size: 11,
      color: 'rgba(148, 163, 184, 0.85)',
    })
    label(ctx, kr > 0.99 ? '杀菌率 >99%' : `杀菌率 ${(kr * 100).toFixed(1)}%`, w - 18, 28, {
      align: 'right',
      size: 12,
      color: kr > 0.9 ? '#4ade80' : kr > 0.5 ? '#fbbf24' : '#f87171',
    })
    label(ctx, f < 0.5 ? '偏离 254 nm，效率明显下降' : '接近核酸吸收峰，效率较高', w - 18, 50, {
      align: 'right',
      size: 9,
      color: 'rgba(148, 163, 184, 0.8)',
    })
  })

  return (
    <DemoShell
      wrapRef={wrapRef}
      canvasRef={canvasRef}
      controls={
        <>
          <Range label="紫外线波长" value={wavelength} unit=" nm" min={200} max={300} step={2} onChange={setWavelength} />
          <Range label="照射强度" value={intensity} unit="%" min={10} max={100} step={5} onChange={setIntensity} />
          <Range label="照射时间" value={time} unit=" s" min={0} max={60} step={1} onChange={setTime} />
        </>
      }
      readouts={[
        { label: '紫外线波长', value: `${wavelength} nm` },
        { label: '辐照剂量', value: `${dose.toFixed(0)} mJ/cm²` },
        { label: '杀菌率', value: `${(kill * 100).toFixed(1)}%` },
        { label: '存活微生物', value: `${alive} / 1000` },
        { label: '对数去除', value: `${kill > 0 ? (-Math.log10(1 - kill)).toFixed(2) : '0.00'} log` },
      ]}
      note="紫外线杀菌主要依靠 254 nm 附近的 UVC 破坏微生物 DNA。剂量等于辐照强度乘以时间，剂量越大存活越少；波长偏离吸收峰、灯管老化或表面有灰尘，都会降低实际杀菌率。"
    />
  )
}

/* 6. 颜色与滤光片 */
const OPTIC_FILTERS = {
  red: { label: '红色', center: 650, width: 38 },
  green: { label: '绿色', center: 530, width: 36 },
  blue: { label: '蓝色', center: 450, width: 30 },
  yellow: { label: '黄色', center: 580, width: 26 },
}

export function ColorFilterDemo() {
  const [wavelength, setWavelength] = useState(650)
  const [filter, setFilter] = useState('red')
  const data = useRef({ wavelength, filter })

  useEffect(() => {
    data.current = { wavelength, filter }
  }, [wavelength, filter])

  const fl = OPTIC_FILTERS[filter]
  const trans = 0.86 * Math.exp(-(((wavelength - fl.center) / fl.width) ** 2))

  const { wrapRef, canvasRef } = useCanvas(440, ({ ctx, w, h, t }) => {
    background(ctx, w, h)
    const d = data.current
    const f = OPTIC_FILTERS[d.filter]
    const tr = 0.86 * Math.exp(-(((d.wavelength - f.center) / f.width) ** 2))
    const ty = 190

    // 光源
    const srcX = 54
    ctx.fillStyle = 'rgba(15, 23, 42, 0.92)'
    ctx.strokeStyle = 'rgba(148, 163, 184, 0.6)'
    ctx.lineWidth = 2
    ctx.beginPath()
    ctx.roundRect(srcX - 28, ty - 32, 56, 64, 8)
    ctx.fill()
    ctx.stroke()
    const sg = ctx.createRadialGradient(srcX, ty, 2, srcX, ty, 30)
    sg.addColorStop(0, wavelengthColor(d.wavelength, 0.95))
    sg.addColorStop(1, wavelengthColor(d.wavelength, 0))
    ctx.fillStyle = sg
    ctx.beginPath()
    ctx.arc(srcX, ty, 30, 0, TAU)
    ctx.fill()
    label(ctx, `${d.wavelength} nm`, srcX, ty + 54, { size: 10, align: 'center', color: wavelengthColor(d.wavelength, 0.95) })

    // 滤光片
    const fx = w * 0.52
    const fy = 86
    const fh = 214
    const fg = ctx.createLinearGradient(fx, fy, fx + 20, fy)
    fg.addColorStop(0, wavelengthColor(f.center, 0.55))
    fg.addColorStop(0.5, wavelengthColor(f.center, 0.85))
    fg.addColorStop(1, wavelengthColor(f.center, 0.4))
    ctx.fillStyle = fg
    ctx.strokeStyle = wavelengthColor(f.center, 0.95)
    ctx.lineWidth = 2
    ctx.beginPath()
    ctx.roundRect(fx - 10, fy, 20, fh, 4)
    ctx.fill()
    ctx.stroke()
    for (let i = 0; i < 7; i++) {
      ctx.strokeStyle = 'rgba(255, 255, 255, 0.18)'
      ctx.lineWidth = 1
      ctx.beginPath()
      ctx.moveTo(fx - 7, fy + 20 + i * 28)
      ctx.lineTo(fx + 7, fy + 20 + i * 28)
      ctx.stroke()
    }
    label(ctx, `${f.label}滤光片`, fx, fy - 12, { size: 11, align: 'center', color: wavelengthColor(f.center, 0.95) })
    label(ctx, `中心 ${f.center} nm`, fx, fy + fh + 20, { size: 9, align: 'center', color: 'rgba(148, 163, 184, 0.8)' })

    // 光束
    ctx.strokeStyle = wavelengthColor(d.wavelength, 0.2)
    ctx.lineWidth = 14
    ctx.beginPath()
    ctx.moveTo(srcX + 30, ty)
    ctx.lineTo(fx - 12, ty)
    ctx.stroke()
    ctx.strokeStyle = wavelengthColor(d.wavelength, 0.85)
    ctx.lineWidth = 2
    ctx.beginPath()
    ctx.moveTo(srcX + 30, ty)
    ctx.lineTo(fx - 12, ty)
    ctx.stroke()
    const scX = w - 58
    ctx.strokeStyle = wavelengthColor(f.center, 0.06 + 0.75 * tr)
    ctx.lineWidth = 14
    ctx.beginPath()
    ctx.moveTo(fx + 12, ty)
    ctx.lineTo(scX - 26, ty)
    ctx.stroke()

    // 光屏
    ctx.fillStyle = 'rgba(15, 23, 42, 0.92)'
    ctx.strokeStyle = 'rgba(148, 163, 184, 0.55)'
    ctx.lineWidth = 2
    ctx.beginPath()
    ctx.roundRect(scX - 24, 96, 48, 194, 6)
    ctx.fill()
    ctx.stroke()
    ctx.fillStyle = wavelengthColor(f.center, 0.08 + 0.8 * tr)
    ctx.beginPath()
    ctx.roundRect(scX - 19, 101, 38, 184, 4)
    ctx.fill()
    if (tr < 0.03) {
      label(ctx, '暗', scX, ty + 4, { size: 12, align: 'center', color: 'rgba(148, 163, 184, 0.7)' })
    }
    label(ctx, '光屏', scX, 314, { size: 10, align: 'center', color: 'rgba(148, 163, 184, 0.8)' })

    // 透射率曲线
    const cx0 = 54
    const cx1 = w - 34
    const cy = 406
    const top = 344
    ctx.fillStyle = 'rgba(15, 23, 42, 0.55)'
    ctx.strokeStyle = 'rgba(148, 163, 184, 0.16)'
    ctx.beginPath()
    ctx.roundRect(40, 326, w - 80, 94, 8)
    ctx.fill()
    ctx.stroke()
    const mapX = (nm) => cx0 + ((clamp(nm, 380, 700) - 380) / 320) * (cx1 - cx0)
    ctx.strokeStyle = 'rgba(148, 163, 184, 0.25)'
    ctx.beginPath()
    ctx.moveTo(cx0, cy)
    ctx.lineTo(cx1, cy)
    ctx.stroke()
    for (const nm of [400, 500, 600, 700]) {
      const x = mapX(nm)
      ctx.beginPath()
      ctx.moveTo(x, cy)
      ctx.lineTo(x, cy + 5)
      ctx.stroke()
      label(ctx, `${nm}`, x, cy + 16, { size: 8, align: 'center', color: 'rgba(148, 163, 184, 0.65)' })
    }
    ctx.strokeStyle = wavelengthColor(f.center, 0.95)
    ctx.lineWidth = 2
    ctx.beginPath()
    for (let i = 0; i <= 120; i++) {
      const nm = 380 + (320 * i) / 120
      const y = cy - 52 * 0.86 * Math.exp(-(((nm - f.center) / f.width) ** 2))
      const x = mapX(nm)
      if (i === 0) ctx.moveTo(x, y)
      else ctx.lineTo(x, y)
    }
    ctx.stroke()
    const vx = mapX(d.wavelength)
    ctx.setLineDash([4, 5])
    ctx.strokeStyle = wavelengthColor(d.wavelength, 0.85)
    ctx.lineWidth = 1.4
    ctx.beginPath()
    ctx.moveTo(vx, top)
    ctx.lineTo(vx, cy)
    ctx.stroke()
    ctx.setLineDash([])
    label(ctx, '透射率曲线', cx0 + 4, top + 10, { size: 9, color: 'rgba(226, 232, 240, 0.8)' })

    label(ctx, `光源 ${d.wavelength} nm`, 18, 28, { size: 13 })
    label(ctx, `滤光片 ${f.label} · 实际透过率 ${(tr * 100).toFixed(1)}%`, 18, 50, {
      size: 11,
      color: 'rgba(148, 163, 184, 0.85)',
    })
    label(ctx, tr < 0.03 ? '几乎全部被吸收' : `透射光：${f.label}`, w - 18, 28, {
      align: 'right',
      size: 12,
      color: tr < 0.03 ? '#f87171' : wavelengthColor(f.center, 0.95),
    })
  })

  return (
    <DemoShell
      wrapRef={wrapRef}
      canvasRef={canvasRef}
      controls={
        <>
          <Range label="光源波长" value={wavelength} unit=" nm" min={380} max={700} step={5} onChange={setWavelength} />
          <Choice
            label="滤光片"
            value={filter}
            onChange={setFilter}
            options={[
              { value: 'red', label: '红' },
              { value: 'green', label: '绿' },
              { value: 'blue', label: '蓝' },
              { value: 'yellow', label: '黄' },
            ]}
          />
        </>
      }
      readouts={[
        { label: '光源波长', value: `${wavelength} nm` },
        { label: '滤光片中心', value: `${fl.center} nm` },
        { label: '峰值透过率', value: '86%' },
        { label: '实际透过率', value: `${(trans * 100).toFixed(1)}%` },
        { label: '透射光', value: trans < 0.03 ? '几乎全黑' : `${fl.label}光` },
      ]}
      note="滤光片通过吸收或反射筛掉不需要的波长。透射光颜色由光源光谱与滤光片透射曲线的乘积决定：光源波长接近中心波长时透过最多，偏离越远越暗。用红光照射绿色滤光片，几乎没有光能通过。"
    />
  )
}

/* 7. 光速测量 */
export function LightSpeedDemo() {
  const [rpm, setRpm] = useState(1200)
  const [distance, setDistance] = useState(10)
  const data = useRef({ rpm, distance })

  useEffect(() => {
    data.current = { rpm, distance }
  }, [rpm, distance])

  const delay = 0.12e-9 + 45e-9 / rpm
  const tof = (2 * distance) / 3e8
  const tMeas = tof + delay
  const cMeas = (2 * distance) / tMeas
  const error = ((cMeas - 3e8) / 3e8) * 100

  const { wrapRef, canvasRef } = useCanvas(440, ({ ctx, w, h, t }) => {
    background(ctx, w, h)
    const d = data.current
    const tofNow = (2 * d.distance) / 3e8
    const delayNow = 0.12e-9 + 45e-9 / d.rpm
    const tm = tofNow + delayNow
    const cm = (2 * d.distance) / tm
    const err = ((cm - 3e8) / 3e8) * 100
    const rotX = w * 0.33
    const rotY = 258
    const laserX = 48
    const laserY = 366
    const detX = 82
    const detY = 402
    const farX = w * 0.56 + (d.distance / 20) * (w * 0.36 - 60)
    const farY = 166

    // 远处固定反射镜
    ctx.strokeStyle = 'rgba(125, 211, 252, 0.9)'
    ctx.lineWidth = 5
    ctx.beginPath()
    ctx.moveTo(farX, farY - 44)
    ctx.lineTo(farX, farY + 44)
    ctx.stroke()
    label(ctx, '远处固定镜', farX, farY - 54, { size: 10, align: 'center', color: '#7dd3fc' })

    // 光路
    const segments = [
      [laserX, laserY, rotX, rotY],
      [rotX, rotY, farX, farY],
      [farX, farY, rotX, rotY],
      [rotX, rotY, detX, detY],
    ]
    segments.forEach((s, i) => {
      ctx.setLineDash(i === 2 ? [6, 7] : [])
      ctx.strokeStyle = i === 2 ? 'rgba(251, 191, 36, 0.4)' : 'rgba(251, 191, 36, 0.55)'
      ctx.lineWidth = 1.6
      ctx.beginPath()
      ctx.moveTo(s[0], s[1])
      ctx.lineTo(s[2], s[3])
      ctx.stroke()
    })
    ctx.setLineDash([])
    arrow(ctx, rotX, rotY, farX, farY, 'rgba(251, 191, 36, 0.8)', 2)
    arrow(ctx, rotX, rotY, detX, detY, 'rgba(74, 222, 128, 0.85)', 2)
    label(ctx, `${d.distance} m`, (rotX + farX) / 2, (rotY + farY) / 2 - 12, {
      size: 10,
      align: 'center',
      color: 'rgba(251, 191, 36, 0.85)',
    })

    // 激光器
    ctx.fillStyle = 'rgba(15, 23, 42, 0.92)'
    ctx.strokeStyle = 'rgba(148, 163, 184, 0.6)'
    ctx.lineWidth = 2
    ctx.beginPath()
    ctx.roundRect(laserX - 24, laserY - 18, 48, 36, 6)
    ctx.fill()
    ctx.stroke()
    ctx.fillStyle = 'rgba(248, 113, 113, 0.9)'
    ctx.beginPath()
    ctx.arc(laserX + 12, laserY, 4, 0, TAU)
    ctx.fill()
    label(ctx, '激光器', laserX, laserY + 34, { size: 9, align: 'center', color: 'rgba(148, 163, 184, 0.8)' })

    // 旋转镜
    ctx.save()
    ctx.translate(rotX, rotY)
    const ang = t * (d.rpm / 60) * 0.42
    ctx.rotate(ang)
    ctx.fillStyle = 'rgba(226, 232, 240, 0.12)'
    ctx.strokeStyle = 'rgba(226, 232, 240, 0.9)'
    ctx.lineWidth = 2
    ctx.beginPath()
    for (let i = 0; i < 8; i++) {
      const a = (i / 8) * TAU
      const px = Math.cos(a) * 24
      const py = Math.sin(a) * 24
      if (i === 0) ctx.moveTo(px, py)
      else ctx.lineTo(px, py)
    }
    ctx.closePath()
    ctx.fill()
    ctx.stroke()
    for (let i = 0; i < 8; i++) {
      const a = (i / 8) * TAU
      ctx.strokeStyle = 'rgba(125, 211, 252, 0.55)'
      ctx.beginPath()
      ctx.moveTo(0, 0)
      ctx.lineTo(Math.cos(a) * 24, Math.sin(a) * 24)
      ctx.stroke()
    }
    ctx.restore()
    label(ctx, '旋转镜', rotX, rotY + 42, { size: 10, align: 'center', color: 'rgba(226, 232, 240, 0.85)' })
    label(ctx, `${d.rpm} r/min`, rotX, rotY + 58, { size: 9, align: 'center', color: 'rgba(148, 163, 184, 0.7)' })

    // 探测器
    ctx.fillStyle = 'rgba(15, 23, 42, 0.92)'
    ctx.strokeStyle = 'rgba(74, 222, 128, 0.65)'
    ctx.lineWidth = 2
    ctx.beginPath()
    ctx.roundRect(detX - 22, detY - 16, 44, 32, 6)
    ctx.fill()
    ctx.stroke()
    ctx.fillStyle = 'rgba(74, 222, 128, 0.85)'
    ctx.beginPath()
    ctx.arc(detX, detY, 5, 0, TAU)
    ctx.fill()
    label(ctx, '探测器', detX, detY + 32, { size: 9, align: 'center', color: 'rgba(134, 239, 172, 0.9)' })

    // 光脉冲沿路径运动
    const lens = segments.map((s) => Math.hypot(s[2] - s[0], s[3] - s[1]))
    const total = lens.reduce((a, b) => a + b, 0)
    let travel = (t * 230) % total
    let seg = 0
    while (travel > lens[seg] && seg < segments.length - 1) {
      travel -= lens[seg]
      seg += 1
    }
    const sg = segments[seg]
    const frac = lens[seg] > 0 ? travel / lens[seg] : 0
    const px = sg[0] + (sg[2] - sg[0]) * frac
    const py = sg[1] + (sg[3] - sg[1]) * frac
    const pg = ctx.createRadialGradient(px, py, 1, px, py, 13)
    pg.addColorStop(0, 'rgba(254, 240, 138, 0.95)')
    pg.addColorStop(1, 'rgba(251, 191, 36, 0)')
    ctx.fillStyle = pg
    ctx.beginPath()
    ctx.arc(px, py, 13, 0, TAU)
    ctx.fill()
    ctx.fillStyle = '#fef08a'
    ctx.beginPath()
    ctx.arc(px, py, 3, 0, TAU)
    ctx.fill()

    // 标尺
    ctx.strokeStyle = 'rgba(148, 163, 184, 0.4)'
    ctx.lineWidth = 1
    ctx.beginPath()
    ctx.moveTo(rotX, 316)
    ctx.lineTo(farX, 316)
    ctx.stroke()
    for (let i = 0; i <= 5; i++) {
      const x = rotX + ((farX - rotX) * i) / 5
      ctx.beginPath()
      ctx.moveTo(x, 311)
      ctx.lineTo(x, 321)
      ctx.stroke()
    }
    label(ctx, '光程可调', (rotX + farX) / 2, 334, {
      size: 9,
      align: 'center',
      color: 'rgba(148, 163, 184, 0.7)',
    })

    label(ctx, `测得 c = ${(cm / 1e8).toFixed(3)} × 10⁸ m/s`, 18, 28, { size: 13 })
    label(ctx, `往返时间 ${(tm * 1e9).toFixed(2)} ns`, 18, 50, {
      size: 11,
      color: 'rgba(148, 163, 184, 0.85)',
    })
    label(ctx, `相对误差 ${err.toFixed(2)}%`, w - 18, 28, {
      align: 'right',
      size: 12,
      color: Math.abs(err) < 1 ? '#4ade80' : Math.abs(err) < 3 ? '#fbbf24' : '#f87171',
    })
  })

  return (
    <DemoShell
      wrapRef={wrapRef}
      canvasRef={canvasRef}
      controls={
        <>
          <Range label="旋转镜转速" value={rpm} unit=" r/min" min={100} max={3000} step={50} onChange={setRpm} />
          <Range
            label="光程距离 L"
            value={distance}
            display={`${distance.toFixed(1)} m`}
            min={1}
            max={20}
            step={0.5}
            onChange={setDistance}
          />
        </>
      }
      readouts={[
        { label: '旋转镜转速', value: `${rpm} r/min` },
        { label: '往返光程', value: `${(2 * distance).toFixed(1)} m` },
        { label: '往返时间', value: `${(tMeas * 1e9).toFixed(2)} ns` },
        { label: '测得光速', value: `${(cMeas / 1e8).toFixed(3)} ×10⁸ m/s` },
        { label: '相对误差', value: `${error.toFixed(2)}%` },
      ]}
      note="旋转镜法利用光往返的时间：光程 2L 越长、镜子转得越快，返回光的偏转越明显。真实装置还要扣除电子延迟等系统误差，所以读数会略低于真空光速 2.998×10⁸ m/s。"
    />
  )
}

/* 8. 视错觉 */
export function OpticalIllusionDemo() {
  const [kind, setKind] = useState('muller')
  const [context, setContext] = useState(60)
  const data = useRef({ kind, context })

  useEffect(() => {
    data.current = { kind, context }
  }, [kind, context])

  const len = 120
  const perceived =
    kind === 'muller' ? 1 + 0.32 * (context / 100) : kind === 'ebbinghaus' ? 1 + 0.22 * (context / 100) : 1 + 0.4 * (context / 100)
  const deviation = (perceived - 1) * 100

  const { wrapRef, canvasRef } = useCanvas(430, ({ ctx, w, h, t }) => {
    background(ctx, w, h)
    const d = data.current
    const k = d.context / 100
    const scan = (t * 0.22) % 1

    if (d.kind === 'muller') {
      const x1 = w * 0.3
      const x2 = w * 0.7
      const y1 = 150
      const y2 = 284
      const fin = 22 + k * 14
      const ang = ((28 + k * 24) * Math.PI) / 180

      const drawLine = (y, outward) => {
        ctx.strokeStyle = 'rgba(226, 232, 240, 0.95)'
        ctx.lineWidth = 3
        ctx.beginPath()
        ctx.moveTo(x1, y)
        ctx.lineTo(x2, y)
        ctx.stroke()
        const dirs = [
          [x1, outward ? -1 : 1],
          [x2, outward ? 1 : -1],
        ]
        for (const [x, side] of dirs) {
          ctx.beginPath()
          ctx.moveTo(x, y)
          ctx.lineTo(x + side * Math.cos(ang) * fin, y - Math.sin(ang) * fin)
          ctx.moveTo(x, y)
          ctx.lineTo(x + side * Math.cos(ang) * fin, y + Math.sin(ang) * fin)
          ctx.stroke()
        }
      }
      drawLine(y1, true)
      drawLine(y2, false)
      for (const y of [y1, y2]) {
        const px = x1 + (x2 - x1) * scan
        ctx.fillStyle = 'rgba(251, 191, 36, 0.95)'
        ctx.beginPath()
        ctx.arc(px, y, 4, 0, TAU)
        ctx.fill()
      }
      label(ctx, 'A', x1 - 24, y1 + 4, { size: 13, color: '#7dd3fc' })
      label(ctx, 'B', x1 - 24, y2 + 4, { size: 13, color: '#fbbf24' })
      label(ctx, '向外箭头', x2 + 16, y1 - 24, { size: 9, color: 'rgba(148, 163, 184, 0.75)' })
      label(ctx, '向内箭头', x2 + 16, y2 - 24, { size: 9, color: 'rgba(148, 163, 184, 0.75)' })
      ctx.strokeStyle = 'rgba(74, 222, 128, 0.55)'
      ctx.setLineDash([5, 5])
      ctx.beginPath()
      ctx.moveTo(x1, 344)
      ctx.lineTo(x2, 344)
      ctx.stroke()
      ctx.setLineDash([])
      label(ctx, `A、B 实际都是 ${len} px`, w / 2, 370, {
        align: 'center',
        size: 11,
        color: 'rgba(74, 222, 128, 0.9)',
      })
    } else if (d.kind === 'ebbinghaus') {
      const cy = 210
      const r = 34
      const c1 = w * 0.32
      const c2 = w * 0.68
      const smallR = 11 + k * 5
      const largeR = 26 + k * 10
      const orbit = Math.min(78, w * 0.16)
      ctx.strokeStyle = 'rgba(125, 211, 252, 0.75)'
      ctx.lineWidth = 1.5
      for (let i = 0; i < 6; i++) {
        const a = (i / 6) * TAU + 0.3
        ctx.beginPath()
        ctx.arc(c1 + Math.cos(a) * orbit, cy + Math.sin(a) * orbit, smallR, 0, TAU)
        ctx.stroke()
      }
      ctx.strokeStyle = 'rgba(251, 146, 60, 0.75)'
      for (let i = 0; i < 6; i++) {
        const a = (i / 6) * TAU + 0.3
        ctx.beginPath()
        ctx.arc(c2 + Math.cos(a) * orbit, cy + Math.sin(a) * orbit, largeR, 0, TAU)
        ctx.stroke()
      }
      for (const [x, col] of [
        [c1, '#7dd3fc'],
        [c2, '#fb923c'],
      ]) {
        ctx.fillStyle = 'rgba(15, 23, 42, 0.9)'
        ctx.strokeStyle = col
        ctx.lineWidth = 3
        ctx.beginPath()
        ctx.arc(x, cy, r, 0, TAU)
        ctx.fill()
        ctx.stroke()
      }
      const pulse = 1 + 0.04 * Math.sin(t * 2)
      ctx.setLineDash([4, 5])
      ctx.strokeStyle = 'rgba(226, 232, 240, 0.45)'
      ctx.beginPath()
      ctx.arc(c1, cy, r * pulse + 10, 0, TAU)
      ctx.arc(c2, cy, r * pulse + 10, 0, TAU)
      ctx.stroke()
      ctx.setLineDash([])
      label(ctx, '被小圆包围', c1, cy + 122, { size: 10, align: 'center', color: '#7dd3fc' })
      label(ctx, '被大圆包围', c2, cy + 122, { size: 10, align: 'center', color: '#fb923c' })
      label(ctx, '两个中心圆实际半径相同', w / 2, 380, {
        align: 'center',
        size: 11,
        color: 'rgba(74, 222, 128, 0.9)',
      })
    } else {
      const topX = w / 2
      const topY = 78
      const bottomSpread = w * 0.3 + k * w * 0.14
      const bottomY = 362
      ctx.strokeStyle = 'rgba(125, 211, 252, 0.55)'
      ctx.lineWidth = 3
      ctx.beginPath()
      ctx.moveTo(topX, topY)
      ctx.lineTo(topX - bottomSpread, bottomY)
      ctx.moveTo(topX, topY)
      ctx.lineTo(topX + bottomSpread, bottomY)
      ctx.stroke()
      for (let i = 1; i <= 5; i++) {
        const f = i / 6
        const y = topY + (bottomY - topY) * f
        const half = bottomSpread * f
        ctx.strokeStyle = 'rgba(148, 163, 184, 0.18)'
        ctx.lineWidth = 1
        ctx.beginPath()
        ctx.moveTo(topX - half, y)
        ctx.lineTo(topX + half, y)
        ctx.stroke()
      }
      const barW = 156
      for (const [y, col] of [
        [164, '#7dd3fc'],
        [286, '#fbbf24'],
      ]) {
        ctx.strokeStyle = col
        ctx.lineWidth = 8
        ctx.beginPath()
        ctx.moveTo(topX - barW / 2, y)
        ctx.lineTo(topX + barW / 2, y)
        ctx.stroke()
      }
      const yScan = 164 + (286 - 164) * scan
      const halfScan = barW / 2 * (0.15 + 0.85 * Math.abs((yScan - topY) / (bottomY - topY)))
      ctx.setLineDash([4, 5])
      ctx.strokeStyle = 'rgba(226, 232, 240, 0.5)'
      ctx.lineWidth = 1
      ctx.beginPath()
      ctx.moveTo(topX - halfScan, yScan)
      ctx.lineTo(topX + halfScan, yScan)
      ctx.stroke()
      ctx.setLineDash([])
      label(ctx, '靠近汇聚点', topX + barW / 2 + 14, 168, { size: 9, color: '#7dd3fc' })
      label(ctx, '远离汇聚点', topX + barW / 2 + 14, 290, { size: 9, color: '#fbbf24' })
      label(ctx, '两条横线实际等长，靠近“远处”的看起来更长', w / 2, 398, {
        align: 'center',
        size: 11,
        color: 'rgba(74, 222, 128, 0.9)',
      })
    }

    label(ctx, d.kind === 'muller' ? '缪勒—莱尔错觉' : d.kind === 'ebbinghaus' ? '艾宾浩斯错觉' : '彭佐错觉', 18, 28, {
      size: 13,
    })
    label(ctx, `参照强度 ${d.context}%`, 18, 50, { size: 11, color: 'rgba(148, 163, 184, 0.85)' })
    label(ctx, `主观长度偏差约 +${deviation.toFixed(0)}%`, w - 18, 28, {
      align: 'right',
      size: 12,
      color: '#fbbf24',
    })
  })

  return (
    <DemoShell
      wrapRef={wrapRef}
      canvasRef={canvasRef}
      controls={
        <>
          <Choice
            label="错觉类型"
            value={kind}
            onChange={setKind}
            options={[
              { value: 'muller', label: '缪勒—莱尔' },
              { value: 'ebbinghaus', label: '艾宾浩斯' },
              { value: 'ponzo', label: '彭佐' },
            ]}
          />
          <Range label="参照物强度" value={context} unit="%" min={0} max={100} step={5} onChange={setContext} />
        </>
      }
      readouts={[
        { label: '图案类型', value: kind === 'muller' ? '缪勒—莱尔' : kind === 'ebbinghaus' ? '艾宾浩斯' : '彭佐' },
        { label: '实际长度', value: `${len} px` },
        { label: '主观长度', value: `${Math.round(len * perceived)} px` },
        { label: '偏差', value: `+${deviation.toFixed(0)}%` },
        { label: '客观测量', value: '两者相等' },
      ]}
      note="视错觉来自大脑对深度、透视和周围环境的自动补偿。图案本身没有变形，用尺子量两条线或两个圆仍然完全一样；参照物越强，知觉被“带偏”的程度越大，这正是视觉系统高效猜测世界的副产品。"
    />
  )
}

/* 9. 布儒斯特角 */
export function BrewsterDemo() {
  const [n2, setN2] = useState(1.5)
  const [angle, setAngle] = useState(56)
  const data = useRef({ n2, angle })

  useEffect(() => {
    data.current = { n2, angle }
  }, [n2, angle])

  const brewster = (Math.atan(n2 / 1) * 180) / Math.PI
  const rad = (angle * Math.PI) / 180
  const sinT = Math.sin(rad) / n2
  const thetaT = Math.asin(clamp(sinT, 0, 1))
  const cosI = Math.cos(rad)
  const cosT = Math.cos(thetaT)
  const rs = ((cosI - n2 * cosT) / (cosI + n2 * cosT)) ** 2
  const rp = ((cosT - n2 * cosI) / (cosT + n2 * cosI)) ** 2
  const degree = rs + rp > 1e-9 ? ((rs - rp) / (rs + rp)) * 100 : 100

  const { wrapRef, canvasRef } = useCanvas(450, ({ ctx, w, h, t }) => {
    background(ctx, w, h)
    const d = data.current
    const th = (d.angle * Math.PI) / 180
    const st = Math.asin(clamp(Math.sin(th) / d.n2, 0, 1))
    const ci = Math.cos(th)
    const ct = Math.cos(st)
    const Rs = ((ci - d.n2 * ct) / (ci + d.n2 * ct)) ** 2
    const Rp = ((ct - d.n2 * ci) / (ct + d.n2 * ci)) ** 2
    const deg = Rs + Rp > 1e-9 ? ((Rs - Rp) / (Rs + Rp)) * 100 : 100
    const ox = w * 0.5
    const oy = 262

    // 介质
    ctx.fillStyle = 'rgba(56, 189, 248, 0.09)'
    ctx.fillRect(0, oy, w, h - oy)
    ctx.strokeStyle = 'rgba(125, 211, 252, 0.5)'
    ctx.lineWidth = 2
    ctx.beginPath()
    ctx.moveTo(0, oy)
    ctx.lineTo(w, oy)
    ctx.stroke()
    ctx.fillStyle = 'rgba(56, 189, 248, 0.05)'
    for (let i = 0; i < 8; i++) {
      ctx.beginPath()
      ctx.moveTo((i * w) / 8 + 12, oy + 10)
      ctx.lineTo((i * w) / 8 + 40, h)
      ctx.lineTo((i * w) / 8 + 58, h)
      ctx.lineTo((i * w) / 8 + 30, oy + 10)
      ctx.closePath()
      ctx.fill()
    }
    label(ctx, '介质 1：空气 n₁ = 1.00', 18, oy - 12, { size: 10, color: 'rgba(226, 232, 240, 0.75)' })
    label(ctx, `介质 2：n₂ = ${d.n2.toFixed(2)}`, 18, oy + 22, { size: 10, color: 'rgba(125, 211, 252, 0.9)' })

    // 法线
    ctx.setLineDash([5, 6])
    ctx.strokeStyle = 'rgba(148, 163, 184, 0.55)'
    ctx.lineWidth = 1
    ctx.beginPath()
    ctx.moveTo(ox, 58)
    ctx.lineTo(ox, h - 24)
    ctx.stroke()
    ctx.setLineDash([])
    label(ctx, '法线', ox + 6, 70, { size: 9, color: 'rgba(148, 163, 184, 0.7)' })

    const L = 210
    const incX = ox - Math.sin(th) * L
    const incY = oy - Math.cos(th) * L
    const refX = ox + Math.sin(th) * 190
    const refY = oy - Math.cos(th) * 190
    const traX = ox + Math.sin(st) * 186
    const traY = oy + Math.cos(st) * 186

    // 入射光
    arrow(ctx, incX, incY, ox, oy, 'rgba(254, 240, 138, 0.95)', 2.4)
    const pulse = (t * 0.5) % 1
    ctx.fillStyle = '#fef08a'
    ctx.beginPath()
    ctx.arc(incX + (ox - incX) * pulse, incY + (oy - incY) * pulse, 3.4, 0, TAU)
    ctx.fill()
    label(ctx, '自然光', incX - 6, incY - 10, { size: 10, color: '#fde68a' })

    // 反射光（s 分量用点，p 分量用短线）
    arrow(ctx, ox, oy, refX, refY, 'rgba(244, 114, 182, 0.95)', 2.2)
    for (let i = 1; i <= 6; i++) {
      const f = i / 7
      const x = ox + (refX - ox) * f
      const y = oy + (refY - oy) * f
      ctx.fillStyle = `rgba(244, 114, 182, ${0.25 + 0.7 * Rs})`
      ctx.beginPath()
      ctx.arc(x, y, 2.2, 0, TAU)
      ctx.fill()
      if (Rp > 0.002) {
        const px = -Math.sin(th)
        const py = -Math.cos(th)
        ctx.strokeStyle = `rgba(226, 232, 240, ${0.15 + 0.65 * Rp})`
        ctx.lineWidth = 1.5
        ctx.beginPath()
        ctx.moveTo(x - px * 5, y - py * 5)
        ctx.lineTo(x + px * 5, y + py * 5)
        ctx.stroke()
      }
    }
    label(ctx, '反射光', refX + 6, refY - 8, { size: 10, color: '#f472b6' })

    // 折射光
    arrow(ctx, ox, oy, traX, traY, 'rgba(125, 211, 252, 0.95)', 2.2)
    for (let i = 1; i <= 6; i++) {
      const f = i / 7
      const x = ox + (traX - ox) * f
      const y = oy + (traY - oy) * f
      ctx.fillStyle = 'rgba(125, 211, 252, 0.85)'
      ctx.beginPath()
      ctx.arc(x, y, 2, 0, TAU)
      ctx.fill()
      const px = -Math.sin(st)
      const py = Math.cos(st)
      ctx.strokeStyle = 'rgba(226, 232, 240, 0.5)'
      ctx.lineWidth = 1.4
      ctx.beginPath()
      ctx.moveTo(x - px * 5, y - py * 5)
      ctx.lineTo(x + px * 5, y + py * 5)
      ctx.stroke()
    }
    label(ctx, '折射光', traX + 6, traY + 4, { size: 10, color: '#7dd3fc' })

    // 角度弧
    const arcR = 58
    ctx.strokeStyle = 'rgba(251, 191, 36, 0.75)'
    ctx.lineWidth = 1.5
    ctx.beginPath()
    ctx.arc(ox, oy, arcR, -Math.PI / 2 - th, -Math.PI / 2, false)
    ctx.stroke()
    label(ctx, `θᵢ=${d.angle}°`, ox - 66, oy - 72, { size: 10, color: '#fbbf24' })
    ctx.strokeStyle = 'rgba(125, 211, 252, 0.65)'
    ctx.beginPath()
    ctx.arc(ox, oy, arcR, Math.PI / 2 - st, Math.PI / 2, false)
    ctx.stroke()
    label(ctx, `θₜ=${((st * 180) / Math.PI).toFixed(0)}°`, ox + 34, oy + 82, {
      size: 10,
      color: '#7dd3fc',
    })

    // 布儒斯特角参考线
    const brad = Math.atan(d.n2)
    const bx = ox - Math.sin(brad) * L
    const by = oy - Math.cos(brad) * L
    ctx.setLineDash([3, 6])
    ctx.strokeStyle = 'rgba(74, 222, 128, 0.55)'
    ctx.lineWidth = 1.4
    ctx.beginPath()
    ctx.moveTo(bx, by)
    ctx.lineTo(ox, oy)
    ctx.stroke()
    ctx.setLineDash([])
    label(ctx, `θB=${((brad * 180) / Math.PI).toFixed(1)}°`, bx, by - 8, { size: 10, color: '#4ade80' })

    const atB = Math.abs(d.angle - (brad * 180) / Math.PI) < 1.2
    label(ctx, atB ? '反射光为完全线偏振光' : `反射光偏振度 ${deg.toFixed(1)}%`, w - 18, 28, {
      align: 'right',
      size: 12,
      color: atB ? '#4ade80' : '#f472b6',
    })
    label(ctx, `Rₛ=${(Rs * 100).toFixed(1)}%  Rₚ=${(Rp * 100).toFixed(1)}%`, w - 18, 50, {
      align: 'right',
      size: 10,
      color: 'rgba(148, 163, 184, 0.85)',
    })
    label(ctx, `介质折射率 n₂ = ${d.n2.toFixed(2)}`, 18, 28, { size: 13 })
    label(ctx, '点：s 偏振　短线：p 偏振', 18, 50, { size: 10, color: 'rgba(148, 163, 184, 0.75)' })
  })

  return (
    <DemoShell
      wrapRef={wrapRef}
      canvasRef={canvasRef}
      controls={
        <>
          <Range label="介质折射率 n₂" value={n2} display={n2.toFixed(2)} min={1.1} max={2.5} step={0.05} onChange={setN2} />
          <Range label="入射角 θᵢ" value={angle} unit="°" min={0} max={88} step={1} onChange={setAngle} />
        </>
      }
      readouts={[
        { label: '布儒斯特角', value: `${brewster.toFixed(1)}°` },
        { label: '入射角', value: `${angle}°` },
        { label: '折射角', value: `${((thetaT * 180) / Math.PI).toFixed(1)}°` },
        { label: '反射率', value: `${(((rs + rp) / 2) * 100).toFixed(1)}%` },
        { label: '反射光偏振度', value: `${degree.toFixed(1)}%` },
      ]}
      note="当入射角满足 tanθB=n₂/n₁ 时，反射光中平行于入射面的 p 分量完全消失，只剩垂直于入射面的 s 分量，反射光成为完全线偏振光。折射光仍含有两种分量，只是 p 分量占优势。"
    />
  )
}

/* 10. 3D 电影原理 */
export function ThreeDMovieDemo() {
  const [parallax, setParallax] = useState(34)
  const [polAngle, setPolAngle] = useState(0)
  const data = useRef({ parallax, polAngle })

  useEffect(() => {
    data.current = { parallax, polAngle }
  }, [parallax, polAngle])

  const rad = (polAngle * Math.PI) / 180
  const contrast = Math.abs(Math.cos(2 * rad))
  const crosstalk = 1 - contrast
  const depth = (parallax / 60) * 2.4 * contrast

  const { wrapRef, canvasRef } = useCanvas(440, ({ ctx, w, h, t }) => {
    background(ctx, w, h)
    const d = data.current
    const th = (d.polAngle * Math.PI) / 180
    const ct = Math.abs(Math.cos(2 * th))
    const ghost = 1 - ct
    const dep = (d.parallax / 60) * 2.4 * ct
    const cx = w / 2
    const sy = 198
    const screenW = Math.min(320, w * 0.56)
    const screenX = cx - screenW / 2
    const shift = d.parallax / 2
    const leftX = cx - 52
    const rightX = cx + 52
    const projY = 66

    // 银幕
    ctx.fillStyle = 'rgba(15, 23, 42, 0.78)'
    ctx.strokeStyle = 'rgba(148, 163, 184, 0.45)'
    ctx.lineWidth = 2
    ctx.beginPath()
    ctx.roundRect(screenX, 136, screenW, 124, 6)
    ctx.fill()
    ctx.stroke()
    ctx.fillStyle = 'rgba(226, 232, 240, 0.06)'
    ctx.fillRect(screenX + 4, 140, screenW - 8, 116)

    // 投影机
    const drawProjector = (x, color, name) => {
      ctx.fillStyle = 'rgba(15, 23, 42, 0.95)'
      ctx.strokeStyle = color
      ctx.lineWidth = 2
      ctx.beginPath()
      ctx.roundRect(x - 25, projY - 18, 50, 36, 6)
      ctx.fill()
      ctx.stroke()
      ctx.fillStyle = color
      ctx.beginPath()
      ctx.arc(x, projY + 18, 5, 0, TAU)
      ctx.fill()
      label(ctx, name, x, projY - 28, { size: 9, align: 'center', color })
    }
    drawProjector(leftX, 'rgba(56, 189, 248, 0.9)', '左投影机')
    drawProjector(rightX, 'rgba(251, 146, 60, 0.9)', '右投影机')

    // 投影光束与偏振方向
    const beam = (x1, y1, x2, y2, color, angle) => {
      ctx.setLineDash([6, 8])
      ctx.lineDashOffset = -(t * 34) % 14
      ctx.strokeStyle = color
      ctx.lineWidth = 1.6
      ctx.beginPath()
      ctx.moveTo(x1, y1)
      ctx.lineTo(x2, y2)
      ctx.stroke()
      ctx.setLineDash([])
      ctx.lineDashOffset = 0
      doubleArrow(ctx, (x1 + x2) / 2, (y1 + y2) / 2, angle, 18, color)
    }
    beam(leftX, projY + 20, cx - 34, 136, 'rgba(56, 189, 248, 0.5)', th)
    beam(rightX, projY + 20, cx + 34, 136, 'rgba(251, 146, 60, 0.5)', th + Math.PI / 2)

    // 左右眼画面
    const imgY = sy
    const drawImage = (x, color, alpha) => {
      ctx.fillStyle = color
      ctx.globalAlpha = alpha
      ctx.beginPath()
      ctx.roundRect(x - 34, imgY - 34, 68, 68, 8)
      ctx.fill()
      ctx.globalAlpha = 1
      ctx.strokeStyle = color
      ctx.lineWidth = 2
      ctx.beginPath()
      ctx.roundRect(x - 34, imgY - 34, 68, 68, 8)
      ctx.stroke()
      ctx.fillStyle = 'rgba(15, 23, 42, 0.8)'
      ctx.beginPath()
      ctx.arc(x, imgY - 2, 15, 0, TAU)
      ctx.fill()
      ctx.beginPath()
      ctx.moveTo(x - 28, imgY + 28)
      ctx.lineTo(x - 6, imgY + 2)
      ctx.lineTo(x + 14, imgY + 28)
      ctx.closePath()
      ctx.fill()
    }
    drawImage(cx - shift, 'rgba(56, 189, 248, 0.35)', 0.75)
    drawImage(cx + shift, 'rgba(251, 146, 60, 0.35)', 0.75)
    label(ctx, '左眼画面', cx - shift, 280, { size: 9, align: 'center', color: '#7dd3fc' })
    label(ctx, '右眼画面', cx + shift, 280, { size: 9, align: 'center', color: '#fdba74' })

    // 视差标注
    if (d.parallax > 2) {
      const ay = 300
      ctx.strokeStyle = 'rgba(74, 222, 128, 0.75)'
      ctx.lineWidth = 1.4
      ctx.beginPath()
      ctx.moveTo(cx - shift, ay)
      ctx.lineTo(cx + shift, ay)
      ctx.moveTo(cx - shift, ay - 4)
      ctx.lineTo(cx - shift, ay + 4)
      ctx.moveTo(cx + shift, ay - 4)
      ctx.lineTo(cx + shift, ay + 4)
      ctx.stroke()
      label(ctx, `视差 Δx = ${d.parallax} px`, cx, ay - 8, {
        align: 'center',
        size: 9,
        color: '#4ade80',
      })
    }

    // 观众与偏振眼镜
    const headY = 388
    ctx.fillStyle = 'rgba(226, 232, 240, 0.18)'
    ctx.strokeStyle = 'rgba(226, 232, 240, 0.75)'
    ctx.lineWidth = 2
    ctx.beginPath()
    ctx.arc(cx, headY, 22, 0, TAU)
    ctx.fill()
    ctx.stroke()
    // 眼镜
    ctx.strokeStyle = 'rgba(226, 232, 240, 0.9)'
    ctx.lineWidth = 2
    ctx.beginPath()
    ctx.moveTo(cx - 50, headY - 4)
    ctx.lineTo(cx - 26, headY - 10)
    ctx.moveTo(cx + 26, headY - 10)
    ctx.lineTo(cx + 50, headY - 4)
    ctx.stroke()
    const lens = (x, color, angle, name) => {
      ctx.fillStyle = color
      ctx.strokeStyle = 'rgba(226, 232, 240, 0.85)'
      ctx.lineWidth = 1.6
      ctx.beginPath()
      ctx.roundRect(x - 21, headY - 18, 42, 20, 4)
      ctx.fill()
      ctx.stroke()
      doubleArrow(ctx, x, headY - 8, angle, 15, 'rgba(15, 23, 42, 0.85)')
      label(ctx, name, x, headY + 14, { size: 8, align: 'center', color: 'rgba(226, 232, 240, 0.8)' })
    }
    lens(cx - 29, 'rgba(56, 189, 248, 0.4)', 0, '0°')
    lens(cx + 29, 'rgba(251, 146, 60, 0.4)', Math.PI / 2, '90°')
    label(ctx, '偏振眼镜', cx, headY + 38, { size: 9, align: 'center', color: 'rgba(148, 163, 184, 0.8)' })

    // 银幕到眼睛的光
    ctx.setLineDash([4, 7])
    ctx.strokeStyle = `rgba(125, 211, 252, ${0.12 + 0.4 * ct})`
    ctx.lineWidth = 1
    ctx.beginPath()
    ctx.moveTo(cx - 34, 260)
    ctx.lineTo(cx - 29, headY - 18)
    ctx.moveTo(cx + 34, 260)
    ctx.lineTo(cx + 29, headY - 18)
    ctx.stroke()
    ctx.setLineDash([])

    label(ctx, '3D 电影：双机投影 + 偏振分光', 18, 28, { size: 13 })
    label(ctx, `偏振方向 ${d.polAngle}° · 对比度 ${(ct * 100).toFixed(0)}%`, 18, 50, {
      size: 11,
      color: 'rgba(148, 163, 184, 0.85)',
    })
    label(ctx, ct < 0.25 ? '串扰严重，出现明显鬼影' : dep < 0.3 ? '视差太小，立体感很弱' : '立体感清晰', w - 18, 28, {
      align: 'right',
      size: 12,
      color: ct < 0.25 ? '#f87171' : dep < 0.3 ? '#fbbf24' : '#4ade80',
    })
    label(ctx, `立体深度约 ${(dep * 100).toFixed(0)} cm`, w - 18, 50, {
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
          <Range label="左右眼视差" value={parallax} unit=" px" min={0} max={60} step={1} onChange={setParallax} />
          <Range label="偏振方向" value={polAngle} unit="°" min={0} max={90} step={1} onChange={setPolAngle} />
        </>
      }
      readouts={[
        { label: '左右眼视差', value: `${parallax} px` },
        { label: '偏振方向', value: `${polAngle}°` },
        { label: '偏振对比度', value: `${(contrast * 100).toFixed(0)}%` },
        { label: '串扰程度', value: `${(crosstalk * 100).toFixed(0)}%` },
        { label: '立体深度', value: `${(depth * 100).toFixed(0)} cm` },
      ]}
      note="两台投影机分别投出左眼和右眼画面，并用互相垂直的偏振光区分。观众眼镜的左右镜片只让对应偏振方向通过，大脑再根据两幅画面的水平视差合成深度。偏振方向偏离或对比度下降时，左右画面互相漏光，就会出现重影。"
    />
  )
}
