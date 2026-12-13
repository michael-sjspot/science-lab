import { useEffect, useRef, useState } from 'react'
import { background, label, arrow, DemoShell, Range, Choice, clamp } from './shared.jsx'
import { useCanvas, useTicker } from './shared.jsx'

/* 1. 自由落体 */
export function FreeFallDemo() {
  const [height, setHeight] = useState(45)
  const [g, setG] = useState(9.8)
  const [running, setRunning] = useState(false)
  const data = useRef({ height, g })
  const anim = useRef({ t: 0, running: false })

  useEffect(() => {
    data.current = { height, g }
    anim.current = { t: 0, running: false }
    setRunning(false)
  }, [height, g])

  const time = Math.sqrt((2 * height) / g)
  const speed = g * time
  useTicker(running)

  const { wrapRef, canvasRef } = useCanvas(440, ({ ctx, w, h, dt }) => {
    background(ctx, w, h)
    const d = data.current
    const a = anim.current
    if (a.running) {
      a.t += dt
      if (0.5 * d.g * a.t * a.t >= d.height) {
        a.t = Math.sqrt((2 * d.height) / d.g)
        a.running = false
        setRunning(false)
      }
    }
    const fall = Math.min(d.height, 0.5 * d.g * a.t * a.t)
    const top = 70
    const ground = h - 46
    const y = top + (fall / d.height) * (ground - top)
    const x = w * 0.5

    ctx.strokeStyle = 'rgba(148, 163, 184, 0.55)'
    ctx.lineWidth = 2
    ctx.beginPath()
    ctx.moveTo(x - 46, top)
    ctx.lineTo(x - 46, ground)
    ctx.stroke()
    for (let i = 0; i <= 10; i++) {
      const yy = top + ((ground - top) * i) / 10
      ctx.beginPath()
      ctx.moveTo(x - 54, yy)
      ctx.lineTo(x - 40, yy)
      ctx.stroke()
      label(ctx, `${(d.height * (1 - i / 10)).toFixed(0)}m`, x - 62, yy + 4, {
        color: 'rgba(148, 163, 184, 0.7)',
        size: 10,
        align: 'right',
      })
    }
    ctx.fillStyle = 'rgba(56, 189, 248, 0.16)'
    ctx.fillRect(x - 70, top, 140, ground - top)

    const trail = []
    for (let i = 0; i < 8; i++) {
      const tt = Math.max(0, a.t - i * 0.07)
      trail.push({ y: top + (Math.min(d.height, 0.5 * d.g * tt * tt) / d.height) * (ground - top), alpha: 0.32 - i * 0.035 })
    }
    for (const p of trail) {
      ctx.fillStyle = `rgba(56, 189, 248, ${Math.max(0, p.alpha)})`
      ctx.beginPath()
      ctx.arc(x, p.y, 5, 0, Math.PI * 2)
      ctx.fill()
    }

    ctx.fillStyle = g < 5 ? 'rgba(226, 232, 240, 0.95)' : 'rgba(251, 191, 36, 0.95)'
    ctx.beginPath()
    ctx.arc(x, y, 15, 0, Math.PI * 2)
    ctx.fill()
    ctx.strokeStyle = 'rgba(254, 243, 199, 0.9)'
    ctx.lineWidth = 2
    ctx.stroke()

    arrow(ctx, x + 30, y, x + 30, y + 34, 'rgba(248, 113, 113, 0.9)')
    label(ctx, 'G', x + 38, y + 38, { color: 'rgba(248, 113, 113, 0.95)', size: 12 })

    label(ctx, `已下落 ${fall.toFixed(1)} m`, 20, 30, { size: 14 })
    label(ctx, `g = ${d.g.toFixed(1)} m/s²`, 20, 52, { color: 'rgba(148, 163, 184, 0.85)', size: 12 })
    label(ctx, running ? '正在下落…' : a.t > 0 && fall >= d.height ? '已落地' : '点击「释放小球」', w - 18, 30, {
      align: 'right',
      color: a.t > 0 && fall >= d.height ? '#4ade80' : '#fbbf24',
      size: 13,
    })
  })

  return (
    <DemoShell
      wrapRef={wrapRef}
      canvasRef={canvasRef}
      controls={
        <>
          <Range label="下落高度" value={height} unit=" m" min={5} max={80} step={1} onChange={setHeight} />
          <Range label="重力加速度 g" value={g} display={`${g.toFixed(1)} m/s²`} min={1.6} max={24} step={0.1} onChange={setG} />
          <div className="control control-actions">
            <button
              className="btn primary small"
              onClick={() => {
                anim.current = { t: 0, running: true }
                setRunning(true)
              }}
              disabled={running}
            >
              释放小球
            </button>
            <button
              className="btn ghost small"
              onClick={() => {
                anim.current = { t: 0, running: false }
                setRunning(false)
              }}
            >
              重置
            </button>
          </div>
        </>
      }
      readouts={[
        { label: '理论时间 t', value: `${time.toFixed(2)} s` },
        { label: '落地速度 v', value: `${speed.toFixed(2)} m/s` },
        { label: '下落高度', value: `${height} m` },
        { label: '当前状态', value: running ? '下落中' : anim.current.t > 0 ? '已释放' : '静止' },
      ]}
      note="忽略空气阻力时，下落时间只由高度和重力加速度决定，与物体质量无关。把 g 调到 1.6 m/s²，就像在月球上做实验。"
    />
  )
}

/* 2. 弹簧振子 */
export function SpringDemo() {
  const [mass, setMass] = useState(0.6)
  const [k, setK] = useState(20)
  const [amp, setAmp] = useState(16)
  const [running, setRunning] = useState(true)
  const data = useRef({ mass, k, amp })
  const phase = useRef(0)

  useEffect(() => {
    data.current = { mass, k, amp }
  }, [mass, k, amp])

  const omega = Math.sqrt(k / mass)
  const period = (2 * Math.PI) / omega
  const energy = 0.5 * k * (amp / 100) ** 2

  const { wrapRef, canvasRef } = useCanvas(440, ({ ctx, w, h, dt }) => {
    background(ctx, w, h)
    const d = data.current
    if (running) phase.current += dt * omega
    const x = w / 2
    const ceiling = 54
    const eq = 260
    const ampPx = d.amp * 2.6
    const y = eq + Math.cos(phase.current) * ampPx

    ctx.fillStyle = 'rgba(100, 116, 139, 0.75)'
    ctx.fillRect(x - 110, ceiling - 8, 220, 10)
    for (let i = -100; i <= 100; i += 20) {
      ctx.strokeStyle = 'rgba(148, 163, 184, 0.35)'
      ctx.beginPath()
      ctx.moveTo(x + i, ceiling - 8)
      ctx.lineTo(x + i - 8, ceiling - 20)
      ctx.stroke()
    }

    ctx.strokeStyle = 'rgba(56, 189, 248, 0.75)'
    ctx.lineWidth = 2
    ctx.beginPath()
    ctx.moveTo(x, ceiling)
    const coils = 22
    for (let i = 1; i <= coils; i++) {
      const t = i / coils
      const yy = ceiling + (y - 26 - ceiling) * t
      ctx.lineTo(x + (i % 2 ? 20 : -20), yy)
    }
    ctx.lineTo(x, y - 26)
    ctx.stroke()

    ctx.setLineDash([5, 6])
    ctx.strokeStyle = 'rgba(148, 163, 184, 0.3)'
    ctx.beginPath()
    ctx.moveTo(x - 70, eq)
    ctx.lineTo(x + 70, eq)
    ctx.stroke()
    ctx.setLineDash([])

    ctx.fillStyle = 'rgba(251, 191, 36, 0.92)'
    ctx.strokeStyle = 'rgba(253, 230, 138, 0.95)'
    ctx.lineWidth = 2
    ctx.beginPath()
    ctx.roundRect(x - 34, y - 26, 68, 52, 8)
    ctx.fill()
    ctx.stroke()
    label(ctx, `${d.mass} kg`, x, y + 5, { align: 'center', color: '#0b1220', size: 12, weight: 700 })

    arrow(ctx, x, y, x, y + 44, 'rgba(248, 113, 113, 0.85)')
    label(ctx, 'G', x + 8, y + 52, { color: 'rgba(248, 113, 113, 0.9)', size: 11 })

    label(ctx, `T = ${period.toFixed(2)} s`, 20, 30, { size: 14 })
    label(ctx, `f = ${(1 / period).toFixed(2)} Hz`, 20, 52, { color: 'rgba(148, 163, 184, 0.85)', size: 12 })
    label(ctx, `E = ${energy.toFixed(3)} J`, w - 18, 30, { align: 'right', size: 13, color: '#fbbf24' })
  })

  return (
    <DemoShell
      wrapRef={wrapRef}
      canvasRef={canvasRef}
      controls={
        <>
          <Range label="振子质量 m" value={mass} display={`${mass.toFixed(1)} kg`} min={0.2} max={2} step={0.1} onChange={setMass} />
          <Range label="劲度系数 k" value={k} unit=" N/m" min={5} max={50} step={1} onChange={setK} />
          <Range label="振幅 A" value={amp} unit=" cm" min={4} max={22} step={1} onChange={setAmp} />
          <div className="control control-actions">
            <button className="btn ghost small" onClick={() => setRunning((v) => !v)}>
              {running ? '暂停' : '继续'}
            </button>
            <button
              className="btn ghost small"
              onClick={() => {
                phase.current = 0
                setMass(0.6)
                setK(20)
                setAmp(16)
              }}
            >
              重置
            </button>
          </div>
        </>
      }
      readouts={[
        { label: '周期 T', value: `${period.toFixed(2)} s` },
        { label: '频率 f', value: `${(1 / period).toFixed(2)} Hz` },
        { label: '总机械能', value: `${energy.toFixed(3)} J` },
        { label: '状态', value: running ? '振动中' : '已暂停' },
      ]}
      note="T = 2π√(m/k)。改变振幅不会改变周期；质量越大、弹簧越软，振动越慢。能量在动能和弹性势能之间来回转化。"
    />
  )
}

/* 3. 动量碰撞 */
export function CollisionDemo() {
  const [m1, setM1] = useState(2)
  const [m2, setM2] = useState(3)
  const [v1, setV1] = useState(4)
  const [v2, setV2] = useState(-2)
  const [elastic, setElastic] = useState(true)
  const data = useRef({ m1, m2, v1, v2, elastic })
  const anim = useRef({ t: 0, x1: -2.4, x2: 2.4, v1c: 4, v2c: -2, collided: false })

  const final = (() => {
    const sum = m1 + m2
    if (!elastic) {
      const v = (m1 * v1 + m2 * v2) / sum
      return { v1: v, v2: v }
    }
    return {
      v1: ((m1 - m2) * v1 + 2 * m2 * v2) / sum,
      v2: ((m2 - m1) * v2 + 2 * m1 * v1) / sum,
    }
  })()
  const pBefore = m1 * v1 + m2 * v2
  const pAfter = m1 * final.v1 + m2 * final.v2
  const keBefore = 0.5 * m1 * v1 * v1 + 0.5 * m2 * v2 * v2
  const keAfter = 0.5 * m1 * final.v1 ** 2 + 0.5 * m2 * final.v2 ** 2

  useEffect(() => {
    data.current = { m1, m2, v1, v2, elastic }
    anim.current = { t: 0, x1: -2.4, x2: 2.4, v1c: v1, v2c: v2, collided: false }
  }, [m1, m2, v1, v2, elastic])

  const { wrapRef, canvasRef } = useCanvas(430, ({ ctx, w, h, dt }) => {
    background(ctx, w, h)
    const d = data.current
    const a = anim.current
    if (a.t < 8) {
      a.t += dt
      if (!a.collided && a.x1 + 0.45 >= a.x2 - 0.45) {
        a.collided = true
        const sum = d.m1 + d.m2
        if (d.elastic) {
          a.v1c = ((d.m1 - d.m2) * d.v1 + 2 * d.m2 * d.v2) / sum
          a.v2c = ((d.m2 - d.m1) * d.v2 + 2 * d.m1 * d.v1) / sum
        } else {
          const v = (d.m1 * d.v1 + d.m2 * d.v2) / sum
          a.v1c = v
          a.v2c = v
        }
      }
      a.x1 += a.v1c * dt * 0.55
      a.x2 += a.v2c * dt * 0.55
    }

    const center = w / 2
    const scale = Math.min(76, w / 9)
    const ground = h - 88
    ctx.strokeStyle = 'rgba(148, 163, 184, 0.5)'
    ctx.lineWidth = 2
    ctx.beginPath()
    ctx.moveTo(36, ground)
    ctx.lineTo(w - 36, ground)
    ctx.stroke()
    for (let i = -4; i <= 4; i++) {
      const x = center + i * scale
      ctx.beginPath()
      ctx.moveTo(x, ground)
      ctx.lineTo(x, ground + 8)
      ctx.stroke()
    }

    const cart = (x, mass, color, vel) => {
      const px = center + x * scale
      const width = 36 + mass * 12
      const height = 30 + mass * 3
      ctx.fillStyle = color
      ctx.strokeStyle = 'rgba(255, 255, 255, 0.35)'
      ctx.lineWidth = 1.5
      ctx.beginPath()
      ctx.roundRect(px - width / 2, ground - height, width, height, 6)
      ctx.fill()
      ctx.stroke()
      ctx.fillStyle = '#0b1220'
      ctx.beginPath()
      ctx.arc(px - width / 3, ground - 5, 5, 0, Math.PI * 2)
      ctx.arc(px + width / 3, ground - 5, 5, 0, Math.PI * 2)
      ctx.fill()
      label(ctx, `${mass} kg`, px, ground - height - 10, { align: 'center', size: 11, color: 'rgba(226, 232, 240, 0.85)' })
      if (Math.abs(vel) > 0.05) {
        arrow(ctx, px, ground - height / 2, px + vel * 18, ground - height / 2, 'rgba(56, 189, 248, 0.9)', 2)
        label(ctx, `${vel.toFixed(1)} m/s`, px + vel * 22, ground - height / 2 + 4, {
          size: 10,
          color: 'rgba(125, 211, 252, 0.95)',
          align: vel >= 0 ? 'left' : 'right',
        })
      }
    }

    cart(a.x1, d.m1, 'rgba(251, 191, 36, 0.92)', a.v1c)
    cart(a.x2, d.m2, 'rgba(56, 189, 248, 0.9)', a.v2c)

    label(ctx, `总动量 p = ${(d.m1 * d.v1 + d.m2 * d.v2).toFixed(1)} kg·m/s`, 20, 30, { size: 13 })
    label(ctx, a.collided ? '已碰撞' : '碰撞前', w - 18, 30, {
      align: 'right',
      color: a.collided ? '#4ade80' : '#fbbf24',
      size: 13,
    })
  })

  return (
    <DemoShell
      wrapRef={wrapRef}
      canvasRef={canvasRef}
      controls={
        <>
          <Range label="小车 A 质量" value={m1} unit=" kg" min={1} max={5} step={1} onChange={setM1} />
          <Range label="小车 B 质量" value={m2} unit=" kg" min={1} max={5} step={1} onChange={setM2} />
          <Range label="A 的初速度" value={v1} unit=" m/s" min={1} max={6} step={1} onChange={setV1} />
          <Range label="B 的初速度" value={v2} unit=" m/s" min={-4} max={2} step={1} onChange={setV2} />
          <Choice
            label="碰撞类型"
            value={elastic ? 'elastic' : 'inelastic'}
            options={[
              { value: 'elastic', label: '弹性碰撞' },
              { value: 'inelastic', label: '完全非弹性' },
            ]}
            onChange={(v) => setElastic(v === 'elastic')}
          />
          <div className="control control-actions">
            <button
              className="btn primary small"
              onClick={() => {
                anim.current = { t: 0, x1: -2.4, x2: 2.4, v1c: v1, v2c: v2, collided: false }
              }}
            >
              开始碰撞
            </button>
            <button
              className="btn ghost small"
              onClick={() => {
                anim.current = { t: 0, x1: -2.4, x2: 2.4, v1c: v1, v2c: v2, collided: false }
              }}
            >
              重置
            </button>
          </div>
        </>
      }
      readouts={[
        { label: '碰前总动量', value: `${pBefore.toFixed(1)} kg·m/s` },
        { label: '碰后总动量', value: `${pAfter.toFixed(1)} kg·m/s` },
        { label: '碰前总动能', value: `${keBefore.toFixed(2)} J` },
        { label: '碰后总动能', value: `${keAfter.toFixed(2)} J`, color: elastic ? undefined : '#fbbf24' },
      ]}
      note="无论哪种碰撞，总动量都守恒。弹性碰撞动能也守恒；完全非弹性碰撞后两车速度相同，动能损失最大。"
    />
  )
}

/* 4. 浮力与密度 */
export function BuoyancyDemo() {
  const [density, setDensity] = useState(0.6)
  const [volume, setVolume] = useState(500)
  const [liquid, setLiquid] = useState(1)
  const state = useRef({ density, volume, liquid })
  useEffect(() => {
    state.current = { density, volume, liquid }
  }, [density, volume, liquid])

  const mass = (density * volume) / 1000
  const gravity = mass * 9.8
  const maxBuoyancy = (liquid * volume * 9.8) / 1000
  const floating = density < liquid
  const submerged = floating ? density / liquid : 1
  const buoyancy = floating ? gravity : maxBuoyancy

  const { wrapRef, canvasRef } = useCanvas(440, ({ ctx, w, h, t }) => {
    background(ctx, w, h)
    const d = state.current
    const massNow = (d.density * d.volume) / 1000
    const gravityNow = massNow * 9.8
    const maxBuoy = (d.liquid * d.volume * 9.8) / 1000
    const floatingNow = d.density < d.liquid
    const submergedNow = floatingNow ? d.density / d.liquid : 1
    const tank = { x: w * 0.18, y: 120, w: w * 0.64, h: 280 }
    const surface = tank.y + 50
    const inner = clamp((d.volume / 1000) * 110 + 46, 56, 120)

    ctx.fillStyle = 'rgba(56, 189, 248, 0.16)'
    ctx.fillRect(tank.x, surface, tank.w, tank.y + tank.h - surface)
    ctx.strokeStyle = 'rgba(125, 211, 252, 0.65)'
    ctx.lineWidth = 2
    ctx.beginPath()
    ctx.moveTo(tank.x, surface)
    ctx.lineTo(tank.x + tank.w, surface)
    ctx.stroke()
    ctx.strokeStyle = 'rgba(203, 213, 225, 0.75)'
    ctx.strokeRect(tank.x, tank.y, tank.w, tank.h)

    const frac = clamp(submergedNow, 0, 1)
    const bob = floatingNow ? Math.sin(t * 2) * 3 : 0
    const cx = tank.x + tank.w / 2
    const bottom = tank.y + tank.h - 16
    const posY = floatingNow ? surface - inner / 2 + (inner * frac) / 2 + bob : bottom - inner / 2
    const color = d.density < 0.95 ? 'rgba(253, 224, 71, 0.9)' : d.density < 1.2 ? 'rgba(148, 163, 184, 0.92)' : 'rgba(120, 113, 108, 0.95)'
    ctx.fillStyle = color
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.35)'
    ctx.lineWidth = 1.5
    ctx.beginPath()
    ctx.roundRect(cx - inner / 2, posY - inner / 2, inner, inner, 10)
    ctx.fill()
    ctx.stroke()
    label(ctx, `${d.density.toFixed(1)} g/cm³`, cx, posY + 4, { align: 'center', size: 11, color: '#0b1220', weight: 700 })

    arrow(ctx, cx, posY, cx, posY + Math.min(70, 26 + gravityNow * 2), 'rgba(248, 113, 113, 0.9)')
    arrow(ctx, cx - 42, posY, cx - 42, posY - Math.min(80, 26 + maxBuoy * 2), 'rgba(56, 189, 248, 0.9)')
    label(ctx, 'G', cx + 8, posY + Math.min(74, 30 + gravityNow * 2), { size: 11, color: 'rgba(248, 113, 113, 0.95)' })
    label(ctx, 'F浮', cx - 58, posY - Math.min(80, 26 + maxBuoy * 2), { size: 11, color: 'rgba(56, 189, 248, 0.95)' })

    label(ctx, `液体密度 ${d.liquid.toFixed(1)} g/cm³`, tank.x, 96, { size: 13 })
    label(ctx, floatingNow ? '漂浮' : d.density > d.liquid ? '下沉' : '悬浮', w - 18, 30, {
      align: 'right',
      color: floatingNow ? '#4ade80' : '#fbbf24',
      size: 14,
    })
  })

  return (
    <DemoShell
      wrapRef={wrapRef}
      canvasRef={canvasRef}
      controls={
        <>
          <Range label="物体密度" value={density} display={`${density.toFixed(1)} g/cm³`} min={0.2} max={2} step={0.1} onChange={setDensity} />
          <Range label="物体体积" value={volume} unit=" cm³" min={100} max={1000} step={50} onChange={setVolume} />
          <Choice
            label="液体"
            value={liquid}
            options={[
              { value: 0.8, label: '酒精 0.8' },
              { value: 1, label: '水 1.0' },
              { value: 1.2, label: '盐水 1.2' },
            ]}
            onChange={setLiquid}
          />
          <div className="control control-actions">
            <button className="btn ghost small" onClick={() => { setDensity(0.6); setVolume(500); setLiquid(1) }}>
              重置
            </button>
          </div>
        </>
      }
      readouts={[
        { label: '重力 G', value: `${gravity.toFixed(2)} N` },
        { label: '浮力 F浮', value: `${buoyancy.toFixed(2)} N`, color: '#38bdf8' },
        { label: '排开液体', value: `${(floating ? volume * submerged : volume).toFixed(0)} cm³` },
        { label: '浮沉状态', value: floating ? '漂浮' : density > liquid ? '下沉' : '悬浮' },
      ]}
      note="F浮 = ρ液gV排。物体密度小于液体密度时上浮，最终漂浮；密度大于液体时下沉；相等时悬浮。"
    />
  )
}

/* 5. 杠杆平衡 */
export function LeverDemo() {
  const [leftWeight, setLeftWeight] = useState(6)
  const [leftDist, setLeftDist] = useState(40)
  const [rightDist, setRightDist] = useState(30)
  const [rightWeight, setRightWeight] = useState(8)
  const state = useRef({ leftWeight, leftDist, rightDist, rightWeight })
  useEffect(() => {
    state.current = { leftWeight, leftDist, rightDist, rightWeight }
  }, [leftWeight, leftDist, rightDist, rightWeight])

  const torqueL = leftWeight * leftDist
  const torqueR = rightWeight * rightDist
  const balanced = Math.abs(torqueL - torqueR) < 0.5

  const { wrapRef, canvasRef } = useCanvas(430, ({ ctx, w, h }) => {
    background(ctx, w, h)
    const d = state.current
    const cx = w / 2
    const cy = h - 150
    const beamLen = Math.min(w - 100, 620)
    const angle = Math.atan2((d.rightWeight * d.rightDist - d.leftWeight * d.leftDist), Math.max(1, beamLen)) * 0.7

    ctx.strokeStyle = 'rgba(148, 163, 184, 0.8)'
    ctx.lineWidth = 4
    ctx.beginPath()
    ctx.moveTo(cx - beamLen / 2, cy - (beamLen / 2) * Math.tan(angle))
    ctx.lineTo(cx + beamLen / 2, cy + (beamLen / 2) * Math.tan(angle))
    ctx.stroke()

    ctx.fillStyle = 'rgba(100, 116, 139, 0.95)'
    ctx.beginPath()
    ctx.moveTo(cx, cy)
    ctx.lineTo(cx - 28, h - 76)
    ctx.lineTo(cx + 28, h - 76)
    ctx.closePath()
    ctx.fill()
    ctx.fillStyle = 'rgba(203, 213, 225, 0.9)'
    ctx.beginPath()
    ctx.arc(cx, cy, 7, 0, Math.PI * 2)
    ctx.fill()

    const leftX = cx - (d.leftDist / 100) * (beamLen / 2)
    const leftY = cy - (d.leftDist / 100) * (beamLen / 2) * Math.tan(angle)
    const rightX = cx + (d.rightDist / 100) * (beamLen / 2)
    const rightY = cy + (d.rightDist / 100) * (beamLen / 2) * Math.tan(angle)

    const weightBox = (x, y, weight, color) => {
      const size = 18 + weight * 1.8
      ctx.strokeStyle = 'rgba(148, 163, 184, 0.55)'
      ctx.lineWidth = 1.5
      ctx.beginPath()
      ctx.moveTo(x, y)
      ctx.lineTo(x, y + 36)
      ctx.stroke()
      ctx.fillStyle = color
      ctx.strokeStyle = 'rgba(255, 255, 255, 0.3)'
      ctx.beginPath()
      ctx.roundRect(x - size / 2, y + 36, size, size, 6)
      ctx.fill()
      ctx.stroke()
      label(ctx, `${weight} N`, x, y + 40 + size / 2 + 4, { align: 'center', size: 11, color: '#0b1220', weight: 700 })
    }
    weightBox(leftX, leftY, d.leftWeight, 'rgba(251, 191, 36, 0.92)')
    weightBox(rightX, rightY, d.rightWeight, 'rgba(56, 189, 248, 0.9)')

    label(ctx, `${d.leftDist} cm`, leftX, leftY - 10, { align: 'center', size: 10, color: 'rgba(148, 163, 184, 0.8)' })
    label(ctx, `${d.rightDist} cm`, rightX, rightY - 10, { align: 'center', size: 10, color: 'rgba(148, 163, 184, 0.8)' })

    label(ctx, `左力矩 ${(d.leftWeight * d.leftDist).toFixed(0)}`, 20, 30, { size: 12, color: '#fbbf24' })
    label(ctx, `右力矩 ${(d.rightWeight * d.rightDist).toFixed(0)}`, 20, 50, { size: 12, color: '#38bdf8' })
    label(ctx, balanced ? '平衡' : torqueR > torqueL ? '右边下沉' : '左边下沉', w - 18, 30, {
      align: 'right',
      size: 14,
      color: balanced ? '#4ade80' : '#fbbf24',
    })
  })

  return (
    <DemoShell
      wrapRef={wrapRef}
      canvasRef={canvasRef}
      controls={
        <>
          <Range label="左侧物重" value={leftWeight} unit=" N" min={1} max={12} step={1} onChange={setLeftWeight} />
          <Range label="左侧距离" value={leftDist} unit=" cm" min={10} max={50} step={1} onChange={setLeftDist} />
          <Range label="右侧物重" value={rightWeight} unit=" N" min={1} max={12} step={1} onChange={setRightWeight} />
          <Range label="右侧距离" value={rightDist} unit=" cm" min={10} max={50} step={1} onChange={setRightDist} />
          <div className="control control-actions">
            <button
              className="btn ghost small"
              onClick={() => {
                setRightWeight(Math.round((leftWeight * leftDist) / rightDist))
              }}
            >
              自动配平
            </button>
            <button className="btn ghost small" onClick={() => { setLeftWeight(6); setLeftDist(40); setRightWeight(8); setRightDist(30) }}>
              重置
            </button>
          </div>
        </>
      }
      readouts={[
        { label: '左侧力矩', value: `${torqueL.toFixed(0)} N·cm`, color: '#fbbf24' },
        { label: '右侧力矩', value: `${torqueR.toFixed(0)} N·cm`, color: '#38bdf8' },
        { label: '平衡状态', value: balanced ? '平衡' : torqueR > torqueL ? '右侧下沉' : '左侧下沉' },
        { label: '需要右物重', value: `${((leftWeight * leftDist) / rightDist).toFixed(1)} N` },
      ]}
      note="杠杆平衡条件：F₁L₁ = F₂L₂。距离支点越远，同样的力产生的力矩越大，所以小力也能撬动重物。"
    />
  )
}

/* 6. 滑轮组 */
export function PulleyDemo() {
  const [load, setLoad] = useState(60)
  const [segments, setSegments] = useState(2)
  const [running, setRunning] = useState(false)
  const state = useRef({ load, segments })
  const lift = useRef(0)
  useEffect(() => {
    state.current = { load, segments }
    lift.current = 0
    setRunning(false)
  }, [load, segments])

  const force = load / segments
  const rope = 1.2 * segments

  const { wrapRef, canvasRef } = useCanvas(450, ({ ctx, w, h, dt }) => {
    background(ctx, w, h)
    const d = state.current
    if (running) {
      lift.current = Math.min(1, lift.current + dt * 0.35)
      if (lift.current >= 1) setRunning(false)
    }
    const cx = w / 2
    const top = 80
    const bottom = h - 70
    const liftPx = lift.current * 120
    const loadY = bottom - liftPx

    ctx.fillStyle = 'rgba(100, 116, 139, 0.8)'
    ctx.fillRect(cx - 130, top - 8, 260, 10)

    for (let i = 0; i < d.segments; i++) {
      const x = cx - 70 + (140 * i) / Math.max(1, d.segments - 1 || 1)
      ctx.strokeStyle = 'rgba(203, 213, 225, 0.7)'
      ctx.lineWidth = 2
      ctx.beginPath()
      ctx.arc(x, top + 26, 16, 0, Math.PI * 2)
      ctx.stroke()
      ctx.beginPath()
      ctx.moveTo(x, top)
      ctx.lineTo(x, top + 10)
      ctx.stroke()
      ctx.beginPath()
      ctx.moveTo(x - 16, top + 26)
      ctx.lineTo(x - 70, loadY - 20)
      ctx.stroke()
      ctx.beginPath()
      ctx.moveTo(x + 16, top + 26)
      ctx.lineTo(x + 70, loadY - 20)
      ctx.stroke()
    }

    ctx.fillStyle = 'rgba(251, 191, 36, 0.92)'
    ctx.strokeStyle = 'rgba(253, 230, 138, 0.95)'
    ctx.lineWidth = 2
    ctx.beginPath()
    ctx.roundRect(cx - 58, loadY - 20, 116, 52, 8)
    ctx.fill()
    ctx.stroke()
    label(ctx, `${d.load} N`, cx, loadY + 12, { align: 'center', size: 14, color: '#0b1220', weight: 800 })

    arrow(ctx, cx + 78, loadY, cx + 78, loadY - 50, 'rgba(56, 189, 248, 0.9)')
    label(ctx, `F = ${force.toFixed(1)} N`, cx + 86, loadY - 52, { size: 12, color: 'rgba(125, 211, 252, 0.95)' })

    for (let i = 0; i < d.segments; i++) {
      label(ctx, '绳', cx - 100 + i * 36, top + 60 + i * 14, { size: 10, color: 'rgba(148, 163, 184, 0.75)' })
    }

    label(ctx, `${d.segments} 段绳子承担重物`, 20, 30, { size: 13 })
    label(ctx, `机械优势 ${d.segments}`, w - 18, 30, { align: 'right', size: 13, color: '#4ade80' })
  })

  return (
    <DemoShell
      wrapRef={wrapRef}
      canvasRef={canvasRef}
      controls={
        <>
          <Range label="物重 G" value={load} unit=" N" min={10} max={100} step={5} onChange={setLoad} />
          <Choice
            label="承担重物的绳子段数"
            value={segments}
            options={[1, 2, 3, 4].map((n) => ({ value: n, label: `${n} 段` }))}
            onChange={setSegments}
          />
          <div className="control control-actions">
            <button className="btn primary small" onClick={() => setRunning(true)} disabled={running || lift.current >= 1}>
              提升重物
            </button>
            <button className="btn ghost small" onClick={() => { lift.current = 0; setRunning(false) }}>
              重置
            </button>
          </div>
        </>
      }
      readouts={[
        { label: '拉力 F', value: `${force.toFixed(1)} N`, color: '#38bdf8' },
        { label: '机械优势', value: `${segments} 倍` },
        { label: '绳端移动', value: `${rope.toFixed(1)} m` },
        { label: '省力情况', value: segments === 1 ? '不省力' : `省 ${((1 - 1 / segments) * 100).toFixed(0)}%` },
      ]}
      note="理想滑轮组中 F = G/n，n 段绳子承担重物就省力到 1/n，但绳端要多拉 n 倍距离。省力不省功。"
    />
  )
}

/* 7. 声波 */
export function WaveDemo() {
  const [freq, setFreq] = useState(440)
  const [amp, setAmp] = useState(0.7)
  const [medium, setMedium] = useState(340)
  const state = useRef({ freq, amp, medium })
  useEffect(() => {
    state.current = { freq, amp, medium }
  }, [freq, amp, medium])

  const speed = medium
  const wavelength = speed / freq
  const period = 1 / freq

  const { wrapRef, canvasRef } = useCanvas(420, ({ ctx, w, h, t }) => {
    background(ctx, w, h)
    const d = state.current
    const mid = h / 2
    const maxAmp = 70 * d.amp
    const cycles = Math.max(1, (w - 100) / 120)

    ctx.strokeStyle = 'rgba(148, 163, 184, 0.3)'
    ctx.lineWidth = 1
    ctx.beginPath()
    ctx.moveTo(50, mid)
    ctx.lineTo(w - 30, mid)
    ctx.stroke()

    ctx.strokeStyle = 'rgba(56, 189, 248, 0.9)'
    ctx.lineWidth = 2.5
    ctx.beginPath()
    for (let x = 50; x <= w - 30; x += 2) {
      const k = (x - 50) / (w - 80)
      const phase = k * cycles * Math.PI * 2 - t * d.freq * 0.03
      const y = mid - Math.sin(phase) * maxAmp
      if (x === 50) ctx.moveTo(x, y)
      else ctx.lineTo(x, y)
    }
    ctx.stroke()

    ctx.strokeStyle = 'rgba(251, 191, 36, 0.75)'
    ctx.setLineDash([4, 4])
    ctx.beginPath()
    ctx.moveTo(w - 30, mid - maxAmp)
    ctx.lineTo(w - 30, mid + maxAmp)
    ctx.stroke()
    ctx.setLineDash([])

    label(ctx, `λ = ${wavelength.toFixed(2)} m`, 50, 26, { size: 13, color: '#fbbf24' })
    label(ctx, `v = ${d.medium} m/s`, 50, 46, { size: 12, color: 'rgba(148, 163, 184, 0.85)' })
    label(ctx, `${d.freq} Hz`, w - 18, 26, { align: 'right', size: 13, color: '#38bdf8' })
  })

  return (
    <DemoShell
      wrapRef={wrapRef}
      canvasRef={canvasRef}
      controls={
        <>
          <Range label="频率 f" value={freq} unit=" Hz" min={100} max={1000} step={10} onChange={setFreq} />
          <Range label="振幅" value={amp} display={`${amp.toFixed(1)}`} min={0.1} max={1} step={0.1} onChange={setAmp} />
          <Choice
            label="传播介质"
            value={medium}
            options={[
              { value: 340, label: '空气 340' },
              { value: 1500, label: '水 1500' },
              { value: 5000, label: '钢 5000' },
            ]}
            onChange={setMedium}
          />
          <div className="control control-actions">
            <button className="btn ghost small" onClick={() => { setFreq(440); setAmp(0.7); setMedium(340) }}>
              重置
            </button>
          </div>
        </>
      }
      readouts={[
        { label: '波速 v', value: `${speed} m/s` },
        { label: '波长 λ', value: `${wavelength.toFixed(2)} m` },
        { label: '周期 T', value: `${(period * 1000).toFixed(2)} ms` },
        { label: '音调', value: freq < 300 ? '低沉' : freq < 700 ? '适中' : '尖锐' },
      ]}
      note="λ = v/f。频率由声源决定，进入不同介质时频率不变、波速改变，所以波长也会改变。"
    />
  )
}
