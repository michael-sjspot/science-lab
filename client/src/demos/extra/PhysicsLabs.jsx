import { useEffect, useRef, useState } from 'react'
import { background, label, arrow, DemoShell, Range, Choice, clamp, useCanvas } from './shared.jsx'

const G = 6.674e-11
const EARTH_MASS = 5.97e24
const EARTH_RADIUS = 6371

const MATERIALS = {
  aluminum: { label: '铝', alpha: 23e-6 },
  steel: { label: '钢', alpha: 12e-6 },
  copper: { label: '铜', alpha: 17e-6 },
}

const RESISTIVITY = {
  copper: { label: '铜', rho: 1.7e-8, color: 'rgba(251, 146, 60, 0.95)' },
  aluminum: { label: '铝', rho: 2.8e-8, color: 'rgba(203, 213, 225, 0.95)' },
  nichrome: { label: '镍铬合金', rho: 1.1e-6, color: 'rgba(248, 113, 113, 0.95)' },
}

const SUPPLY_V = 3
const SERIES_R = 2

/* 1. 圆周运动 */
export function CircularMotionDemo() {
  const [radius, setRadius] = useState(1.5)
  const [speed, setSpeed] = useState(4)
  const [mass, setMass] = useState(2)
  const data = useRef({ radius, speed, mass })
  const spin = useRef(0)

  useEffect(() => {
    data.current = { radius, speed, mass }
    spin.current = 0
  }, [radius, speed, mass])

  const omega = speed / radius
  const accel = (speed * speed) / radius
  const force = mass * accel
  const period = (2 * Math.PI * radius) / speed

  const { wrapRef, canvasRef } = useCanvas(440, ({ ctx, w, h, dt }) => {
    background(ctx, w, h)
    const d = data.current
    const om = d.speed / d.radius
    spin.current += dt * om * 0.32

    const cx = w * 0.55
    const cy = h * 0.55
    const scale = Math.min(48, (h - 170) / 6)
    const r = clamp(d.radius * scale, 22, (h - 150) / 2)
    const angle = spin.current - Math.PI / 2
    const bx = cx + Math.cos(angle) * r
    const by = cy + Math.sin(angle) * r

    // 圆周轨迹与半径
    ctx.strokeStyle = 'rgba(56, 189, 248, 0.35)'
    ctx.lineWidth = 2
    ctx.setLineDash([6, 7])
    ctx.beginPath()
    ctx.arc(cx, cy, r, 0, Math.PI * 2)
    ctx.stroke()
    ctx.setLineDash([])

    ctx.strokeStyle = 'rgba(148, 163, 184, 0.35)'
    ctx.lineWidth = 1.5
    ctx.beginPath()
    ctx.moveTo(cx, cy)
    ctx.lineTo(bx, by)
    ctx.stroke()
    label(ctx, `r = ${d.radius.toFixed(1)} m`, (cx + bx) / 2, (cy + by) / 2 - 8, {
      align: 'center',
      size: 10,
      color: 'rgba(148, 163, 184, 0.9)',
    })

    ctx.fillStyle = 'rgba(148, 163, 184, 0.9)'
    ctx.beginPath()
    ctx.arc(cx, cy, 4, 0, Math.PI * 2)
    ctx.fill()

    // 小球轨迹拖尾
    for (let i = 1; i <= 7; i++) {
      const a = angle - i * 0.075 * Math.sign(om)
      ctx.fillStyle = `rgba(56, 189, 248, ${0.24 - i * 0.028})`
      ctx.beginPath()
      ctx.arc(cx + Math.cos(a) * r, cy + Math.sin(a) * r, 5, 0, Math.PI * 2)
      ctx.fill()
    }

    ctx.fillStyle = 'rgba(251, 191, 36, 0.95)'
    ctx.strokeStyle = 'rgba(253, 230, 138, 0.95)'
    ctx.lineWidth = 2
    ctx.beginPath()
    ctx.arc(bx, by, 11, 0, Math.PI * 2)
    ctx.fill()
    ctx.stroke()

    // 速度箭头（切线方向）
    const vLen = clamp(d.speed * 9, 22, 72)
    const vx = -Math.sin(angle)
    const vy = Math.cos(angle)
    arrow(ctx, bx + vx * 14, by + vy * 14, bx + vx * (14 + vLen), by + vy * (14 + vLen), 'rgba(74, 222, 128, 0.95)', 2.5)
    label(ctx, 'v', bx + vx * (20 + vLen) - (vx > 0 ? 0 : 8), by + vy * (20 + vLen), {
      size: 12,
      color: '#4ade80',
    })

    // 向心力箭头（指向圆心）
    const fLen = clamp(d.mass * d.speed * d.speed / d.radius * 2.4, 18, Math.max(18, r - 18))
    arrow(ctx, bx, by, bx - Math.cos(angle) * (14 + fLen), by - Math.sin(angle) * (14 + fLen), 'rgba(248, 113, 113, 0.95)', 2.5)
    label(ctx, 'F向', bx - Math.cos(angle) * (24 + fLen), by - Math.sin(angle) * (24 + fLen), {
      size: 11,
      color: '#f87171',
    })

    label(ctx, '圆周运动', 18, 28, { size: 14 })
    label(ctx, `ω = ${(d.speed / d.radius).toFixed(2)} rad/s · T = ${((2 * Math.PI * d.radius) / d.speed).toFixed(2)} s`, 18, 50, {
      size: 11,
      color: 'rgba(148, 163, 184, 0.85)',
    })
    label(ctx, `a = ${((d.speed * d.speed) / d.radius).toFixed(1)} m/s²`, w - 18, 28, {
      align: 'right',
      size: 12,
      color: '#fbbf24',
    })
    label(ctx, `F = ${(d.mass * d.speed * d.speed / d.radius).toFixed(1)} N`, w - 18, 50, {
      align: 'right',
      size: 12,
      color: '#f87171',
    })

    // 角度刻度
    for (let i = 0; i < 12; i++) {
      const a = (i / 12) * Math.PI * 2
      ctx.fillStyle = 'rgba(148, 163, 184, 0.28)'
      ctx.beginPath()
      ctx.arc(cx + Math.cos(a) * (r + 8), cy + Math.sin(a) * (r + 8), 1.6, 0, Math.PI * 2)
      ctx.fill()
    }
  })

  return (
    <DemoShell
      wrapRef={wrapRef}
      canvasRef={canvasRef}
      controls={
        <>
          <Range label="圆周半径 r" value={radius} display={`${radius.toFixed(1)} m`} min={0.5} max={3} step={0.1} onChange={setRadius} />
          <Range label="线速度 v" value={speed} display={`${speed.toFixed(1)} m/s`} min={1} max={8} step={0.5} onChange={setSpeed} />
          <Range label="小球质量 m" value={mass} display={`${mass.toFixed(1)} kg`} min={0.5} max={5} step={0.5} onChange={setMass} />
          <div className="control control-actions">
            <button
              className="btn ghost small"
              onClick={() => {
                setRadius(1.5)
                setSpeed(4)
                setMass(2)
              }}
            >
              重置
            </button>
          </div>
        </>
      }
      readouts={[
        { label: '向心加速度', value: `${accel.toFixed(1)} m/s²`, color: '#fbbf24' },
        { label: '向心力', value: `${force.toFixed(1)} N`, color: '#f87171' },
        { label: '周期 T', value: `${period.toFixed(2)} s` },
        { label: '角速度 ω', value: `${omega.toFixed(2)} rad/s` },
      ]}
      note="向心加速度 a = v²/r，向心力 F = mv²/r，都指向圆心。半径越小、速度越大，需要的向心力就越大；向心力只改变速度方向，不改变速度大小。"
    />
  )
}

/* 2. 卫星轨道 */
export function OrbitDemo() {
  const [orbitR, setOrbitR] = useState(12000)
  const [massMult, setMassMult] = useState(1)
  const data = useRef({ orbitR, massMult })
  const phase = useRef(0)

  useEffect(() => {
    data.current = { orbitR, massMult }
    phase.current = 0
  }, [orbitR, massMult])

  const mass = massMult * EARTH_MASS
  const r = orbitR * 1000
  const speed = Math.sqrt((G * mass) / r)
  const period = (2 * Math.PI * r) / speed
  const gravity = (G * mass * 1000) / (r * r)
  const altitude = orbitR - EARTH_RADIUS

  const { wrapRef, canvasRef } = useCanvas(440, ({ ctx, w, h, dt }) => {
    background(ctx, w, h)
    const d = data.current
    const planetMass = d.massMult * EARTH_MASS
    const rr = d.orbitR * 1000
    const vv = Math.sqrt((G * planetMass) / rr)
    const ax = w * 0.52
    const ay = h * 0.53
    const planetR = 14 + d.massMult * 11
    const orbitPx = 70 + ((d.orbitR - 7000) / 35000) * 100

    phase.current += dt * 1.1 * Math.pow(7000 / d.orbitR, 1.5)
    const ang = phase.current
    const sx = ax + Math.cos(ang) * orbitPx
    const sy = ay + Math.sin(ang) * orbitPx

    // 星空（确定性分布）
    for (let i = 0; i < 26; i++) {
      const px = 20 + ((i * 73) % Math.max(40, w - 40))
      const py = 18 + ((i * 53) % Math.max(40, h - 36))
      ctx.fillStyle = `rgba(226, 232, 240, ${i % 4 === 0 ? 0.55 : 0.22})`
      ctx.beginPath()
      ctx.arc(px, py, i % 5 === 0 ? 1.6 : 1, 0, Math.PI * 2)
      ctx.fill()
    }

    // 轨道
    ctx.strokeStyle = 'rgba(56, 189, 248, 0.4)'
    ctx.lineWidth = 1.5
    ctx.setLineDash([5, 7])
    ctx.beginPath()
    ctx.arc(ax, ay, orbitPx, 0, Math.PI * 2)
    ctx.stroke()
    ctx.setLineDash([])

    // 中心天体
    const grd = ctx.createRadialGradient(ax - planetR * 0.3, ay - planetR * 0.3, 2, ax, ay, planetR)
    grd.addColorStop(0, 'rgba(125, 211, 252, 0.95)')
    grd.addColorStop(1, 'rgba(37, 99, 235, 0.85)')
    ctx.fillStyle = grd
    ctx.beginPath()
    ctx.arc(ax, ay, planetR, 0, Math.PI * 2)
    ctx.fill()
    label(ctx, '中心天体', ax, ay + planetR + 18, { align: 'center', size: 10, color: 'rgba(148, 163, 184, 0.85)' })

    // 半径连线与卫星
    ctx.strokeStyle = 'rgba(148, 163, 184, 0.25)'
    ctx.lineWidth = 1
    ctx.beginPath()
    ctx.moveTo(ax, ay)
    ctx.lineTo(sx, sy)
    ctx.stroke()

    ctx.fillStyle = 'rgba(251, 191, 36, 0.95)'
    ctx.strokeStyle = 'rgba(253, 230, 138, 0.95)'
    ctx.lineWidth = 1.5
    ctx.beginPath()
    ctx.arc(sx, sy, 6, 0, Math.PI * 2)
    ctx.fill()
    ctx.stroke()

    // 速度方向（切线）
    const vLen = 46
    const tx = -Math.sin(ang)
    const ty = Math.cos(ang)
    arrow(ctx, sx, sy, sx + tx * vLen, sy + ty * vLen, 'rgba(74, 222, 128, 0.95)', 2)
    label(ctx, 'v', sx + tx * (vLen + 10), sy + ty * (vLen + 10), { size: 11, color: '#4ade80' })

    // 引力方向
    const fLen = 30
    arrow(ctx, sx, sy, sx - Math.cos(ang) * fLen, sy - Math.sin(ang) * fLen, 'rgba(248, 113, 113, 0.9)', 2)
    label(ctx, 'F引', sx - Math.cos(ang) * (fLen + 14), sy - Math.sin(ang) * (fLen + 14), {
      size: 10,
      color: '#f87171',
    })

    label(ctx, '卫星轨道', 18, 28, { size: 14 })
    label(ctx, `r = ${(rr / 1000).toFixed(0)} × 10³ km · 高度 ${(rr / 1000 - EARTH_RADIUS).toFixed(0)} km`, 18, 50, {
      size: 11,
      color: 'rgba(148, 163, 184, 0.85)',
    })
    label(ctx, `v = ${(vv / 1000).toFixed(2)} km/s`, w - 18, 28, { align: 'right', size: 12, color: '#4ade80' })
    label(ctx, `T = ${(2 * Math.PI * rr / vv / 3600).toFixed(1)} h`, w - 18, 50, {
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
          <Range
            label="轨道半径 r"
            value={orbitR}
            display={`${orbitR.toLocaleString()} km`}
            min={7000}
            max={42000}
            step={500}
            onChange={setOrbitR}
          />
          <Range
            label="中心天体质量"
            value={massMult}
            display={`${massMult.toFixed(1)} 倍地球`}
            min={0.4}
            max={2}
            step={0.1}
            onChange={setMassMult}
          />
          <div className="control control-actions">
            <button
              className="btn ghost small"
              onClick={() => {
                setOrbitR(12000)
                setMassMult(1)
              }}
            >
              重置
            </button>
          </div>
        </>
      }
      readouts={[
        { label: '环绕速度 v', value: `${(speed / 1000).toFixed(2)} km/s`, color: '#4ade80' },
        { label: '运行周期 T', value: period >= 7200 ? `${(period / 3600).toFixed(1)} h` : `${(period / 60).toFixed(1)} min` },
        { label: '引力大小 F', value: `${(gravity / 1000).toFixed(2)} kN` },
        { label: '轨道高度', value: `${altitude.toFixed(0)} km` },
      ]}
      note="万有引力提供向心力：GMm/r² = mv²/r，因此 v = √(GM/r)。轨道越高，环绕速度越小、周期越长；中心天体质量越大，需要的环绕速度也越大。"
    />
  )
}

/* 3. 冲量与动量 */
export function ImpulseDemo() {
  const [force, setForce] = useState(40)
  const [time, setTime] = useState(0.5)
  const [mass, setMass] = useState(2)
  const data = useRef({ force, time, mass })
  const anim = useRef({ stage: 'idle', t: 0, v: 0, px: 0 })

  useEffect(() => {
    data.current = { force, time, mass }
    anim.current = { stage: 'idle', t: 0, v: 0, px: 0 }
  }, [force, time, mass])

  const impulse = force * time
  const deltaV = impulse / mass
  const momentum = mass * deltaV

  const { wrapRef, canvasRef } = useCanvas(430, ({ ctx, w, h, dt }) => {
    background(ctx, w, h)
    const d = data.current
    const a = anim.current
    const ground = h - 82
    const startX = 128
    const endX = w - 84
    const cartW = 66
    const cartH = 38

    if (a.stage === 'push') {
      a.t += dt
      a.v += (d.force / d.mass) * dt
      if (a.t >= d.time) a.stage = 'coast'
    }
    if (a.stage === 'push' || a.stage === 'coast') {
      const vis = clamp(a.v * 18, 0, 300)
      a.px = Math.min(endX - startX, a.px + vis * dt)
      if (a.px >= endX - startX) a.stage = 'stop'
    }

    const cx = startX + a.px

    // 轨道
    ctx.strokeStyle = 'rgba(148, 163, 184, 0.55)'
    ctx.lineWidth = 2
    ctx.beginPath()
    ctx.moveTo(40, ground)
    ctx.lineTo(w - 34, ground)
    ctx.stroke()
    for (let x = startX; x <= endX; x += 40) {
      ctx.strokeStyle = 'rgba(148, 163, 184, 0.35)'
      ctx.lineWidth = 1
      ctx.beginPath()
      ctx.moveTo(x, ground)
      ctx.lineTo(x, ground + 8)
      ctx.stroke()
    }
    label(ctx, '光滑水平轨道', 40, ground + 26, { size: 10, color: 'rgba(148, 163, 184, 0.75)' })

    // 小车
    ctx.fillStyle = 'rgba(251, 191, 36, 0.92)'
    ctx.strokeStyle = 'rgba(253, 230, 138, 0.95)'
    ctx.lineWidth = 2
    ctx.beginPath()
    ctx.roundRect(cx - cartW / 2, ground - cartH, cartW, cartH, 7)
    ctx.fill()
    ctx.stroke()
    ctx.fillStyle = '#0b1220'
    ctx.beginPath()
    ctx.arc(cx - cartW / 4, ground - 4, 5, 0, Math.PI * 2)
    ctx.arc(cx + cartW / 4, ground - 4, 5, 0, Math.PI * 2)
    ctx.fill()
    label(ctx, `${d.mass.toFixed(1)} kg`, cx, ground - cartH / 2 + 4, {
      align: 'center',
      size: 11,
      color: '#0b1220',
      weight: 700,
    })

    // 推力箭头
    if (a.stage === 'push') {
      const len = clamp(d.force * 0.6, 24, 56)
      arrow(ctx, cx - cartW / 2 - 6, ground - cartH / 2, cx - cartW / 2 - 6 - len, ground - cartH / 2, 'rgba(248, 113, 113, 0.95)', 3)
      label(ctx, `F = ${d.force} N`, cx - cartW / 2 - 12 - len, ground - cartH / 2 - 10, {
        size: 11,
        color: '#f87171',
      })
      // 冲量作用效果
      ctx.fillStyle = 'rgba(248, 113, 113, 0.18)'
      ctx.beginPath()
      ctx.arc(cx, ground - cartH / 2, 34 + Math.sin(a.t * 22) * 3, 0, Math.PI * 2)
      ctx.fill()
    }

    if (a.stage === 'coast' || a.stage === 'stop') {
      const vLen = clamp(a.v * 6, 20, 90)
      arrow(ctx, cx + cartW / 2, ground - cartH / 2, cx + cartW / 2 + vLen, ground - cartH / 2, 'rgba(74, 222, 128, 0.95)', 2)
      label(ctx, `v = ${a.v.toFixed(1)} m/s`, cx + cartW / 2 + 6, ground - cartH / 2 - 10, {
        size: 10,
        color: '#4ade80',
      })
    }

    label(ctx, '冲量与动量', 18, 28, { size: 14 })
    label(ctx, `I = Ft = ${(d.force * d.time).toFixed(1)} N·s`, 18, 50, { size: 12, color: '#fbbf24' })
    label(
      ctx,
      a.stage === 'idle' ? '点击「施加冲量」' : a.stage === 'push' ? '正在施加推力…' : a.stage === 'stop' ? '到达轨道末端' : '撤去推力后匀速',
      w - 18,
      28,
      { align: 'right', size: 12, color: a.stage === 'idle' ? '#fbbf24' : '#4ade80' },
    )
    label(ctx, `Δv = I/m = ${(d.force * d.time / d.mass).toFixed(1)} m/s`, w - 18, 50, {
      align: 'right',
      size: 11,
      color: 'rgba(148, 163, 184, 0.85)',
    })
  })

  return (
    <DemoShell
      wrapRef={wrapRef}
      canvasRef={canvasRef}
      controls={
        <>
          <Range label="推力 F" value={force} unit=" N" min={10} max={100} step={5} onChange={setForce} />
          <Range label="作用时间 t" value={time} display={`${time.toFixed(1)} s`} min={0.1} max={2} step={0.1} onChange={setTime} />
          <Range label="物体质量 m" value={mass} display={`${mass.toFixed(1)} kg`} min={1} max={10} step={0.5} onChange={setMass} />
          <div className="control control-actions">
            <button
              className="btn primary small"
              onClick={() => {
                anim.current = { stage: 'push', t: 0, v: 0, px: 0 }
              }}
            >
              施加冲量
            </button>
            <button
              className="btn ghost small"
              onClick={() => {
                anim.current = { stage: 'idle', t: 0, v: 0, px: 0 }
              }}
            >
              重置
            </button>
          </div>
        </>
      }
      readouts={[
        { label: '冲量 I', value: `${impulse.toFixed(1)} N·s`, color: '#fbbf24' },
        { label: '速度变化 Δv', value: `${deltaV.toFixed(1)} m/s`, color: '#4ade80' },
        { label: '末速度 v', value: `${deltaV.toFixed(1)} m/s` },
        { label: '动量 p', value: `${momentum.toFixed(1)} kg·m/s` },
      ]}
      note="冲量 I = Ft，动量定理 I = Δp = mΔv。推力越大、作用时间越长，冲量越大；同样的冲量作用在质量更大的物体上，速度变化更小。"
    />
  )
}

/* 4. 机械能守恒 */
export function EnergyDemo() {
  const [height, setHeight] = useState(6)
  const [mass, setMass] = useState(2)
  const [mu, setMu] = useState(0.1)
  const [running, setRunning] = useState(false)
  const data = useRef({ height, mass, mu })
  const anim = useRef({ t: 0, running: false })

  useEffect(() => {
    data.current = { height, mass, mu }
    anim.current = { t: 0, running: false }
    setRunning(false)
  }, [height, mass, mu])

  const rad = Math.PI / 6
  const accel = 9.8 * (Math.sin(rad) - mu * Math.cos(rad))
  const canMove = accel > 0.01
  const slopeLen = height / Math.sin(rad)
  const fallTime = canMove ? Math.sqrt((2 * slopeLen) / accel) : Infinity
  const frictionWork = mu * mass * 9.8 * Math.cos(rad) * slopeLen
  const keBottom = Math.max(0, mass * 9.8 * height - frictionWork)

  const { wrapRef, canvasRef } = useCanvas(440, ({ ctx, w, h, dt }) => {
    background(ctx, w, h)
    const d = data.current
    const aState = anim.current
    const a = 9.8 * (Math.sin(rad) - d.mu * Math.cos(rad))
    const L = d.height / Math.sin(rad)
    if (aState.running) {
      aState.t += dt
      if (0.5 * Math.max(a, 0) * aState.t * aState.t >= L) {
        aState.t = Math.sqrt((2 * L) / Math.max(a, 0.01))
        aState.running = false
        setRunning(false)
      }
    }
    const s = clamp(0.5 * Math.max(a, 0) * aState.t * aState.t, 0, L)
    const vNow = Math.sqrt(Math.max(0, 2 * Math.max(a, 0) * s))
    const pe = d.mass * 9.8 * (d.height - s * Math.sin(rad))
    const ke = 0.5 * d.mass * vNow * vNow
    const lost = d.mu * d.mass * 9.8 * Math.cos(rad) * s

    const ground = h - 56
    const xBot = 72
    const xTop = w - 62
    const topH = Math.min(h - 176, (xTop - xBot) * Math.tan(rad))
    const yTop = ground - topH

    // 斜面
    ctx.fillStyle = 'rgba(59, 130, 246, 0.14)'
    ctx.strokeStyle = 'rgba(96, 165, 250, 0.7)'
    ctx.lineWidth = 3
    ctx.beginPath()
    ctx.moveTo(xBot, ground)
    ctx.lineTo(xTop, yTop)
    ctx.lineTo(xTop, ground)
    ctx.closePath()
    ctx.fill()
    ctx.stroke()

    // 高度参考线
    ctx.setLineDash([5, 6])
    ctx.strokeStyle = 'rgba(148, 163, 184, 0.45)'
    ctx.lineWidth = 1
    ctx.beginPath()
    ctx.moveTo(xTop, yTop)
    ctx.lineTo(xTop + 26, yTop)
    ctx.moveTo(xTop, ground)
    ctx.lineTo(xTop + 26, ground)
    ctx.stroke()
    ctx.setLineDash([])
    arrow(ctx, xTop + 16, ground, xTop + 16, yTop, 'rgba(251, 191, 36, 0.7)', 1.5)
    label(ctx, `h = ${d.height.toFixed(1)} m`, xTop + 22, (ground + yTop) / 2, {
      size: 11,
      color: '#fbbf24',
    })

    // 小球
    const frac = L > 0 ? s / L : 0
    const bx = xTop + (xBot - xTop) * frac
    const by = yTop + (ground - yTop) * frac
    ctx.fillStyle = 'rgba(251, 191, 36, 0.95)'
    ctx.strokeStyle = 'rgba(253, 230, 138, 0.95)'
    ctx.lineWidth = 2
    ctx.beginPath()
    ctx.arc(bx, by - 12, 10, 0, Math.PI * 2)
    ctx.fill()
    ctx.stroke()
    if (aState.running) {
      arrow(ctx, bx - 22, by - 12, bx - 42, by - 12, 'rgba(56, 189, 248, 0.85)', 2)
      label(ctx, `${vNow.toFixed(1)} m/s`, bx - 46, by - 20, { size: 10, align: 'right', color: '#38bdf8' })
    }

    // 能量柱
    const maxE = Math.max(0.001, d.mass * 9.8 * d.height)
    const bars = [
      { name: '重力势能', value: pe, color: 'rgba(251, 191, 36, 0.9)' },
      { name: '动能', value: ke, color: 'rgba(56, 189, 248, 0.9)' },
      { name: '机械能', value: pe + ke, color: 'rgba(74, 222, 128, 0.9)' },
    ]
    const bx0 = 24
    const by0 = 104
    bars.forEach((bar, i) => {
      const x = bx0 + i * 52
      ctx.fillStyle = 'rgba(15, 23, 42, 0.72)'
      ctx.fillRect(x, by0, 30, 92)
      ctx.fillStyle = bar.color
      const bh = (bar.value / maxE) * 92
      ctx.fillRect(x, by0 + 92 - bh, 30, bh)
      label(ctx, bar.name, x + 15, by0 + 108, { align: 'center', size: 9, color: 'rgba(148, 163, 184, 0.9)' })
      label(ctx, `${bar.value.toFixed(1)} J`, x + 15, by0 - 6, { align: 'center', size: 9, color: bar.color })
    })
    if (lost > 0.02) {
      label(ctx, `摩擦生热 ${lost.toFixed(1)} J`, bx0, by0 + 138, { size: 10, color: '#f87171' })
    }

    label(ctx, '机械能守恒', 18, 28, { size: 14 })
    label(ctx, `斜面 30° · 摩擦因数 ${d.mu.toFixed(2)}`, 18, 50, {
      size: 11,
      color: 'rgba(148, 163, 184, 0.85)',
    })
    label(
      ctx,
      !canMove ? '摩擦力过大，小球保持静止' : running ? '小球下滑中…' : aState.t > 0 ? '已到达斜面底端' : '点击「释放小球」',
      w - 18,
      28,
      { align: 'right', size: 11, color: !canMove ? '#f87171' : running ? '#fbbf24' : '#4ade80' },
    )
    label(ctx, `E机 = ${(pe + ke).toFixed(1)} J`, w - 18, 50, {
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
          <Range label="释放高度 h" value={height} display={`${height.toFixed(1)} m`} min={2} max={10} step={0.5} onChange={setHeight} />
          <Range label="小球质量 m" value={mass} display={`${mass.toFixed(1)} kg`} min={0.5} max={5} step={0.5} onChange={setMass} />
          <Range label="动摩擦因数 μ" value={mu} display={mu.toFixed(2)} min={0} max={0.4} step={0.01} onChange={setMu} />
          <div className="control control-actions">
            <button
              className="btn primary small"
              disabled={running || !canMove}
              onClick={() => {
                anim.current = { t: 0, running: true }
                setRunning(true)
              }}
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
        { label: '初始重力势能', value: `${(mass * 9.8 * height).toFixed(1)} J`, color: '#fbbf24' },
        { label: '底部动能', value: `${keBottom.toFixed(1)} J`, color: '#38bdf8' },
        { label: '摩擦生热', value: `${frictionWork.toFixed(1)} J`, color: '#f87171' },
        { label: '理论下滑时间', value: canMove ? `${fallTime.toFixed(2)} s` : '—' },
      ]}
      note="只有重力做功时，重力势能转化为动能，机械能总量保持不变。存在摩擦时，一部分机械能转化为内能，机械能减少，但能量总量仍然守恒。"
    />
  )
}

/* 5. 液体压强 */
export function LiquidPressureDemo() {
  const [depth, setDepth] = useState(2.5)
  const [density, setDensity] = useState(1000)
  const [shape, setShape] = useState('wide')
  const data = useRef({ depth, density, shape })

  useEffect(() => {
    data.current = { depth, density, shape }
  }, [depth, density, shape])

  const pressure = density * 9.8 * depth
  const area = shape === 'wide' ? 0.8 : shape === 'narrow' ? 0.3 : 0.55
  const totalForce = pressure * area

  const { wrapRef, canvasRef } = useCanvas(440, ({ ctx, w, h, t }) => {
    background(ctx, w, h)
    const d = data.current
    const top = 74
    const bottom = h - 62
    const cx = w * 0.4
    const halfTop = d.shape === 'wide' ? 118 : d.shape === 'narrow' ? 60 : 55
    const halfBot = d.shape === 'wide' ? 118 : d.shape === 'narrow' ? 60 : 118
    const fillH = clamp((d.depth / 5) * (bottom - top - 10), 4, bottom - top - 10)
    const surface = bottom - fillH
    const p = d.density * 9.8 * d.depth

    const containerPath = () => {
      ctx.beginPath()
      ctx.moveTo(cx - halfTop, top)
      ctx.lineTo(cx + halfTop, top)
      ctx.lineTo(cx + halfBot, bottom)
      ctx.lineTo(cx - halfBot, bottom)
      ctx.closePath()
    }

    // 液体
    ctx.save()
    containerPath()
    ctx.clip()
    const grd = ctx.createLinearGradient(0, surface, 0, bottom)
    grd.addColorStop(0, 'rgba(56, 189, 248, 0.16)')
    grd.addColorStop(1, 'rgba(37, 99, 235, 0.42)')
    ctx.fillStyle = grd
    ctx.fillRect(cx - 130, surface, 260, bottom - surface)
    // 液面波纹
    ctx.strokeStyle = 'rgba(125, 211, 252, 0.8)'
    ctx.lineWidth = 2
    ctx.beginPath()
    for (let x = cx - 130; x <= cx + 130; x += 4) {
      const yy = surface + Math.sin(x * 0.06 + t * 1.4) * 1.6
      if (x === cx - 130) ctx.moveTo(x, yy)
      else ctx.lineTo(x, yy)
    }
    ctx.stroke()
    // 液体中的压强示意点
    for (let i = 1; i <= 5; i++) {
      const yy = surface + ((bottom - surface) * i) / 6
      const alpha = 0.18 + (i / 6) * 0.4
      ctx.fillStyle = `rgba(226, 232, 240, ${alpha})`
      ctx.beginPath()
      ctx.arc(cx + Math.sin(t * 1.2 + i) * 16, yy, 2.2, 0, Math.PI * 2)
      ctx.fill()
    }
    ctx.restore()

    // 容器轮廓
    containerPath()
    ctx.strokeStyle = 'rgba(203, 213, 225, 0.8)'
    ctx.lineWidth = 3
    ctx.stroke()

    // 深度标注
    const dx = cx + Math.min(halfBot, halfTop) + 26
    ctx.setLineDash([4, 5])
    ctx.strokeStyle = 'rgba(148, 163, 184, 0.6)'
    ctx.lineWidth = 1
    ctx.beginPath()
    ctx.moveTo(cx - 10, surface)
    ctx.lineTo(dx, surface)
    ctx.stroke()
    ctx.setLineDash([])
    arrow(ctx, dx, surface, dx, bottom, 'rgba(251, 191, 36, 0.85)', 1.5)
    label(ctx, `h = ${d.depth.toFixed(1)} m`, dx + 6, (surface + bottom) / 2, { size: 11, color: '#fbbf24' })

    // 底部压力箭头
    for (let i = -2; i <= 2; i++) {
      const x = cx + i * (halfBot * 0.36)
      arrow(ctx, x, bottom + 4, x, bottom + 26, 'rgba(248, 113, 113, 0.85)', 1.8)
    }
    label(ctx, '液体对容器底的压力', cx, bottom + 44, { align: 'center', size: 10, color: 'rgba(248, 113, 113, 0.95)' })

    // 压强随深度柱状条
    const gx = w - 56
    const gTop = 92
    const gBot = h - 92
    const maxP = 1200 * 9.8 * 5
    const ratio = clamp(p / maxP, 0, 1)
    ctx.fillStyle = 'rgba(15, 23, 42, 0.8)'
    ctx.fillRect(gx, gTop, 24, gBot - gTop)
    const gGrd = ctx.createLinearGradient(0, gBot, 0, gTop)
    gGrd.addColorStop(0, 'rgba(248, 113, 113, 0.95)')
    gGrd.addColorStop(1, 'rgba(56, 189, 248, 0.7)')
    ctx.fillStyle = gGrd
    ctx.fillRect(gx, gBot - (gBot - gTop) * ratio, 24, (gBot - gTop) * ratio)
    ctx.strokeStyle = 'rgba(148, 163, 184, 0.5)'
    ctx.lineWidth = 1
    ctx.strokeRect(gx, gTop, 24, gBot - gTop)
    for (let i = 0; i <= 4; i++) {
      const yy = gBot - ((gBot - gTop) * i) / 4
      ctx.beginPath()
      ctx.moveTo(gx - 4, yy)
      ctx.lineTo(gx, yy)
      ctx.stroke()
    }
    label(ctx, 'p', gx + 12, gTop - 10, { align: 'center', size: 11, color: '#f87171' })
    label(ctx, `${(p / 1000).toFixed(1)} kPa`, gx + 12, gBot + 18, { align: 'center', size: 9, color: 'rgba(226, 232, 240, 0.9)' })

    label(ctx, '液体压强', 18, 28, { size: 14 })
    label(ctx, `ρ = ${d.density} kg/m³ · ${d.shape === 'wide' ? '宽口容器' : d.shape === 'narrow' ? '细长容器' : '上窄下宽'}`, 18, 50, {
      size: 11,
      color: 'rgba(148, 163, 184, 0.85)',
    })
    label(ctx, `p = ${(p / 1000).toFixed(1)} kPa`, w - 18, 28, { align: 'right', size: 13, color: '#fbbf24' })
  })

  return (
    <DemoShell
      wrapRef={wrapRef}
      canvasRef={canvasRef}
      controls={
        <>
          <Range label="液体深度 h" value={depth} display={`${depth.toFixed(1)} m`} min={0.5} max={5} step={0.1} onChange={setDepth} />
          <Range
            label="液体密度 ρ"
            value={density}
            display={`${density} kg/m³`}
            min={700}
            max={1200}
            step={50}
            onChange={setDensity}
          />
          <Choice
            label="容器形状"
            value={shape}
            onChange={setShape}
            options={[
              { value: 'wide', label: '宽口' },
              { value: 'narrow', label: '细长' },
              { value: 'cone', label: '上窄下宽' },
            ]}
          />
        </>
      }
      readouts={[
        { label: '液体压强 p', value: `${(pressure / 1000).toFixed(2)} kPa`, color: '#fbbf24' },
        { label: '底部压力 F', value: `${(totalForce / 1000).toFixed(1)} kN`, color: '#f87171' },
        { label: '液体深度', value: `${depth.toFixed(1)} m` },
        { label: '液体密度', value: `${density} kg/m³` },
      ]}
      note="液体压强 p = ρgh，只与液体密度和深度有关，与容器形状、液体总量无关。深度越深、密度越大，压强越大；容器底受到的压力还取决于底面积。"
    />
  )
}

/* 6. 热膨胀 */
export function ThermalExpansionDemo() {
  const [deltaT, setDeltaT] = useState(80)
  const [material, setMaterial] = useState('aluminum')
  const [length, setLength] = useState(1.5)
  const data = useRef({ deltaT, material, length })

  useEffect(() => {
    data.current = { deltaT, material, length }
  }, [deltaT, material, length])

  const alpha = MATERIALS[material].alpha
  const expansion = alpha * length * deltaT
  const newLength = length + expansion

  const { wrapRef, canvasRef } = useCanvas(440, ({ ctx, w, h, t }) => {
    background(ctx, w, h)
    const d = data.current
    const mat = MATERIALS[d.material]
    const dL = mat.alpha * d.length * d.deltaT
    const basePx = 150 + ((d.length - 0.5) / 2.5) * 80
    const dLPx = clamp(dL * 5000, -55, 92)
    const rodX = 72
    const rodY = h * 0.5
    const rodH = 30
    const rodW = basePx + dLPx

    // 刻度尺
    const rulerY = rodY - 52
    ctx.strokeStyle = 'rgba(148, 163, 184, 0.55)'
    ctx.lineWidth = 2
    ctx.beginPath()
    ctx.moveTo(rodX - 6, rulerY)
    ctx.lineTo(rodX + basePx + 12, rulerY)
    ctx.stroke()
    const ticks = Math.max(5, Math.round(d.length * 10))
    for (let i = 0; i <= ticks; i++) {
      const x = rodX + (basePx * i) / ticks
      ctx.strokeStyle = 'rgba(148, 163, 184, 0.5)'
      ctx.lineWidth = 1
      ctx.beginPath()
      ctx.moveTo(x, rulerY)
      ctx.lineTo(x, rulerY + (i % 5 === 0 ? 9 : 5))
      ctx.stroke()
      if (i % 5 === 0) {
        label(ctx, `${((d.length * i) / ticks).toFixed(1)}`, x, rulerY - 6, {
          align: 'center',
          size: 9,
          color: 'rgba(148, 163, 184, 0.75)',
        })
      }
    }
    label(ctx, '刻度 / m', rodX + basePx + 16, rulerY + 4, { size: 9, color: 'rgba(148, 163, 184, 0.7)' })

    // 原长虚线框
    ctx.setLineDash([5, 6])
    ctx.strokeStyle = 'rgba(148, 163, 184, 0.55)'
    ctx.lineWidth = 1.5
    ctx.beginPath()
    ctx.roundRect(rodX, rodY - rodH / 2, basePx, rodH, 8)
    ctx.stroke()
    ctx.setLineDash([])
    label(ctx, '原长', rodX, rodY + rodH / 2 + 20, { size: 9, color: 'rgba(148, 163, 184, 0.75)' })

    // 金属棒
    const hot = clamp(d.deltaT / 200, 0, 1)
    const color = d.deltaT >= 0 ? `rgba(251, ${Math.round(180 - hot * 90)}, ${Math.round(60 - hot * 20)}, 0.92)` : 'rgba(125, 211, 252, 0.9)'
    ctx.save()
    ctx.shadowColor = d.deltaT >= 0 ? 'rgba(251, 146, 60, 0.75)' : 'rgba(56, 189, 248, 0.6)'
    ctx.shadowBlur = 10 + Math.sin(t * 2.4) * 4 + hot * 18
    ctx.fillStyle = color
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.4)'
    ctx.lineWidth = 1.5
    ctx.beginPath()
    ctx.roundRect(rodX, rodY - rodH / 2, Math.max(30, rodW), rodH, 9)
    ctx.fill()
    ctx.stroke()
    ctx.restore()

    // 棒端标记
    const endX = rodX + Math.max(30, rodW)
    ctx.fillStyle = 'rgba(251, 191, 36, 0.95)'
    ctx.beginPath()
    ctx.arc(endX, rodY, 4, 0, Math.PI * 2)
    ctx.fill()

    // 伸长量标注
    if (Math.abs(dLPx) > 2) {
      const dir = dLPx >= 0 ? 1 : -1
      arrow(ctx, rodX + basePx, rodY + 34, endX, rodY + 34, dir > 0 ? 'rgba(74, 222, 128, 0.95)' : 'rgba(56, 189, 248, 0.95)', 1.5)
      label(
        ctx,
        `ΔL = ${(dL * 1000).toFixed(2)} mm`,
        (rodX + basePx + endX) / 2,
        rodY + 52,
        { align: 'center', size: 11, color: dir > 0 ? '#4ade80' : '#38bdf8' },
      )
    }

    label(ctx, '热膨胀', 18, 28, { size: 14 })
    label(ctx, `${mat.label} · α = ${(mat.alpha * 1e6).toFixed(0)} × 10⁻⁶/℃`, 18, 50, {
      size: 11,
      color: 'rgba(148, 163, 184, 0.85)',
    })
    label(ctx, `ΔT = ${d.deltaT >= 0 ? '+' : ''}${d.deltaT} ℃`, w - 18, 28, {
      align: 'right',
      size: 13,
      color: d.deltaT >= 0 ? '#fbbf24' : '#38bdf8',
    })
    label(ctx, `L = ${(d.length + dL).toFixed(4)} m`, w - 18, 50, {
      align: 'right',
      size: 11,
      color: 'rgba(148, 163, 184, 0.85)',
    })
    label(ctx, '为便于观察，伸长量已按比例放大显示', w - 18, h - 22, {
      align: 'right',
      size: 9,
      color: 'rgba(148, 163, 184, 0.55)',
    })
  })

  return (
    <DemoShell
      wrapRef={wrapRef}
      canvasRef={canvasRef}
      controls={
        <>
          <Range
            label="温度变化 ΔT"
            value={deltaT}
            display={`${deltaT >= 0 ? '+' : ''}${deltaT} ℃`}
            min={-50}
            max={200}
            step={5}
            onChange={setDeltaT}
          />
          <Choice
            label="材料"
            value={material}
            onChange={setMaterial}
            options={[
              { value: 'aluminum', label: '铝' },
              { value: 'steel', label: '钢' },
              { value: 'copper', label: '铜' },
            ]}
          />
          <Range label="原长 L₀" value={length} display={`${length.toFixed(2)} m`} min={0.5} max={3} step={0.1} onChange={setLength} />
          <div className="control control-actions">
            <button
              className="btn ghost small"
              onClick={() => {
                setDeltaT(80)
                setMaterial('aluminum')
                setLength(1.5)
              }}
            >
              重置
            </button>
          </div>
        </>
      }
      readouts={[
        { label: '线膨胀系数 α', value: `${(alpha * 1e6).toFixed(0)} × 10⁻⁶/℃` },
        { label: '伸长量 ΔL', value: `${(expansion * 1000).toFixed(2)} mm`, color: expansion >= 0 ? '#4ade80' : '#38bdf8' },
        { label: '现长 L', value: `${newLength.toFixed(4)} m` },
        { label: '温度变化', value: `${deltaT >= 0 ? '+' : ''}${deltaT} ℃` },
      ]}
      note="固体线膨胀公式 ΔL = αL₀ΔT。材料不同，线膨胀系数不同；温度升高时伸长，降低时收缩。工程中要预留伸缩缝，避免热胀冷缩造成破坏。"
    />
  )
}

/* 7. 电阻定律 */
export function ResistanceDemo() {
  const [length, setLength] = useState(1)
  const [area, setArea] = useState(1)
  const [material, setMaterial] = useState('copper')
  const data = useRef({ length, area, material })

  useEffect(() => {
    data.current = { length, area, material }
  }, [length, area, material])

  const rho = RESISTIVITY[material].rho
  const resistance = (rho * length) / (area * 1e-6)
  const voltage = SUPPLY_V
  const current = voltage / (resistance + SERIES_R)
  const power = voltage * current

  const { wrapRef, canvasRef } = useCanvas(440, ({ ctx, w, h, t }) => {
    background(ctx, w, h)
    const d = data.current
    const mat = RESISTIVITY[d.material]
    const R = (mat.rho * d.length) / (d.area * 1e-6)
    const I = SUPPLY_V / (R + SERIES_R)
    const xL = 64
    const xR = w - 64
    const yTop = 132
    const yBot = h - 96
    const barL = xL + 26
    const barR = xR - 26
    const sliderX = barL + (d.length / 2) * (barR - barL)

    // 外电路
    ctx.strokeStyle = 'rgba(148, 163, 184, 0.65)'
    ctx.lineWidth = 2
    ctx.beginPath()
    ctx.moveTo(xL, yTop)
    ctx.lineTo(xL, yBot)
    ctx.lineTo(xR, yBot)
    ctx.lineTo(xR, yTop)
    ctx.stroke()

    // 滑动变阻器底座
    ctx.fillStyle = 'rgba(100, 116, 139, 0.35)'
    ctx.beginPath()
    ctx.roundRect(barL - 8, yTop - 10, barR - barL + 16, 20, 8)
    ctx.fill()
    ctx.strokeStyle = 'rgba(148, 163, 184, 0.55)'
    ctx.lineWidth = 1
    ctx.beginPath()
    ctx.roundRect(barL - 8, yTop - 10, barR - barL + 16, 20, 8)
    ctx.stroke()

    // 有效电阻丝
    ctx.strokeStyle = 'rgba(203, 213, 225, 0.3)'
    ctx.lineWidth = clamp(3 + d.area * 1.8, 4, 11)
    ctx.beginPath()
    ctx.moveTo(barL, yTop)
    ctx.lineTo(barR, yTop)
    ctx.stroke()
    ctx.strokeStyle = mat.color
    ctx.beginPath()
    ctx.moveTo(barL, yTop)
    ctx.lineTo(sliderX, yTop)
    ctx.stroke()

    // 滑片
    ctx.fillStyle = 'rgba(251, 191, 36, 0.95)'
    ctx.beginPath()
    ctx.roundRect(sliderX - 7, yTop - 26, 14, 18, 4)
    ctx.fill()
    label(ctx, '滑片', sliderX, yTop - 34, { align: 'center', size: 9, color: '#fbbf24' })

    // 电池
    const batteryY = yBot
    ctx.strokeStyle = 'rgba(226, 232, 240, 0.9)'
    ctx.lineWidth = 3
    ctx.beginPath()
    ctx.moveTo(w / 2 - 22, batteryY - 16)
    ctx.lineTo(w / 2 - 22, batteryY + 16)
    ctx.moveTo(w / 2 + 22, batteryY - 9)
    ctx.lineTo(w / 2 + 22, batteryY + 9)
    ctx.stroke()
    label(ctx, `${SUPPLY_V} V`, w / 2, batteryY + 34, { align: 'center', size: 11, color: 'rgba(226, 232, 240, 0.9)' })
    label(ctx, '+', w / 2 - 32, batteryY + 5, { size: 12, color: '#f87171' })
    label(ctx, '−', w / 2 + 30, batteryY + 5, { size: 12, color: '#38bdf8' })
    label(ctx, `串联保护电阻 ${SERIES_R} Ω`, xL + 8, yBot + 28, {
      size: 9,
      color: 'rgba(148, 163, 184, 0.75)',
    })

    // 电流粒子
    const perim = 2 * (xR - xL) + 2 * (yBot - yTop)
    const speed = clamp(I * 3.2, 0.12, 1.4)
    const phase = (t * speed) % 1
    for (let i = 0; i < 20; i++) {
      let s = ((phase + i / 20) % 1) * perim
      let x = xL
      let y = yTop
      if (s < yBot - yTop) {
        y = yTop + s
      } else if (s < (yBot - yTop) + (xR - xL)) {
        y = yBot
        x = xL + (s - (yBot - yTop))
      } else if (s < 2 * (yBot - yTop) + (xR - xL)) {
        x = xR
        y = yBot - (s - (yBot - yTop) - (xR - xL))
      } else {
        y = yTop
        x = xR - (s - 2 * (yBot - yTop) - (xR - xL))
      }
      ctx.fillStyle = 'rgba(56, 189, 248, 0.9)'
      ctx.beginPath()
      ctx.arc(x, y, 2.2, 0, Math.PI * 2)
      ctx.fill()
    }

    // 电流方向
    label(ctx, '电流方向 →', xL + 10, yBot - 14, { size: 10, color: 'rgba(56, 189, 248, 0.95)' })

    label(ctx, '电阻定律', 18, 28, { size: 14 })
    label(ctx, `${mat.label} · ρ = ${(mat.rho * 1e8).toFixed(1)} × 10⁻⁸ Ω·m`, 18, 50, {
      size: 11,
      color: 'rgba(148, 163, 184, 0.85)',
    })
    label(ctx, `L = ${d.length.toFixed(2)} m · S = ${d.area.toFixed(1)} mm²`, w - 18, 28, {
      align: 'right',
      size: 11,
      color: 'rgba(148, 163, 184, 0.9)',
    })
    label(ctx, `R = ${R < 1000 ? `${R.toFixed(2)} Ω` : `${(R / 1000).toFixed(2)} kΩ`}`, w - 18, 50, {
      align: 'right',
      size: 13,
      color: '#fbbf24',
    })
    label(ctx, `I = ${I >= 0.1 ? `${I.toFixed(2)} A` : `${(I * 1000).toFixed(0)} mA`}`, w - 18, 72, {
      align: 'right',
      size: 11,
      color: '#38bdf8',
    })
  })

  return (
    <DemoShell
      wrapRef={wrapRef}
      canvasRef={canvasRef}
      controls={
        <>
          <Range label="导体长度 L" value={length} display={`${length.toFixed(2)} m`} min={0.2} max={2} step={0.05} onChange={setLength} />
          <Range label="横截面积 S" value={area} display={`${area.toFixed(1)} mm²`} min={0.5} max={4} step={0.1} onChange={setArea} />
          <Choice
            label="导体材料"
            value={material}
            onChange={setMaterial}
            options={[
              { value: 'copper', label: '铜' },
              { value: 'aluminum', label: '铝' },
              { value: 'nichrome', label: '镍铬合金' },
            ]}
          />
          <div className="control control-actions">
            <button
              className="btn ghost small"
              onClick={() => {
                setLength(1)
                setArea(1)
                setMaterial('copper')
              }}
            >
              重置
            </button>
          </div>
        </>
      }
      readouts={[
        { label: '电阻 R', value: resistance < 1000 ? `${resistance.toFixed(2)} Ω` : `${(resistance / 1000).toFixed(2)} kΩ`, color: '#fbbf24' },
        { label: '电流 I', value: current >= 0.1 ? `${current.toFixed(2)} A` : `${(current * 1000).toFixed(1)} mA`, color: '#38bdf8' },
        { label: '电阻率 ρ', value: `${(rho * 1e8).toFixed(1)} × 10⁻⁸ Ω·m` },
        { label: '电功率 P', value: power >= 1 ? `${power.toFixed(1)} W` : `${(power * 1000).toFixed(0)} mW` },
      ]}
      note="电阻定律 R = ρL/S。导体越长、横截面积越小、电阻率越大，电阻就越大。电路串联了 2 Ω 保护电阻，避免调节到较小阻值时电流过大；滑动变阻器正是通过改变接入电路的导线长度来调节电阻和电流。"
    />
  )
}

/* 8. 电磁感应 */
export function InductionDemo() {
  const [speed, setSpeed] = useState(2)
  const [turns, setTurns] = useState(500)
  const [field, setField] = useState(0.5)
  const [motion, setMotion] = useState('toward')
  const data = useRef({ speed, turns, field, motion })
  const needle = useRef(0)

  useEffect(() => {
    data.current = { speed, turns, field, motion }
    needle.current = 0
  }, [speed, turns, field, motion])

  const emf = turns * field * speed * 0.25
  const current = emf / 250
  const dflux = emf / turns

  const { wrapRef, canvasRef } = useCanvas(440, ({ ctx, w, h, dt, t }) => {
    background(ctx, w, h)
    const d = data.current
    const sign = d.motion === 'toward' ? 1 : -1
    const e = d.turns * d.field * d.speed * 0.25
    const i = e / 250
    const dirText = sign > 0 ? '逆时针' : '顺时针'

    needle.current += ((sign * clamp(i * 1.4, 0.15, 1.1)) - needle.current) * Math.min(1, dt * 7)

    const cx = w * 0.62
    const cy = h * 0.48
    const p = (t * d.speed * 0.12) % 1
    const magnetX = d.motion === 'toward' ? cx - 176 + p * 96 : cx - 78 - p * 96
    const coilLeft = cx - 46
    const coilRight = cx + 46

    // 磁感线
    ctx.setLineDash([4, 6])
    for (let k = 0; k < 3; k++) {
      ctx.strokeStyle = `rgba(56, 189, 248, ${0.12 + k * 0.06})`
      ctx.lineWidth = 1
      ctx.beginPath()
      ctx.ellipse(magnetX + 10, cy, 60 + k * 22, 34 + k * 14, 0, -1.1, 1.1)
      ctx.stroke()
    }
    ctx.setLineDash([])

    // 线圈
    const loops = clamp(Math.round(d.turns / 80), 5, 12)
    for (let k = 0; k < loops; k++) {
      const x = coilLeft + ((coilRight - coilLeft) * k) / Math.max(1, loops - 1)
      ctx.strokeStyle = k % 2 === 0 ? 'rgba(251, 191, 36, 0.9)' : 'rgba(245, 158, 11, 0.65)'
      ctx.lineWidth = 2.4
      ctx.beginPath()
      ctx.ellipse(x, cy, 10, 58, 0, 0, Math.PI * 2)
      ctx.stroke()
    }
    label(ctx, `${d.turns} 匝线圈`, cx, cy + 82, { align: 'center', size: 11, color: 'rgba(251, 191, 36, 0.95)' })

    // 磁铁
    const mW = 76
    const mH = 34
    ctx.fillStyle = 'rgba(56, 189, 248, 0.9)'
    ctx.beginPath()
    ctx.roundRect(magnetX - mW / 2, cy - mH / 2, mW / 2, mH, [7, 0, 0, 7])
    ctx.fill()
    ctx.fillStyle = 'rgba(248, 113, 113, 0.92)'
    ctx.beginPath()
    ctx.roundRect(magnetX, cy - mH / 2, mW / 2, mH, [0, 7, 7, 0])
    ctx.fill()
    label(ctx, 'S', magnetX - mW / 4, cy + 5, { align: 'center', size: 16, color: '#0b1220', weight: 800 })
    label(ctx, 'N', magnetX + mW / 4, cy + 5, { align: 'center', size: 16, color: '#0b1220', weight: 800 })

    // 运动方向箭头
    const dir = d.motion === 'toward' ? 1 : -1
    arrow(ctx, magnetX + dir * (mW / 2 + 6), cy - 30, magnetX + dir * (mW / 2 + 36), cy - 30, 'rgba(226, 232, 240, 0.7)', 1.8)
    label(ctx, `${d.speed.toFixed(1)} m/s`, magnetX + dir * (mW / 2 + 22), cy - 40, {
      align: 'center',
      size: 10,
      color: 'rgba(226, 232, 240, 0.8)',
    })
    label(ctx, d.motion === 'toward' ? '磁铁靠近线圈' : '磁铁远离线圈', magnetX, cy + 46, {
      align: 'center',
      size: 10,
      color: 'rgba(148, 163, 184, 0.9)',
    })

    // 电流方向指示
    const iconX = w - 66
    const iconY = h - 62
    ctx.strokeStyle = 'rgba(56, 189, 248, 0.9)'
    ctx.lineWidth = 2
    ctx.beginPath()
    ctx.arc(iconX, iconY, 20, sign > 0 ? 0.4 : -0.4, sign > 0 ? 5.2 : 3.9, sign < 0)
    ctx.stroke()
    arrow(
      ctx,
      iconX + Math.cos(sign > 0 ? 5.2 : 3.9) * 20,
      iconY + Math.sin(sign > 0 ? 5.2 : 3.9) * 20,
      iconX + Math.cos(sign > 0 ? 5.7 : 3.4) * 20,
      iconY + Math.sin(sign > 0 ? 5.7 : 3.4) * 20,
      'rgba(56, 189, 248, 0.95)',
      2,
    )
    label(ctx, dirText, iconX, iconY + 40, { align: 'center', size: 10, color: '#38bdf8' })

    label(ctx, '电磁感应', 18, 28, { size: 14 })
    label(ctx, `B = ${d.field.toFixed(1)} T · v = ${d.speed.toFixed(1)} m/s`, 18, 50, {
      size: 11,
      color: 'rgba(148, 163, 184, 0.85)',
    })
    label(ctx, `ε = ${e.toFixed(0)} V`, w - 18, 28, { align: 'right', size: 13, color: '#fbbf24' })
    label(ctx, `I = ${i.toFixed(2)} A`, w - 18, 50, { align: 'right', size: 11, color: '#38bdf8' })
  })

  return (
    <DemoShell
      wrapRef={wrapRef}
      canvasRef={canvasRef}
      controls={
        <>
          <Range label="磁铁运动速度 v" value={speed} display={`${speed.toFixed(1)} m/s`} min={0.5} max={5} step={0.5} onChange={setSpeed} />
          <Range label="线圈匝数 N" value={turns} unit=" 匝" min={100} max={1000} step={50} onChange={setTurns} />
          <Range label="磁感应强度 B" value={field} display={`${field.toFixed(1)} T`} min={0.1} max={1} step={0.1} onChange={setField} />
          <Choice
            label="磁铁运动"
            value={motion}
            onChange={setMotion}
            options={[
              { value: 'toward', label: '靠近' },
              { value: 'away', label: '远离' },
            ]}
          />
        </>
      }
      readouts={[
        { label: '感应电动势 ε', value: `${emf.toFixed(0)} V`, color: '#fbbf24' },
        { label: '感应电流 I', value: `${current.toFixed(2)} A`, color: '#38bdf8' },
        { label: '磁通量变化率', value: `${dflux.toFixed(3)} Wb/s` },
        { label: '电流方向', value: motion === 'toward' ? '逆时针' : '顺时针' },
      ]}
      note="闭合回路中磁通量变化会产生感应电流，ε = NΔΦ/Δt。磁铁运动越快、匝数越多、磁场越强，感应电动势越大；楞次定律决定感应电流的方向总是阻碍磁通量的变化。"
    />
  )
}
