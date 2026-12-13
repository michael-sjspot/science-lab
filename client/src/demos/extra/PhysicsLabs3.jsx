import { useEffect, useRef, useState } from 'react'
import { background, label, arrow, DemoShell, Range, Choice, clamp, useCanvas, useTicker } from './shared.jsx'

const HEAT_MATERIALS = {
  water: { label: '水', c: 4200, color: 'rgba(56, 189, 248, 0.72)' },
  oil: { label: '食用油', c: 2000, color: 'rgba(251, 191, 36, 0.68)' },
  glycerin: { label: '甘油', c: 2430, color: 'rgba(167, 139, 250, 0.68)' },
  kerosene: { label: '煤油', c: 2100, color: 'rgba(74, 222, 128, 0.62)' },
}

/* 1. 比热容 */
export function SpecificHeatDemo() {
  const [mass, setMass] = useState(2)
  const [power, setPower] = useState(600)
  const [heatTime, setHeatTime] = useState(120)
  const [material, setMaterial] = useState('water')
  const [running, setRunning] = useState(false)
  const anim = useRef({ elapsed: 0, running: false })
  const data = useRef({ mass, power, heatTime, material })

  useEffect(() => {
    data.current = { mass, power, heatTime, material }
    anim.current = { elapsed: 0, running: false }
    setRunning(false)
  }, [mass, power, heatTime, material])
  useTicker(running, 150)

  const c = HEAT_MATERIALS[material].c
  const heat = power * heatTime
  const deltaT = heat / (mass * c)
  const finalT = 20 + deltaT
  const progress = Math.min(anim.current.elapsed, heatTime)

  const { wrapRef, canvasRef } = useCanvas(440, ({ ctx, w, h, t, dt }) => {
    background(ctx, w, h)
    const d = data.current
    const mat = HEAT_MATERIALS[d.material]
    const a = anim.current
    if (a.running) {
      a.elapsed += dt * 14
      if (a.elapsed >= d.heatTime) {
        a.elapsed = d.heatTime
        a.running = false
        setRunning(false)
      }
    }
    const dT = (d.power * d.heatTime) / (d.mass * mat.c)
    const frac = clamp(a.elapsed / d.heatTime, 0, 1)
    const temp = 20 + dT * frac

    const cx = Math.min(196, w * 0.25)
    const beakerTop = 118
    const beakerW = 112
    const beakerH = 182
    const beakerX = cx - beakerW / 2
    const beakerBot = beakerTop + beakerH
    const liquidH = 34 + (d.mass / 5) * (beakerH - 34)

    // 加热器底座与线圈
    const glow = 0.35 + (d.power / 1200) * 0.45 + Math.sin(t * 9) * 0.06
    ctx.fillStyle = 'rgba(100, 116, 139, 0.55)'
    ctx.beginPath()
    ctx.roundRect(cx - 78, beakerBot + 30, 156, 14, 5)
    ctx.fill()
    ctx.strokeStyle = `rgba(251, 146, 60, ${clamp(glow, 0.15, 0.95)})`
    ctx.lineWidth = 4
    ctx.beginPath()
    for (let i = 0; i <= 9; i++) {
      const x = cx - 66 + i * 14.5
      const y = i % 2 === 0 ? beakerBot + 14 : beakerBot + 28
      if (i === 0) ctx.moveTo(x, y)
      else ctx.lineTo(x, y)
    }
    ctx.stroke()
    ctx.fillStyle = `rgba(251, 146, 60, ${clamp(glow * 0.35, 0.05, 0.4)})`
    ctx.beginPath()
    ctx.ellipse(cx, beakerBot + 22, 74, 20, 0, 0, Math.PI * 2)
    ctx.fill()

    // 烧杯与液体
    ctx.fillStyle = 'rgba(226, 232, 240, 0.05)'
    ctx.fillRect(beakerX, beakerTop, beakerW, beakerH)
    ctx.fillStyle = mat.color
    ctx.fillRect(beakerX + 3, beakerBot - liquidH, beakerW - 6, liquidH - 3)
    ctx.strokeStyle = 'rgba(148, 163, 184, 0.8)'
    ctx.lineWidth = 3
    ctx.beginPath()
    ctx.moveTo(beakerX, beakerTop)
    ctx.lineTo(beakerX, beakerBot)
    ctx.lineTo(beakerX + beakerW, beakerBot)
    ctx.lineTo(beakerX + beakerW, beakerTop)
    ctx.stroke()

    // 液体中的对流小点
    for (let i = 0; i < 12; i++) {
      const px = beakerX + 12 + ((i * 41) % (beakerW - 24))
      const py = beakerBot - 10 - ((t * (6 + d.power / 220) + i * 17) % (liquidH - 16))
      ctx.fillStyle = 'rgba(226, 232, 240, 0.28)'
      ctx.beginPath()
      ctx.arc(px, py, 1.8, 0, Math.PI * 2)
      ctx.fill()
    }
    label(ctx, `${mat.label} ${d.mass.toFixed(1)} kg`, cx, beakerTop - 12, { size: 12, align: 'center' })
    label(ctx, `加热功率 ${d.power} W`, cx, beakerBot + 70, { size: 11, align: 'center', color: 'rgba(251, 146, 60, 0.95)' })

    // 温度计
    const tx = beakerX + beakerW + 26
    ctx.strokeStyle = 'rgba(148, 163, 184, 0.6)'
    ctx.lineWidth = 2
    ctx.beginPath()
    ctx.roundRect(tx, beakerTop, 16, beakerH, 8)
    ctx.stroke()
    const fillH = (temp / 120) * (beakerH - 14)
    ctx.fillStyle = 'rgba(248, 113, 113, 0.9)'
    ctx.fillRect(tx + 4, beakerTop + beakerH - 7 - fillH, 8, fillH)
    label(ctx, `${temp.toFixed(1)} ℃`, tx + 24, beakerTop + 18, { size: 12, color: '#f87171' })
    label(ctx, `比热容 ${mat.c}`, tx + 24, beakerTop + 40, { size: 9, color: 'rgba(148, 163, 184, 0.8)' })
    label(ctx, 'J/(kg·℃)', tx + 24, beakerTop + 54, { size: 9, color: 'rgba(148, 163, 184, 0.8)' })

    // 温度—时间曲线
    const gx = Math.max(cx + 170, w * 0.55)
    const gy = 96
    const gw = Math.max(120, w - gx - 34)
    const gh = 226
    const tMax = Math.max(20 + dT * 1.18, 24)
    ctx.strokeStyle = 'rgba(148, 163, 184, 0.28)'
    ctx.lineWidth = 1
    ctx.beginPath()
    ctx.moveTo(gx, gy)
    ctx.lineTo(gx, gy + gh)
    ctx.lineTo(gx + gw, gy + gh)
    ctx.stroke()
    for (let i = 1; i <= 4; i++) {
      const yy = gy + gh - (gh * i) / 4
      ctx.strokeStyle = 'rgba(148, 163, 184, 0.12)'
      ctx.beginPath()
      ctx.moveTo(gx, yy)
      ctx.lineTo(gx + gw, yy)
      ctx.stroke()
      label(ctx, `${(20 + ((tMax - 20) * i) / 4).toFixed(0)}`, gx - 6, yy + 3, {
        size: 9,
        align: 'right',
        color: 'rgba(148, 163, 184, 0.7)',
      })
    }
    label(ctx, '温度 T / ℃', gx + gw, gy - 10, { size: 10, align: 'right', color: 'rgba(148, 163, 184, 0.8)' })
    label(ctx, '时间 t / s', gx + gw, gy + gh + 18, { size: 10, align: 'right', color: 'rgba(148, 163, 184, 0.8)' })

    const mapY = (tv) => gy + gh - ((tv - 20) / (tMax - 20)) * gh
    ctx.setLineDash([5, 6])
    ctx.strokeStyle = 'rgba(251, 191, 36, 0.5)'
    ctx.lineWidth = 2
    ctx.beginPath()
    ctx.moveTo(gx, mapY(20))
    ctx.lineTo(gx + gw, mapY(20 + dT))
    ctx.stroke()
    ctx.setLineDash([])

    ctx.strokeStyle = 'rgba(248, 113, 113, 0.95)'
    ctx.lineWidth = 2.5
    ctx.beginPath()
    ctx.moveTo(gx, mapY(20))
    ctx.lineTo(gx + gw * frac, mapY(temp))
    ctx.stroke()

    const dotX = gx + gw * frac
    const dotY = mapY(temp)
    ctx.fillStyle = 'rgba(248, 113, 113, 0.22)'
    ctx.beginPath()
    ctx.arc(dotX, dotY, 9, 0, Math.PI * 2)
    ctx.fill()
    ctx.fillStyle = '#f87171'
    ctx.beginPath()
    ctx.arc(dotX, dotY, 4.5, 0, Math.PI * 2)
    ctx.fill()
    label(ctx, `升温 +${(dT * frac).toFixed(1)} ℃`, dotX + 10, dotY - 8, { size: 10, color: '#f87171' })

    label(ctx, '比热容实验', 18, 28, { size: 14 })
    label(ctx, `Q = Pt = ${(d.power * d.heatTime / 1000).toFixed(1)} kJ`, 18, 50, {
      size: 11,
      color: 'rgba(148, 163, 184, 0.85)',
    })
    label(ctx, running ? '正在加热…' : frac >= 1 ? '加热结束' : '点击「开始加热」', w - 18, 28, {
      align: 'right',
      size: 12,
      color: running ? '#fbbf24' : frac >= 1 ? '#4ade80' : 'rgba(148, 163, 184, 0.8)',
    })
  })

  return (
    <DemoShell
      wrapRef={wrapRef}
      canvasRef={canvasRef}
      controls={
        <>
          <Range label="液体质量" value={mass} display={`${mass.toFixed(1)} kg`} min={1} max={5} step={0.5} onChange={setMass} />
          <Range label="加热功率" value={power} unit=" W" min={200} max={1200} step={100} onChange={setPower} />
          <Range label="加热时间" value={heatTime} unit=" s" min={10} max={180} step={10} onChange={setHeatTime} />
          <Choice
            label="物质种类"
            value={material}
            onChange={setMaterial}
            options={[
              { value: 'water', label: '水' },
              { value: 'oil', label: '食用油' },
              { value: 'glycerin', label: '甘油' },
              { value: 'kerosene', label: '煤油' },
            ]}
          />
          <div className="control control-actions">
            <button
              className="btn primary small"
              disabled={running}
              onClick={() => {
                if (anim.current.elapsed >= heatTime) anim.current.elapsed = 0
                anim.current.running = true
                setRunning(true)
              }}
            >
              开始加热
            </button>
            <button
              className="btn ghost small"
              onClick={() => {
                anim.current = { elapsed: 0, running: false }
                setRunning(false)
              }}
            >
              重置
            </button>
          </div>
        </>
      }
      readouts={[
        { label: '吸收热量 Q', value: `${(heat / 1000).toFixed(1)} kJ`, color: '#fbbf24' },
        { label: '理论升温 ΔT', value: `${deltaT.toFixed(1)} ℃` },
        { label: '最终温度', value: `${finalT.toFixed(1)} ℃`, color: '#f87171' },
        { label: '比热容 c', value: `${c} J/(kg·℃)` },
        { label: '当前加热进度', value: `${progress.toFixed(0)} / ${heatTime} s` },
      ]}
      note="吸收热量 Q = Pt，升温 ΔT = Q/(mc)。相同质量、相同加热条件下，比热容小的物质温度上升得更快；水的比热容很大，所以同样吸热时升温较慢，这也是海边昼夜温差较小的原因。"
    />
  )
}

/* 2. 多普勒效应 */
export function DopplerDemo() {
  const [speed, setSpeed] = useState(80)
  const [freq, setFreq] = useState(440)
  const [observer, setObserver] = useState('still')
  const data = useRef({ speed, freq, observer })
  const wavesRef = useRef([])
  const srcRef = useRef({ x: 64 })
  const emitRef = useRef(0)

  useEffect(() => {
    data.current = { speed, freq, observer }
    wavesRef.current = []
    srcRef.current.x = 64
    emitRef.current = 0
  }, [speed, freq, observer])

  const vo = observer === 'approach' ? 20 : observer === 'away' ? -20 : 0
  const fobs = (freq * (340 + vo)) / (340 - speed)
  const shift = ((fobs - freq) / freq) * 100
  const lambda = (340 - speed) / freq

  const { wrapRef, canvasRef } = useCanvas(440, ({ ctx, w, h, t, dt }) => {
    background(ctx, w, h)
    const d = data.current
    const vwave = 120
    const sourceX = srcRef.current
    const cy = h * 0.54
    const sourcePx = (d.speed / 340) * vwave
    const rightEdge = w - 128

    sourceX.x += sourcePx * dt
    if (sourceX.x > rightEdge) {
      sourceX.x = 64
      wavesRef.current = []
    }

    // 发出新的波前
    emitRef.current += dt
    if (emitRef.current >= 0.2) {
      emitRef.current -= 0.2
      wavesRef.current.push({ x: sourceX.x, r: 0, age: 0 })
    }

    const waves = wavesRef.current
    for (let i = waves.length - 1; i >= 0; i--) {
      const wf = waves[i]
      wf.r += vwave * dt
      wf.age += dt
      if (wf.r > Math.max(w, h) * 1.4) waves.splice(i, 1)
    }

    // 疏密波前
    for (const wf of waves) {
      const alpha = clamp(0.5 - wf.r / (w * 1.5), 0.06, 0.5)
      ctx.strokeStyle = `rgba(96, 165, 250, ${alpha})`
      ctx.lineWidth = 1.8
      ctx.beginPath()
      ctx.arc(wf.x, cy, wf.r, 0, Math.PI * 2)
      ctx.stroke()
    }

    // 观察者
    const ox = w - 62
    ctx.fillStyle = 'rgba(74, 222, 128, 0.16)'
    ctx.beginPath()
    ctx.arc(ox, cy, 34, 0, Math.PI * 2)
    ctx.fill()
    ctx.fillStyle = 'rgba(74, 222, 128, 0.95)'
    ctx.beginPath()
    ctx.arc(ox, cy - 12, 10, 0, Math.PI * 2)
    ctx.fill()
    ctx.beginPath()
    ctx.roundRect(ox - 11, cy - 2, 22, 30, 8)
    ctx.fill()
    label(ctx, '观察者', ox, cy + 48, { size: 11, align: 'center', color: '#4ade80' })
    const moveDir = d.observer === 'approach' ? -1 : d.observer === 'away' ? 1 : 0
    if (moveDir !== 0) {
      arrow(ctx, ox + moveDir * 34, cy + 30, ox + moveDir * 66, cy + 30, 'rgba(74, 222, 128, 0.85)', 2)
      label(ctx, moveDir < 0 ? '迎向声源' : '背离声源', ox + moveDir * 50, cy + 60, {
        size: 9,
        align: 'center',
        color: 'rgba(74, 222, 128, 0.85)',
      })
    }

    // 移动声源
    const sx = sourceX.x
    ctx.fillStyle = 'rgba(251, 191, 36, 0.95)'
    ctx.beginPath()
    ctx.moveTo(sx - 16, cy - 14)
    ctx.lineTo(sx + 14, cy - 22)
    ctx.lineTo(sx + 14, cy + 22)
    ctx.lineTo(sx - 16, cy + 14)
    ctx.closePath()
    ctx.fill()
    ctx.fillStyle = '#0b1220'
    ctx.beginPath()
    ctx.arc(sx + 2, cy, 5, 0, Math.PI * 2)
    ctx.fill()
    label(ctx, '声源', sx, cy + 40, { size: 11, align: 'center', color: '#fbbf24' })
    if (d.speed > 0) {
      arrow(ctx, sx + 22, cy - 34, sx + 22 + 26 + d.speed * 0.08, cy - 34, 'rgba(251, 191, 36, 0.85)', 2)
      label(ctx, `v = ${d.speed} m/s`, sx + 24, cy - 44, { size: 10, color: 'rgba(251, 191, 36, 0.85)' })
    }

    // 频率与音调
    const fo = (d.freq * (340 + (d.observer === 'approach' ? 20 : d.observer === 'away' ? -20 : 0))) / (340 - d.speed)
    const ratio = fo / d.freq
    ctx.fillStyle = 'rgba(15, 23, 42, 0.75)'
    ctx.beginPath()
    ctx.roundRect(w - 236, 64, 214, 66, 10)
    ctx.fill()
    label(ctx, `观察频率 ${fo.toFixed(0)} Hz`, w - 222, 90, { size: 14, color: '#f8fafc' })
    label(ctx, ratio > 1.005 ? '音调升高 ▲' : ratio < 0.995 ? '音调降低 ▼' : '音调基本不变', w - 222, 114, {
      size: 12,
      color: ratio > 1.005 ? '#4ade80' : ratio < 0.995 ? '#f87171' : 'rgba(148, 163, 184, 0.9)',
    })

    label(ctx, '多普勒效应', 18, 28, { size: 14 })
    label(ctx, `声源频率 ${d.freq} Hz · 声速 340 m/s`, 18, 50, {
      size: 11,
      color: 'rgba(148, 163, 184, 0.85)',
    })
    label(ctx, '前方波前被压缩，波长变短', w / 2, h - 26, {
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
          <Range label="声源速度" value={speed} unit=" m/s" min={0} max={300} step={10} onChange={setSpeed} />
          <Range label="声源频率" value={freq} unit=" Hz" min={200} max={800} step={10} onChange={setFreq} />
          <Choice
            label="观察者状态"
            value={observer}
            onChange={setObserver}
            options={[
              { value: 'still', label: '静止' },
              { value: 'approach', label: '迎向声源' },
              { value: 'away', label: '背离声源' },
            ]}
          />
        </>
      }
      readouts={[
        { label: '观察频率 f′', value: `${fobs.toFixed(0)} Hz`, color: '#4ade80' },
        { label: '频率变化', value: `${shift >= 0 ? '+' : ''}${shift.toFixed(1)}%` },
        { label: '前方波长 λ′', value: `${(lambda * 100).toFixed(0)} cm` },
        { label: '音调变化', value: fobs > freq + 1 ? '升高' : fobs < freq - 1 ? '降低' : '不变' },
        { label: '马赫比 v/v声', value: (speed / 340).toFixed(2) },
      ]}
      note="声源迎面而来时，前方波前被压缩、波长变短，观察到的频率升高、音调变尖；远离时波长被拉长，频率降低。观察者迎向声源也会提高接收频率。救护车驶过身边时鸣笛突然变调，正是这个原因。"
    />
  )
}

/* 3. 驻波 */
export function StandingWaveDemo() {
  const [length, setLength] = useState(1.2)
  const [tension, setTension] = useState(100)
  const [freq, setFreq] = useState(120)
  const data = useRef({ length, tension, freq })

  useEffect(() => {
    data.current = { length, tension, freq }
  }, [length, tension, freq])

  const MU = 0.004
  const v = Math.sqrt(tension / MU)
  const spacing = v / (2 * length)
  const n = clamp(Math.round((2 * length * freq) / v), 1, 7)
  const lambda = (2 * length) / n
  const resonance = (n * v) / (2 * length)
  const detune = Math.abs(freq - resonance)

  const { wrapRef, canvasRef } = useCanvas(440, ({ ctx, w, h, t }) => {
    background(ctx, w, h)
    const d = data.current
    const speed = Math.sqrt(d.tension / MU)
    const gap = speed / (2 * d.length)
    const mode = clamp(Math.round((2 * d.length * d.freq) / speed), 1, 7)
    const fn = (mode * speed) / (2 * d.length)
    const off = Math.abs(d.freq - fn)
    const amp = 22 + 50 * Math.exp(-Math.pow(off / (gap * 0.25), 2))

    const x0 = 92
    const x1 = w - 72
    const base = h * 0.55
    const phase = t * clamp(d.freq * 0.05, 2.2, 13)

    // 支架
    ctx.strokeStyle = 'rgba(148, 163, 184, 0.55)'
    ctx.lineWidth = 7
    ctx.beginPath()
    ctx.moveTo(x0, base - 12)
    ctx.lineTo(x0, base + 92)
    ctx.moveTo(x1, base - 12)
    ctx.lineTo(x1, base + 92)
    ctx.stroke()
    ctx.fillStyle = 'rgba(148, 163, 184, 0.35)'
    ctx.fillRect(x0 - 14, base + 92, 28, 8)
    ctx.fillRect(x1 - 14, base + 92, 28, 8)
    label(ctx, '固定端', x0, base + 122, { size: 10, align: 'center', color: 'rgba(148, 163, 184, 0.75)' })
    label(ctx, '固定端', x1, base + 122, { size: 10, align: 'center', color: 'rgba(148, 163, 184, 0.75)' })

    // 弦上驻波
    ctx.strokeStyle = 'rgba(96, 165, 250, 0.14)'
    ctx.lineWidth = 8
    ctx.beginPath()
    for (let i = 0; i <= 160; i++) {
      const u = i / 160
      const x = x0 + (x1 - x0) * u
      const y = base + amp * Math.sin(mode * Math.PI * u) * Math.cos(phase)
      if (i === 0) ctx.moveTo(x, y)
      else ctx.lineTo(x, y)
    }
    ctx.stroke()
    ctx.strokeStyle = 'rgba(125, 211, 252, 0.98)'
    ctx.lineWidth = 2.6
    ctx.beginPath()
    for (let i = 0; i <= 200; i++) {
      const u = i / 200
      const x = x0 + (x1 - x0) * u
      const y = base + amp * Math.sin(mode * Math.PI * u) * Math.cos(phase)
      if (i === 0) ctx.moveTo(x, y)
      else ctx.lineTo(x, y)
    }
    ctx.stroke()

    // 波节与波腹
    for (let k = 0; k <= mode; k++) {
      const x = x0 + ((x1 - x0) * k) / mode
      ctx.fillStyle = '#f87171'
      ctx.beginPath()
      ctx.arc(x, base, 4, 0, Math.PI * 2)
      ctx.fill()
    }
    for (let k = 0; k < mode; k++) {
      const u = (k + 0.5) / mode
      const x = x0 + (x1 - x0) * u
      ctx.strokeStyle = 'rgba(251, 191, 36, 0.75)'
      ctx.lineWidth = 1.5
      ctx.beginPath()
      ctx.moveTo(x, base - amp)
      ctx.lineTo(x, base + amp)
      ctx.stroke()
      if (k === Math.floor(mode / 2)) {
        label(ctx, '波腹', x, base - amp - 10, { size: 10, align: 'center', color: '#fbbf24' })
      }
    }
    label(ctx, '波节', x0 + 26, base + 18, { size: 10, color: '#f87171' })

    // 波长标注（相邻波节间距）
    if (mode >= 2) {
      const xA = x0 + (x1 - x0) / mode
      const xB = x0 + ((x1 - x0) * 2) / mode
      const yy = base + 62
      ctx.strokeStyle = 'rgba(148, 163, 184, 0.7)'
      ctx.lineWidth = 1.2
      ctx.beginPath()
      ctx.moveTo(xA, yy)
      ctx.lineTo(xB, yy)
      ctx.stroke()
      arrow(ctx, xB, yy, xB - 8, yy - 4, 'rgba(148, 163, 184, 0.7)', 1.4)
      arrow(ctx, xA, yy, xA + 8, yy - 4, 'rgba(148, 163, 184, 0.7)', 1.4)
      label(ctx, 'λ/2', (xA + xB) / 2, yy - 6, { size: 10, align: 'center', color: 'rgba(226, 232, 240, 0.85)' })
    }

    // 驱动振子
    const vibY = base + Math.sin(phase) * 4
    ctx.fillStyle = 'rgba(251, 191, 36, 0.9)'
    ctx.beginPath()
    ctx.roundRect(x0 - 34, vibY - 9, 20, 18, 4)
    ctx.fill()
    label(ctx, `f = ${d.freq} Hz`, x0 - 24, base - 30, { size: 10, align: 'center', color: '#fbbf24' })

    label(ctx, `第 ${mode} 谐波驻波`, 18, 28, { size: 14 })
    label(ctx, `弦长 ${d.length.toFixed(1)} m · 张力 ${d.tension} N`, 18, 50, {
      size: 11,
      color: 'rgba(148, 163, 184, 0.85)',
    })
    label(ctx, off < gap * 0.08 ? '共振：振幅最大' : '偏离共振：振幅减小', w - 18, 28, {
      align: 'right',
      size: 12,
      color: off < gap * 0.08 ? '#4ade80' : '#fbbf24',
    })
    label(ctx, `共振频率 f${mode} = ${fn.toFixed(1)} Hz`, w - 18, 50, {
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
          <Range label="弦长 L" value={length} display={`${length.toFixed(1)} m`} min={0.5} max={2} step={0.1} onChange={setLength} />
          <Range label="弦上张力 T" value={tension} unit=" N" min={50} max={200} step={10} onChange={setTension} />
          <Range label="驱动频率 f" value={freq} unit=" Hz" min={20} max={300} step={1} onChange={setFreq} />
        </>
      }
      readouts={[
        { label: '波速 v', value: `${v.toFixed(1)} m/s`, color: '#38bdf8' },
        { label: '波长 λ', value: `${lambda.toFixed(2)} m` },
        { label: '谐波次数 n', value: `${n}` },
        { label: '共振频率 fₙ', value: `${resonance.toFixed(1)} Hz`, color: '#4ade80' },
        { label: '波节 / 波腹', value: `${n + 1} / ${n}` },
      ]}
      note="两端固定的弦上，只有半波长的整数倍恰好铺满弦长时，反射波与入射波才能稳定叠加形成驻波。波节始终静止，波腹振幅最大；谐波次数越高，波长越短、共振频率越高。波速由张力与线密度决定，与驱动频率无关。"
    />
  )
}

/* 4. 电容器充放电 */
export function CapacitorDemo() {
  const [cap, setCap] = useState(100)
  const [resist, setResist] = useState(10)
  const [voltage, setVoltage] = useState(9)
  const [mode, setMode] = useState('charge')
  const data = useRef({ cap, resist, voltage, mode })
  const charge = useRef({ level: 0 })
  useTicker(true, 180)

  useEffect(() => {
    data.current = { cap, resist, voltage, mode }
    charge.current.level = mode === 'charge' ? 0 : 1
  }, [cap, resist, voltage, mode])

  const tau = (resist * 1000 * cap) / 1e6
  const q = cap * 1e-6 * voltage
  const energy = 0.5 * cap * 1e-6 * voltage * voltage
  const i0 = voltage / (resist * 1000)

  const { wrapRef, canvasRef } = useCanvas(440, ({ ctx, w, h, t, dt }) => {
    background(ctx, w, h)
    const d = data.current
    const tauNow = (d.resist * 1000 * d.cap) / 1e6
    const target = d.mode === 'charge' ? 1 : 0
    const tauVis = clamp(tauNow, 0.22, 1.8)
    charge.current.level += (target - charge.current.level) * (1 - Math.exp(-dt / tauVis))
    const level = clamp(charge.current.level, 0, 1)

    const xL = 64
    const xR = Math.max(300, w * 0.55 - 30)
    const yT = 112
    const yB = 312
    const midY = (yT + yB) / 2

    // 导线
    ctx.strokeStyle = 'rgba(148, 163, 184, 0.75)'
    ctx.lineWidth = 3
    ctx.beginPath()
    ctx.moveTo(xL, yT)
    ctx.lineTo(xR, yT)
    ctx.moveTo(xL, yB)
    ctx.lineTo(xR, yB)
    ctx.moveTo(xL, yT)
    ctx.lineTo(xL, midY - 16)
    ctx.moveTo(xL, midY + 16)
    ctx.lineTo(xL, yB)
    ctx.moveTo(xR, yT)
    ctx.lineTo(xR, midY - 13)
    ctx.moveTo(xR, midY + 13)
    ctx.lineTo(xR, yB)
    ctx.stroke()

    // 电池
    ctx.strokeStyle = 'rgba(74, 222, 128, 0.95)'
    ctx.lineWidth = 3
    ctx.beginPath()
    ctx.moveTo(xL - 16, midY - 16)
    ctx.lineTo(xL + 16, midY - 16)
    ctx.moveTo(xL - 9, midY - 6)
    ctx.lineTo(xL + 9, midY - 6)
    ctx.moveTo(xL - 16, midY + 6)
    ctx.lineTo(xL + 16, midY + 6)
    ctx.moveTo(xL - 9, midY + 16)
    ctx.lineTo(xL + 9, midY + 16)
    ctx.stroke()
    label(ctx, '+', xL - 26, midY - 14, { size: 11, color: '#4ade80' })
    label(ctx, '−', xL - 26, midY + 18, { size: 12, color: '#38bdf8' })
    label(ctx, `电源 ${d.voltage} V`, xL - 6, yB + 26, { size: 10, color: 'rgba(74, 222, 128, 0.9)' })

    // 电阻
    const rx = (xL + xR) / 2 - 44
    ctx.fillStyle = 'rgba(15, 23, 42, 0.9)'
    ctx.strokeStyle = 'rgba(251, 191, 36, 0.9)'
    ctx.lineWidth = 2
    ctx.beginPath()
    ctx.roundRect(rx, yT - 11, 88, 22, 4)
    ctx.fill()
    ctx.stroke()
    for (let i = 0; i < 5; i++) {
      ctx.beginPath()
      ctx.moveTo(rx + 12 + i * 14, yT - 6)
      ctx.lineTo(rx + 18 + i * 14, yT + 6)
      ctx.stroke()
    }
    label(ctx, `R = ${d.resist} kΩ`, rx + 44, yT - 20, { size: 10, align: 'center', color: '#fbbf24' })

    // 开关
    const swX = xL + 34
    ctx.fillStyle = 'rgba(226, 232, 240, 0.9)'
    ctx.beginPath()
    ctx.arc(swX, yT, 4, 0, Math.PI * 2)
    ctx.fill()
    ctx.strokeStyle = 'rgba(226, 232, 240, 0.9)'
    ctx.lineWidth = 3
    ctx.beginPath()
    ctx.moveTo(swX, yT)
    ctx.lineTo(swX + 20, yT - 13)
    ctx.stroke()
    label(ctx, d.mode === 'charge' ? '接充电' : '接放电', swX + 48, yT - 18, {
      size: 9,
      color: 'rgba(226, 232, 240, 0.8)',
    })

    // 电容器极板与电荷
    ctx.strokeStyle = 'rgba(125, 211, 252, 0.95)'
    ctx.lineWidth = 6
    ctx.beginPath()
    ctx.moveTo(xR - 30, midY - 13)
    ctx.lineTo(xR + 30, midY - 13)
    ctx.moveTo(xR - 30, midY + 13)
    ctx.lineTo(xR + 30, midY + 13)
    ctx.stroke()
    const charges = Math.round(level * 5)
    for (let i = 0; i < 5; i++) {
      const px = xR - 24 + i * 12
      const active = i < charges
      label(ctx, '+', px, midY - 22, {
        size: 13,
        align: 'center',
        color: active ? '#f87171' : 'rgba(148, 163, 184, 0.25)',
      })
      label(ctx, '−', px, midY + 33, {
        size: 14,
        align: 'center',
        color: active ? '#38bdf8' : 'rgba(148, 163, 184, 0.25)',
      })
    }
    label(ctx, `C = ${d.cap} μF`, xR, yT - 20, { size: 10, align: 'center', color: '#7dd3fc' })
    label(ctx, `Uc = ${(d.voltage * level).toFixed(2)} V`, xR, yB + 26, {
      size: 11,
      align: 'center',
      color: '#7dd3fc',
    })

    // 电流方向小点
    const per = 2 * (xR - xL) + 2 * (yB - yT)
    const dir = d.mode === 'charge' ? 1 : -1
    const step = clamp(d.voltage / d.resist / 8, 0.05, 0.35) * dir
    const dots = 10
    const flow = (t * step * 60) / per
    for (let k = 0; k < dots; k++) {
      let p = ((k / dots + flow) % 1 + 1) % 1
      let px
      let py
      if (p < 0.3) {
        const u = p / 0.3
        px = xL + (xR - xL) * u
        py = yT
      } else if (p < 0.5) {
        const u = (p - 0.3) / 0.2
        px = xR
        py = yT + (yB - yT) * u
      } else if (p < 0.8) {
        const u = (p - 0.5) / 0.3
        px = xR - (xR - xL) * u
        py = yB
      } else {
        const u = (p - 0.8) / 0.2
        px = xL
        py = yB - (yB - yT) * u
      }
      ctx.fillStyle = 'rgba(251, 191, 36, 0.85)'
      ctx.beginPath()
      ctx.arc(px, py, 2.6, 0, Math.PI * 2)
      ctx.fill()
    }

    // 充放电曲线
    const gx = Math.max(xR + 66, w * 0.66)
    const gy = 104
    const gw = Math.max(110, w - gx - 34)
    const gh = 206
    ctx.strokeStyle = 'rgba(148, 163, 184, 0.28)'
    ctx.lineWidth = 1
    ctx.beginPath()
    ctx.moveTo(gx, gy)
    ctx.lineTo(gx, gy + gh)
    ctx.lineTo(gx + gw, gy + gh)
    ctx.stroke()
    label(ctx, 'Uc', gx - 6, gy - 6, { size: 10, align: 'right', color: 'rgba(148, 163, 184, 0.8)' })
    label(ctx, '5τ', gx + gw, gy + gh + 16, { size: 10, align: 'right', color: 'rgba(148, 163, 184, 0.8)' })
    label(ctx, 't', gx + gw + 4, gy + gh + 4, { size: 10, color: 'rgba(148, 163, 184, 0.8)' })
    for (let i = 1; i <= 4; i++) {
      const x = gx + (gw * i) / 5
      ctx.strokeStyle = 'rgba(148, 163, 184, 0.1)'
      ctx.beginPath()
      ctx.moveTo(x, gy)
      ctx.lineTo(x, gy + gh)
      ctx.stroke()
      label(ctx, `${i}τ`, x, gy + gh + 15, { size: 8, align: 'center', color: 'rgba(148, 163, 184, 0.6)' })
    }
    ctx.setLineDash([5, 6])
    ctx.strokeStyle = 'rgba(251, 191, 36, 0.45)'
    ctx.lineWidth = 2
    ctx.beginPath()
    for (let i = 0; i <= 80; i++) {
      const x = (i / 80) * 5
      const val = d.mode === 'charge' ? 1 - Math.exp(-x) : Math.exp(-x)
      const px = gx + (x / 5) * gw
      const py = gy + gh - val * gh
      if (i === 0) ctx.moveTo(px, py)
      else ctx.lineTo(px, py)
    }
    ctx.stroke()
    ctx.setLineDash([])

    const xCur = clamp(d.mode === 'charge' ? -Math.log(1 - clamp(level, 0.001, 0.999)) : -Math.log(clamp(level, 0.001, 1)), 0, 5)
    const dotX = gx + (xCur / 5) * gw
    const dotY = gy + gh - level * gh
    ctx.strokeStyle = 'rgba(125, 211, 252, 0.95)'
    ctx.lineWidth = 2.5
    ctx.beginPath()
    for (let i = 0; i <= 60; i++) {
      const x = (i / 60) * xCur
      const val = d.mode === 'charge' ? 1 - Math.exp(-x) : Math.exp(-x)
      const px = gx + (x / 5) * gw
      const py = gy + gh - val * gh
      if (i === 0) ctx.moveTo(px, py)
      else ctx.lineTo(px, py)
    }
    ctx.stroke()
    ctx.fillStyle = '#7dd3fc'
    ctx.beginPath()
    ctx.arc(dotX, dotY, 4.5, 0, Math.PI * 2)
    ctx.fill()

    label(ctx, 'RC 充放电', 18, 28, { size: 14 })
    label(ctx, `τ = RC = ${tauNow < 0.1 ? `${(tauNow * 1000).toFixed(0)} ms` : `${tauNow.toFixed(2)} s`}`, 18, 50, {
      size: 11,
      color: 'rgba(148, 163, 184, 0.85)',
    })
    label(ctx, d.mode === 'charge' ? '充电：极板电荷逐渐增多' : '放电：极板电荷逐渐减少', w / 2, h - 24, {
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
          <Range label="电容 C" value={cap} unit=" μF" min={10} max={500} step={10} onChange={setCap} />
          <Range label="电阻 R" value={resist} unit=" kΩ" min={1} max={100} step={1} onChange={setResist} />
          <Range label="电源电压 U" value={voltage} unit=" V" min={1.5} max={12} step={0.5} onChange={setVoltage} />
          <Choice
            label="电路状态"
            value={mode}
            onChange={setMode}
            options={[
              { value: 'charge', label: '充电' },
              { value: 'discharge', label: '放电' },
            ]}
          />
        </>
      }
      readouts={[
        { label: '时间常数 τ', value: tau < 0.1 ? `${(tau * 1000).toFixed(0)} ms` : `${tau.toFixed(2)} s`, color: '#fbbf24' },
        { label: '充满电荷 Q', value: `${(q * 1000).toFixed(1)} mC` },
        { label: '储能 E', value: energy >= 1 ? `${energy.toFixed(2)} J` : `${(energy * 1000).toFixed(1)} mJ` },
        { label: '初始电流 I₀', value: `${(i0 * 1000).toFixed(2)} mA` },
        { label: '当前极板电压', value: `${(voltage * charge.current.level).toFixed(2)} V`, color: '#7dd3fc' },
      ]}
      note="充电时电流逐渐减小、极板电压按指数规律上升，经过一个时间常数 τ = RC 电压达到最大值的约 63%；放电时电压按指数规律衰减。τ 越大，充放电越慢。电容器储存的能量为 ½CU²，常用于滤波和瞬时供电。"
    />
  )
}

/* 5. 洛伦兹力 */
export function LorentzDemo() {
  const [speed, setSpeed] = useState(5)
  const [field, setField] = useState(0.8)
  const [sign, setSign] = useState('positive')
  const data = useRef({ speed, field, sign })
  const spin = useRef(0)

  useEffect(() => {
    data.current = { speed, field, sign }
    spin.current = 0
  }, [speed, field, sign])

  const M = 1.67e-27
  const Q = 1.6e-19
  const v = speed * 1e6
  const radius = (M * v) / (Q * field)
  const force = Q * v * field
  const period = (2 * Math.PI * M) / (Q * field)

  const { wrapRef, canvasRef } = useCanvas(440, ({ ctx, w, h, dt }) => {
    background(ctx, w, h)
    const d = data.current
    const vv = d.speed * 1e6
    const r = (M * vv) / (Q * d.field)
    const f = Q * vv * d.field
    const dir = d.sign === 'positive' ? 1 : -1
    const rPx = clamp(r * 92, 28, 118)
    const cx = w * 0.54
    const cy = h * 0.52

    // 磁场区域（垂直纸面向里）
    const bx = 52
    const by = 76
    const bw = w - 96
    const bh = h - 148
    ctx.fillStyle = 'rgba(56, 189, 248, 0.05)'
    ctx.fillRect(bx, by, bw, bh)
    ctx.strokeStyle = 'rgba(56, 189, 248, 0.4)'
    ctx.lineWidth = 2
    ctx.strokeRect(bx, by, bw, bh)
    ctx.strokeStyle = 'rgba(125, 211, 252, 0.35)'
    ctx.lineWidth = 1.4
    for (let x = bx + 30; x < bx + bw - 10; x += 44) {
      for (let y = by + 26; y < by + bh - 10; y += 36) {
        ctx.beginPath()
        ctx.moveTo(x - 4, y - 4)
        ctx.lineTo(x + 4, y + 4)
        ctx.moveTo(x + 4, y - 4)
        ctx.lineTo(x - 4, y + 4)
        ctx.stroke()
      }
    }
    label(ctx, `B = ${d.field.toFixed(1)} T，方向垂直纸面向里 ×`, bx + 10, by + 18, {
      size: 11,
      color: 'rgba(125, 211, 252, 0.9)',
    })

    spin.current += dt * (1.4 + d.field * 1.1) * dir
    const ang = spin.current
    const px = cx + Math.cos(ang) * rPx
    const py = cy + Math.sin(ang) * rPx

    // 圆周轨迹
    ctx.strokeStyle = 'rgba(74, 222, 128, 0.35)'
    ctx.lineWidth = 2
    ctx.setLineDash([6, 6])
    ctx.beginPath()
    ctx.arc(cx, cy, rPx, 0, Math.PI * 2)
    ctx.stroke()
    ctx.setLineDash([])

    // 运动拖尾
    ctx.strokeStyle = 'rgba(74, 222, 128, 0.75)'
    ctx.lineWidth = 3
    ctx.beginPath()
    ctx.arc(cx, cy, rPx, ang - 0.9 * dir, ang, dir < 0)
    ctx.stroke()

    // 粒子
    const color = d.sign === 'positive' ? '#f87171' : '#38bdf8'
    ctx.fillStyle = `${color}33`
    ctx.beginPath()
    ctx.arc(px, py, 16, 0, Math.PI * 2)
    ctx.fill()
    ctx.fillStyle = color
    ctx.beginPath()
    ctx.arc(px, py, 7, 0, Math.PI * 2)
    ctx.fill()
    label(ctx, d.sign === 'positive' ? '+' : '−', px, py + 3, {
      size: 10,
      align: 'center',
      color: '#0b1220',
      weight: 700,
    })

    // 速度与洛伦兹力
    const tx = -Math.sin(ang) * dir
    const ty = Math.cos(ang) * dir
    arrow(ctx, px + tx * 10, py + ty * 10, px + tx * 58, py + ty * 58, 'rgba(251, 191, 36, 0.95)', 2.2)
    label(ctx, 'v', px + tx * 66, py + ty * 66, { size: 11, color: '#fbbf24' })
    const fx = -Math.cos(ang)
    const fy = -Math.sin(ang)
    arrow(ctx, px + fx * 10, py + fy * 10, px + fx * 54, py + fy * 54, 'rgba(248, 113, 113, 0.95)', 2.2)
    label(ctx, 'F', px + fx * 62, py + fy * 62, { size: 11, color: '#f87171' })

    // 半径标注
    ctx.strokeStyle = 'rgba(148, 163, 184, 0.35)'
    ctx.lineWidth = 1.2
    ctx.beginPath()
    ctx.moveTo(cx, cy)
    ctx.lineTo(px, py)
    ctx.stroke()
    label(ctx, `r = ${(r * 100).toFixed(1)} cm`, (cx + px) / 2 + 6, (cy + py) / 2 - 6, {
      size: 10,
      color: 'rgba(226, 232, 240, 0.85)',
    })

    label(ctx, '洛伦兹力', 18, 28, { size: 14 })
    label(ctx, `${d.sign === 'positive' ? '正电荷' : '负电荷'} · v ⊥ B`, 18, 50, {
      size: 11,
      color: 'rgba(148, 163, 184, 0.85)',
    })
    label(ctx, d.sign === 'positive' ? '顺时针回旋' : '逆时针回旋', w - 18, 50, {
      align: 'right',
      size: 11,
      color,
    })
  })

  return (
    <DemoShell
      wrapRef={wrapRef}
      canvasRef={canvasRef}
      controls={
        <>
          <Range label="粒子速度 v" value={speed} display={`${speed.toFixed(0)} × 10⁶ m/s`} min={1} max={10} step={0.5} onChange={setSpeed} />
          <Range label="磁感应强度 B" value={field} display={`${field.toFixed(1)} T`} min={0.1} max={2} step={0.1} onChange={setField} />
          <Choice
            label="电荷正负"
            value={sign}
            onChange={setSign}
            options={[
              { value: 'positive', label: '正电荷 +' },
              { value: 'negative', label: '负电荷 −' },
            ]}
          />
        </>
      }
      readouts={[
        { label: '回旋半径 r', value: `${(radius * 100).toFixed(1)} cm`, color: '#4ade80' },
        { label: '洛伦兹力 F', value: `${(force / 1e-13).toFixed(2)} × 10⁻¹³ N`, color: '#f87171' },
        { label: '回旋周期 T', value: `${(period * 1e9).toFixed(1)} ns` },
        { label: '速度大小', value: `${speed.toFixed(0)} × 10⁶ m/s` },
        { label: '旋转方向', value: sign === 'positive' ? '顺时针' : '逆时针' },
      ]}
      note="带电粒子速度与磁场垂直时，洛伦兹力 F = qvB 始终与速度垂直，只改变速度方向、不改变速率，因此粒子做匀速圆周运动。半径 r = mv/(qB)，磁场越强半径越小；周期与速度无关，只由比荷和磁感应强度决定。"
    />
  )
}

/* 6. 变压器 */
export function TransformerDemo() {
  const [n1, setN1] = useState(300)
  const [n2, setN2] = useState(600)
  const [u1, setU1] = useState(12)
  const data = useRef({ n1, n2, u1 })

  useEffect(() => {
    data.current = { n1, n2, u1 }
  }, [n1, n2, u1])

  const LOAD = 100
  const u2 = (u1 * n2) / n1
  const i2 = u2 / LOAD
  const power = u2 * i2
  const i1 = power / u1
  const ratio = n2 / n1

  const { wrapRef, canvasRef } = useCanvas(440, ({ ctx, w, h, t }) => {
    background(ctx, w, h)
    const d = data.current
    const coreX = w * 0.44
    const top = 116
    const bot = 320
    const half = 74
    const bar = 24
    const u2now = (d.u1 * d.n2) / d.n1
    const loops1 = clamp(Math.round(d.n1 / 45), 3, 14)
    const loops2 = clamp(Math.round(d.n2 / 45), 3, 14)

    // 铁芯
    ctx.fillStyle = 'rgba(100, 116, 139, 0.45)'
    ctx.strokeStyle = 'rgba(148, 163, 184, 0.7)'
    ctx.lineWidth = 1
    ctx.fillRect(coreX - half - bar / 2, top, bar, bot - top)
    ctx.fillRect(coreX + half - bar / 2, top, bar, bot - top)
    ctx.fillRect(coreX - half - bar / 2, top, half * 2 + bar, bar)
    ctx.fillRect(coreX - half - bar / 2, bot - bar, half * 2 + bar, bar)
    ctx.strokeRect(coreX - half - bar / 2, top, bar, bot - top)
    ctx.strokeRect(coreX + half - bar / 2, top, bar, bot - top)
    ctx.strokeRect(coreX - half - bar / 2, top, half * 2 + bar, bar)
    ctx.strokeRect(coreX - half - bar / 2, bot - bar, half * 2 + bar, bar)
    label(ctx, '闭合铁芯', coreX, (top + bot) / 2 + 4, {
      size: 10,
      align: 'center',
      color: 'rgba(148, 163, 184, 0.55)',
    })

    // 原线圈
    const primX = coreX - half
    const spanTop = top + 42
    const spanBot = bot - 42
    ctx.strokeStyle = 'rgba(251, 191, 36, 0.95)'
    ctx.lineWidth = 3
    for (let i = 0; i < loops1; i++) {
      const y = spanTop + ((spanBot - spanTop) * i) / Math.max(1, loops1 - 1)
      ctx.beginPath()
      ctx.ellipse(primX, y, 21, 7, 0, 0, Math.PI * 2)
      ctx.stroke()
    }
    label(ctx, `N₁ = ${d.n1} 匝`, primX - 6, top - 8, { size: 11, align: 'center', color: '#fbbf24' })

    // 副线圈
    const secX = coreX + half
    ctx.strokeStyle = 'rgba(74, 222, 128, 0.95)'
    ctx.lineWidth = 3
    for (let i = 0; i < loops2; i++) {
      const y = spanTop + ((spanBot - spanTop) * i) / Math.max(1, loops2 - 1)
      ctx.beginPath()
      ctx.ellipse(secX, y, 21, 7, 0, 0, Math.PI * 2)
      ctx.stroke()
    }
    label(ctx, `N₂ = ${d.n2} 匝`, secX + 6, top - 8, { size: 11, align: 'center', color: '#4ade80' })

    // 原线圈引线与交流电源
    const srcX = primX - 96
    ctx.strokeStyle = 'rgba(148, 163, 184, 0.7)'
    ctx.lineWidth = 2
    ctx.beginPath()
    ctx.moveTo(primX - 16, spanTop)
    ctx.lineTo(srcX + 24, spanTop)
    ctx.lineTo(srcX + 24, top + 92)
    ctx.moveTo(primX - 16, spanBot)
    ctx.lineTo(srcX + 24, spanBot)
    ctx.lineTo(srcX + 24, bot - 88)
    ctx.stroke()
    ctx.strokeStyle = 'rgba(251, 191, 36, 0.9)'
    ctx.lineWidth = 2
    ctx.beginPath()
    ctx.arc(srcX + 24, (top + bot) / 2, 22, 0, Math.PI * 2)
    ctx.stroke()
    ctx.beginPath()
    for (let i = 0; i <= 30; i++) {
      const p = i / 30
      const x = srcX + 10 + p * 28
      const y = (top + bot) / 2 + Math.sin(p * Math.PI * 2 + t * 4) * 10
      if (i === 0) ctx.moveTo(x, y)
      else ctx.lineTo(x, y)
    }
    ctx.stroke()
    label(ctx, `U₁ = ${d.u1} V`, srcX + 24, top + 66, { size: 10, align: 'center', color: '#fbbf24' })
    label(ctx, '交流电源', srcX + 24, bot - 62, { size: 9, align: 'center', color: 'rgba(148, 163, 184, 0.8)' })

    // 副线圈与负载
    const loadX = secX + 104
    ctx.strokeStyle = 'rgba(148, 163, 184, 0.7)'
    ctx.lineWidth = 2
    ctx.beginPath()
    ctx.moveTo(secX + 16, spanTop)
    ctx.lineTo(loadX, spanTop)
    ctx.lineTo(loadX, top + 100)
    ctx.moveTo(secX + 16, spanBot)
    ctx.lineTo(loadX, spanBot)
    ctx.lineTo(loadX, bot - 100)
    ctx.stroke()
    ctx.strokeStyle = 'rgba(74, 222, 128, 0.9)'
    ctx.lineWidth = 2
    ctx.beginPath()
    ctx.roundRect(loadX - 14, (top + bot) / 2 - 26, 28, 52, 5)
    ctx.stroke()
    label(ctx, `${LOAD} Ω`, loadX + 22, (top + bot) / 2 + 4, { size: 10, color: '#4ade80' })
    label(ctx, `U₂ = ${u2now.toFixed(1)} V`, loadX, (top + bot) / 2 + 52, { size: 10, align: 'center', color: '#4ade80' })

    // 磁通箭头
    arrow(ctx, coreX - 40, top + bar / 2, coreX + 40, top + bar / 2, 'rgba(125, 211, 252, 0.85)', 1.8)
    arrow(ctx, coreX + 40, bot - bar / 2, coreX - 40, bot - bar / 2, 'rgba(125, 211, 252, 0.85)', 1.8)
    label(ctx, 'Φ', coreX + 2, top - 10, { size: 11, color: '#7dd3fc' })

    label(ctx, '变压器', 18, 28, { size: 14 })
    label(ctx, `变比 n = N₂/N₁ = ${(d.n2 / d.n1).toFixed(2)}`, 18, 50, {
      size: 11,
      color: 'rgba(148, 163, 184, 0.85)',
    })
    label(ctx, d.n2 > d.n1 ? '升压变压器' : d.n2 < d.n1 ? '降压变压器' : '等压（隔离）', w - 18, 28, {
      align: 'right',
      size: 12,
      color: '#4ade80',
    })
  })

  return (
    <DemoShell
      wrapRef={wrapRef}
      canvasRef={canvasRef}
      controls={
        <>
          <Range label="原线圈匝数 N₁" value={n1} unit=" 匝" min={100} max={600} step={50} onChange={setN1} />
          <Range label="副线圈匝数 N₂" value={n2} unit=" 匝" min={100} max={600} step={50} onChange={setN2} />
          <Range label="输入电压 U₁" value={u1} unit=" V" min={6} max={24} step={1} onChange={setU1} />
        </>
      }
      readouts={[
        { label: '输出电压 U₂', value: `${u2.toFixed(1)} V`, color: '#4ade80' },
        { label: '匝数比 N₁:N₂', value: `${n1} : ${n2}` },
        { label: '副线圈电流 I₂', value: `${i2.toFixed(2)} A` },
        { label: '原线圈电流 I₁', value: `${i1.toFixed(2)} A` },
        { label: '传输功率 P', value: `${power.toFixed(1)} W` },
      ]}
      note="原线圈中的交变电流在铁芯中产生交变磁通，副线圈因电磁感应产生感应电动势。理想变压器满足 U₁/U₂ = N₁/N₂，且输入功率等于输出功率，因此电流比与匝数比相反：升压的同时电流会减小。负载按 100 Ω 计算。"
    />
  )
}

/* 7. 电动机原理 */
export function MotorDemo() {
  const [current, setCurrent] = useState(2)
  const [field, setField] = useState(0.5)
  const [turns, setTurns] = useState(50)
  const [direction, setDirection] = useState('forward')
  const data = useRef({ current, field, turns, direction })
  const spin = useRef(0)

  useEffect(() => {
    data.current = { current, field, turns, direction }
  }, [current, field, turns, direction])

  const AREA = 0.02
  const torque = turns * field * current * AREA
  const dirSign = direction === 'forward' ? 1 : -1
  const rpm = Math.min(3600, Math.round(torque * 420 + 40))
  const omega = (rpm * 2 * Math.PI) / 60
  const mech = torque * omega

  const { wrapRef, canvasRef } = useCanvas(440, ({ ctx, w, h, dt }) => {
    background(ctx, w, h)
    const d = data.current
    const sign = d.direction === 'forward' ? 1 : -1
    const tq = d.turns * d.field * d.current * AREA
    const n = Math.min(3600, Math.round(tq * 420 + 40))
    spin.current += dt * clamp(n / 240, 0.5, 14) * sign
    const ang = spin.current

    const cx = w * 0.52
    const cy = h * 0.5
    const leftX = 58
    const rightX = w - 58

    // 磁极
    ctx.fillStyle = 'rgba(248, 113, 113, 0.8)'
    ctx.beginPath()
    ctx.roundRect(leftX, cy - 66, 44, 132, 6)
    ctx.fill()
    ctx.fillStyle = 'rgba(56, 189, 248, 0.8)'
    ctx.beginPath()
    ctx.roundRect(rightX - 44, cy - 66, 44, 132, 6)
    ctx.fill()
    label(ctx, 'N', leftX + 22, cy + 6, { size: 20, align: 'center', color: '#0b1220', weight: 800 })
    label(ctx, 'S', rightX - 22, cy + 6, { size: 20, align: 'center', color: '#0b1220', weight: 800 })

    // 磁场线
    ctx.setLineDash([5, 6])
    ctx.strokeStyle = 'rgba(226, 232, 240, 0.28)'
    ctx.lineWidth = 1.4
    for (let i = -2; i <= 2; i++) {
      const y = cy + i * 34
      ctx.beginPath()
      ctx.moveTo(leftX + 50, y)
      ctx.lineTo(rightX - 50, y)
      ctx.stroke()
    }
    ctx.setLineDash([])
    arrow(ctx, cx + 40, cy - 88, cx + 86, cy - 88, 'rgba(226, 232, 240, 0.55)', 1.6)
    label(ctx, 'B', cx + 90, cy - 84, { size: 11, color: 'rgba(226, 232, 240, 0.7)' })

    // 线圈（旋转）
    ctx.save()
    ctx.translate(cx, cy)
    ctx.rotate(ang)
    ctx.fillStyle = 'rgba(251, 191, 36, 0.12)'
    ctx.strokeStyle = 'rgba(251, 191, 36, 0.95)'
    ctx.lineWidth = 5
    ctx.beginPath()
    ctx.roundRect(-62, -36, 124, 72, 8)
    ctx.fill()
    ctx.stroke()
    ctx.strokeStyle = 'rgba(251, 146, 60, 0.95)'
    ctx.lineWidth = 3
    ctx.beginPath()
    ctx.moveTo(-44, -36)
    ctx.lineTo(44, -36)
    ctx.moveTo(-44, 36)
    ctx.lineTo(44, 36)
    ctx.stroke()
    arrow(ctx, -10, -36, 16, -36, 'rgba(248, 113, 113, 0.95)', 2)
    arrow(ctx, 10, 36, -16, 36, 'rgba(248, 113, 113, 0.95)', 2)
    ctx.restore()
    label(ctx, d.direction === 'forward' ? '电流方向：正向' : '电流方向：反向', cx, cy - 96, {
      size: 10,
      align: 'center',
      color: 'rgba(248, 113, 113, 0.9)',
    })

    // 转轴与换向器
    ctx.fillStyle = 'rgba(148, 163, 184, 0.85)'
    ctx.beginPath()
    ctx.arc(cx, cy, 7, 0, Math.PI * 2)
    ctx.fill()
    ctx.strokeStyle = 'rgba(148, 163, 184, 0.7)'
    ctx.lineWidth = 3
    ctx.beginPath()
    ctx.moveTo(cx, cy + 36)
    ctx.lineTo(cx, cy + 112)
    ctx.stroke()
    ctx.strokeStyle = 'rgba(251, 191, 36, 0.9)'
    ctx.lineWidth = 2.5
    ctx.beginPath()
    ctx.arc(cx, cy + 124, 16, 0, Math.PI, false)
    ctx.stroke()
    ctx.beginPath()
    ctx.arc(cx, cy + 124, 16, Math.PI, Math.PI * 2, false)
    ctx.stroke()
    ctx.fillStyle = 'rgba(226, 232, 240, 0.9)'
    ctx.fillRect(cx - 32, cy + 118, 12, 12)
    ctx.fillRect(cx + 20, cy + 118, 12, 12)
    label(ctx, '换向器', cx + 40, cy + 146, { size: 9, color: 'rgba(148, 163, 184, 0.8)' })

    // 力矩弧线
    ctx.strokeStyle = 'rgba(74, 222, 128, 0.9)'
    ctx.lineWidth = 2
    ctx.beginPath()
    ctx.arc(cx, cy, 82, -0.9, 0.2)
    ctx.stroke()
    ctx.beginPath()
    ctx.arc(cx, cy, 82, Math.PI - 0.9, Math.PI + 0.2)
    ctx.stroke()
    ctx.fillStyle = '#4ade80'
    ctx.beginPath()
    ctx.arc(cx + 82 * Math.cos(0.2), cy + 82 * Math.sin(0.2), 3.5, 0, Math.PI * 2)
    ctx.fill()
    label(ctx, 'M', cx + 86, cy + 6, { size: 12, color: '#4ade80' })

    label(ctx, '电动机原理', 18, 28, { size: 14 })
    label(ctx, `安培力矩 M = NBIS = ${tq.toFixed(2)} N·m`, 18, 50, {
      size: 11,
      color: 'rgba(148, 163, 184, 0.85)',
    })
    label(ctx, `${sign > 0 ? '正转' : '反转'} · ${n} r/min`, w - 18, 28, {
      align: 'right',
      size: 12,
      color: '#4ade80',
    })
  })

  return (
    <DemoShell
      wrapRef={wrapRef}
      canvasRef={canvasRef}
      controls={
        <>
          <Range label="电流 I" value={current} display={`${current.toFixed(1)} A`} min={0.5} max={5} step={0.5} onChange={setCurrent} />
          <Range label="磁感应强度 B" value={field} display={`${field.toFixed(1)} T`} min={0.1} max={1} step={0.1} onChange={setField} />
          <Range label="线圈匝数 N" value={turns} unit=" 匝" min={10} max={100} step={10} onChange={setTurns} />
          <Choice
            label="电流方向"
            value={direction}
            onChange={setDirection}
            options={[
              { value: 'forward', label: '正向' },
              { value: 'reverse', label: '反向' },
            ]}
          />
        </>
      }
      readouts={[
        { label: '安培力矩 M', value: `${torque.toFixed(2)} N·m`, color: '#fbbf24' },
        { label: '转速 n', value: `${rpm} r/min`, color: '#4ade80' },
        { label: '机械功率 P', value: `${mech.toFixed(0)} W` },
        { label: '线圈匝数', value: `${turns} 匝` },
        { label: '旋转方向', value: direction === 'forward' ? '正向' : '反向' },
      ]}
      note="通电线圈在磁场中受到安培力，两侧受力方向相反形成一个力偶，使线圈绕轴转动，力矩 M = NBIS。换向器每半圈改变一次电流方向，保证线圈持续同向旋转。电流越大、磁场越强、匝数越多，力矩和转速越高。"
    />
  )
}

/* 8. 串并联电路 */
export function SeriesParallelDemo() {
  const [mode, setMode] = useState('series')
  const [r1, setR1] = useState(10)
  const [r2, setR2] = useState(20)
  const [voltage, setVoltage] = useState(12)
  const data = useRef({ mode, r1, r2, voltage })

  useEffect(() => {
    data.current = { mode, r1, r2, voltage }
  }, [mode, r1, r2, voltage])

  const seriesR = r1 + r2
  const parallelR = (r1 * r2) / (r1 + r2)
  const totalR = mode === 'series' ? seriesR : parallelR
  const totalI = voltage / totalR
  const u1 = mode === 'series' ? (totalI * r1) : voltage
  const u2 = mode === 'series' ? (totalI * r2) : voltage
  const totalP = voltage * totalI

  const { wrapRef, canvasRef } = useCanvas(440, ({ ctx, w, h, t }) => {
    background(ctx, w, h)
    const d = data.current
    const isSeries = d.mode === 'series'
    const rt = isSeries ? d.r1 + d.r2 : (d.r1 * d.r2) / (d.r1 + d.r2)
    const it = d.voltage / rt

    const xL = 74
    const xR = w - 74
    const yT = 152
    const yB = 336
    const midY = (yT + yB) / 2

    // 电池
    ctx.strokeStyle = 'rgba(148, 163, 184, 0.75)'
    ctx.lineWidth = 3
    ctx.beginPath()
    ctx.moveTo(xL, yT)
    ctx.lineTo(xL, midY - 18)
    ctx.moveTo(xL, midY + 18)
    ctx.lineTo(xL, yB)
    ctx.stroke()
    ctx.strokeStyle = 'rgba(74, 222, 128, 0.95)'
    ctx.lineWidth = 3
    ctx.beginPath()
    ctx.moveTo(xL - 15, midY - 18)
    ctx.lineTo(xL + 15, midY - 18)
    ctx.moveTo(xL - 8, midY - 8)
    ctx.lineTo(xL + 8, midY - 8)
    ctx.moveTo(xL - 15, midY + 8)
    ctx.lineTo(xL + 15, midY + 8)
    ctx.moveTo(xL - 8, midY + 18)
    ctx.lineTo(xL + 8, midY + 18)
    ctx.stroke()
    label(ctx, '+', xL - 26, midY - 16, { size: 11, color: '#4ade80' })
    label(ctx, '−', xL - 26, midY + 20, { size: 12, color: '#38bdf8' })
    label(ctx, `${d.voltage} V`, xL + 24, midY + 5, { size: 11, color: '#4ade80' })

    function drawResistor(x, y, val, name, color) {
      ctx.fillStyle = 'rgba(15, 23, 42, 0.92)'
      ctx.strokeStyle = color
      ctx.lineWidth = 2
      ctx.beginPath()
      ctx.roundRect(x, y - 14, 92, 28, 5)
      ctx.fill()
      ctx.stroke()
      ctx.strokeStyle = color
      for (let i = 0; i < 4; i++) {
        ctx.beginPath()
        ctx.moveTo(x + 14 + i * 18, y - 8)
        ctx.lineTo(x + 22 + i * 18, y + 8)
        ctx.stroke()
      }
      label(ctx, `${name} = ${val} Ω`, x + 46, y - 24, { size: 10, align: 'center', color })
    }

    ctx.strokeStyle = 'rgba(148, 163, 184, 0.75)'
    ctx.lineWidth = 3

    if (isSeries) {
      ctx.beginPath()
      ctx.moveTo(xL, yT)
      ctx.lineTo(xR, yT)
      ctx.lineTo(xR, yB)
      ctx.lineTo(xL, yB)
      ctx.stroke()
      drawResistor(w * 0.3 - 46, yT, d.r1, 'R₁', 'rgba(251, 191, 36, 0.95)')
      drawResistor(w * 0.63 - 46, yT, d.r2, 'R₂', 'rgba(125, 211, 252, 0.95)')
      label(ctx, `U₁ = ${(it * d.r1).toFixed(2)} V`, w * 0.3, yT + 46, {
        size: 10,
        align: 'center',
        color: '#fbbf24',
      })
      label(ctx, `U₂ = ${(it * d.r2).toFixed(2)} V`, w * 0.63, yT + 46, {
        size: 10,
        align: 'center',
        color: '#7dd3fc',
      })
      // 电流小点
      for (let i = 0; i < 9; i++) {
        const p = (t * 0.22 + i / 9) % 1
        let px
        let py
        if (p < 0.45) {
          px = xL + (xR - xL) * (p / 0.45)
          py = yT
        } else if (p < 0.5) {
          px = xR
          py = yT + (yB - yT) * ((p - 0.45) / 0.05)
        } else if (p < 0.95) {
          px = xR - (xR - xL) * ((p - 0.5) / 0.45)
          py = yB
        } else {
          px = xL
          py = yB - (yB - yT) * ((p - 0.95) / 0.05)
        }
        ctx.fillStyle = 'rgba(74, 222, 128, 0.9)'
        ctx.beginPath()
        ctx.arc(px, py, 2.8, 0, Math.PI * 2)
        ctx.fill()
      }
    } else {
      const nSplit = w * 0.3
      const nJoin = w * 0.78
      const yA = 196
      const yBp = 292
      ctx.beginPath()
      ctx.moveTo(xL, yT)
      ctx.lineTo(nSplit, yT)
      ctx.moveTo(xL, yB)
      ctx.lineTo(nSplit, yB)
      ctx.moveTo(nSplit, yT)
      ctx.lineTo(nSplit, yB)
      ctx.moveTo(nSplit, yA)
      ctx.lineTo(nJoin, yA)
      ctx.moveTo(nSplit, yBp)
      ctx.lineTo(nJoin, yBp)
      ctx.moveTo(nJoin, yA)
      ctx.lineTo(nJoin, yBp)
      ctx.moveTo(nJoin, yBp)
      ctx.lineTo(nJoin, yB)
      ctx.lineTo(nSplit, yB)
      ctx.stroke()
      drawResistor((nSplit + nJoin) / 2 - 46, yA, d.r1, 'R₁', 'rgba(251, 191, 36, 0.95)')
      drawResistor((nSplit + nJoin) / 2 - 46, yBp, d.r2, 'R₂', 'rgba(125, 211, 252, 0.95)')
      label(ctx, `I₁ = ${(d.voltage / d.r1).toFixed(2)} A`, (nSplit + nJoin) / 2, yA + 36, {
        size: 9,
        align: 'center',
        color: '#fbbf24',
      })
      label(ctx, `I₂ = ${(d.voltage / d.r2).toFixed(2)} A`, (nSplit + nJoin) / 2, yBp + 44, {
        size: 9,
        align: 'center',
        color: '#7dd3fc',
      })
      ctx.fillStyle = 'rgba(226, 232, 240, 0.9)'
      ctx.beginPath()
      ctx.arc(nSplit, yT, 3.5, 0, Math.PI * 2)
      ctx.arc(nSplit, yB, 3.5, 0, Math.PI * 2)
      ctx.fill()
      // 两支路电流小点
      const dots1 = 4
      const dots2 = 4
      for (let i = 0; i < dots1; i++) {
        const p = (t * 0.3 * (12 / d.r1) + i / dots1) % 1
        const px = nSplit + (nJoin - nSplit) * p
        ctx.fillStyle = 'rgba(251, 191, 36, 0.9)'
        ctx.beginPath()
        ctx.arc(px, yA, 2.6, 0, Math.PI * 2)
        ctx.fill()
      }
      for (let i = 0; i < dots2; i++) {
        const p = (t * 0.3 * (12 / d.r2) + i / dots2) % 1
        const px = nSplit + (nJoin - nSplit) * p
        ctx.fillStyle = 'rgba(125, 211, 252, 0.9)'
        ctx.beginPath()
        ctx.arc(px, yBp, 2.6, 0, Math.PI * 2)
        ctx.fill()
      }
    }

    label(ctx, isSeries ? '串联电路' : '并联电路', 18, 28, { size: 14 })
    label(ctx, `电源 ${d.voltage} V · R₁ ${d.r1} Ω · R₂ ${d.r2} Ω`, 18, 50, {
      size: 11,
      color: 'rgba(148, 163, 184, 0.85)',
    })
    label(ctx, `总电流 ${it.toFixed(2)} A`, w - 18, 28, {
      align: 'right',
      size: 12,
      color: '#4ade80',
    })
    label(ctx, isSeries ? 'I 处处相等，U 按电阻分配' : '各支路电压相等，I 按电阻反比分配', w / 2, h - 22, {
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
          <Choice
            label="连接方式"
            value={mode}
            onChange={setMode}
            options={[
              { value: 'series', label: '串联' },
              { value: 'parallel', label: '并联' },
            ]}
          />
          <Range label="电阻 R₁" value={r1} unit=" Ω" min={2} max={20} step={1} onChange={setR1} />
          <Range label="电阻 R₂" value={r2} unit=" Ω" min={2} max={20} step={1} onChange={setR2} />
          <Range label="电源电压 U" value={voltage} unit=" V" min={3} max={24} step={1} onChange={setVoltage} />
        </>
      }
      readouts={[
        { label: '总电阻 R', value: `${totalR.toFixed(2)} Ω`, color: '#fbbf24' },
        { label: '总电流 I', value: `${totalI.toFixed(2)} A`, color: '#4ade80' },
        { label: 'R₁ 两端电压', value: `${u1.toFixed(2)} V` },
        { label: 'R₂ 两端电压', value: `${u2.toFixed(2)} V` },
        { label: '总功率 P', value: `${totalP.toFixed(1)} W` },
      ]}
      note="串联电路只有一条路径，电流处处相等，总电阻等于各电阻之和，电压按电阻大小分配；并联电路各支路电压相同，总电流等于各支路电流之和，等效电阻的倒数等于各支路倒数之和。并联的总电阻小于任何一个支路电阻。"
    />
  )
}

/* 9. 电功率与焦耳定律 */
export function JouleDemo() {
  const [voltage, setVoltage] = useState(12)
  const [resist, setResist] = useState(10)
  const [heatTime, setHeatTime] = useState(120)
  const data = useRef({ voltage, resist, heatTime })

  useEffect(() => {
    data.current = { voltage, resist, heatTime }
  }, [voltage, resist, heatTime])

  const current = voltage / resist
  const power = (voltage * voltage) / resist
  const heat = power * heatTime
  const deltaT = heat / (0.5 * 4200)
  const glow = clamp(power / 300, 0.05, 1)

  const { wrapRef, canvasRef } = useCanvas(440, ({ ctx, w, h, t }) => {
    background(ctx, w, h)
    const d = data.current
    const p = (d.voltage * d.voltage) / d.resist
    const g = clamp(p / 300, 0.04, 1)
    const cx = Math.min(210, w * 0.32)
    const top = 116
    const bw = 148
    const bh = 208
    const bot = top + bh
    const waterH = bh * 0.72

    // 烧杯与水
    ctx.fillStyle = 'rgba(56, 189, 248, 0.14)'
    ctx.fillRect(cx - bw / 2, bot - waterH, bw, waterH)
    ctx.strokeStyle = 'rgba(148, 163, 184, 0.8)'
    ctx.lineWidth = 3
    ctx.beginPath()
    ctx.moveTo(cx - bw / 2, top)
    ctx.lineTo(cx - bw / 2, bot)
    ctx.lineTo(cx + bw / 2, bot)
    ctx.lineTo(cx + bw / 2, top)
    ctx.stroke()
    label(ctx, '水 0.5 kg', cx, top - 12, { size: 11, align: 'center' })

    // 加热电阻
    const coilY = bot - 50
    ctx.fillStyle = `rgba(251, 146, 60, ${g * 0.32})`
    ctx.beginPath()
    ctx.ellipse(cx, coilY, 54, 26, 0, 0, Math.PI * 2)
    ctx.fill()
    ctx.strokeStyle = `rgba(248, 113, 113, ${0.6 + g * 0.4})`
    ctx.lineWidth = 5
    ctx.beginPath()
    for (let i = 0; i <= 10; i++) {
      const x = cx - 42 + i * 8.4
      const y = coilY + (i % 2 === 0 ? -10 : 10)
      if (i === 0) ctx.moveTo(x, y)
      else ctx.lineTo(x, y)
    }
    ctx.stroke()
    label(ctx, `R = ${d.resist} Ω`, cx, bot + 24, {
      size: 11,
      align: 'center',
      color: 'rgba(248, 113, 113, 0.95)',
    })

    // 气泡与热浪
    const bubbles = Math.round(3 + g * 16)
    for (let i = 0; i < bubbles; i++) {
      const speed = 18 + g * 90
      const by = bot - 12 - ((t * speed + i * 27) % (waterH - 26))
      const bx = cx - 50 + ((i * 37) % 100) + Math.sin(t * 2 + i) * 3
      ctx.fillStyle = 'rgba(226, 232, 240, 0.45)'
      ctx.beginPath()
      ctx.arc(bx, by, 1.6 + (i % 3) * 0.7, 0, Math.PI * 2)
      ctx.fill()
    }
    if (g > 0.2) {
      for (let i = 0; i < 3; i++) {
        const yy = top - 18 - ((t * 22 + i * 18) % 40)
        ctx.strokeStyle = `rgba(251, 146, 60, ${0.35 * g})`
        ctx.lineWidth = 2
        ctx.beginPath()
        ctx.moveTo(cx - 20 + i * 20, yy)
        ctx.quadraticCurveTo(cx - 14 + i * 20, yy - 8, cx - 20 + i * 20, yy - 16)
        ctx.stroke()
      }
    }

    // 温度计
    const tx = cx + bw / 2 + 30
    ctx.strokeStyle = 'rgba(148, 163, 184, 0.6)'
    ctx.lineWidth = 2
    ctx.beginPath()
    ctx.roundRect(tx, top, 15, bh, 7)
    ctx.stroke()
    const lvl = clamp(deltaT / 50, 0.015, 1)
    ctx.fillStyle = 'rgba(248, 113, 113, 0.9)'
    ctx.fillRect(tx + 4, bot - 6 - lvl * (bh - 12), 7, lvl * (bh - 12))
    label(ctx, `温升`, tx + 22, top + 20, { size: 10, color: 'rgba(148, 163, 184, 0.85)' })
    label(ctx, `+${deltaT < 0.01 ? `${(deltaT * 1000).toFixed(0)} mK` : `${deltaT.toFixed(1)} ℃`}`, tx + 22, top + 40, {
      size: 10,
      color: '#f87171',
    })

    // 功率与热量柱
    const gx = Math.max(cx + 150, w * 0.54)
    const barW = Math.max(90, w - gx - 60)
    const rows = [
      { name: '电功率 P', value: p, max: 300, unit: 'W', color: 'rgba(251, 191, 36, 0.9)' },
      { name: '产生热量 Q', value: (p * d.heatTime) / 1000, max: 90, unit: 'kJ', color: 'rgba(248, 113, 113, 0.9)' },
    ]
    rows.forEach((row, i) => {
      const yy = 104 + i * 96
      label(ctx, `${row.name}  ${row.value.toFixed(row.value >= 100 ? 0 : 1)} ${row.unit}`, gx, yy, {
        size: 11,
      })
      ctx.fillStyle = 'rgba(15, 23, 42, 0.8)'
      ctx.fillRect(gx, yy + 14, barW, 20)
      ctx.fillStyle = row.color
      ctx.fillRect(gx, yy + 14, (barW * clamp(row.value / row.max, 0, 1)), 20)
      ctx.strokeStyle = 'rgba(148, 163, 184, 0.25)'
      ctx.lineWidth = 1
      ctx.strokeRect(gx, yy + 14, barW, 20)
    })

    // 公式示意
    label(ctx, `I = U/R = ${(d.voltage / d.resist).toFixed(2)} A`, gx, 300, {
      size: 11,
      color: 'rgba(148, 163, 184, 0.9)',
    })
    label(ctx, `P = I²R = ${p.toFixed(1)} W`, gx, 322, { size: 11, color: '#fbbf24' })
    label(ctx, `Q = I²Rt = ${(p * d.heatTime / 1000).toFixed(1)} kJ`, gx, 344, { size: 11, color: '#f87171' })

    label(ctx, '电功率与焦耳定律', 18, 28, { size: 14 })
    label(ctx, `电压 ${d.voltage} V · 电阻 ${d.resist} Ω · 通电 ${d.heatTime} s`, 18, 50, {
      size: 11,
      color: 'rgba(148, 163, 184, 0.85)',
    })
    label(ctx, p > 100 ? '发热明显，注意散热' : '发热较微弱', w - 18, 28, {
      align: 'right',
      size: 11,
      color: p > 100 ? '#f87171' : 'rgba(148, 163, 184, 0.8)',
    })
  })

  return (
    <DemoShell
      wrapRef={wrapRef}
      canvasRef={canvasRef}
      controls={
        <>
          <Range label="电压 U" value={voltage} unit=" V" min={3} max={24} step={1} onChange={setVoltage} />
          <Range label="电阻 R" value={resist} unit=" Ω" min={2} max={50} step={1} onChange={setResist} />
          <Range label="通电时间 t" value={heatTime} unit=" s" min={10} max={300} step={10} onChange={setHeatTime} />
        </>
      }
      readouts={[
        { label: '电流 I', value: `${current.toFixed(2)} A` },
        { label: '电功率 P', value: `${power.toFixed(1)} W`, color: '#fbbf24' },
        { label: '产生热量 Q', value: heat >= 1000 ? `${(heat / 1000).toFixed(1)} kJ` : `${heat.toFixed(0)} J`, color: '#f87171' },
        { label: '水温升高 ΔT', value: deltaT < 0.01 ? `${(deltaT * 1000).toFixed(0)} mK` : `${deltaT.toFixed(2)} ℃` },
        { label: '电阻 R', value: `${resist} Ω` },
      ]}
      note="电功率 P = UI = I²R = U²/R。电流通过电阻时，电能转化为内能，产生的热量由焦耳定律 Q = I²Rt 决定。电压越高、电阻越小、通电时间越长，发热越多；电炉、电热水器利用这一效应，而输电线路则要尽量减小电阻以减少损耗。"
    />
  )
}

/* 10. 齿轮传动 */
function drawGear(ctx, cx, cy, r, teeth, angle, color) {
  const tw = (Math.PI * 2) / teeth
  ctx.strokeStyle = color
  ctx.lineWidth = Math.max(3, r * tw * 0.5)
  ctx.lineCap = 'butt'
  for (let i = 0; i < teeth; i++) {
    const a = angle + i * tw
    ctx.beginPath()
    ctx.moveTo(cx + Math.cos(a) * r * 0.9, cy + Math.sin(a) * r * 0.9)
    ctx.lineTo(cx + Math.cos(a) * r * 1.1, cy + Math.sin(a) * r * 1.1)
    ctx.stroke()
  }
  ctx.lineCap = 'round'
  ctx.fillStyle = 'rgba(56, 189, 248, 0.1)'
  ctx.beginPath()
  ctx.arc(cx, cy, r * 0.9, 0, Math.PI * 2)
  ctx.fill()
  ctx.strokeStyle = color
  ctx.lineWidth = 3
  ctx.beginPath()
  ctx.arc(cx, cy, r * 0.9, 0, Math.PI * 2)
  ctx.stroke()

  ctx.lineWidth = 2.5
  for (let i = 0; i < 5; i++) {
    const a = angle + (i * Math.PI * 2) / 5
    ctx.beginPath()
    ctx.moveTo(cx + Math.cos(a) * r * 0.2, cy + Math.sin(a) * r * 0.2)
    ctx.lineTo(cx + Math.cos(a) * r * 0.82, cy + Math.sin(a) * r * 0.82)
    ctx.stroke()
  }
  ctx.fillStyle = color
  ctx.beginPath()
  ctx.arc(cx, cy, r * 0.17, 0, Math.PI * 2)
  ctx.fill()
  ctx.fillStyle = '#0b1220'
  ctx.beginPath()
  ctx.arc(cx, cy, r * 0.07, 0, Math.PI * 2)
  ctx.fill()
}

export function GearDemo() {
  const [teeth1, setTeeth1] = useState(20)
  const [teeth2, setTeeth2] = useState(40)
  const [rpm1, setRpm1] = useState(60)
  const data = useRef({ teeth1, teeth2, rpm1 })
  const spin = useRef(0)

  useEffect(() => {
    data.current = { teeth1, teeth2, rpm1 }
  }, [teeth1, teeth2, rpm1])

  const ratio = teeth2 / teeth1
  const rpm2 = (rpm1 * teeth1) / teeth2

  const { wrapRef, canvasRef } = useCanvas(440, ({ ctx, w, h, dt }) => {
    background(ctx, w, h)
    const d = data.current
    const m = Math.min(7, (2 * (w - 190)) / (d.teeth1 + d.teeth2))
    const r1 = (m * d.teeth1) / 2
    const r2 = (m * d.teeth2) / 2
    const cy = h * 0.55
    const contact = w * 0.5
    const cx1 = contact - r1
    const cx2 = contact + r2

    const omega1 = (d.rpm1 * 2 * Math.PI) / 60
    spin.current += dt * omega1 * 0.16
    const a1 = spin.current
    const a2 = -a1 * (d.teeth1 / d.teeth2) + Math.PI / d.teeth2

    drawGear(ctx, cx1, cy, r1, d.teeth1, a1, 'rgba(251, 191, 36, 0.95)')
    drawGear(ctx, cx2, cy, r2, d.teeth2, a2, 'rgba(56, 189, 248, 0.95)')

    // 啮合点
    ctx.fillStyle = 'rgba(74, 222, 128, 0.95)'
    ctx.beginPath()
    ctx.arc(contact, cy, 4.5, 0, Math.PI * 2)
    ctx.fill()
    label(ctx, '啮合点', contact, cy + 70, {
      size: 9,
      align: 'center',
      color: 'rgba(74, 222, 128, 0.85)',
    })

    label(ctx, `z₁ = ${d.teeth1}`, cx1, cy + 6, { size: 14, align: 'center', color: '#e2e8f0', weight: 800 })
    label(ctx, `z₂ = ${d.teeth2}`, cx2, cy + 6, { size: 14, align: 'center', color: '#e2e8f0', weight: 800 })
    label(ctx, `主动轮 ${d.rpm1} r/min`, cx1, cy - r1 - 18, {
      size: 10,
      align: 'center',
      color: '#fbbf24',
    })
    label(ctx, `从动轮 ${((d.rpm1 * d.teeth1) / d.teeth2).toFixed(0)} r/min`, cx2, cy - r2 - 18, {
      size: 10,
      align: 'center',
      color: '#38bdf8',
    })

    // 转向箭头
    ctx.strokeStyle = 'rgba(251, 191, 36, 0.8)'
    ctx.lineWidth = 2
    ctx.beginPath()
    ctx.arc(cx1, cy, Math.max(18, r1 * 0.45), -0.5, 0.9)
    ctx.stroke()
    arrow(
      ctx,
      cx1 + Math.max(18, r1 * 0.45) * Math.cos(0.9),
      cy + Math.max(18, r1 * 0.45) * Math.sin(0.9),
      cx1 + Math.max(18, r1 * 0.45) * Math.cos(1.05),
      cy + Math.max(18, r1 * 0.45) * Math.sin(1.05),
      'rgba(251, 191, 36, 0.9)',
      2,
    )
    ctx.strokeStyle = 'rgba(56, 189, 248, 0.8)'
    ctx.beginPath()
    ctx.arc(cx2, cy, Math.max(18, r2 * 0.45), Math.PI - 0.9, Math.PI + 0.5)
    ctx.stroke()
    arrow(
      ctx,
      cx2 + Math.max(18, r2 * 0.45) * Math.cos(Math.PI + 0.5),
      cy + Math.max(18, r2 * 0.45) * Math.sin(Math.PI + 0.5),
      cx2 + Math.max(18, r2 * 0.45) * Math.cos(Math.PI + 0.65),
      cy + Math.max(18, r2 * 0.45) * Math.sin(Math.PI + 0.65),
      'rgba(56, 189, 248, 0.9)',
      2,
    )

    label(ctx, '齿轮传动', 18, 28, { size: 14 })
    label(ctx, `传动比 i = z₂/z₁ = ${(d.teeth2 / d.teeth1).toFixed(2)}`, 18, 50, {
      size: 11,
      color: 'rgba(148, 163, 184, 0.85)',
    })
    label(ctx, '两轮转动方向相反', w - 18, 28, {
      align: 'right',
      size: 11,
      color: 'rgba(148, 163, 184, 0.85)',
    })
    label(ctx, '齿数越多，转得越慢', w / 2, h - 24, {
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
          <Range label="主动轮齿数 z₁" value={teeth1} unit=" 齿" min={8} max={40} step={1} onChange={setTeeth1} />
          <Range label="从动轮齿数 z₂" value={teeth2} unit=" 齿" min={8} max={40} step={1} onChange={setTeeth2} />
          <Range label="主动轮转速 n₁" value={rpm1} unit=" r/min" min={10} max={200} step={5} onChange={setRpm1} />
        </>
      }
      readouts={[
        { label: '传动比 i', value: `${ratio.toFixed(2)}`, color: '#fbbf24' },
        { label: '从动轮转速 n₂', value: `${rpm2.toFixed(1)} r/min`, color: '#38bdf8' },
        { label: '主动轮转速 n₁', value: `${rpm1} r/min` },
        { label: '从动轮转向', value: '与主动轮相反' },
        { label: '齿数比 z₁:z₂', value: `${teeth1} : ${teeth2}` },
      ]}
      note="两齿轮啮合时，单位时间内通过的齿数相同，因此转速与齿数成反比：n₁z₁ = n₂z₂。从动轮齿数越多，转速越慢、扭矩越大，这种组合叫减速传动；反之则为增速传动。啮合的两轮转向始终相反。"
    />
  )
}

