import { useEffect, useRef, useState } from 'react'
import { background, label, arrow, DemoShell, Range, Choice, clamp, useCanvas } from './shared.jsx'

/* 1. 静摩擦与滑动摩擦 */
export function FrictionDemo() {
  const [pull, setPull] = useState(12)
  const [mu, setMu] = useState(0.25)
  const [mass, setMass] = useState(2)
  const data = useRef({ pull, mu, mass })
  const anim = useRef({ x: 0, v: 0 })

  useEffect(() => {
    data.current = { pull, mu, mass }
    anim.current = { x: 0, v: 0 }
  }, [pull, mu, mass])

  const g = 9.8
  const fk = mu * mass * g
  const fmax = mu * 1.25 * mass * g
  const moving = pull > fmax
  const friction = moving ? fk : pull
  const acc = moving ? (pull - fk) / mass : 0

  const { wrapRef, canvasRef } = useCanvas(440, ({ ctx, w, h, dt }) => {
    background(ctx, w, h)
    const d = data.current
    const kinetic = d.mu * d.mass * 9.8
    const maxStatic = d.mu * 1.25 * d.mass * 9.8
    const sliding = d.pull > maxStatic
    const f = sliding ? kinetic : d.pull
    const a = sliding ? (d.pull - kinetic) / d.mass : 0
    const st = anim.current

    if (sliding) {
      st.v += a * dt
      st.x += st.v * dt
      if (st.x > 3.8) {
        st.x = 0
        st.v = 0
      }
    } else {
      st.x = 0
      st.v = 0
    }

    const ground = h - 74
    const x0 = 54
    const track = w - 108
    const bx = x0 + (st.x / 3.8) * track
    const bw = 54
    const bh = 38
    const by = ground - bh
    const cy = by + bh / 2

    ctx.fillStyle = 'rgba(30, 41, 59, 0.85)'
    ctx.fillRect(0, ground, w, h - ground)
    ctx.strokeStyle = 'rgba(148, 163, 184, 0.55)'
    ctx.lineWidth = 2
    ctx.beginPath()
    ctx.moveTo(0, ground)
    ctx.lineTo(w, ground)
    ctx.stroke()

    // 地面斜纹
    ctx.strokeStyle = 'rgba(148, 163, 184, 0.22)'
    ctx.lineWidth = 1
    for (let x = 8; x < w; x += 18) {
      ctx.beginPath()
      ctx.moveTo(x, ground + 4)
      ctx.lineTo(x + 10, h - 6)
      ctx.stroke()
    }

    // 位移刻度
    ctx.strokeStyle = 'rgba(148, 163, 184, 0.16)'
    for (let i = 0; i <= 4; i++) {
      const x = x0 + (track * i) / 4
      ctx.beginPath()
      ctx.moveTo(x, ground - 4)
      ctx.lineTo(x, ground + 5)
      ctx.stroke()
      label(ctx, `${i} m`, x, ground + 20, { size: 9, align: 'center', color: 'rgba(148, 163, 184, 0.6)' })
    }

    // 物块
    ctx.fillStyle = 'rgba(180, 83, 9, 0.92)'
    ctx.strokeStyle = 'rgba(253, 230, 138, 0.9)'
    ctx.lineWidth = 2
    ctx.beginPath()
    ctx.roundRect(bx, by, bw, bh, 6)
    ctx.fill()
    ctx.stroke()
    ctx.strokeStyle = 'rgba(120, 53, 15, 0.8)'
    ctx.lineWidth = 1
    for (let i = 1; i < 3; i++) {
      ctx.beginPath()
      ctx.moveTo(bx + 6, by + (bh * i) / 3)
      ctx.lineTo(bx + bw - 6, by + (bh * i) / 3)
      ctx.stroke()
    }

    // 运动拖影
    if (sliding) {
      for (let i = 1; i <= 3; i++) {
        ctx.strokeStyle = `rgba(56, 189, 248, ${0.32 - i * 0.07})`
        ctx.lineWidth = 2
        ctx.beginPath()
        ctx.moveTo(bx - i * 13, cy - 10 + i * 3)
        ctx.lineTo(bx - i * 13 - 10, cy - 10 + i * 3)
        ctx.stroke()
      }
    }

    // 拉力与摩擦力
    const pullLen = 26 + Math.min(96, d.pull * 2.4)
    arrow(ctx, bx + bw, cy - 9, bx + bw + pullLen, cy - 9, '#38bdf8', 3)
    label(ctx, `F = ${d.pull.toFixed(0)} N`, bx + bw + pullLen / 2, cy - 18, {
      size: 11,
      align: 'center',
      color: '#38bdf8',
    })
    const fLen = 20 + Math.min(70, f * 2.2)
    arrow(ctx, bx, cy + 9, bx - fLen, cy + 9, '#f87171', 3)
    label(ctx, `f = ${f.toFixed(1)} N`, bx - fLen / 2, cy + 28, {
      size: 11,
      align: 'center',
      color: '#f87171',
    })

    // 重力与支持力
    arrow(ctx, bx + bw * 0.3, by + bh, bx + bw * 0.3, by + bh + 28, 'rgba(148, 163, 184, 0.85)', 2)
    label(ctx, 'mg', bx + bw * 0.3 + 5, by + bh + 30, { size: 10, color: 'rgba(148, 163, 184, 0.85)' })
    arrow(ctx, bx + bw * 0.7, by, bx + bw * 0.7, by - 26, 'rgba(74, 222, 128, 0.85)', 2)
    label(ctx, 'N', bx + bw * 0.7 + 5, by - 24, { size: 10, color: '#4ade80' })

    // 最大静摩擦参考线
    const barX = 24
    const barW = Math.min(140, w * 0.3)
    ctx.fillStyle = 'rgba(15, 23, 42, 0.75)'
    ctx.fillRect(barX, 62, barW, 10)
    ctx.fillStyle = 'rgba(248, 113, 113, 0.85)'
    ctx.fillRect(barX, 62, barW * clamp(f / Math.max(1, maxStatic), 0, 1), 10)
    label(ctx, '摩擦力 / 最大静摩擦', barX, 56, { size: 9, color: 'rgba(148, 163, 184, 0.75)' })

    label(ctx, `质量 ${d.mass.toFixed(1)} kg · μk ${d.mu.toFixed(2)}`, 18, 28, { size: 13 })
    label(
      ctx,
      sliding ? '已开始滑动，摩擦力为滑动摩擦' : '保持静止，静摩擦力与拉力平衡',
      w - 18,
      28,
      { align: 'right', size: 12, color: sliding ? '#fbbf24' : '#4ade80' },
    )
    label(ctx, sliding ? `加速度 ${a.toFixed(2)} m/s²` : '加速度 0（静止）', w - 18, 50, {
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
          <Range label="水平拉力 F" value={pull} unit=" N" min={0} max={40} step={1} onChange={setPull} />
          <Range label="动摩擦因数 μk" value={mu} display={mu.toFixed(2)} min={0.05} max={0.6} step={0.01} onChange={setMu} />
          <Range label="物块质量 m" value={mass} unit=" kg" min={1} max={5} step={0.5} onChange={setMass} />
        </>
      }
      readouts={[
        { label: '摩擦力 f', value: `${friction.toFixed(1)} N` },
        { label: '最大静摩擦', value: `${fmax.toFixed(1)} N` },
        { label: '加速度 a', value: moving ? `${acc.toFixed(2)} m/s²` : '0（静止）' },
        { label: '运动状态', value: moving ? '已开始滑动' : '保持静止', color: moving ? '#fbbf24' : '#4ade80' },
      ]}
      note="静摩擦力会随外力增大而增大，但不会超过最大静摩擦力；外力超过这一限度后，物块开始滑动，摩擦力变为 f = μk N，此时合力为拉力减去滑动摩擦力。"
    />
  )
}

/* 2. 牛顿第二定律 */
export function NewtonSecondDemo() {
  const [push, setPush] = useState(14)
  const [mass, setMass] = useState(2)
  const [mu, setMu] = useState(0.1)
  const data = useRef({ push, mass, mu })

  useEffect(() => {
    data.current = { push, mass, mu }
  }, [push, mass, mu])

  const g = 9.8
  const L = 5
  const friction = mu * mass * g
  const net = Math.max(0, push - friction)
  const acc = net / mass
  const timeEnd = acc > 0.01 ? Math.sqrt((2 * L) / acc) : Infinity
  const vEnd = acc > 0.01 ? acc * timeEnd : 0
  const s2 = acc > 0.01 ? 0.5 * acc * Math.min(2, timeEnd) ** 2 : 0

  const { wrapRef, canvasRef } = useCanvas(440, ({ ctx, w, h, t }) => {
    background(ctx, w, h)
    const d = data.current
    const f = d.mu * d.mass * 9.8
    const a = Math.max(0, (d.push - f) / d.mass)
    const total = a > 0.01 ? Math.sqrt((2 * L) / a) : 0
    const phase = total > 0 ? t % (total + 1) : 0
    const s = clamp(0.5 * a * Math.min(phase, total) ** 2, 0, L)
    const v = a * Math.min(phase, total)
    const ground = h - 92
    const x0 = 56
    const track = w - 112
    const cx = x0 + (s / L) * track
    const cartW = 58
    const cartH = 26
    const cy = ground - cartH - 10

    // 轨道
    ctx.fillStyle = 'rgba(30, 41, 59, 0.9)'
    ctx.fillRect(0, ground + 12, w, h - ground - 12)
    ctx.strokeStyle = 'rgba(148, 163, 184, 0.55)'
    ctx.lineWidth = 6
    ctx.beginPath()
    ctx.moveTo(0, ground + 12)
    ctx.lineTo(w, ground + 12)
    ctx.stroke()
    ctx.strokeStyle = 'rgba(148, 163, 184, 0.45)'
    ctx.lineWidth = 2
    ctx.beginPath()
    ctx.moveTo(0, ground)
    ctx.lineTo(w, ground)
    ctx.stroke()

    // 距离刻度
    for (let i = 0; i <= 5; i++) {
      const x = x0 + (track * i) / 5
      ctx.strokeStyle = 'rgba(148, 163, 184, 0.32)'
      ctx.lineWidth = 1
      ctx.beginPath()
      ctx.moveTo(x, ground + 6)
      ctx.lineTo(x, ground + 20)
      ctx.stroke()
      label(ctx, `${i} m`, x, ground + 38, { size: 9, align: 'center', color: 'rgba(148, 163, 184, 0.65)' })
    }

    // 小车
    ctx.fillStyle = '#fbbf24'
    ctx.strokeStyle = '#fef3c7'
    ctx.lineWidth = 2
    ctx.beginPath()
    ctx.roundRect(cx, cy, cartW, cartH, 6)
    ctx.fill()
    ctx.stroke()
    ctx.fillStyle = 'rgba(15, 23, 42, 0.9)'
    ctx.beginPath()
    ctx.roundRect(cx + 13, cy - 12, cartW - 28, 13, 3)
    ctx.fill()
    ctx.fillStyle = '#0f172a'
    ctx.beginPath()
    ctx.arc(cx + 15, cy + cartH, 8, 0, Math.PI * 2)
    ctx.arc(cx + cartW - 15, cy + cartH, 8, 0, Math.PI * 2)
    ctx.fill()
    ctx.strokeStyle = 'rgba(226, 232, 240, 0.55)'
    ctx.lineWidth = 2
    ctx.beginPath()
    ctx.arc(cx + 15, cy + cartH, 4, 0, Math.PI * 2)
    ctx.arc(cx + cartW - 15, cy + cartH, 4, 0, Math.PI * 2)
    ctx.stroke()

    // 速度拖影
    if (v > 0.2) {
      for (let i = 1; i <= 4; i++) {
        ctx.strokeStyle = `rgba(56, 189, 248, ${0.38 - i * 0.07})`
        ctx.lineWidth = 2
        ctx.beginPath()
        ctx.moveTo(cx - i * 13, cy + 6)
        ctx.lineTo(cx - i * 13 - 12, cy + 6)
        ctx.stroke()
      }
    }

    // 力箭头
    const pushLen = 24 + Math.min(92, d.push * 2.3)
    arrow(ctx, cx + cartW, cy + cartH / 2 - 6, cx + cartW + pushLen, cy + cartH / 2 - 6, '#38bdf8', 3)
    label(ctx, `F = ${d.push.toFixed(0)} N`, cx + cartW + pushLen / 2, cy - 22, {
      size: 10,
      align: 'center',
      color: '#38bdf8',
    })
    if (f > 0.1) {
      arrow(ctx, cx, cy + cartH / 2 + 6, cx - Math.min(64, 16 + f * 1.6), cy + cartH / 2 + 6, '#f87171', 2.5)
      label(ctx, `f = ${f.toFixed(1)} N`, cx - 18, cy + cartH + 22, { size: 10, align: 'center', color: '#f87171' })
    }

    label(ctx, `a = ${a.toFixed(2)} m/s²`, 18, 28, { size: 13 })
    label(ctx, `当前速度 ${v.toFixed(2)} m/s · 位移 ${s.toFixed(2)} m`, 18, 50, {
      size: 10,
      color: 'rgba(148, 163, 184, 0.85)',
    })
    label(ctx, a > 0.01 ? '合外力不为零，小车加速' : '推力不足以克服摩擦，小车静止', w - 18, 28, {
      align: 'right',
      size: 11,
      color: a > 0.01 ? '#4ade80' : '#f87171',
    })
  })

  return (
    <DemoShell
      wrapRef={wrapRef}
      canvasRef={canvasRef}
      controls={
        <>
          <Range label="水平推力 F" value={push} unit=" N" min={0} max={40} step={1} onChange={setPush} />
          <Range label="小车质量 m" value={mass} unit=" kg" min={1} max={10} step={0.5} onChange={setMass} />
          <Range label="摩擦因数 μ" value={mu} display={mu.toFixed(2)} min={0} max={0.5} step={0.01} onChange={setMu} />
        </>
      }
      readouts={[
        { label: '加速度 a', value: `${acc.toFixed(2)} m/s²` },
        { label: '末速度 v', value: acc > 0.01 ? `${vEnd.toFixed(2)} m/s` : '0 m/s' },
        { label: '通过 5 m 用时', value: acc > 0.01 ? `${timeEnd.toFixed(2)} s` : '—' },
        { label: '前 2 s 位移', value: `${s2.toFixed(2)} m` },
      ]}
      note="根据 F合 = ma，加速度由合外力决定。水平方向上合外力等于推力减去滑动摩擦力，因此增大推力或减小质量都能提高加速度；如果推力不超过最大静摩擦力，小车仍然保持静止。"
    />
  )
}

/* 3. 阿特伍德机 */
export function AtwoodDemo() {
  const [m1, setM1] = useState(3)
  const [m2, setM2] = useState(2)
  const data = useRef({ m1, m2 })

  useEffect(() => {
    data.current = { m1, m2 }
  }, [m1, m2])

  const g = 9.8
  const acc = (m1 - m2) * g / (m1 + m2)
  const tension = (2 * m1 * m2 * g) / (m1 + m2)
  const direction = Math.abs(m1 - m2) < 0.01 ? '两侧平衡' : m1 > m2 ? 'm1 下降' : 'm2 下降'

  const { wrapRef, canvasRef } = useCanvas(440, ({ ctx, w, h, t }) => {
    background(ctx, w, h)
    const d = data.current
    const a = (d.m1 - d.m2) * 9.8 / (d.m1 + d.m2)
    const T = (2 * d.m1 * d.m2 * 9.8) / (d.m1 + d.m2)
    const sign = Math.abs(a) < 0.01 ? 0 : Math.sign(a)
    const cx = w * 0.5
    const pulleyY = 76
    const R = 27

    // 支架
    ctx.fillStyle = 'rgba(51, 65, 85, 0.9)'
    ctx.fillRect(cx - 6, 26, 12, pulleyY - 26)
    ctx.fillRect(cx - 112, 20, 224, 9)
    ctx.strokeStyle = 'rgba(148, 163, 184, 0.45)'
    ctx.lineWidth = 1
    ctx.strokeRect(cx - 112, 20, 224, 9)

    // 物块位置：按加速度从静止开始循环下落
    const cycle = 4
    const tt = t % cycle
    const aVisual = 7 + Math.min(5, Math.abs(a) * 0.4)
    const off = sign * Math.min(62, 0.5 * aVisual * tt * tt)
    const baseTop = 208
    const bw = 56
    const bh = 46
    const leftTop = baseTop + off
    const rightTop = baseTop - off
    const lx = cx - 92
    const rx = cx + 92

    // 绳
    ctx.strokeStyle = 'rgba(203, 213, 225, 0.9)'
    ctx.lineWidth = 2.5
    ctx.beginPath()
    ctx.moveTo(cx - R, pulleyY)
    ctx.lineTo(cx - R, leftTop)
    ctx.moveTo(cx + R, pulleyY)
    ctx.lineTo(cx + R, rightTop)
    ctx.stroke()
    ctx.beginPath()
    ctx.arc(cx, pulleyY, R, Math.PI, Math.PI * 2)
    ctx.stroke()

    // 定滑轮
    ctx.fillStyle = 'rgba(30, 41, 59, 0.95)'
    ctx.strokeStyle = 'rgba(148, 163, 184, 0.9)'
    ctx.lineWidth = 3
    ctx.beginPath()
    ctx.arc(cx, pulleyY, R, 0, Math.PI * 2)
    ctx.fill()
    ctx.stroke()
    const ang = t * (0.45 + Math.abs(a) * 0.16) * (sign || 1)
    ctx.strokeStyle = 'rgba(148, 163, 184, 0.65)'
    ctx.lineWidth = 2
    for (let i = 0; i < 4; i++) {
      const aa = ang + (i * Math.PI) / 2
      ctx.beginPath()
      ctx.moveTo(cx, pulleyY)
      ctx.lineTo(cx + Math.cos(aa) * (R - 5), pulleyY + Math.sin(aa) * (R - 5))
      ctx.stroke()
    }
    ctx.fillStyle = '#94a3b8'
    ctx.beginPath()
    ctx.arc(cx, pulleyY, 4, 0, Math.PI * 2)
    ctx.fill()

    // 物块
    const drawBlock = (x, top, color, name, mass, dirArrow) => {
      ctx.fillStyle = color
      ctx.strokeStyle = 'rgba(241, 245, 249, 0.8)'
      ctx.lineWidth = 2
      ctx.beginPath()
      ctx.roundRect(x - bw / 2, top, bw, bh, 7)
      ctx.fill()
      ctx.stroke()
      ctx.strokeStyle = 'rgba(15, 23, 42, 0.25)'
      ctx.lineWidth = 1
      ctx.beginPath()
      ctx.moveTo(x - bw / 2 + 7, top + bh / 2)
      ctx.lineTo(x + bw / 2 - 7, top + bh / 2)
      ctx.stroke()
      label(ctx, `${name} = ${mass.toFixed(1)} kg`, x, top + bh / 2 + 4, {
        size: 11,
        align: 'center',
        color: '#0f172a',
        weight: 700,
      })
      arrow(ctx, x, top, x, top - 30, 'rgba(74, 222, 128, 0.9)', 2)
      label(ctx, `T = ${T.toFixed(1)} N`, x + 6, top - 34, { size: 9, color: '#4ade80' })
      if (dirArrow !== 0) {
        const ay = top + bh + 12
        arrow(ctx, x, ay, x, ay + dirArrow * 30, 'rgba(251, 191, 36, 0.9)', 2.5)
        label(ctx, 'a', x + 6, ay + dirArrow * 16, { size: 10, color: '#fbbf24' })
      }
    }
    drawBlock(lx, leftTop, '#38bdf8', 'm1', d.m1, sign)
    drawBlock(rx, rightTop, '#fbbf24', 'm2', d.m2, -sign)

    // 地面
    ctx.strokeStyle = 'rgba(148, 163, 184, 0.28)'
    ctx.lineWidth = 2
    ctx.beginPath()
    ctx.moveTo(40, h - 34)
    ctx.lineTo(w - 40, h - 34)
    ctx.stroke()
    label(ctx, '轻绳跨过定滑轮，两侧加速度大小相等', w / 2, h - 12, {
      align: 'center',
      size: 10,
      color: 'rgba(148, 163, 184, 0.7)',
    })

    label(ctx, `质量差 ${Math.abs(d.m1 - d.m2).toFixed(1)} kg · 加速度 ${Math.abs(a).toFixed(2)} m/s²`, 18, 28, {
      size: 12,
    })
  })

  return (
    <DemoShell
      wrapRef={wrapRef}
      canvasRef={canvasRef}
      controls={
        <>
          <Range label="左侧质量 m1" value={m1} unit=" kg" min={1} max={8} step={0.5} onChange={setM1} />
          <Range label="右侧质量 m2" value={m2} unit=" kg" min={1} max={8} step={0.5} onChange={setM2} />
        </>
      }
      readouts={[
        { label: '加速度 a', value: `${Math.abs(acc).toFixed(2)} m/s²` },
        { label: '绳张力 T', value: `${tension.toFixed(1)} N` },
        { label: '运动方向', value: direction },
        { label: '总质量', value: `${(m1 + m2).toFixed(1)} kg` },
      ]}
      note="忽略滑轮质量和摩擦时，两物块受力分别为 m1g − T 和 T − m2g，联立可得 a = (m1 − m2)g/(m1 + m2)，T = 2m1m2g/(m1 + m2)。两侧质量相等时加速度为零。"
    />
  )
}

/* 4. 传送带模型 */
export function ConveyorDemo() {
  const [belt, setBelt] = useState(4)
  const [mu, setMu] = useState(0.2)
  const [v0, setV0] = useState(1)
  const data = useRef({ belt, mu, v0 })
  const anim = useRef({ x: 0, v: v0 })

  useEffect(() => {
    data.current = { belt, mu, v0 }
    anim.current = { x: 0, v: v0 }
  }, [belt, mu, v0])

  const g = 9.8
  const L = 5
  const aMag = mu * g
  const rel = v0 - belt
  const tMatch = Math.abs(rel) < 0.02 ? 0 : Math.abs(rel) / aMag
  const slipDistance = (rel * rel) / (2 * aMag)
  const canMatch = Math.abs(rel) < 0.02 || slipDistance <= L
  let vEnd = belt
  if (!canMatch) {
    vEnd = Math.sqrt(Math.max(0, v0 * v0 + 2 * (rel > 0 ? -1 : 1) * aMag * L))
  }
  const slipDirection =
    Math.abs(rel) < 0.02 ? '无相对滑动' : rel > 0 ? '物块相对带向前' : '物块相对带向后'
  const frictionDirection = Math.abs(rel) < 0.02 ? '无摩擦力' : rel > 0 ? '摩擦力向后' : '摩擦力向前'

  const { wrapRef, canvasRef } = useCanvas(440, ({ ctx, w, h, dt, t }) => {
    background(ctx, w, h)
    const d = data.current
    const st = anim.current
    const left = 58
    const right = w - 58
    const beltTop = 304
    const beltH = 52
    const rollerR = beltH / 2
    const track = right - left - 48

    if (st.v < d.belt - 0.01) st.v = Math.min(d.belt, st.v + d.mu * 9.8 * dt)
    else if (st.v > d.belt + 0.01) st.v = Math.max(d.belt, st.v - d.mu * 9.8 * dt)
    st.x += st.v * dt
    if (st.x > L) {
      st.x = 0
      st.v = d.v0
    }
    const blockX = left + (st.x / L) * track
    const blockW = 46
    const blockH = 38
    const blockY = beltTop - blockH

    // 传送带支架
    ctx.strokeStyle = 'rgba(148, 163, 184, 0.35)'
    ctx.lineWidth = 3
    ctx.beginPath()
    ctx.moveTo(left + 24, beltTop + beltH)
    ctx.lineTo(left + 14, h - 44)
    ctx.moveTo(right - 24, beltTop + beltH)
    ctx.lineTo(right - 14, h - 44)
    ctx.stroke()
    ctx.strokeStyle = 'rgba(148, 163, 184, 0.25)'
    ctx.lineWidth = 2
    ctx.beginPath()
    ctx.moveTo(30, h - 44)
    ctx.lineTo(w - 30, h - 44)
    ctx.stroke()

    // 带体
    ctx.fillStyle = 'rgba(51, 65, 85, 0.95)'
    ctx.strokeStyle = 'rgba(148, 163, 184, 0.75)'
    ctx.lineWidth = 2
    ctx.beginPath()
    ctx.roundRect(left, beltTop, right - left, beltH, 8)
    ctx.fill()
    ctx.stroke()

    // 带面纹理
    ctx.save()
    ctx.beginPath()
    ctx.roundRect(left + 3, beltTop + 3, right - left - 6, beltH - 6, 5)
    ctx.clip()
    ctx.strokeStyle = 'rgba(125, 211, 252, 0.35)'
    ctx.lineWidth = 2
    const shift = (t * d.belt * 26) % 30
    for (let x = left - 40 + shift; x < right + 40; x += 30) {
      ctx.beginPath()
      ctx.moveTo(x, beltTop + 4)
      ctx.lineTo(x + 18, beltTop + beltH - 4)
      ctx.stroke()
    }
    ctx.restore()

    // 滚轮
    ;[left + rollerR, right - rollerR].forEach((rx) => {
      ctx.fillStyle = 'rgba(15, 23, 42, 0.95)'
      ctx.strokeStyle = 'rgba(148, 163, 184, 0.8)'
      ctx.lineWidth = 2
      ctx.beginPath()
      ctx.arc(rx, beltTop + rollerR, rollerR - 3, 0, Math.PI * 2)
      ctx.fill()
      ctx.stroke()
      const ra = t * d.belt * 2
      for (let i = 0; i < 4; i++) {
        const aa = ra + (i * Math.PI) / 2
        ctx.beginPath()
        ctx.moveTo(rx, beltTop + rollerR)
        ctx.lineTo(rx + Math.cos(aa) * (rollerR - 9), beltTop + rollerR + Math.sin(aa) * (rollerR - 9))
        ctx.stroke()
      }
    })

    // 物块
    ctx.fillStyle = 'rgba(180, 83, 9, 0.95)'
    ctx.strokeStyle = '#fcd34d'
    ctx.lineWidth = 2
    ctx.beginPath()
    ctx.roundRect(blockX, blockY, blockW, blockH, 5)
    ctx.fill()
    ctx.stroke()
    ctx.strokeStyle = 'rgba(120, 53, 15, 0.7)'
    ctx.lineWidth = 1
    ctx.beginPath()
    ctx.moveTo(blockX + 7, blockY + blockH / 2)
    ctx.lineTo(blockX + blockW - 7, blockY + blockH / 2)
    ctx.stroke()

    // 物块速度箭头
    const vArrow = 22 + Math.min(76, st.v * 14)
    arrow(ctx, blockX + blockW / 2, blockY - 18, blockX + blockW / 2 + vArrow, blockY - 18, '#38bdf8', 2.5)
    label(ctx, `v = ${st.v.toFixed(1)} m/s`, blockX + blockW / 2 + vArrow / 2, blockY - 27, {
      size: 10,
      align: 'center',
      color: '#38bdf8',
    })

    // 相对滑动与摩擦力
    const relNow = st.v - d.belt
    if (Math.abs(relNow) > 0.08) {
      const dir = relNow > 0 ? 1 : -1
      arrow(ctx, blockX + blockW / 2, blockY + blockH + 10, blockX + blockW / 2 + dir * 38, blockY + blockH + 10, '#f87171', 2)
      label(ctx, dir > 0 ? '物块相对带向前滑' : '物块相对带向后滑', blockX + blockW / 2, blockY + blockH + 26, {
        size: 9,
        align: 'center',
        color: '#f87171',
      })
      const fdir = -dir
      arrow(ctx, blockX + blockW / 2, blockY + blockH - 3, blockX + blockW / 2 + fdir * 30, blockY + blockH - 3, '#4ade80', 2)
      label(ctx, 'f', blockX + blockW / 2 + fdir * 36, blockY + blockH - 6, { size: 10, color: '#4ade80' })
    } else {
      label(ctx, '与带共速，摩擦力为零', blockX + blockW / 2, blockY + blockH + 20, {
        size: 9,
        align: 'center',
        color: '#4ade80',
      })
    }

    label(ctx, `带速 ${d.belt.toFixed(1)} m/s · 物块初速 ${d.v0.toFixed(1)} m/s`, 18, 28, { size: 12 })
    label(ctx, canMatch ? '物块能与传送带达到共速' : '传送带太短，尚未共速', w - 18, 28, {
      align: 'right',
      size: 11,
      color: canMatch ? '#4ade80' : '#fbbf24',
    })
    label(ctx, '传送带向右匀速运动', w / 2, h - 22, {
      align: 'center',
      size: 10,
      color: 'rgba(148, 163, 184, 0.7)',
    })
  })

  return (
    <DemoShell
      wrapRef={wrapRef}
      canvasRef={canvasRef}
      controls={
        <>
          <Range label="传送带速度 v带" value={belt} display={`${belt.toFixed(1)} m/s`} min={0} max={6} step={0.5} onChange={setBelt} />
          <Range label="动摩擦因数 μ" value={mu} display={mu.toFixed(2)} min={0.05} max={0.6} step={0.01} onChange={setMu} />
          <Range label="物块初速度 v0" value={v0} display={`${v0.toFixed(1)} m/s`} min={0} max={8} step={0.5} onChange={setV0} />
        </>
      }
      readouts={[
        { label: '最终速度', value: `${vEnd.toFixed(2)} m/s` },
        { label: '相对滑动', value: slipDirection },
        { label: '摩擦力方向', value: frictionDirection },
        { label: '达到共速时间', value: canMatch ? `${tMatch.toFixed(2)} s` : '未达到' },
      ]}
      note="判断传送带问题的关键是相对速度：物块比带慢时受到向前的摩擦力而加速，比带快时受到向后的摩擦力而减速，直到二者共速后摩擦力消失。若带长不足，物块离开时仍未达到带速。"
    />
  )
}

/* 5. 汽车转弯 */
export function TurningDemo() {
  const [speed, setSpeed] = useState(15)
  const [radius, setRadius] = useState(40)
  const [mu, setMu] = useState(0.5)
  const data = useRef({ speed, radius, mu })

  useEffect(() => {
    data.current = { speed, radius, mu }
  }, [speed, radius, mu])

  const mass = 1200
  const g = 9.8
  const need = (mass * speed * speed) / radius
  const maxFriction = mu * mass * g
  const lateral = (speed * speed) / radius
  const maxLateral = mu * g
  const skid = need > maxFriction

  const { wrapRef, canvasRef } = useCanvas(440, ({ ctx, w, h, t }) => {
    background(ctx, w, h)
    const d = data.current
    const needF = (1200 * d.speed * d.speed) / d.radius
    const maxF = d.mu * 1200 * 9.8
    const slide = needF > maxF
    const p0 = { x: 54, y: h - 68 }
    const p1 = { x: w * 0.5, y: 30 }
    const p2 = { x: w - 54, y: h - 68 }
    const frac = (0.12 + t * 0.075 * (0.6 + d.speed / 60)) % 1

    const pointAt = (u) => ({
      x: (1 - u) ** 2 * p0.x + 2 * (1 - u) * u * p1.x + u * u * p2.x,
      y: (1 - u) ** 2 * p0.y + 2 * (1 - u) * u * p1.y + u * u * p2.y,
    })
    const tangentAt = (u) => {
      const dx = 2 * (1 - u) * (p1.x - p0.x) + 2 * u * (p2.x - p1.x)
      const dy = 2 * (1 - u) * (p1.y - p0.y) + 2 * u * (p2.y - p1.y)
      return { x: dx, y: dy }
    }

    // 道路
    ctx.lineCap = 'round'
    ctx.strokeStyle = 'rgba(30, 41, 59, 0.95)'
    ctx.lineWidth = 82
    ctx.beginPath()
    ctx.moveTo(p0.x, p0.y)
    ctx.quadraticCurveTo(p1.x, p1.y, p2.x, p2.y)
    ctx.stroke()
    ctx.strokeStyle = 'rgba(51, 65, 85, 0.95)'
    ctx.lineWidth = 74
    ctx.stroke()
    ctx.strokeStyle = 'rgba(226, 232, 240, 0.28)'
    ctx.lineWidth = 2
    ctx.setLineDash([13, 13])
    ctx.beginPath()
    ctx.moveTo(p0.x, p0.y)
    ctx.quadraticCurveTo(p1.x, p1.y, p2.x, p2.y)
    ctx.stroke()
    ctx.setLineDash([])
    ctx.lineCap = 'butt'

    // 弯道外侧提示
    ctx.strokeStyle = 'rgba(248, 113, 113, 0.5)'
    ctx.lineWidth = 3
    ctx.beginPath()
    ctx.moveTo(34, h - 44)
    ctx.quadraticCurveTo(w / 2, 6, w - 34, h - 44)
    ctx.stroke()
    label(ctx, '弯道外侧', w - 40, 24, { size: 10, align: 'right', color: 'rgba(248, 113, 113, 0.8)' })

    // 汽车
    const pt = pointAt(frac)
    const tg = tangentAt(frac)
    const angle = Math.atan2(tg.y, tg.x)
    const offY = slide ? Math.sin(t * 7) * 2.5 - 15 : 0
    const carX = pt.x
    const carY = pt.y + offY

    if (slide) {
      ctx.strokeStyle = 'rgba(248, 113, 113, 0.55)'
      ctx.lineWidth = 3
      ctx.beginPath()
      ctx.moveTo(carX - 8, carY - 8)
      ctx.lineTo(carX - 34, carY - 34)
      ctx.moveTo(carX + 8, carY - 8)
      ctx.lineTo(carX + 34, carY - 34)
      ctx.stroke()
      arrow(ctx, carX, carY - 16, carX, carY - 48, 'rgba(248, 113, 113, 0.9)', 2.5)
      label(ctx, '侧滑趋势', carX, carY - 54, { size: 10, align: 'center', color: '#f87171' })
    }

    ctx.save()
    ctx.translate(carX, carY)
    ctx.rotate(angle)
    ctx.fillStyle = slide ? '#f87171' : '#38bdf8'
    ctx.strokeStyle = 'rgba(241, 245, 249, 0.9)'
    ctx.lineWidth = 2
    ctx.beginPath()
    ctx.roundRect(-21, -11, 42, 22, 6)
    ctx.fill()
    ctx.stroke()
    ctx.fillStyle = 'rgba(15, 23, 42, 0.85)'
    ctx.beginPath()
    ctx.roundRect(-4, -8, 14, 16, 3)
    ctx.fill()
    ctx.fillStyle = 'rgba(241, 245, 249, 0.85)'
    ctx.beginPath()
    ctx.arc(13, 0, 3, 0, Math.PI * 2)
    ctx.fill()
    ctx.restore()

    // 转弯半径示意
    ctx.strokeStyle = 'rgba(148, 163, 184, 0.4)'
    ctx.lineWidth = 1
    ctx.setLineDash([4, 5])
    ctx.beginPath()
    ctx.moveTo(w * 0.5, h - 70)
    ctx.lineTo(w * 0.5, 40)
    ctx.stroke()
    ctx.setLineDash([])
    label(ctx, `r = ${d.radius} m`, w * 0.5 + 8, h * 0.5, { size: 10, color: 'rgba(148, 163, 184, 0.75)' })

    // 力读数条
    const barW = Math.min(150, w * 0.34)
    const ratio = clamp(needF / Math.max(1, maxF), 0, 1)
    ctx.fillStyle = 'rgba(15, 23, 42, 0.8)'
    ctx.fillRect(24, 70, barW, 12)
    ctx.fillStyle = slide ? 'rgba(248, 113, 113, 0.9)' : 'rgba(74, 222, 128, 0.85)'
    ctx.fillRect(24, 70, barW * ratio, 12)
    label(ctx, `所需向心力 / 最大静摩擦 = ${(ratio * 100).toFixed(0)}%`, 24, 64, {
      size: 9,
      color: 'rgba(148, 163, 184, 0.8)',
    })

    label(ctx, `车速 ${d.speed.toFixed(0)} m/s · 半径 ${d.radius} m · μ ${d.mu.toFixed(2)}`, 18, 28, { size: 12 })
    label(ctx, slide ? '所需向心力过大，汽车侧滑' : '静摩擦足够，转弯安全', w - 18, 28, {
      align: 'right',
      size: 11,
      color: slide ? '#f87171' : '#4ade80',
    })
  })

  return (
    <DemoShell
      wrapRef={wrapRef}
      canvasRef={canvasRef}
      controls={
        <>
          <Range label="车速 v" value={speed} unit=" m/s" min={5} max={40} step={1} onChange={setSpeed} />
          <Range label="转弯半径 r" value={radius} unit=" m" min={15} max={80} step={5} onChange={setRadius} />
          <Range label="路面摩擦因数 μ" value={mu} display={mu.toFixed(2)} min={0.1} max={1} step={0.05} onChange={setMu} />
        </>
      }
      readouts={[
        { label: '所需向心力', value: `${(need / 1000).toFixed(1)} kN` },
        { label: '最大静摩擦', value: `${(maxFriction / 1000).toFixed(1)} kN` },
        { label: '侧向加速度', value: `${lateral.toFixed(2)} m/s²` },
        { label: '是否侧滑', value: skid ? '会侧滑' : '安全', color: skid ? '#f87171' : '#4ade80' },
      ]}
      note="汽车在水平路面转弯时，向心力由轮胎与路面间的静摩擦力提供。需要满足 mv²/r ≤ μmg，否则轮胎抓地不足、汽车向弯道外侧滑出。车速越大、半径越小、路面越滑，转弯就越危险。"
    />
  )
}

/* 6. 潜水艇浮沉 */
export function SubmarineDemo() {
  const [fill, setFill] = useState(50)
  const [density, setDensity] = useState(1025)
  const [volume, setVolume] = useState(1000)
  const data = useRef({ fill, density, volume })
  const anim = useRef({ y: 0, v: 0 })

  useEffect(() => {
    data.current = { fill, density, volume }
  }, [fill, density, volume])

  const g = 9.8
  const weight = (density * volume * (0.9 + 0.002 * fill) * g) / 1e6
  const buoyancy = (density * volume * g) / 1e6
  const netForce = buoyancy - weight
  const state = netForce > 0.02 ? '上浮' : netForce < -0.02 ? '下沉' : '悬浮'

  const { wrapRef, canvasRef } = useCanvas(440, ({ ctx, w, h, dt, t }) => {
    background(ctx, w, h)
    const d = data.current
    const st = anim.current
    const netSign = 0.002 * d.fill - 0.1
    st.v += netSign * 26 * dt
    st.v *= 0.985
    st.y += st.v * dt
    if (st.y > 66) {
      st.y = 66
      st.v = 0
    }
    if (st.y < -66) {
      st.y = -66
      st.v = 0
    }

    // 海水
    const seaTop = 78
    const grd = ctx.createLinearGradient(0, seaTop, 0, h)
    grd.addColorStop(0, `rgba(14, 116, 144, ${0.24 + (d.density - 1015) * 0.005})`)
    grd.addColorStop(1, 'rgba(8, 47, 73, 0.92)')
    ctx.fillStyle = grd
    ctx.fillRect(0, seaTop, w, h - seaTop)

    // 海面波浪
    ctx.strokeStyle = 'rgba(125, 211, 252, 0.55)'
    ctx.lineWidth = 2
    ctx.beginPath()
    for (let x = 0; x <= w; x += 6) {
      const y = seaTop + Math.sin(x * 0.035 + t * 1.6) * 4
      if (x === 0) ctx.moveTo(x, y)
      else ctx.lineTo(x, y)
    }
    ctx.stroke()
    label(ctx, '海面', 16, seaTop - 10, { size: 10, color: 'rgba(125, 211, 252, 0.8)' })

    const cx = w * 0.5
    const cy = 232 + st.y + (Math.abs(netSign) < 0.004 ? Math.sin(t * 0.9) * 1.5 : 0)
    const hullW = 192
    const hullH = 58

    // 艇体
    ctx.fillStyle = 'rgba(51, 65, 85, 0.97)'
    ctx.strokeStyle = 'rgba(148, 163, 184, 0.85)'
    ctx.lineWidth = 2.5
    ctx.beginPath()
    ctx.roundRect(cx - hullW / 2, cy - hullH / 2, hullW, hullH, 26)
    ctx.fill()
    ctx.stroke()

    // 指挥塔
    ctx.fillStyle = 'rgba(71, 85, 105, 0.98)'
    ctx.beginPath()
    ctx.roundRect(cx - 26, cy - hullH / 2 - 26, 52, 28, 6)
    ctx.fill()
    ctx.stroke()
    ctx.strokeStyle = 'rgba(203, 213, 225, 0.9)'
    ctx.lineWidth = 2
    ctx.beginPath()
    ctx.moveTo(cx, cy - hullH / 2 - 26)
    ctx.lineTo(cx, cy - hullH / 2 - 54)
    ctx.stroke()

    // 舷窗
    for (let i = -1; i <= 1; i++) {
      ctx.fillStyle = 'rgba(125, 211, 252, 0.9)'
      ctx.beginPath()
      ctx.arc(cx + i * 34, cy - 8, 5, 0, Math.PI * 2)
      ctx.fill()
    }

    // 压载水舱
    const tankY = cy + 10
    const tankW = 112
    const tankH = 15
    ctx.fillStyle = 'rgba(15, 23, 42, 0.85)'
    ctx.beginPath()
    ctx.roundRect(cx - tankW / 2, tankY, tankW, tankH, 4)
    ctx.fill()
    ctx.strokeStyle = 'rgba(148, 163, 184, 0.6)'
    ctx.lineWidth = 1
    ctx.stroke()
    ctx.fillStyle = 'rgba(56, 189, 248, 0.8)'
    ctx.fillRect(cx - tankW / 2 + 1.5, tankY + 1.5, (tankW - 3) * (d.fill / 100), tankH - 3)
    label(ctx, `压载水舱 ${d.fill.toFixed(0)}%`, cx, tankY + tankH + 13, {
      size: 9,
      align: 'center',
      color: 'rgba(148, 163, 184, 0.9)',
    })

    // 螺旋桨
    const px = cx + hullW / 2 + 4
    const pa = t * (1.5 + Math.abs(netSign) * 12)
    ctx.strokeStyle = 'rgba(203, 213, 225, 0.85)'
    ctx.lineWidth = 3
    ctx.beginPath()
    ctx.moveTo(px, cy - 12)
    ctx.lineTo(px, cy + 12)
    ctx.moveTo(px + Math.cos(pa) * 10, cy + Math.sin(pa) * 10 - 8)
    ctx.lineTo(px - Math.cos(pa) * 10, cy - Math.sin(pa) * 10 + 8)
    ctx.stroke()

    // 重力与浮力
    const bLen = 46 + Math.min(20, (d.density - 1000) * 0.5)
    const wLen = 46 + Math.min(20, (d.density - 1000) * 0.5)
    arrow(ctx, cx - 34, cy, cx - 34, cy - bLen, 'rgba(74, 222, 128, 0.9)', 3)
    label(ctx, 'F浮', cx - 76, cy - bLen / 2, { size: 11, color: '#4ade80' })
    arrow(ctx, cx + 34, cy, cx + 34, cy + wLen, 'rgba(248, 113, 113, 0.9)', 3)
    label(ctx, 'G', cx + 42, cy + wLen / 2, { size: 11, color: '#f87171' })

    const netNow = 0.002 * d.fill - 0.1
    label(ctx, `海水密度 ${d.density.toFixed(0)} kg/m³ · 艇体 ${d.volume.toFixed(0)} m³`, 18, 28, {
      size: 11,
    })
    label(
      ctx,
      Math.abs(netNow) < 0.004 ? '重力与浮力平衡，悬浮' : netNow > 0 ? '浮力大于重力，上浮' : '重力大于浮力，下沉',
      w - 18,
      28,
      { align: 'right', size: 11, color: Math.abs(netNow) < 0.004 ? '#4ade80' : netNow > 0 ? '#38bdf8' : '#f87171' },
    )
  })

  return (
    <DemoShell
      wrapRef={wrapRef}
      canvasRef={canvasRef}
      controls={
        <>
          <Range label="水舱注水量" value={fill} unit="%" min={0} max={100} step={1} onChange={setFill} />
          <Range label="海水密度" value={density} unit=" kg/m³" min={1015} max={1035} step={1} onChange={setDensity} />
          <Range label="艇体体积" value={volume} unit=" m³" min={500} max={1500} step={50} onChange={setVolume} />
        </>
      }
      readouts={[
        { label: '总重力 G', value: `${weight.toFixed(2)} MN` },
        { label: '浮力 F浮', value: `${buoyancy.toFixed(2)} MN` },
        { label: '净浮力', value: `${netForce.toFixed(2)} MN` },
        { label: '浮沉状态', value: state, color: state === '悬浮' ? '#4ade80' : state === '上浮' ? '#38bdf8' : '#f87171' },
      ]}
      note="潜水艇完全浸没时排开海水的体积不变，浮力基本不变，只能通过向压载水舱注水或排水改变自身重力。注水量为一半时重力与浮力平衡，艇可悬浮；多于一半则下沉，少于一半则上浮。"
    />
  )
}

/* 7. 伯努利与机翼升力 */
export function BernoulliDemo() {
  const [speed, setSpeed] = useState(30)
  const [angle, setAngle] = useState(6)
  const [area, setArea] = useState(16)
  const data = useRef({ speed, angle, area })

  useEffect(() => {
    data.current = { speed, angle, area }
  }, [speed, angle, area])

  const rho = 1.225
  const liftCoeff = Math.min(1.45, 2 * Math.PI * Math.sin((angle * Math.PI) / 180))
  const lift = 0.5 * rho * speed * speed * area * liftCoeff
  const pressureDiff = lift / area
  const dynamicPressure = 0.5 * rho * speed * speed

  const { wrapRef, canvasRef } = useCanvas(440, ({ ctx, w, h, t }) => {
    background(ctx, w, h)
    const d = data.current
    const rad = (d.angle * Math.PI) / 180
    const cl = Math.min(1.45, 2 * Math.PI * Math.sin(rad))
    const L = 0.5 * 1.225 * d.speed * d.speed * d.area * cl
    const dp = L / d.area
    const cx = w * 0.54
    const cy = h * 0.5

    // 流线
    const baselines = [-92, -64, -38, -14, 24, 50, 76]
    ctx.setLineDash([14, 10])
    ctx.lineDashOffset = -t * (46 + d.speed * 1.6)
    baselines.forEach((base, i) => {
      const y0 = cy + base
      const upper = base < 0
      const bump = (upper ? 24 : 7) * (0.45 + d.angle / 20)
      ctx.strokeStyle = upper ? 'rgba(125, 211, 252, 0.34)' : 'rgba(94, 234, 212, 0.28)'
      ctx.lineWidth = 1.6
      ctx.beginPath()
      for (let x = 18; x <= w - 18; x += 5) {
        const q = (x - cx) / (w * 0.23)
        const dy = bump * Math.exp(-q * q)
        const yy = y0 - dy + Math.sin(t * 1.1 + i * 0.8) * 1.4
        if (x === 18) ctx.moveTo(x, yy)
        else ctx.lineTo(x, yy)
      }
      ctx.stroke()
    })
    ctx.setLineDash([])
    ctx.lineDashOffset = 0

    // 机翼
    ctx.save()
    ctx.translate(cx, cy)
    ctx.rotate(-rad)
    const wing = ctx.createLinearGradient(-90, -25, 80, 20)
    wing.addColorStop(0, 'rgba(56, 189, 248, 0.45)')
    wing.addColorStop(1, 'rgba(37, 99, 235, 0.32)')
    ctx.fillStyle = wing
    ctx.strokeStyle = 'rgba(147, 197, 253, 0.95)'
    ctx.lineWidth = 2.5
    ctx.beginPath()
    ctx.moveTo(-96, 0)
    ctx.bezierCurveTo(-58, -30, 22, -34, 84, -4)
    ctx.bezierCurveTo(34, 20, -36, 22, -96, 0)
    ctx.closePath()
    ctx.fill()
    ctx.stroke()
    ctx.setLineDash([4, 5])
    ctx.strokeStyle = 'rgba(226, 232, 240, 0.4)'
    ctx.lineWidth = 1
    ctx.beginPath()
    ctx.moveTo(-96, 0)
    ctx.lineTo(84, -4)
    ctx.stroke()
    ctx.setLineDash([])
    ctx.restore()

    // 迎角标注
    ctx.strokeStyle = 'rgba(251, 191, 36, 0.7)'
    ctx.lineWidth = 1.5
    ctx.beginPath()
    ctx.moveTo(cx - 130, cy + 12)
    ctx.lineTo(cx + 20, cy + 12)
    ctx.stroke()
    ctx.beginPath()
    ctx.arc(cx - 130, cy + 12, 46, -rad, 0)
    ctx.stroke()
    label(ctx, `迎角 ${d.angle.toFixed(0)}°`, cx - 104, cy + 46, { size: 10, color: '#fbbf24' })

    // 升力箭头
    const liftLen = clamp(24 + (L / 90000) * 84, 20, 112)
    arrow(ctx, cx, cy - 10, cx, cy - 10 - liftLen, 'rgba(74, 222, 128, 0.95)', 3.5)
    label(ctx, `升力 ${(L / 1000).toFixed(1)} kN`, cx + 8, cy - 10 - liftLen / 2, {
      size: 11,
      color: '#4ade80',
    })

    // 压强标注
    label(ctx, '上表面：流速大，压强小', cx - 4, cy - 62, { size: 10, color: '#7dd3fc' })
    label(ctx, '下表面：流速小，压强大', cx - 4, cy + 64, { size: 10, color: '#5eead4' })
    label(ctx, `Δp = ${(dp / 1000).toFixed(2)} kPa`, cx + 8, cy + 30, {
      size: 10,
      color: 'rgba(226, 232, 240, 0.8)',
    })

    label(ctx, `风速 ${d.speed.toFixed(0)} m/s · 机翼面积 ${d.area.toFixed(0)} m²`, 18, 28, { size: 12 })
    label(ctx, `升力系数 CL ≈ ${cl.toFixed(2)}`, w - 18, 28, {
      align: 'right',
      size: 11,
      color: 'rgba(148, 163, 184, 0.9)',
    })
    label(ctx, '机翼上方气流路程更长、流速更大，因此压强更小', w / 2, h - 16, {
      align: 'center',
      size: 10,
      color: 'rgba(148, 163, 184, 0.7)',
    })
  })

  return (
    <DemoShell
      wrapRef={wrapRef}
      canvasRef={canvasRef}
      controls={
        <>
          <Range label="风速 v" value={speed} unit=" m/s" min={10} max={60} step={1} onChange={setSpeed} />
          <Range label="机翼迎角 α" value={angle} unit="°" min={0} max={15} step={1} onChange={setAngle} />
          <Range label="机翼面积 S" value={area} unit=" m²" min={5} max={30} step={1} onChange={setArea} />
        </>
      }
      readouts={[
        { label: '升力 L', value: `${(lift / 1000).toFixed(1)} kN` },
        { label: '上下压强差', value: `${(pressureDiff / 1000).toFixed(2)} kPa` },
        { label: '升力系数 CL', value: liftCoeff.toFixed(2) },
        { label: '动压 ½ρv²', value: `${(dynamicPressure / 1000).toFixed(2)} kPa` },
      ]}
      note="机翼上表面弯曲使气流路程更长、流速更大，压强更小；下表面流速较小、压强较大，上下压强差形成升力。升力约与风速平方、机翼面积和升力系数成正比，迎角过大会导致气流分离而失速。"
    />
  )
}

/* 8. 连通器 */
const VESSEL_TUBES = [
  { dx: -122, width: 34 },
  { dx: 0, width: 28 },
  { dx: 122, width: 38 },
]

function vesselResult(leftH, rightH, tilt) {
  const baseY0 = 348
  const scale = 2
  const tan = Math.tan((tilt * Math.PI) / 180)
  const bases = VESSEL_TUBES.map((tb) => baseY0 + tb.dx * tan * 0.42)
  const init = VESSEL_TUBES.map((tb, i) =>
    (i === 0 ? leftH : i === 2 ? rightH : (leftH + rightH) / 2) * scale,
  )
  const area = VESSEL_TUBES.reduce((sum, tb) => sum + tb.width, 0)
  const surface =
    VESSEL_TUBES.reduce((sum, tb, i) => sum + tb.width * (bases[i] - init[i]), 0) / area
  const final = VESSEL_TUBES.map((tb, i) => bases[i] - surface)
  return { bases, init, final, surface }
}

export function VesselsDemo() {
  const [leftH, setLeftH] = useState(70)
  const [rightH, setRightH] = useState(35)
  const [tilt, setTilt] = useState(0)
  const [valve, setValve] = useState('open')
  const levels = useRef(vesselResult(70, 35, 0).init)
  const data = useRef({ leftH, rightH, tilt, valve })

  useEffect(() => {
    const geo = vesselResult(leftH, rightH, tilt)
    levels.current = [...geo.init]
    data.current = { leftH, rightH, tilt, valve }
  }, [leftH, rightH, tilt, valve])

  const open = valve === 'open'
  const geo = vesselResult(leftH, rightH, tilt)
  const target = open ? geo.final : geo.init
  const surfaces = geo.bases.map((base, i) => base - target[i])
  const levelDiff = (Math.max(...surfaces) - Math.min(...surfaces)) / 2
  const avgHeight = target.reduce((s, v) => s + v, 0) / target.length / 2
  const level = open ? 0 : levelDiff

  const { wrapRef, canvasRef } = useCanvas(440, ({ ctx, w, h, dt }) => {
    background(ctx, w, h)
    const d = data.current
    const g = vesselResult(d.leftH, d.rightH, d.tilt)
    const isOpen = d.valve === 'open'
    const goals = isOpen ? g.final : g.init
    const cur = levels.current
    for (let i = 0; i < 3; i++) {
      cur[i] += (goals[i] - cur[i]) * Math.min(1, dt * 3.4)
    }

    const cx = w * 0.5
    const ground = h - 34
    const tubeH = 276

    // 桌面
    ctx.strokeStyle = 'rgba(148, 163, 184, 0.4)'
    ctx.lineWidth = 3
    ctx.beginPath()
    ctx.moveTo(30, ground)
    ctx.lineTo(w - 30, ground)
    ctx.stroke()

    // 连通管
    const basePts = VESSEL_TUBES.map((tb, i) => ({ x: cx + tb.dx, y: g.bases[i], w: tb.width }))
    ctx.strokeStyle = 'rgba(51, 65, 85, 0.98)'
    ctx.lineWidth = 24
    ctx.lineJoin = 'round'
    ctx.beginPath()
    ctx.moveTo(basePts[0].x, basePts[0].y)
    for (let i = 1; i < basePts.length; i++) ctx.lineTo(basePts[i].x, basePts[i].y)
    ctx.stroke()
    ctx.strokeStyle = isOpen ? 'rgba(56, 189, 248, 0.55)' : 'rgba(71, 85, 105, 0.8)'
    ctx.lineWidth = 12
    ctx.beginPath()
    ctx.moveTo(basePts[0].x, basePts[0].y)
    for (let i = 1; i < basePts.length; i++) ctx.lineTo(basePts[i].x, basePts[i].y)
    ctx.stroke()
    ctx.lineJoin = 'miter'

    // 阀门
    const vx = cx
    const vy = (g.bases[0] + g.bases[2]) / 2
    ctx.fillStyle = isOpen ? 'rgba(74, 222, 128, 0.95)' : 'rgba(248, 113, 113, 0.95)'
    ctx.strokeStyle = 'rgba(241, 245, 249, 0.9)'
    ctx.lineWidth = 2
    ctx.beginPath()
    ctx.arc(vx, vy, 9, 0, Math.PI * 2)
    ctx.fill()
    ctx.stroke()
    label(ctx, isOpen ? '阀开' : '阀闭', vx, vy + 24, { size: 9, align: 'center', color: isOpen ? '#4ade80' : '#f87171' })

    // 三根管
    VESSEL_TUBES.forEach((tb, i) => {
      const x = cx + tb.dx - tb.width / 2
      const baseY = g.bases[i]
      const top = baseY - tubeH
      const waterH = clamp(cur[i], 0, tubeH)
      const surfaceY = baseY - waterH

      ctx.fillStyle = 'rgba(15, 23, 42, 0.72)'
      ctx.fillRect(x, top, tb.width, tubeH)
      ctx.fillStyle = 'rgba(56, 189, 248, 0.34)'
      ctx.fillRect(x + 1.5, surfaceY, tb.width - 3, baseY - surfaceY)
      ctx.strokeStyle = 'rgba(125, 211, 252, 0.85)'
      ctx.lineWidth = 2
      ctx.beginPath()
      ctx.moveTo(x + 2, surfaceY)
      ctx.lineTo(x + tb.width - 2, surfaceY)
      ctx.stroke()
      ctx.strokeStyle = 'rgba(148, 163, 184, 0.75)'
      ctx.lineWidth = 2
      ctx.strokeRect(x, top, tb.width, tubeH)
      label(ctx, `${(waterH / 2).toFixed(0)} cm`, x + tb.width / 2, top - 7, {
        size: 9,
        align: 'center',
        color: 'rgba(148, 163, 184, 0.8)',
      })
    })

    // 静止液面参考线
    if (isOpen) {
      const x1 = cx + VESSEL_TUBES[0].dx - 20
      const x2 = cx + VESSEL_TUBES[2].dx + 20
      ctx.setLineDash([6, 6])
      ctx.strokeStyle = 'rgba(74, 222, 128, 0.65)'
      ctx.lineWidth = 1.5
      ctx.beginPath()
      ctx.moveTo(x1, g.surface)
      ctx.lineTo(x2, g.surface)
      ctx.stroke()
      ctx.setLineDash([])
      label(ctx, '静止液面', x2, g.surface - 7, {
        size: 9,
        align: 'right',
        color: 'rgba(74, 222, 128, 0.9)',
      })
    }

    label(ctx, `倾斜角 ${d.tilt.toFixed(0)}° · 三管底部连通`, 18, 28, { size: 12 })
    label(ctx, isOpen ? '同种液体静止后液面相平' : '阀门关闭，各管液面独立', w - 18, 28, {
      align: 'right',
      size: 11,
      color: isOpen ? '#4ade80' : '#f87171',
    })
    label(ctx, '管径不同不会影响静止液面的高度', w / 2, h - 12, {
      align: 'center',
      size: 10,
      color: 'rgba(148, 163, 184, 0.7)',
    })
  })

  return (
    <DemoShell
      wrapRef={wrapRef}
      canvasRef={canvasRef}
      controls={
        <>
          <Range label="左管液面高度" value={leftH} unit=" cm" min={20} max={90} step={1} onChange={setLeftH} />
          <Range label="右管液面高度" value={rightH} unit=" cm" min={20} max={90} step={1} onChange={setRightH} />
          <Range label="连通管倾斜角" value={tilt} unit="°" min={-15} max={15} step={1} onChange={setTilt} />
          <Choice
            label="底部连通阀"
            value={valve}
            onChange={setValve}
            options={[
              { value: 'open', label: '打开' },
              { value: 'closed', label: '关闭' },
            ]}
          />
        </>
      }
      readouts={[
        { label: '平均液柱高度', value: `${avgHeight.toFixed(1)} cm` },
        { label: '静止后液面差', value: `${level.toFixed(1)} cm` },
        { label: '是否相平', value: open ? '是' : level < 0.5 ? '是' : '否', color: open ? '#4ade80' : '#fbbf24' },
        { label: '连通状态', value: open ? '底部连通' : '阀门关闭' },
      ]}
      note="连通器装入同种液体且静止时，各管液面总保持相平，与管子的粗细、形状无关。如果关闭底部阀门，各管互不连通，液面就可以不同；打开阀门后液体会流动，直到各管液面齐平。"
    />
  )
}

/* 9. 大气压强 */
export function BarometerDemo() {
  const [altitude, setAltitude] = useState(0)
  const [temp, setTemp] = useState(20)
  const data = useRef({ altitude, temp })
  const anim = useRef({ level: 760 })

  useEffect(() => {
    data.current = { altitude, temp }
  }, [altitude, temp])

  const pressure = 101.325 * Math.pow(1 - 2.25577e-5 * altitude, 5.25588)
  const mercuryDensity = 13595 - 2.4 * temp
  const mercuryHeight = (pressure * 1000) / (mercuryDensity * 9.80665) * 1000
  const ratio = (pressure / 101.325) * 100

  const { wrapRef, canvasRef } = useCanvas(440, ({ ctx, w, h, dt, t }) => {
    background(ctx, w, h)
    const d = data.current
    const p = 101.325 * Math.pow(1 - 2.25577e-5 * d.altitude, 5.25588)
    const rho = 13595 - 2.4 * d.temp
    const mm = (p * 1000) / (rho * 9.80665) * 1000
    const st = anim.current
    st.level += (mm - st.level) * Math.min(1, dt * 5)

    const cx = w * 0.56
    const bottom = h - 70
    const top = 54
    const tubeW = 30
    const levelY = (value) => bottom - clamp((value - 380) / 420, 0, 1) * (bottom - top)
    const currentY = levelY(st.level)

    // 水银槽
    ctx.fillStyle = 'rgba(51, 65, 85, 0.95)'
    ctx.strokeStyle = 'rgba(148, 163, 184, 0.8)'
    ctx.lineWidth = 2
    ctx.beginPath()
    ctx.roundRect(cx - 96, h - 84, 192, 46, 8)
    ctx.fill()
    ctx.stroke()
    ctx.fillStyle = 'rgba(203, 213, 225, 0.85)'
    ctx.fillRect(cx - 92, h - 62, 184, 22)
    label(ctx, '水银槽', cx - 72, h - 46, { size: 9, color: '#0f172a', weight: 700 })

    // 玻璃管
    ctx.fillStyle = 'rgba(15, 23, 42, 0.65)'
    ctx.fillRect(cx - tubeW / 2, top, tubeW, bottom - top)
    ctx.strokeStyle = 'rgba(186, 230, 253, 0.75)'
    ctx.lineWidth = 2
    ctx.strokeRect(cx - tubeW / 2, top, tubeW, bottom - top)

    // 水银柱
    ctx.fillStyle = 'rgba(203, 213, 225, 0.92)'
    ctx.fillRect(cx - tubeW / 2 + 2, currentY, tubeW - 4, bottom - currentY)
    ctx.fillStyle = 'rgba(241, 245, 249, 0.95)'
    ctx.beginPath()
    ctx.ellipse(cx, currentY, tubeW / 2 - 2, 3, 0, 0, Math.PI * 2)
    ctx.fill()
    if (currentY > top + 34) {
      label(ctx, '真空', cx, top + 22, { size: 10, align: 'center', color: 'rgba(148, 163, 184, 0.8)' })
    }

    // 刻度
    ;[400, 500, 600, 700, 760].forEach((value) => {
      const y = levelY(value)
      if (y < top + 4 || y > bottom - 4) return
      ctx.strokeStyle = 'rgba(148, 163, 184, 0.5)'
      ctx.lineWidth = 1
      ctx.beginPath()
      ctx.moveTo(cx + tubeW / 2, y)
      ctx.lineTo(cx + tubeW / 2 + 7, y)
      ctx.stroke()
      label(ctx, `${value}`, cx + tubeW / 2 + 11, y + 3, { size: 9, color: 'rgba(148, 163, 184, 0.7)' })
    })

    // 标高示意
    ctx.strokeStyle = 'rgba(148, 163, 184, 0.25)'
    ctx.lineWidth = 1
    ctx.beginPath()
    ctx.moveTo(42, 92)
    ctx.lineTo(42, bottom)
    ctx.stroke()
    for (let i = 0; i <= 5; i++) {
      const y = bottom - (i / 5) * (bottom - 92)
      ctx.beginPath()
      ctx.moveTo(38, y)
      ctx.lineTo(46, y)
      ctx.stroke()
    }
    label(ctx, '海拔', 26, 84, { size: 9, color: 'rgba(148, 163, 184, 0.7)' })
    label(ctx, `${d.altitude.toFixed(0)} m`, 20, (bottom + 92) / 2, {
      size: 10,
      color: 'rgba(148, 163, 184, 0.85)',
    })

    // 气压数值
    label(ctx, `${p.toFixed(1)} kPa`, cx, currentY - 12, {
      size: 11,
      align: 'center',
      color: '#f8fafc',
    })

    // 气泡装饰
    for (let i = 0; i < 5; i++) {
      const bx = cx - 78 + i * 37
      const by = h - 54 + Math.sin(t * 1.4 + i) * 2
      ctx.fillStyle = 'rgba(226, 232, 240, 0.35)'
      ctx.beginPath()
      ctx.arc(bx, by, 2.5, 0, Math.PI * 2)
      ctx.fill()
    }

    label(ctx, `海拔 ${d.altitude.toFixed(0)} m · 温度 ${d.temp.toFixed(0)} ℃`, 18, 28, { size: 12 })
    label(ctx, `水银柱 ${st.level.toFixed(0)} mm`, w - 18, 28, {
      align: 'right',
      size: 12,
      color: '#e2e8f0',
    })
    label(ctx, '托里拆利实验：管顶为真空', w - 18, 50, {
      align: 'right',
      size: 9,
      color: 'rgba(148, 163, 184, 0.75)',
    })
  })

  return (
    <DemoShell
      wrapRef={wrapRef}
      canvasRef={canvasRef}
      controls={
        <>
          <Range label="海拔高度" value={altitude} unit=" m" min={0} max={5000} step={50} onChange={setAltitude} />
          <Range label="环境温度" value={temp} unit=" ℃" min={-10} max={40} step={1} onChange={setTemp} />
        </>
      }
      readouts={[
        { label: '大气压 p', value: `${pressure.toFixed(1)} kPa` },
        { label: '水银柱高度', value: `${mercuryHeight.toFixed(0)} mm` },
        { label: '水银密度', value: `${mercuryDensity.toFixed(0)} kg/m³` },
        { label: '相对海平面', value: `${ratio.toFixed(1)}%` },
      ]}
      note="托里拆利实验中，管内水银柱产生的压强正好等于外界大气压，所以可用水银柱高度表示气压。海拔升高时上方空气变稀薄，气压减小，水银柱随之降低；温度升高使水银密度减小，柱高会略微增加。"
    />
  )
}

/* 10. 热传导 */
export function ConductionDemo() {
  const [conductivity, setConductivity] = useState(200)
  const [deltaT, setDeltaT] = useState(120)
  const [length, setLength] = useState(0.8)
  const data = useRef({ conductivity, deltaT, length })

  useEffect(() => {
    data.current = { conductivity, deltaT, length }
  }, [conductivity, deltaT, length])

  const area = 0.005
  const heatFlow = (conductivity * area * deltaT) / length
  const resistance = length / (conductivity * area)
  const gradient = deltaT / length
  const coldTemp = 20
  const hotTemp = coldTemp + deltaT

  const { wrapRef, canvasRef } = useCanvas(440, ({ ctx, w, h, t }) => {
    background(ctx, w, h)
    const d = data.current
    const q = (d.conductivity * 0.005 * d.deltaT) / d.length
    const hot = 20 + d.deltaT
    const x0 = 54
    const x1 = w - 54
    const rodY = 116
    const rodH = 48
    const rodW = x1 - x0
    const hotC = [248, 113, 113]
    const coldC = [56, 189, 248]

    // 金属棒温度梯度
    const segs = 80
    for (let i = 0; i < segs; i++) {
      const f = i / (segs - 1)
      const c = hotC.map((v, k) => Math.round(v + (coldC[k] - v) * f))
      ctx.fillStyle = `rgb(${c[0]}, ${c[1]}, ${c[2]})`
      ctx.fillRect(x0 + (rodW * i) / segs, rodY, rodW / segs + 1, rodH)
    }
    ctx.strokeStyle = 'rgba(241, 245, 249, 0.55)'
    ctx.lineWidth = 2
    ctx.strokeRect(x0, rodY, rodW, rodH)
    ctx.fillStyle = 'rgba(255, 255, 255, 0.18)'
    ctx.fillRect(x0, rodY + 7, rodW, 4)

    // 热流粒子
    for (let i = 0; i < 8; i++) {
      const px = x0 + ((t * (36 + q * 0.25) + i * (rodW / 8)) % rodW)
      ctx.fillStyle = 'rgba(254, 240, 138, 0.9)'
      ctx.beginPath()
      ctx.arc(px, rodY + rodH / 2, 2.8, 0, Math.PI * 2)
      ctx.fill()
      ctx.fillStyle = 'rgba(254, 240, 138, 0.16)'
      ctx.beginPath()
      ctx.arc(px, rodY + rodH / 2, 8, 0, Math.PI * 2)
      ctx.fill()
    }

    label(ctx, `热端 ${hot} ℃`, x0, rodY - 14, { size: 11, color: '#f87171' })
    label(ctx, `冷端 ${coldTemp} ℃`, x1, rodY - 14, { size: 11, align: 'right', color: '#38bdf8' })
    arrow(ctx, x1 - 58, rodY - 32, x1 - 8, rodY - 32, 'rgba(251, 191, 36, 0.9)', 2)
    label(ctx, `热流 ${q.toFixed(0)} W`, x1 - 33, rodY - 40, { size: 10, align: 'center', color: '#fbbf24' })

    // 温度分布图
    const gx = 66
    const gy = 296
    const gw = w - 132
    const gh = 104
    ctx.strokeStyle = 'rgba(148, 163, 184, 0.28)'
    ctx.lineWidth = 1
    ctx.beginPath()
    ctx.moveTo(gx, gy + gh)
    ctx.lineTo(gx + gw, gy + gh)
    ctx.moveTo(gx, gy)
    ctx.lineTo(gx, gy + gh)
    ctx.stroke()

    const fillGrad = ctx.createLinearGradient(gx, 0, gx + gw, 0)
    fillGrad.addColorStop(0, 'rgba(248, 113, 113, 0.35)')
    fillGrad.addColorStop(1, 'rgba(56, 189, 248, 0.18)')
    ctx.fillStyle = fillGrad
    ctx.beginPath()
    ctx.moveTo(gx, gy)
    ctx.lineTo(gx + gw, gy + gh)
    ctx.lineTo(gx + gw, gy + gh)
    ctx.lineTo(gx, gy + gh)
    ctx.closePath()
    ctx.fill()
    ctx.strokeStyle = 'rgba(251, 191, 36, 0.95)'
    ctx.lineWidth = 2.5
    ctx.beginPath()
    ctx.moveTo(gx, gy)
    ctx.lineTo(gx + gw, gy + gh)
    ctx.stroke()

    label(ctx, `${hot} ℃`, gx, gy - 7, { size: 9, color: '#f87171' })
    label(ctx, `${coldTemp} ℃`, gx + gw, gy + gh + 14, { size: 9, align: 'right', color: '#38bdf8' })
    label(ctx, '沿棒温度分布（稳定导热）', gx, gy + gh + 32, { size: 9, color: 'rgba(148, 163, 184, 0.75)' })

    label(ctx, `导热系数 ${d.conductivity.toFixed(0)} W/(m·K) · 棒长 ${d.length.toFixed(2)} m`, 18, 28, { size: 11 })
    label(ctx, `温差 ${d.deltaT.toFixed(0)} K`, w - 18, 28, {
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
          <Range label="导热系数 k" value={conductivity} unit=" W/(m·K)" min={20} max={400} step={5} onChange={setConductivity} />
          <Range label="两端温差 ΔT" value={deltaT} unit=" K" min={20} max={200} step={5} onChange={setDeltaT} />
          <Range label="金属棒长度 L" value={length} display={`${length.toFixed(2)} m`} min={0.2} max={2} step={0.05} onChange={setLength} />
        </>
      }
      readouts={[
        { label: '热流 Q/t', value: `${heatFlow.toFixed(0)} W` },
        { label: '热阻 R', value: `${resistance.toFixed(3)} K/W` },
        { label: '温度梯度', value: `${gradient.toFixed(0)} K/m` },
        { label: '热端温度', value: `${hotTemp.toFixed(0)} ℃` },
      ]}
      note="稳定导热时，单位时间传递的热量 Q/t = kAΔT/L。导热系数越大、温差越大、横截面积越大，热流越强；金属棒越长，热阻越大，热流越小。粗细均匀的棒上温度近似沿长度均匀下降。"
    />
  )
}