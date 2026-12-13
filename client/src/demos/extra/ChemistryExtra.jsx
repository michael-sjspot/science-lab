import { useEffect, useRef, useState } from 'react'
import { background, label, arrow, DemoShell, Range, Choice, clamp } from './shared.jsx'
import { useCanvas, useTicker } from './shared.jsx'

/* 1. 电解水 */
export function ElectrolysisDemo() {
  const [voltage, setVoltage] = useState(6)
  const [running, setRunning] = useState(false)
  const state = useRef({ voltage, running })
  const anim = useRef(0)

  useEffect(() => {
    state.current = { voltage, running }
  }, [voltage, running])

  const total = anim.current * voltage * 1.4
  const h2 = (total * 2) / 3
  const o2 = total / 3
  useTicker(running)

  const { wrapRef, canvasRef } = useCanvas(460, ({ ctx, w, h, dt }) => {
    background(ctx, w, h)
    const d = state.current
    if (d.running) anim.current += dt

    const totalNow = anim.current * d.voltage * 1.4
    const h2Now = (totalNow * 2) / 3
    const o2Now = totalNow / 3
    const cx = w / 2
    const top = 120
    const bottom = h - 56
    const tankW = Math.min(w * 0.68, 520)
    const left = cx - tankW / 2

    ctx.strokeStyle = 'rgba(203, 213, 225, 0.8)'
    ctx.lineWidth = 2
    ctx.strokeRect(left, top, tankW, bottom - top)
    ctx.fillStyle = 'rgba(56, 189, 248, 0.18)'
    ctx.fillRect(left + 2, bottom - 150, tankW - 4, 148)

    const tube = (x, gas, color) => {
      ctx.strokeStyle = 'rgba(203, 213, 225, 0.65)'
      ctx.lineWidth = 2
      ctx.beginPath()
      ctx.roundRect(x - 22, top + 10, 44, 250, 8)
      ctx.stroke()
      const fill = clamp(gas / 160, 0, 1)
      ctx.fillStyle = color
      ctx.fillRect(x - 19, top + 250 - fill * 235, 38, fill * 235)
      ctx.fillStyle = 'rgba(148, 163, 184, 0.8)'
      ctx.font = '10px "Segoe UI", sans-serif'
      ctx.textAlign = 'center'
      for (let i = 0; i <= 4; i++) {
        const y = top + 250 - (i / 4) * 235
        ctx.fillText(`${i * 40}`, x + 30, y + 3)
      }
      ctx.textAlign = 'left'
      label(ctx, `${gas.toFixed(0)} mL`, x, top + 282, { align: 'center', size: 12, color })
    }
    tube(cx - 100, h2Now, 'rgba(56, 189, 248, 0.75)')
    tube(cx + 100, o2Now, 'rgba(74, 222, 128, 0.75)')

    ctx.strokeStyle = 'rgba(226, 232, 240, 0.85)'
    ctx.lineWidth = 3
    for (const x of [cx - 100, cx + 100]) {
      ctx.beginPath()
      ctx.moveTo(x, top + 10)
      ctx.lineTo(x, bottom - 30)
      ctx.stroke()
    }
    ctx.strokeStyle = d.running ? '#38bdf8' : 'rgba(148, 163, 184, 0.5)'
    ctx.lineWidth = 2
    ctx.beginPath()
    ctx.moveTo(cx - 100, bottom + 12)
    ctx.lineTo(cx - 100, bottom + 26)
    ctx.lineTo(cx + 100, bottom + 26)
    ctx.lineTo(cx + 100, bottom + 12)
    ctx.stroke()
    ctx.fillStyle = d.running ? '#38bdf8' : '#94a3b8'
    label(ctx, d.running ? '通电中' : '未通电', cx, bottom + 46, { align: 'center', size: 12 })

    if (d.running) {
      for (let i = 0; i < 18; i++) {
        const t = (anim.current * 1.7 + i / 18) % 1
        const x = cx - 100 + (i % 2) * 200
        const y = bottom - 20 - t * 110
        ctx.beginPath()
        ctx.arc(x + (i % 3 - 1) * 8, y, 2.5, 0, Math.PI * 2)
        ctx.fillStyle = 'rgba(186, 230, 253, 0.75)'
        ctx.fill()
      }
    }

    label(ctx, '阴极：H₂', cx - 100, top + 6, { align: 'center', size: 12, color: 'rgba(125, 211, 252, 0.95)' })
    label(ctx, '阳极：O₂', cx + 100, top + 6, { align: 'center', size: 12, color: 'rgba(74, 222, 128, 0.95)' })
    label(ctx, `2H₂O → 2H₂↑ + O₂↑`, 20, 30, { size: 13 })
    label(ctx, `V(H₂):V(O₂) = 2:1`, w - 18, 30, { align: 'right', size: 12, color: '#fbbf24' })
  })

  return (
    <DemoShell
      wrapRef={wrapRef}
      canvasRef={canvasRef}
      controls={
        <>
          <Range label="电压" value={voltage} unit=" V" min={2} max={12} step={1} onChange={setVoltage} />
          <div className="control control-actions">
            <button className="btn primary small" onClick={() => setRunning((v) => !v)}>
              {running ? '停止通电' : '开始通电'}
            </button>
            <button className="btn ghost small" onClick={() => { anim.current = 0; setRunning(false) }}>
              重置
            </button>
          </div>
        </>
      }
      readouts={[
        { label: '氢气体积', value: `${h2.toFixed(1)} mL`, color: '#38bdf8' },
        { label: '氧气体积', value: `${o2.toFixed(1)} mL`, color: '#4ade80' },
        { label: '体积比', value: o2 > 0.1 ? '2 : 1' : '—' },
        { label: '状态', value: running ? '电解中' : '未通电' },
      ]}
      note="电解水时，阴极产生氢气、阳极产生氧气，体积比约为 2:1。电压越高，单位时间内产生的气体越多。"
    />
  )
}

/* 2. 燃烧条件 */
const FUELS = {
  charcoal: { label: '木炭', ignition: 320, color: 'rgba(71, 85, 105, 0.95)' },
  sulfur: { label: '硫', ignition: 250, color: 'rgba(250, 204, 21, 0.9)' },
  iron: { label: '铁丝', ignition: 520, color: 'rgba(148, 163, 184, 0.95)' },
}

export function CombustionDemo() {
  const [fuel, setFuel] = useState('charcoal')
  const [oxygen, setOxygen] = useState(21)
  const [temp, setTemp] = useState(20)
  const state = useRef({ fuel, oxygen, temp })
  useEffect(() => {
    state.current = { fuel, oxygen, temp }
  }, [fuel, oxygen, temp])

  const f = FUELS[fuel]
  const burning = oxygen >= 15 && temp >= f.ignition

  const { wrapRef, canvasRef } = useCanvas(440, ({ ctx, w, h, t }) => {
    background(ctx, w, h)
    const d = state.current
    const on = d.oxygen >= 15 && d.temp >= FUELS[d.fuel].ignition
    const cx = w / 2
    const base = h - 100

    ctx.fillStyle = 'rgba(100, 116, 139, 0.9)'
    ctx.beginPath()
    ctx.ellipse(cx, base + 10, 110, 18, 0, 0, Math.PI * 2)
    ctx.fill()
    ctx.fillStyle = FUELS[d.fuel].color
    ctx.beginPath()
    ctx.roundRect(cx - 34, base - 46, 68, 46, 6)
    ctx.fill()
    label(ctx, FUELS[d.fuel].label, cx, base + 30, { align: 'center', size: 12 })

    if (on) {
      const flick = 1 + Math.sin(t * 9) * 0.12
      const grad = ctx.createRadialGradient(cx, base - 60, 6, cx, base - 60, 70 * flick)
      grad.addColorStop(0, 'rgba(254, 240, 138, 0.95)')
      grad.addColorStop(0.4, 'rgba(251, 146, 60, 0.7)')
      grad.addColorStop(1, 'rgba(239, 68, 68, 0)')
      ctx.fillStyle = grad
      ctx.beginPath()
      ctx.arc(cx, base - 60, 70 * flick, 0, Math.PI * 2)
      ctx.fill()
      for (let i = 0; i < 6; i++) {
        const x = cx + Math.sin(t * 5 + i) * 18
        const y = base - 60 + Math.cos(t * 4 + i) * 24
        ctx.beginPath()
        ctx.arc(x, y, 3 + (i % 3), 0, Math.PI * 2)
        ctx.fillStyle = 'rgba(253, 224, 71, 0.8)'
        ctx.fill()
      }
    }

    const gauge = (x, y, value, max, color, text) => {
      ctx.strokeStyle = 'rgba(148, 163, 184, 0.3)'
      ctx.lineWidth = 8
      ctx.beginPath()
      ctx.moveTo(x, y)
      ctx.lineTo(x + 160, y)
      ctx.stroke()
      ctx.strokeStyle = color
      ctx.beginPath()
      ctx.moveTo(x, y)
      ctx.lineTo(x + (160 * value) / max, y)
      ctx.stroke()
      label(ctx, text, x, y - 12, { size: 11, color: 'rgba(226, 232, 240, 0.85)' })
    }
    gauge(30, 54, d.oxygen, 100, '#38bdf8', `氧气浓度 ${d.oxygen}%`)
    gauge(30, 100, d.temp, 800, '#fbbf24', `温度 ${d.temp} ℃`)

    label(ctx, on ? '正在燃烧' : '没有燃烧', w - 18, 30, {
      align: 'right',
      size: 14,
      color: on ? '#f97316' : '#94a3b8',
    })
    label(ctx, `着火点 ${FUELS[d.fuel].ignition} ℃`, w - 18, 52, {
      align: 'right',
      size: 11,
      color: 'rgba(148, 163, 184, 0.8)',
    })
    if (!on) {
      const reason = d.oxygen < 15 ? '氧气不足' : d.temp < FUELS[d.fuel].ignition ? '温度低于着火点' : '条件不足'
      label(ctx, `原因：${reason}`, cx, base - 96, { align: 'center', size: 12, color: '#f87171' })
    }
  })

  return (
    <DemoShell
      wrapRef={wrapRef}
      canvasRef={canvasRef}
      controls={
        <>
          <Choice
            label="可燃物"
            value={fuel}
            options={Object.entries(FUELS).map(([id, v]) => ({ value: id, label: v.label }))}
            onChange={setFuel}
          />
          <Range label="氧气浓度" value={oxygen} unit="%" min={0} max={100} step={1} onChange={setOxygen} />
          <Range label="环境温度" value={temp} unit=" ℃" min={0} max={800} step={10} onChange={setTemp} />
          <div className="control control-actions">
            <button className="btn ghost small" onClick={() => { setFuel('charcoal'); setOxygen(21); setTemp(20) }}>
              重置
            </button>
          </div>
        </>
      }
      readouts={[
        { label: '可燃物', value: f.label },
        { label: '着火点', value: `${f.ignition} ℃` },
        { label: '燃烧状态', value: burning ? '燃烧中' : '未燃烧', color: burning ? '#f97316' : undefined },
        { label: '缺少条件', value: burning ? '—' : oxygen < 15 ? '氧气' : temp < f.ignition ? '温度' : '可燃物' },
      ]}
      note="燃烧需要同时满足三个条件：可燃物、氧气（或空气）、温度达到着火点。破坏其中任意一个条件，火焰就会熄灭。"
    />
  )
}

/* 3. 沉淀反应 */
const REACTIONS = {
  agcl: {
    label: 'AgNO₃ + NaCl',
    equation: 'AgNO₃ + NaCl → AgCl↓ + NaNO₃',
    color: 'rgba(248, 250, 252, 0.95)',
    name: '白色 AgCl',
    molar: 143.5,
  },
  cuoh2: {
    label: 'CuSO₄ + NaOH',
    equation: 'CuSO₄ + 2NaOH → Cu(OH)₂↓ + Na₂SO₄',
    color: 'rgba(56, 189, 248, 0.85)',
    name: '蓝色 Cu(OH)₂',
    molar: 97.5,
  },
  feoh3: {
    label: 'FeCl₃ + NaOH',
    equation: 'FeCl₃ + 3NaOH → Fe(OH)₃↓ + 3NaCl',
    color: 'rgba(180, 83, 9, 0.92)',
    name: '红褐色 Fe(OH)₃',
    molar: 107,
  },
  baso4: {
    label: 'BaCl₂ + Na₂SO₄',
    equation: 'BaCl₂ + Na₂SO₄ → BaSO₄↓ + 2NaCl',
    color: 'rgba(241, 245, 249, 0.95)',
    name: '白色 BaSO₄',
    molar: 233,
  },
}

export function PrecipitateDemo() {
  const [reaction, setReaction] = useState('agcl')
  const [conc, setConc] = useState(0.5)
  const [added, setAdded] = useState(8)
  const state = useRef({ reaction, conc, added })
  useEffect(() => {
    state.current = { reaction, conc, added }
  }, [reaction, conc, added])

  const r = REACTIONS[reaction]
  const mass = (conc * added * r.molar) / 1000

  const { wrapRef, canvasRef } = useCanvas(450, ({ ctx, w, h, t }) => {
    background(ctx, w, h)
    const d = state.current
    const rr = REACTIONS[d.reaction]
    const cx = w * 0.5
    const top = 150
    const bottom = h - 70
    const half = Math.min(100, w * 0.16)

    ctx.strokeStyle = 'rgba(203, 213, 225, 0.85)'
    ctx.lineWidth = 2.5
    ctx.beginPath()
    ctx.moveTo(cx - half, top)
    ctx.lineTo(cx - half + 12, bottom)
    ctx.lineTo(cx + half - 12, bottom)
    ctx.lineTo(cx + half, top)
    ctx.stroke()
    ctx.beginPath()
    ctx.ellipse(cx, top, half, 9, 0, 0, Math.PI * 2)
    ctx.stroke()

    const fill = 0.35 + (d.added / 40) * 0.4
    const surface = bottom - (bottom - top) * fill
    ctx.fillStyle = 'rgba(148, 163, 184, 0.13)'
    ctx.beginPath()
    ctx.moveTo(cx - half + 8, surface)
    ctx.lineTo(cx - half + 14, bottom - 4)
    ctx.lineTo(cx + half - 14, bottom - 4)
    ctx.lineTo(cx + half - 8, surface)
    ctx.closePath()
    ctx.fill()

    const precip = clamp(d.conc * d.added * 0.09, 0, 1)
    if (precip > 0.02) {
      ctx.fillStyle = rr.color
      ctx.beginPath()
      ctx.moveTo(cx - half + 16, bottom - 6)
      ctx.quadraticCurveTo(cx, bottom - 18 - precip * 26, cx + half - 16, bottom - 6)
      ctx.closePath()
      ctx.fill()
      for (let i = 0; i < 18; i++) {
        const x = cx - half + 20 + ((i * 37) % (half * 2 - 40))
        const y = bottom - 10 - ((i * 53) % (10 + precip * 28))
        ctx.beginPath()
        ctx.arc(x, y, 2.2, 0, Math.PI * 2)
        ctx.fillStyle = rr.color
        ctx.fill()
      }
    }

    const remaining = clamp(1 - d.added / 40, 0, 1)
    ctx.strokeStyle = 'rgba(203, 213, 225, 0.7)'
    ctx.lineWidth = 2
    ctx.beginPath()
    ctx.roundRect(cx - 13, 62, 26, 74, 4)
    ctx.stroke()
    ctx.fillStyle = 'rgba(147, 197, 253, 0.5)'
    ctx.fillRect(cx - 10, 66, 20, 66 * remaining)
    for (let i = 0; i < 3; i++) {
      const y = 140 + ((t * 70 + i * 28) % 36)
      ctx.beginPath()
      ctx.ellipse(cx + Math.sin(t * 3 + i) * 5, y, 2.5, 4, 0, 0, Math.PI * 2)
      ctx.fillStyle = 'rgba(147, 197, 253, 0.85)'
      ctx.fill()
    }

    label(ctx, rr.label, cx, 36, { align: 'center', size: 14 })
    label(ctx, rr.equation, cx, bottom + 28, { align: 'center', size: 12, color: 'rgba(148, 163, 184, 0.85)' })
    label(ctx, `${d.conc} mol/L · 已加 ${d.added} mL`, cx, top - 30, {
      align: 'center',
      size: 11,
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
            label="反应物组合"
            value={reaction}
            options={Object.entries(REACTIONS).map(([id, v]) => ({ value: id, label: v.label }))}
            onChange={(v) => {
              setReaction(v)
              setAdded(8)
            }}
          />
          <Choice
            label="浓度"
            value={conc}
            options={[0.1, 0.5, 1].map((c) => ({ value: c, label: `${c} mol/L` }))}
            onChange={setConc}
          />
          <Range label="滴加体积" value={added} unit=" mL" min={0} max={40} step={1} onChange={setAdded} />
        </>
      }
      readouts={[
        { label: '沉淀', value: r.name, color: '#e2e8f0' },
        { label: '沉淀质量', value: `${mass.toFixed(0)} mg` },
        { label: '反应类型', value: '复分解反应' },
        { label: '溶液状态', value: added > 0 ? '出现沉淀' : '澄清' },
      ]}
      note="两种溶液交换成分，生成难溶的沉淀。不同金属离子形成的氢氧化物颜色不同，这是检验离子的重要依据。"
    />
  )
}

/* 4. 金属与酸 */
const METALS = {
  mg: { label: '镁 Mg', factor: 1, color: 'rgba(226, 232, 240, 0.95)' },
  zn: { label: '锌 Zn', factor: 0.6, color: 'rgba(148, 163, 184, 0.95)' },
  fe: { label: '铁 Fe', factor: 0.35, color: 'rgba(100, 116, 139, 0.95)' },
  cu: { label: '铜 Cu', factor: 0, color: 'rgba(217, 119, 6, 0.95)' },
}

export function MetalDemo() {
  const [metal, setMetal] = useState('zn')
  const [conc, setConc] = useState(1.5)
  const [running, setRunning] = useState(false)
  const state = useRef({ metal, conc, running })
  const anim = useRef(0)

  useEffect(() => {
    state.current = { metal, conc, running }
  }, [metal, conc, running])

  const factor = METALS[metal].factor
  const rate = factor * conc
  const volume = anim.current * rate * 12
  useTicker(running)

  const { wrapRef, canvasRef } = useCanvas(450, ({ ctx, w, h, dt }) => {
    background(ctx, w, h)
    const d = state.current
    if (d.running) anim.current += dt
    const f = METALS[d.metal].factor
    const cx = w / 2
    const top = 120
    const bottom = h - 80
    const half = Math.min(w * 0.18, 130)

    ctx.strokeStyle = 'rgba(203, 213, 225, 0.85)'
    ctx.lineWidth = 2.5
    ctx.beginPath()
    ctx.moveTo(cx - half, top)
    ctx.lineTo(cx - half + 10, bottom)
    ctx.lineTo(cx + half - 10, bottom)
    ctx.lineTo(cx + half, top)
    ctx.stroke()
    ctx.beginPath()
    ctx.ellipse(cx, top, half, 8, 0, 0, Math.PI * 2)
    ctx.stroke()

    ctx.fillStyle = 'rgba(56, 189, 248, 0.2)'
    ctx.beginPath()
    ctx.moveTo(cx - half + 6, top + 46)
    ctx.lineTo(cx - half + 12, bottom - 3)
    ctx.lineTo(cx + half - 12, bottom - 3)
    ctx.lineTo(cx + half - 6, top + 46)
    ctx.closePath()
    ctx.fill()

    ctx.fillStyle = METALS[d.metal].color
    ctx.beginPath()
    ctx.roundRect(cx - 26, bottom - 86, 52, 58, 8)
    ctx.fill()
    label(ctx, METALS[d.metal].label, cx, bottom - 52, { align: 'center', size: 11, color: '#0b1220', weight: 700 })

    if (f > 0 && d.running) {
      for (let i = 0; i < Math.round(8 + f * 18); i++) {
        const x = cx - 28 + ((i * 41) % 56)
        const y = bottom - 20 - ((anim.current * (30 + f * 60) + i * 17) % 100)
        ctx.beginPath()
        ctx.arc(x, y, 2.2 + (i % 3) * 0.6, 0, Math.PI * 2)
        ctx.fillStyle = 'rgba(186, 230, 253, 0.8)'
        ctx.fill()
      }
    }

    label(ctx, f > 0 ? (d.running ? '正在产生气泡' : '点击开始反应') : '铜排在氢后，不反应', w - 18, 30, {
      align: 'right',
      size: 13,
      color: f > 0 ? (d.running ? '#4ade80' : '#fbbf24') : '#f87171',
    })
    label(ctx, `酸浓度 ${d.conc} mol/L`, 20, 30, { size: 12 })
    label(ctx, f > 0 ? '有气泡产生' : '无明显现象', cx, top - 32, {
      align: 'center',
      size: 12,
      color: f > 0 ? '#4ade80' : '#94a3b8',
    })
  })

  return (
    <DemoShell
      wrapRef={wrapRef}
      canvasRef={canvasRef}
      controls={
        <>
          <Choice
            label="金属"
            value={metal}
            options={Object.entries(METALS).map(([id, v]) => ({ value: id, label: v.label }))}
            onChange={(v) => {
              setMetal(v)
              anim.current = 0
              setRunning(false)
            }}
          />
          <Range label="稀盐酸浓度" value={conc} display={`${conc.toFixed(1)} mol/L`} min={0.5} max={3} step={0.5} onChange={setConc} />
          <div className="control control-actions">
            <button className="btn primary small" onClick={() => setRunning((v) => !v)} disabled={factor === 0}>
              {running ? '暂停' : '开始反应'}
            </button>
            <button className="btn ghost small" onClick={() => { anim.current = 0; setRunning(false) }}>
              重置
            </button>
          </div>
        </>
      }
      readouts={[
        { label: '金属活动性', value: factor > 0 ? METALS[metal].label : '氢后，不反应' },
        { label: '反应速率', value: factor > 0 ? `${rate.toFixed(2)} 相对值` : '0' },
        { label: '产生 H₂', value: `${volume.toFixed(1)} mL` },
        { label: '现象', value: factor === 0 ? '无气泡' : running ? '气泡快速冒出' : '等待反应' },
      ]}
      note="只有排在氢前面的金属才能置换出酸中的氢。金属越活泼、酸浓度越大，气泡产生越快；铜排在氢后，所以不反应。"
    />
  )
}

/* 5. 气体扩散 */
export function DiffusionDemo() {
  const [temp, setTemp] = useState(25)
  const state = useRef(temp)
  const particles = useRef(
    Array.from({ length: 90 }, () => ({
      x: 0.06 + Math.random() * 0.2,
      y: 0.12 + Math.random() * 0.76,
    })),
  )
  useEffect(() => {
    state.current = temp
  }, [temp])

  const { wrapRef, canvasRef } = useCanvas(430, ({ ctx, w, h, dt }) => {
    background(ctx, w, h)
    const d = state.current
    const box = { x: w * 0.12, y: 70, w: w * 0.76, h: h - 130 }
    const speed = (0.04 + d / 900) * dt
    let sumX = 0
    for (const p of particles.current) {
      p.x += (Math.random() - 0.5) * speed * 2.2
      p.y += (Math.random() - 0.5) * speed * 2.2
      if (p.x < 0.02) p.x = 0.02
      if (p.x > 0.98) p.x = 0.98
      if (p.y < 0.03) p.y = 0.03
      if (p.y > 0.97) p.y = 0.97
      sumX += p.x
    }
    const mixed = clamp((sumX / particles.current.length - 0.16) / 0.34, 0, 1)

    ctx.strokeStyle = 'rgba(148, 163, 184, 0.4)'
    ctx.lineWidth = 1.5
    ctx.strokeRect(box.x, box.y, box.w, box.h)
    ctx.setLineDash([5, 5])
    ctx.beginPath()
    ctx.moveTo(box.x + box.w / 2, box.y)
    ctx.lineTo(box.x + box.w / 2, box.y + box.h)
    ctx.stroke()
    ctx.setLineDash([])

    for (const p of particles.current) {
      const x = box.x + p.x * box.w
      const y = box.y + p.y * box.h
      const left = p.x < 0.5
      ctx.beginPath()
      ctx.arc(x, y, 2.6, 0, Math.PI * 2)
      ctx.fillStyle = left ? 'rgba(251, 191, 36, 0.9)' : 'rgba(56, 189, 248, 0.9)'
      ctx.fill()
    }

    label(ctx, '左侧：香味分子', box.x, box.y - 16, { size: 11, color: '#fbbf24' })
    label(ctx, '右侧：空气', box.x + box.w, box.y - 16, { align: 'right', size: 11, color: '#38bdf8' })
    label(ctx, `混合程度 ${(mixed * 100).toFixed(0)}%`, 20, 30, { size: 13 })
    label(ctx, `温度 ${d} ℃`, w - 18, 30, { align: 'right', size: 13, color: '#fbbf24' })
  })

  return (
    <DemoShell
      wrapRef={wrapRef}
      canvasRef={canvasRef}
      controls={
        <>
          <Range label="温度" value={temp} unit=" ℃" min={0} max={100} step={5} onChange={setTemp} />
          <div className="control control-actions">
            <button
              className="btn ghost small"
              onClick={() => {
                particles.current = Array.from({ length: 90 }, () => ({
                  x: 0.06 + Math.random() * 0.2,
                  y: 0.12 + Math.random() * 0.76,
                }))
              }}
            >
              重新开始
            </button>
          </div>
        </>
      }
      readouts={[
        { label: '温度', value: `${temp} ℃` },
        { label: '分子运动', value: temp < 20 ? '较慢' : temp < 60 ? '加快' : '很剧烈' },
        { label: '扩散方向', value: '高浓度 → 低浓度' },
        { label: '最终状态', value: '均匀混合' },
      ]}
      note="分子在永不停息地做无规则运动。温度越高，分子平均动能越大，扩散越快；最终两种气体会均匀混合。"
    />
  )
}

/* 6. 溶解度 */
const SOLUTES = {
  kno3: {
    label: 'KNO₃',
    color: 'rgba(56, 189, 248, 0.7)',
    solubility: (t) => 13 + 2.3 * t,
  },
  nacl: {
    label: 'NaCl',
    color: 'rgba(226, 232, 240, 0.8)',
    solubility: (t) => 35.7 + 0.03 * t,
  },
  caoh2: {
    label: 'Ca(OH)₂',
    color: 'rgba(74, 222, 128, 0.7)',
    solubility: (t) => 1.7 - 0.013 * t,
  },
}

export function SolubilityDemo() {
  const [solute, setSolute] = useState('kno3')
  const [temp, setTemp] = useState(40)
  const [added, setAdded] = useState(60)
  const state = useRef({ solute, temp, added })
  useEffect(() => {
    state.current = { solute, temp, added }
  }, [solute, temp, added])

  const s = SOLUTES[solute]
  const max = Math.max(0, s.solubility(temp))

  const { wrapRef, canvasRef } = useCanvas(450, ({ ctx, w, h }) => {
    background(ctx, w, h)
    const d = state.current
    const sol = SOLUTES[d.solute]
    const limit = Math.max(0, sol.solubility(d.temp))
    const dissolved = Math.min(d.added, limit)
    const undissolved = d.added - dissolved
    const cx = w * 0.5
    const top = 150
    const bottom = h - 80
    const half = Math.min(w * 0.17, 120)

    ctx.strokeStyle = 'rgba(203, 213, 225, 0.85)'
    ctx.lineWidth = 2.5
    ctx.beginPath()
    ctx.moveTo(cx - half, top)
    ctx.lineTo(cx - half + 10, bottom)
    ctx.lineTo(cx + half - 10, bottom)
    ctx.lineTo(cx + half, top)
    ctx.stroke()
    ctx.beginPath()
    ctx.ellipse(cx, top, half, 8, 0, 0, Math.PI * 2)
    ctx.stroke()

    const surface = top + 46
    ctx.fillStyle = sol.color.replace(/0\.\d+\)/, '0.18)')
    ctx.beginPath()
    ctx.moveTo(cx - half + 6, surface)
    ctx.lineTo(cx - half + 12, bottom - 3)
    ctx.lineTo(cx + half - 12, bottom - 3)
    ctx.lineTo(cx + half - 6, surface)
    ctx.closePath()
    ctx.fill()

    if (undissolved > 0.5) {
      ctx.fillStyle = sol.color
      const pile = clamp(undissolved / 40, 0.06, 0.36)
      ctx.beginPath()
      ctx.moveTo(cx - half + 20, bottom - 6)
      ctx.quadraticCurveTo(cx, bottom - 6 - pile * 60, cx + half - 20, bottom - 6)
      ctx.closePath()
      ctx.fill()
      label(ctx, '未溶解固体', cx, bottom - 18, { align: 'center', size: 10, color: '#0b1220', weight: 700 })
    }

    // 溶解度曲线
    const gx = w * 0.08
    const gy = 66
    const gw = Math.min(220, w * 0.28)
    const gh = 100
    ctx.strokeStyle = 'rgba(148, 163, 184, 0.25)'
    ctx.strokeRect(gx, gy, gw, gh)
    ctx.strokeStyle = sol.color
    ctx.lineWidth = 2
    ctx.beginPath()
    for (let i = 0; i <= 100; i += 4) {
      const value = Math.max(0, sol.solubility(i))
      const x = gx + (i / 100) * gw
      const y = gy + gh - clamp(value / 250, 0, 1) * gh
      if (i === 0) ctx.moveTo(x, y)
      else ctx.lineTo(x, y)
    }
    ctx.stroke()
    const px = gx + (d.temp / 100) * gw
    const py = gy + gh - clamp(limit / 250, 0, 1) * gh
    ctx.beginPath()
    ctx.arc(px, py, 4, 0, Math.PI * 2)
    ctx.fillStyle = '#f8fafc'
    ctx.fill()
    ctx.strokeStyle = sol.color
    ctx.lineWidth = 1.5
    ctx.stroke()
    label(ctx, '溶解度曲线', gx, gy - 8, { size: 10, color: 'rgba(148, 163, 184, 0.8)' })

    label(ctx, `${sol.label} · ${d.temp} ℃`, cx, top - 26, { align: 'center', size: 13 })
    label(ctx, `加入 ${d.added} g / 水 100 g`, cx, bottom + 24, { align: 'center', size: 11, color: 'rgba(148, 163, 184, 0.8)' })
  })

  return (
    <DemoShell
      wrapRef={wrapRef}
      canvasRef={canvasRef}
      controls={
        <>
          <Choice
            label="溶质"
            value={solute}
            options={Object.entries(SOLUTES).map(([id, v]) => ({ value: id, label: v.label }))}
            onChange={setSolute}
          />
          <Range label="温度" value={temp} unit=" ℃" min={0} max={100} step={5} onChange={setTemp} />
          <Range label="加入溶质" value={added} unit=" g" min={0} max={250} step={5} onChange={setAdded} />
        </>
      }
      readouts={[
        { label: '该温度溶解度', value: `${max.toFixed(1)} g` },
        { label: '已溶解', value: `${Math.min(added, max).toFixed(1)} g` },
        { label: '未溶解', value: `${Math.max(0, added - max).toFixed(1)} g` },
        { label: '溶液状态', value: added > max + 0.1 ? '饱和' : '不饱和' },
      ]}
      note="溶解度随温度变化。KNO₃ 的溶解度随温度升高明显增大，NaCl 变化很小，Ca(OH)₂ 反而随温度升高而减小。"
    />
  )
}

/* 7. 原电池 */
const CELLS = {
  zncu: {
    label: 'Zn–Cu',
    anode: 'Zn',
    cathode: 'Cu',
    voltage: 1.1,
    anodic: 'Zn − 2e⁻ → Zn²⁺',
    cathodic: '2H⁺ + 2e⁻ → H₂↑',
  },
  fecu: {
    label: 'Fe–Cu',
    anode: 'Fe',
    cathode: 'Cu',
    voltage: 0.78,
    anodic: 'Fe − 2e⁻ → Fe²⁺',
    cathodic: '2H⁺ + 2e⁻ → H₂↑',
  },
  znag: {
    label: 'Zn–Ag',
    anode: 'Zn',
    cathode: 'Ag',
    voltage: 1.56,
    anodic: 'Zn − 2e⁻ → Zn²⁺',
    cathodic: '2H⁺ + 2e⁻ → H₂↑',
  },
}

export function BatteryDemo() {
  const [cell, setCell] = useState('zncu')
  const c = CELLS[cell]
  const state = useRef(cell)
  useEffect(() => {
    state.current = cell
  }, [cell])

  const { wrapRef, canvasRef } = useCanvas(450, ({ ctx, w, h, t }) => {
    background(ctx, w, h)
    const d = CELLS[state.current]
    const cx = w / 2
    const top = 120
    const bottom = h - 80
    const half = Math.min(w * 0.2, 150)

    ctx.strokeStyle = 'rgba(203, 213, 225, 0.8)'
    ctx.lineWidth = 2.5
    ctx.beginPath()
    ctx.moveTo(cx - half, top)
    ctx.lineTo(cx - half + 10, bottom)
    ctx.lineTo(cx + half - 10, bottom)
    ctx.lineTo(cx + half, top)
    ctx.stroke()
    ctx.beginPath()
    ctx.ellipse(cx, top, half, 8, 0, 0, Math.PI * 2)
    ctx.stroke()

    ctx.fillStyle = 'rgba(56, 189, 248, 0.18)'
    ctx.beginPath()
    ctx.moveTo(cx - half + 6, top + 50)
    ctx.lineTo(cx - half + 12, bottom - 3)
    ctx.lineTo(cx + half - 12, bottom - 3)
    ctx.lineTo(cx + half - 6, top + 50)
    ctx.closePath()
    ctx.fill()

    ctx.fillStyle = 'rgba(203, 213, 225, 0.9)'
    ctx.fillRect(cx - 92, top - 90, 14, 170)
    ctx.fillStyle = 'rgba(217, 119, 6, 0.9)'
    ctx.fillRect(cx + 78, top - 90, 14, 170)
    label(ctx, d.anode, cx - 85, top - 100, { align: 'center', size: 12, color: '#38bdf8' })
    label(ctx, d.cathode, cx + 85, top - 100, { align: 'center', size: 12, color: '#fbbf24' })

    ctx.strokeStyle = 'rgba(226, 232, 240, 0.8)'
    ctx.lineWidth = 2
    ctx.beginPath()
    ctx.moveTo(cx - 85, top - 90)
    ctx.lineTo(cx - 85, 60)
    ctx.lineTo(cx + 85, 60)
    ctx.lineTo(cx + 85, top - 90)
    ctx.stroke()

    const bulbX = cx
    ctx.beginPath()
    ctx.arc(bulbX, 60, 16, 0, Math.PI * 2)
    ctx.fillStyle = 'rgba(253, 224, 71, 0.28)'
    ctx.fill()
    ctx.strokeStyle = 'rgba(253, 230, 138, 0.9)'
    ctx.stroke()

    for (let i = 0; i < 8; i++) {
      const k = (t * 0.35 + i / 8) % 1
      const x = cx + 85 - k * 170
      ctx.beginPath()
      ctx.arc(x, 60, 3, 0, Math.PI * 2)
      ctx.fillStyle = 'rgba(56, 189, 248, 0.9)'
      ctx.fill()
    }
    label(ctx, 'e⁻', cx - 18, 44, { size: 11, color: '#38bdf8' })

    label(ctx, `${d.label} 原电池`, cx, 30, { align: 'center', size: 14 })
    label(ctx, d.anodic, cx - half + 16, bottom + 26, { size: 11, color: 'rgba(125, 211, 252, 0.95)' })
    label(ctx, d.cathodic, cx + half - 16, bottom + 26, { align: 'right', size: 11, color: 'rgba(251, 191, 36, 0.95)' })
  })

  return (
    <DemoShell
      wrapRef={wrapRef}
      canvasRef={canvasRef}
      controls={
        <>
          <Choice
            label="电极组合"
            value={cell}
            options={Object.entries(CELLS).map(([id, v]) => ({ value: id, label: v.label }))}
            onChange={setCell}
          />
          <div className="control control-actions">
            <button className="btn ghost small" onClick={() => setCell('zncu')}>
              重置
            </button>
          </div>
        </>
      }
      readouts={[
        { label: '电压', value: `${c.voltage.toFixed(2)} V`, color: '#4ade80' },
        { label: '负极', value: `${c.anode}（氧化）` },
        { label: '正极', value: `${c.cathode}（还原）` },
        { label: '电子流向', value: `${c.anode} → ${c.cathode}` },
      ]}
      note="原电池把化学能转化为电能。活泼金属作负极失去电子，电子经外电路流向正极；电解质溶液中离子定向移动形成闭合回路。"
    />
  )
}
