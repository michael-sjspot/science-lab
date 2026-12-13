import { useEffect, useRef, useState } from 'react'
import { background, label, arrow, DemoShell, Range, Choice, clamp, useCanvas } from './shared.jsx'

const TAU = Math.PI * 2

function fmt(v, digits = 2) {
  if (!Number.isFinite(v)) return '—'
  return (Math.abs(v) < 0.0005 ? 0 : v).toFixed(digits)
}

/* 通用的直角坐标系网格 */
function plane(ctx, w, h, ox, oy, sx, sy, xr = 8, yr = 7) {
  ctx.strokeStyle = 'rgba(148, 163, 184, 0.13)'
  ctx.lineWidth = 1
  for (let i = -xr; i <= xr; i++) {
    const x = ox + i * sx
    if (x < 18 || x > w - 14) continue
    ctx.beginPath()
    ctx.moveTo(x, 18)
    ctx.lineTo(x, h - 18)
    ctx.stroke()
  }
  for (let i = -yr; i <= yr; i++) {
    const y = oy + i * sy
    if (y < 18 || y > h - 14) continue
    ctx.beginPath()
    ctx.moveTo(18, y)
    ctx.lineTo(w - 14, y)
    ctx.stroke()
  }
  ctx.strokeStyle = 'rgba(226, 232, 240, 0.58)'
  ctx.lineWidth = 2
  ctx.beginPath()
  ctx.moveTo(18, oy)
  ctx.lineTo(w - 14, oy)
  ctx.moveTo(ox, 18)
  ctx.lineTo(ox, h - 18)
  ctx.stroke()
  label(ctx, 'x', w - 16, oy - 8, { size: 12 })
  label(ctx, 'y', ox + 8, 26, { size: 12 })
  label(ctx, 'O', ox - 14, oy + 14, { size: 10, color: 'rgba(148, 163, 184, 0.7)' })
}

/* 1. 反比例函数 */
export function InverseDemo() {
  const [k, setK] = useState(4)
  const [x0, setX0] = useState(1.5)
  const [rect, setRect] = useState('show')
  const data = useRef({ k, x0, rect })
  useEffect(() => {
    data.current = { k, x0, rect }
  }, [k, x0, rect])

  const valid = Math.abs(k) > 0.001
  const quadrant = valid ? (k > 0 ? '第一、第三象限' : '第二、第四象限') : '不构成反比例函数'
  const monotonic = valid ? (k > 0 ? '每个象限内单调递减' : '每个象限内单调递增') : '—'
  const y0 = valid ? k / x0 : 0

  const { wrapRef, canvasRef } = useCanvas(440, ({ ctx, w, h, t }) => {
    background(ctx, w, h)
    const d = data.current
    const ox = w / 2
    const oy = h / 2 + 4
    const sx = Math.min((w - 70) / 16, 34)
    const sy = Math.min((h - 80) / 14, 27)
    plane(ctx, w, h, ox, oy, sx, sy)
    const xMax = (w - 24 - ox) / sx
    const yMax = (oy - 24) / sy

    if (Math.abs(d.k) > 0.001) {
      for (const side of [1, -1]) {
        ctx.strokeStyle = 'rgba(251, 191, 36, 0.95)'
        ctx.lineWidth = 3
        ctx.beginPath()
        let started = false
        for (let i = 0; i <= 260; i++) {
          const x = side * (0.05 + (xMax - 0.05) * (i / 260))
          const y = d.k / x
          const px = ox + x * sx
          const py = oy - y * sy
          if (y > yMax * 1.25 || y < -yMax * 1.25) {
            started = false
            continue
          }
          if (!started) {
            ctx.moveTo(px, py)
            started = true
          } else {
            ctx.lineTo(px, py)
          }
        }
        ctx.stroke()
      }

      // 两支的对称点
      for (const side of [1, -1]) {
        const mx = side * d.x0
        const my = d.k / mx
        if (Math.abs(mx) <= xMax && Math.abs(my) <= yMax) {
          ctx.fillStyle = 'rgba(56, 189, 248, 0.95)'
          ctx.beginPath()
          ctx.arc(ox + mx * sx, oy - my * sy, 4.5 + Math.sin(t * 2) * 0.8, 0, TAU)
          ctx.fill()
        }
      }

      // 矩形面积恒等于 |k|
      if (d.rect === 'show') {
        const rx = ox
        const ry = oy
        const rw = d.x0 * sx
        const rh = -(d.k / d.x0) * sy
        ctx.fillStyle = 'rgba(56, 189, 248, 0.1)'
        ctx.fillRect(rx, ry, rw, rh)
        ctx.setLineDash([4, 5])
        ctx.strokeStyle = 'rgba(56, 189, 248, 0.6)'
        ctx.lineWidth = 1.5
        ctx.strokeRect(rx, ry, rw, rh)
        ctx.setLineDash([])
        label(ctx, `面积 = |k| = ${fmt(Math.abs(d.k), 0)}`, rx + rw / 2, ry + rh + (rh > 0 ? 16 : -8), {
          size: 9,
          align: 'center',
          color: '#38bdf8',
        })
      }

      // 描点
      const px = ox + d.x0 * sx
      const py = oy - (d.k / d.x0) * sy
      if (d.x0 <= xMax && Math.abs(d.k / d.x0) <= yMax) {
        ctx.fillStyle = '#f87171'
        ctx.beginPath()
        ctx.arc(px, py, 6, 0, TAU)
        ctx.fill()
        label(ctx, `(${fmt(d.x0, 1)}, ${fmt(d.k / d.x0, 2)})`, px + 9, py - 9, {
          size: 10,
          color: '#f87171',
        })
      }
    }

    label(ctx, valid ? `y = ${fmt(d.k, 0)} / x` : 'k = 0，不是反比例函数', 18, 28, {
      size: 14,
      color: '#fbbf24',
    })
    label(ctx, valid ? `双曲线 · ${d.k > 0 ? 'k > 0' : 'k < 0'}` : '请把 k 调离 0', w - 18, 28, {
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
          <Range label="比例系数 k" value={k} display={fmt(k, 0)} min={-6} max={6} step={1} onChange={setK} />
          <Range label="观察点 x₀" value={x0} display={fmt(x0, 1)} min={0.5} max={4} step={0.5} onChange={setX0} />
          <Choice
            label="辅助矩形"
            value={rect}
            onChange={setRect}
            options={[
              { value: 'show', label: '显示' },
              { value: 'hide', label: '隐藏' },
            ]}
          />
        </>
      }
      readouts={[
        { label: '函数解析式', value: valid ? `y = ${fmt(k, 0)}/x` : 'k = 0，不成立' },
        { label: '图像类型', value: valid ? '双曲线（两支）' : '—' },
        { label: '所在象限', value: quadrant },
        { label: '单调性', value: monotonic },
        { label: '矩形面积 |k|', value: valid ? fmt(Math.abs(k), 0) : '—' },
        { label: '观察点纵坐标', value: valid ? fmt(y0, 2) : '—' },
      ]}
      note="反比例函数 y = k/x 中 k 不能为零，x 也不能为零。k > 0 时图像位于第一、第三象限，k < 0 时位于第二、第四象限。两支曲线都无限靠近坐标轴但永不相交，任取一点向坐标轴作矩形，面积恒等于 |k|。"
    />
  )
}

/* 2. 指数函数 */
export function ExponentialDemo() {
  const [a, setA] = useState(2)
  const [c, setC] = useState(1)
  const [compare, setCompare] = useState('hide')
  const data = useRef({ a, c, compare })
  useEffect(() => {
    data.current = { a, c, compare }
  }, [a, c, compare])

  const flat = Math.abs(a - 1) < 0.05
  const growth = !flat && a > 1

  const { wrapRef, canvasRef } = useCanvas(440, ({ ctx, w, h, t }) => {
    background(ctx, w, h)
    const d = data.current
    const ox = w / 2
    const oy = h / 2 + 10
    const sx = Math.min((w - 70) / 16, 34)
    const sy = Math.min((h - 90) / 14, 25)
    plane(ctx, w, h, ox, oy, sx, sy)
    const xMax = (w - 24 - ox) / sx
    const yMax = (oy - 24) / sy

    const curve = (base, color, width, dash) => {
      ctx.setLineDash(dash ? [5, 6] : [])
      ctx.strokeStyle = color
      ctx.lineWidth = width
      ctx.beginPath()
      let started = false
      for (let px = 20; px <= w - 16; px += 1.5) {
        const x = (px - ox) / sx
        const y = d.c * Math.pow(base, x)
        const py = oy - y * sy
        if (y < -2 || y > yMax * 1.3 || py < -40 || py > h + 40) {
          started = false
          continue
        }
        if (!started) {
          ctx.moveTo(px, py)
          started = true
        } else {
          ctx.lineTo(px, py)
        }
      }
      ctx.stroke()
      ctx.setLineDash([])
    }

    if (d.compare === 'show') curve(1 / d.a, 'rgba(56, 189, 248, 0.65)', 2, true)
    curve(d.a, 'rgba(251, 191, 36, 0.96)', 3, false)

    // 与 y 轴、x = 1 的特殊点
    const p0 = { x: ox, y: oy - d.c * sy }
    const p1 = { x: ox + sx, y: oy - d.c * d.a * sy }
    if (p0.y > 18 && p0.y < h - 16) {
      ctx.fillStyle = '#f87171'
      ctx.beginPath()
      ctx.arc(p0.x, p0.y, 5, 0, TAU)
      ctx.fill()
      label(ctx, `(0, ${fmt(d.c, 2)})`, p0.x + 8, p0.y - 8, { size: 10, color: '#f87171' })
    }
    if (p1.y > 18 && p1.y < h - 16 && p1.x < w - 20) {
      ctx.fillStyle = '#4ade80'
      ctx.beginPath()
      ctx.arc(p1.x, p1.y, 4.5, 0, TAU)
      ctx.fill()
      label(ctx, `(1, ${fmt(d.c * d.a, 2)})`, p1.x + 7, p1.y - 8, { size: 10, color: '#4ade80' })
    }

    // 曲线上循环移动的动点
    const span = 2 * xMax
    const mx = -xMax + ((t * 1.1) % span)
    const my = d.c * Math.pow(d.a, mx)
    const mpx = ox + mx * sx
    const mpy = oy - my * sy
    if (my > -1 && my < yMax * 1.2 && mpx > 16 && mpx < w - 14) {
      ctx.fillStyle = 'rgba(248, 250, 252, 0.95)'
      ctx.beginPath()
      ctx.arc(mpx, mpy, 4.5 + Math.sin(t * 3) * 0.9, 0, TAU)
      ctx.fill()
      ctx.strokeStyle = '#38bdf8'
      ctx.lineWidth = 2
      ctx.stroke()
    }

    label(ctx, `y = ${fmt(d.c, 2)} · ${fmt(d.a, 1)}ˣ`, 18, 28, { size: 14, color: '#fbbf24' })
    label(ctx, flat ? 'a = 1，退化为常函数' : growth ? 'a > 1，函数单调递增' : '0 < a < 1，函数单调递减', w - 18, 28, {
      align: 'right',
      size: 11,
      color: flat ? '#f87171' : growth ? '#4ade80' : '#38bdf8',
    })
  })

  return (
    <DemoShell
      wrapRef={wrapRef}
      canvasRef={canvasRef}
      controls={
        <>
          <Range label="底数 a" value={a} display={fmt(a, 1)} min={0.4} max={2.6} step={0.1} onChange={setA} />
          <Range label="系数 c" value={c} display={fmt(c, 2)} min={0.5} max={3} step={0.25} onChange={setC} />
          <Choice
            label="对称对比"
            value={compare}
            onChange={setCompare}
            options={[
              { value: 'hide', label: '只看 aˣ' },
              { value: 'show', label: '叠加 (1/a)ˣ' },
            ]}
          />
        </>
      }
      readouts={[
        { label: '函数解析式', value: `y = ${fmt(c, 2)}·${fmt(a, 1)}ˣ` },
        { label: '增减性', value: flat ? '不增不减（常函数）' : growth ? '在 R 上单调递增' : '在 R 上单调递减' },
        { label: '特殊点', value: `(0, ${fmt(c, 2)})、(1, ${fmt(c * a, 2)})` },
        { label: '值域', value: c > 0 ? '(0, +∞)' : '—' },
        { label: '渐近线', value: 'y = 0（x 轴）' },
        { label: 'x → +∞ 时', value: flat ? `y → ${fmt(c, 2)}` : growth ? 'y → +∞' : 'y → 0⁺' },
      ]}
      note="指数函数 y = c·aˣ 要求 a > 0 且 a ≠ 1，系数 c 大于零。a > 1 时函数在实数集上单调递增，0 < a < 1 时单调递减；图像恒过点 (0, c)，并以 x 轴为水平渐近线。a 与 1/a 的图像关于 y 轴对称。"
    />
  )
}

/* 3. 对数函数 */
export function LogarithmDemo() {
  const [a, setA] = useState(2)
  const [x0, setX0] = useState(2)
  const [sym, setSym] = useState('show')
  const data = useRef({ a, x0, sym })
  useEffect(() => {
    data.current = { a, x0, sym }
  }, [a, x0, sym])

  const flat = Math.abs(a - 1) < 0.05
  const y0 = flat ? NaN : Math.log(x0) / Math.log(a)

  const { wrapRef, canvasRef } = useCanvas(440, ({ ctx, w, h, t }) => {
    background(ctx, w, h)
    const d = data.current
    const s = Math.min((w - 60) / 8, (h - 66) / 7)
    const ox = (w - 8 * s) / 2 + 2 * s
    const oy = 30 + 3 * s
    const px = (x) => ox + x * s
    const py = (y) => oy - y * s

    // 网格与坐标轴
    ctx.strokeStyle = 'rgba(148, 163, 184, 0.13)'
    ctx.lineWidth = 1
    for (let i = -2; i <= 6; i++) {
      ctx.beginPath()
      ctx.moveTo(px(i), 22)
      ctx.lineTo(px(i), h - 16)
      ctx.stroke()
    }
    for (let j = -4; j <= 3; j++) {
      ctx.beginPath()
      ctx.moveTo(22, py(j))
      ctx.lineTo(w - 16, py(j))
      ctx.stroke()
    }
    ctx.strokeStyle = 'rgba(226, 232, 240, 0.58)'
    ctx.lineWidth = 2
    ctx.beginPath()
    ctx.moveTo(22, py(0))
    ctx.lineTo(w - 16, py(0))
    ctx.moveTo(px(0), 22)
    ctx.lineTo(px(0), h - 16)
    ctx.stroke()
    label(ctx, 'x', w - 18, py(0) - 8, { size: 12 })
    label(ctx, 'y', px(0) + 8, 28, { size: 12 })

    // y = x 对称轴
    ctx.setLineDash([5, 6])
    ctx.strokeStyle = 'rgba(148, 163, 184, 0.55)'
    ctx.lineWidth = 1.5
    ctx.beginPath()
    ctx.moveTo(px(-2), py(-2))
    ctx.lineTo(px(3), py(3))
    ctx.stroke()
    ctx.setLineDash([])
    label(ctx, 'y = x', px(2.6), py(2.9), { size: 10, color: 'rgba(148, 163, 184, 0.8)' })

    // 指数函数 y = a^x
    if (d.sym === 'show' && !flat) {
      ctx.strokeStyle = 'rgba(56, 189, 248, 0.7)'
      ctx.lineWidth = 2
      ctx.beginPath()
      let started = false
      for (let i = 0; i <= 300; i++) {
        const x = -4 + (8.5 * i) / 300
        const y = Math.pow(d.a, x)
        if (y < -5 || y > 4) {
          started = false
          continue
        }
        const cx = px(x)
        const cy = py(y)
        if (!started) {
          ctx.moveTo(cx, cy)
          started = true
        } else {
          ctx.lineTo(cx, cy)
        }
      }
      ctx.stroke()
    }

    // 对数函数 y = log_a x
    if (!flat) {
      ctx.strokeStyle = 'rgba(251, 191, 36, 0.96)'
      ctx.lineWidth = 3
      ctx.beginPath()
      let started = false
      for (let i = 0; i <= 400; i++) {
        const x = 0.02 + (7.5 * i) / 400
        const y = Math.log(x) / Math.log(d.a)
        if (y < -4.4 || y > 3.4) {
          started = false
          continue
        }
        if (!started) {
          ctx.moveTo(px(x), py(y))
          started = true
        } else {
          ctx.lineTo(px(x), py(y))
        }
      }
      ctx.stroke()
    }

    // 观察点与对称点
    const dy = flat ? NaN : Math.log(d.x0) / Math.log(d.a)
    if (Number.isFinite(dy) && d.x0 <= 6 && dy >= -4 && dy <= 3) {
      ctx.fillStyle = '#f87171'
      ctx.beginPath()
      ctx.arc(px(d.x0), py(dy), 5 + Math.sin(t * 2.2) * 0.8, 0, TAU)
      ctx.fill()
      label(ctx, `(${fmt(d.x0, 1)}, ${fmt(dy, 2)})`, px(d.x0) + 8, py(dy) - 8, { size: 10, color: '#f87171' })
      if (d.sym === 'show' && dy >= -2 && dy <= 3) {
        ctx.strokeStyle = 'rgba(248, 113, 113, 0.4)'
        ctx.lineWidth = 1.5
        ctx.setLineDash([4, 5])
        ctx.beginPath()
        ctx.moveTo(px(d.x0), py(dy))
        ctx.lineTo(px(dy), py(d.x0))
        ctx.stroke()
        ctx.setLineDash([])
        ctx.fillStyle = 'rgba(125, 211, 252, 0.95)'
        ctx.beginPath()
        ctx.arc(px(dy), py(d.x0), 4.5, 0, TAU)
        ctx.fill()
      }
    }

    label(ctx, flat ? 'a = 1，对数无意义' : `y = log${fmt(d.a, 1)} x`, 18, 28, {
      size: 14,
      color: '#fbbf24',
    })
    label(ctx, flat ? '请把底数调离 1' : '定义域 (0, +∞)', w - 18, 28, {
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
          <Range label="底数 a" value={a} display={fmt(a, 1)} min={0.4} max={3} step={0.1} onChange={setA} />
          <Range label="观察点 x₀" value={x0} display={fmt(x0, 1)} min={0.5} max={4} step={0.5} onChange={setX0} />
          <Choice
            label="对称曲线"
            value={sym}
            onChange={setSym}
            options={[
              { value: 'show', label: '显示 y = aˣ' },
              { value: 'hide', label: '隐藏' },
            ]}
          />
        </>
      }
      readouts={[
        { label: '函数解析式', value: flat ? '底数为 1，无意义' : `y = log${fmt(a, 1)} x` },
        { label: '定义域', value: '(0, +∞)' },
        { label: '值域', value: 'R（全体实数）' },
        { label: '特殊点', value: flat ? '—' : `(1, 0)、(${fmt(a, 1)}, 1)` },
        { label: '单调性', value: flat ? '—' : a > 1 ? '在定义域上单调递增' : '在定义域上单调递减' },
        { label: '观察点函数值', value: Number.isFinite(y0) ? fmt(y0, 3) : '—' },
        { label: '对称关系', value: '与 y = aˣ 关于 y = x 对称' },
      ]}
      note="对数函数 y = log_a x 是指数函数 y = aˣ 的反函数，要求 a > 0 且 a ≠ 1。它的定义域是 (0, +∞)，值域是全体实数，图像恒过点 (1, 0)。把 y = aˣ 的图像沿直线 y = x 翻折，就得到对数函数的图像。"
    />
  )
}

/* 4. 绝对值函数 */
export function AbsoluteDemo() {
  const [a, setA] = useState(1)
  const [b, setB] = useState(0)
  const [c, setC] = useState(-2)
  const data = useRef({ a, b, c })
  useEffect(() => {
    data.current = { a, b, c }
  }, [a, b, c])

  const flat = Math.abs(a) < 0.001
  const upward = a > 0
  const rangeText = flat ? `{${fmt(c, 1)}}` : upward ? `[${fmt(c, 1)}, +∞)` : `(−∞, ${fmt(c, 1)}]`
  const intercepts = []
  if (!flat && -c / a >= 0) {
    const t0 = Math.sqrt(-c / a)
    if (t0 < 0.0005) {
      intercepts.push(b)
    } else {
      intercepts.push(b - t0, b + t0)
      intercepts.sort((p, q) => p - q)
    }
  }

  const { wrapRef, canvasRef } = useCanvas(440, ({ ctx, w, h, t }) => {
    background(ctx, w, h)
    const d = data.current
    const ox = w / 2
    const oy = h / 2 + 8
    const sx = Math.min((w - 70) / 16, 34)
    const sy = Math.min((h - 80) / 14, 26)
    plane(ctx, w, h, ox, oy, sx, sy)
    const xMax = (w - 24 - ox) / sx
    const yMax = (oy - 24) / sy

    // 对称轴
    ctx.setLineDash([5, 6])
    ctx.strokeStyle = 'rgba(56, 189, 248, 0.55)'
    ctx.lineWidth = 1.5
    ctx.beginPath()
    ctx.moveTo(ox + d.b * sx, 20)
    ctx.lineTo(ox + d.b * sx, h - 18)
    ctx.stroke()
    ctx.setLineDash([])
    label(ctx, `x = ${fmt(d.b, 1)}`, ox + d.b * sx + 6, h - 26, { size: 9, color: '#38bdf8' })

    // V 形折线
    ctx.strokeStyle = 'rgba(251, 191, 36, 0.96)'
    ctx.lineWidth = 3
    ctx.beginPath()
    let started = false
    for (let px = 18; px <= w - 14; px += 1.5) {
      const x = (px - ox) / sx
      const y = d.a * Math.abs(x - d.b) + d.c
      const py = oy - y * sy
      if (y > yMax * 1.35 || y < -yMax * 1.35) {
        started = false
        continue
      }
      if (!started) {
        ctx.moveTo(px, py)
        started = true
      } else {
        ctx.lineTo(px, py)
      }
    }
    ctx.stroke()

    // 顶点
    const vx = ox + d.b * sx
    const vy = oy - d.c * sy
    if (vy > 16 && vy < h - 14) {
      ctx.fillStyle = '#f87171'
      ctx.beginPath()
      ctx.arc(vx, vy, 5.5 + Math.sin(t * 2) * 0.9, 0, TAU)
      ctx.fill()
      label(ctx, `顶点 (${fmt(d.b, 1)}, ${fmt(d.c, 1)})`, vx + 9, vy - 10, { size: 10, color: '#f87171' })
    }

    // 与 x 轴交点
    if (!flat && -d.c / d.a >= 0) {
      const t0 = Math.sqrt(-d.c / d.a)
      const rs = t0 < 0.0005 ? [d.b] : [d.b - t0, d.b + t0]
      for (const r of rs) {
        if (Math.abs(r) > xMax) continue
        ctx.fillStyle = '#4ade80'
        ctx.beginPath()
        ctx.arc(ox + r * sx, oy, 4.5, 0, TAU)
        ctx.fill()
      }
    }

    label(
      ctx,
      `y = ${fmt(d.a, 1)}|x ${d.b >= 0 ? '−' : '+'} ${fmt(Math.abs(d.b), 1)}| ${d.c >= 0 ? '+' : '−'} ${fmt(Math.abs(d.c), 1)}`,
      18,
      28,
      { size: 14, color: '#fbbf24' },
    )
    label(ctx, flat ? 'a = 0，退化为水平直线' : upward ? 'a > 0，开口向上' : 'a < 0，开口向下', w - 18, 28, {
      align: 'right',
      size: 11,
      color: flat ? '#f87171' : 'rgba(148, 163, 184, 0.85)',
    })
  })

  return (
    <DemoShell
      wrapRef={wrapRef}
      canvasRef={canvasRef}
      controls={
        <>
          <Range label="开口系数 a" value={a} display={fmt(a, 1)} min={-3} max={3} step={0.5} onChange={setA} />
          <Range label="顶点横坐标 b" value={b} display={fmt(b, 1)} min={-4} max={4} step={0.5} onChange={setB} />
          <Range label="顶点纵坐标 c" value={c} display={fmt(c, 1)} min={-4} max={4} step={0.5} onChange={setC} />
        </>
      }
      readouts={[
        {
          label: '函数解析式',
          value: `y = ${fmt(a, 1)}|x ${b >= 0 ? '−' : '+'} ${fmt(Math.abs(b), 1)}| ${c >= 0 ? '+' : '−'} ${fmt(Math.abs(c), 1)}`,
        },
        { label: '顶点', value: `(${fmt(b, 1)}, ${fmt(c, 1)})` },
        { label: '对称轴', value: `x = ${fmt(b, 1)}` },
        { label: '开口方向', value: flat ? '退化为水平直线' : upward ? '向上' : '向下' },
        { label: '值域', value: rangeText },
        { label: '与 x 轴交点', value: intercepts.length ? intercepts.map((r) => `(${fmt(r, 2)}, 0)`).join('、') : '无交点' },
      ]}
      note="绝对值函数 y = a|x − b| + c 的图像是以 (b, c) 为顶点的 V 形折线，直线 x = b 是对称轴。a > 0 时开口向上，值域为 [c, +∞)；a < 0 时开口向下，值域为 (−∞, c]。|a| 越大，两条射线越陡。"
    />
  )
}

/* 5. 分段函数 */
export function PiecewiseDemo() {
  const [split, setSplit] = useState(-1)
  const [k1, setK1] = useState(1)
  const [k2, setK2] = useState(-2)
  const [link, setLink] = useState('continuous')
  const data = useRef({ split, k1, k2, link })
  useEffect(() => {
    data.current = { split, k1, k2, link }
  }, [split, k1, k2, link])

  const jump = link === 'jump' ? 1.5 : 0
  const b1 = 1 - k1 * split
  const b2 = 1 - k2 * split + jump
  const leftValue = k1 * split + b1
  const rightValue = k2 * split + b2
  const expr = (k, b) => `y = ${fmt(k, 1)}x ${b >= 0 ? '+' : '−'} ${fmt(Math.abs(b), 1)}`

  const { wrapRef, canvasRef } = useCanvas(440, ({ ctx, w, h, t }) => {
    background(ctx, w, h)
    const d = data.current
    const jp = d.link === 'jump' ? 1.5 : 0
    const bb1 = 1 - d.k1 * d.split
    const bb2 = 1 - d.k2 * d.split + jp
    const ox = w / 2
    const oy = h / 2 + 8
    const sx = Math.min((w - 70) / 16, 34)
    const sy = Math.min((h - 80) / 14, 26)
    plane(ctx, w, h, ox, oy, sx, sy)
    const xMax = (w - 24 - ox) / sx
    const yMax = (oy - 24) / sy

    // 分界线
    ctx.setLineDash([5, 6])
    ctx.strokeStyle = 'rgba(148, 163, 184, 0.55)'
    ctx.lineWidth = 1.5
    ctx.beginPath()
    ctx.moveTo(ox + d.split * sx, 20)
    ctx.lineTo(ox + d.split * sx, h - 18)
    ctx.stroke()
    ctx.setLineDash([])
    label(ctx, `x = ${fmt(d.split, 1)}`, ox + d.split * sx + 6, 36, { size: 9, color: 'rgba(148, 163, 184, 0.8)' })

    const drawSeg = (xa, xb, k, b, color) => {
      ctx.strokeStyle = color
      ctx.lineWidth = 3
      ctx.beginPath()
      let started = false
      const steps = 120
      for (let i = 0; i <= steps; i++) {
        const x = xa + ((xb - xa) * i) / steps
        const y = k * x + b
        const px = ox + x * sx
        const py = oy - y * sy
        if (y > yMax * 1.3 || y < -yMax * 1.3) {
          started = false
          continue
        }
        if (!started) {
          ctx.moveTo(px, py)
          started = true
        } else {
          ctx.lineTo(px, py)
        }
      }
      ctx.stroke()
    }

    drawSeg(-xMax - 1, d.split, d.k1, bb1, 'rgba(251, 191, 36, 0.96)')
    drawSeg(d.split, xMax + 1, d.k2, bb2, 'rgba(56, 189, 248, 0.96)')

    // 端点：左段空心，右段实心
    const sxPx = ox + d.split * sx
    const leftY = oy - (d.k1 * d.split + bb1) * sy
    const rightY = oy - (d.k2 * d.split + bb2) * sy
    if (leftY > 16 && leftY < h - 14) {
      ctx.fillStyle = '#0b1220'
      ctx.strokeStyle = '#fbbf24'
      ctx.lineWidth = 2
      ctx.beginPath()
      ctx.arc(sxPx, leftY, 5, 0, TAU)
      ctx.fill()
      ctx.stroke()
      label(ctx, `左端 ${fmt(d.k1 * d.split + bb1, 2)}`, sxPx - 10, leftY + (jp > 0 ? -12 : 18), {
        size: 9,
        align: 'right',
        color: '#fbbf24',
      })
    }
    if (rightY > 16 && rightY < h - 14) {
      ctx.fillStyle = '#38bdf8'
      ctx.beginPath()
      ctx.arc(sxPx, rightY, 5 + Math.sin(t * 2) * 0.8, 0, TAU)
      ctx.fill()
      label(ctx, `右端 ${fmt(d.k2 * d.split + bb2, 2)}`, sxPx + 10, rightY + 18, {
        size: 9,
        color: '#38bdf8',
      })
    }

    // 跳跃间断连线
    if (jp > 0 && leftY > 12 && rightY > 12 && leftY < h - 10 && rightY < h - 10) {
      ctx.setLineDash([3, 5])
      ctx.strokeStyle = 'rgba(248, 113, 113, 0.7)'
      ctx.lineWidth = 1.5
      ctx.beginPath()
      ctx.moveTo(sxPx, leftY)
      ctx.lineTo(sxPx, rightY)
      ctx.stroke()
      ctx.setLineDash([])
      label(ctx, `跳跃 ${fmt(jp, 1)}`, sxPx + 8, (leftY + rightY) / 2, { size: 9, color: '#f87171' })
    }

    label(ctx, '左段 (x < 分段点)', 18, 28, { size: 11, color: '#fbbf24' })
    label(ctx, '右段 (x ≥ 分段点)', w - 18, 28, { align: 'right', size: 11, color: '#38bdf8' })
  })

  return (
    <DemoShell
      wrapRef={wrapRef}
      canvasRef={canvasRef}
      controls={
        <>
          <Range label="分段点 x₀" value={split} display={fmt(split, 1)} min={-3} max={3} step={0.5} onChange={setSplit} />
          <Range label="左段斜率 k₁" value={k1} display={fmt(k1, 1)} min={-3} max={3} step={0.5} onChange={setK1} />
          <Range label="右段斜率 k₂" value={k2} display={fmt(k2, 1)} min={-3} max={3} step={0.5} onChange={setK2} />
          <Choice
            label="分段点连接"
            value={link}
            onChange={setLink}
            options={[
              { value: 'continuous', label: '连续' },
              { value: 'jump', label: '跳跃' },
            ]}
          />
        </>
      }
      readouts={[
        { label: '分段点', value: `x = ${fmt(split, 1)}` },
        { label: '左段解析式', value: `${expr(k1, b1)}（x < ${fmt(split, 1)}）` },
        { label: '右段解析式', value: `${expr(k2, b2)}（x ≥ ${fmt(split, 1)}）` },
        { label: '左端函数值', value: fmt(leftValue, 2) },
        { label: '右端函数值', value: fmt(rightValue, 2) },
        { label: '连续性', value: jump === 0 ? '连续（两端相接）' : `跳跃间断，差 ${fmt(jump, 1)}` },
      ]}
      note="分段函数在定义域的不同部分用不同解析式表示。判断分段点处是否连续，要分别计算左极限和右极限：两者相等且等于该点函数值时才连续。把连接方式切换为跳跃，可以清楚看到图像在分段点处断开。"
    />
  )
}

/* 6. 函数图像变换 */
export function FunctionTransformDemo() {
  const [mode, setMode] = useState('translate')
  const [h, setH] = useState(1)
  const [k, setK] = useState(1)
  const [a, setA] = useState(1.5)
  const [axis, setAxis] = useState('x')
  const data = useRef({ mode, h, k, a, axis })
  useEffect(() => {
    data.current = { mode, h, k, a, axis }
  }, [mode, h, k, a, axis])

  let expr = 'y = x²'
  let vertex = '(0, 0)'
  let openText = '开口向上'
  if (mode === 'translate') {
    expr = `y = (x ${h >= 0 ? '−' : '+'} ${fmt(Math.abs(h), 1)})² ${k >= 0 ? '+' : '−'} ${fmt(Math.abs(k), 1)}`
    vertex = `(${fmt(h, 1)}, ${fmt(k, 1)})`
  } else if (mode === 'stretch') {
    expr = `y = ${fmt(a, 1)}x²`
    vertex = '(0, 0)'
  } else {
    expr = axis === 'x' ? 'y = −x²' : 'y = x²'
    openText = axis === 'x' ? '关于 x 轴翻折，开口向下' : '偶函数，关于 y 轴翻折后重合'
  }

  const { wrapRef, canvasRef } = useCanvas(440, ({ ctx, w, h: ch, t }) => {
    background(ctx, w, ch)
    const d = data.current
    const ox = w / 2
    const oy = ch / 2 + 12
    const sx = Math.min((w - 70) / 16, 34)
    const sy = Math.min((ch - 90) / 14, 25)
    plane(ctx, w, ch, ox, oy, sx, sy)
    const xMax = (w - 24 - ox) / sx
    const yMax = (oy - 24) / sy

    const transform = (x) => {
      if (d.mode === 'translate') return (x - d.h) ** 2 + d.k
      if (d.mode === 'stretch') return d.a * x * x
      return d.axis === 'x' ? -(x * x) : x * x
    }

    // 原函数
    ctx.setLineDash([6, 6])
    ctx.strokeStyle = 'rgba(148, 163, 184, 0.7)'
    ctx.lineWidth = 2
    ctx.beginPath()
    let started = false
    for (let px = 18; px <= w - 14; px += 1.5) {
      const x = (px - ox) / sx
      const y = x * x
      const py = oy - y * sy
      if (y > yMax * 1.25) {
        started = false
        continue
      }
      if (!started) {
        ctx.moveTo(px, py)
        started = true
      } else {
        ctx.lineTo(px, py)
      }
    }
    ctx.stroke()
    ctx.setLineDash([])
    label(ctx, '原图 y = x²', w - 18, 28, { align: 'right', size: 10, color: 'rgba(148, 163, 184, 0.85)' })

    // 变换后的图像
    ctx.strokeStyle = 'rgba(251, 191, 36, 0.96)'
    ctx.lineWidth = 3
    ctx.beginPath()
    started = false
    for (let px = 18; px <= w - 14; px += 1.5) {
      const x = (px - ox) / sx
      const y = transform(x)
      const py = oy - y * sy
      if (y > yMax * 1.3 || y < -yMax * 1.3) {
        started = false
        continue
      }
      if (!started) {
        ctx.moveTo(px, py)
        started = true
      } else {
        ctx.lineTo(px, py)
      }
    }
    ctx.stroke()

    // 顶点与平移箭头
    const vx = d.mode === 'translate' ? d.h : 0
    const vy = d.mode === 'translate' ? d.k : 0
    if (d.mode === 'translate' && (Math.abs(d.h) > 0.01 || Math.abs(d.k) > 0.01)) {
      arrow(ctx, ox, oy, ox + d.h * sx, oy - d.k * sy, 'rgba(74, 222, 128, 0.85)', 2)
    }
    ctx.fillStyle = '#f87171'
    ctx.beginPath()
    ctx.arc(ox + vx * sx, oy - vy * sy, 5 + Math.sin(t * 2) * 0.8, 0, TAU)
    ctx.fill()
    label(ctx, `(${fmt(vx, 1)}, ${fmt(vy, 1)})`, ox + vx * sx + 9, oy - vy * sy - 9, {
      size: 10,
      color: '#f87171',
    })

    // 动点
    const mx = -3 + ((t * 0.8) % 6)
    const my = transform(mx)
    if (my > -yMax && my < yMax && Math.abs(mx) < xMax) {
      ctx.fillStyle = 'rgba(56, 189, 248, 0.95)'
      ctx.beginPath()
      ctx.arc(ox + mx * sx, oy - my * sy, 4, 0, TAU)
      ctx.fill()
    }

    label(ctx, expr, 18, 28, { size: 14, color: '#fbbf24' })
    label(ctx, d.mode === 'translate' ? '平移变换' : d.mode === 'stretch' ? '伸缩变换' : '翻折变换', 18, 50, {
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
          <Choice
            label="变换类型"
            value={mode}
            onChange={setMode}
            options={[
              { value: 'translate', label: '平移' },
              { value: 'stretch', label: '伸缩' },
              { value: 'reflect', label: '翻折' },
            ]}
          />
          {mode === 'translate' && (
            <>
              <Range label="左右平移 h" value={h} display={fmt(h, 1)} min={-3} max={3} step={0.5} onChange={setH} />
              <Range label="上下平移 k" value={k} display={fmt(k, 1)} min={-3} max={3} step={0.5} onChange={setK} />
            </>
          )}
          {mode === 'stretch' && (
            <Range label="伸缩系数 a" value={a} display={fmt(a, 1)} min={-2} max={2} step={0.1} onChange={setA} />
          )}
          {mode === 'reflect' && (
            <Choice
              label="翻折轴"
              value={axis}
              onChange={setAxis}
              options={[
                { value: 'x', label: '关于 x 轴' },
                { value: 'y', label: '关于 y 轴' },
              ]}
            />
          )}
        </>
      }
      readouts={[
        { label: '原函数', value: 'y = x²' },
        { label: '变换后解析式', value: expr },
        { label: '变换类型', value: mode === 'translate' ? '平移' : mode === 'stretch' ? '伸缩' : '翻折' },
        { label: '顶点', value: vertex },
        { label: '开口情况', value: mode === 'translate' ? '开口向上' : mode === 'stretch' ? (Math.abs(a) < 0.001 ? '退化为 x 轴' : a > 0 ? '开口向上' : '开口向下') : openText },
        { label: '对称轴', value: mode === 'translate' ? `x = ${fmt(h, 1)}` : 'x = 0（y 轴）' },
      ]}
      note="函数图像变换遵循“左加右减、上加下减”：y = f(x) 平移后写成 y = f(x − h) + k。纵向伸缩把函数值乘以 a，翻折则把函数值或自变量取相反数。先平移再伸缩与先伸缩再平移，结果通常不同，要按顺序写解析式。"
    />
  )
}

/* 7. 一元二次方程 */
export function RootsDemo() {
  const [a, setA] = useState(1)
  const [b, setB] = useState(-2)
  const [c, setC] = useState(-3)
  const data = useRef({ a, b, c })
  useEffect(() => {
    data.current = { a, b, c }
  }, [a, b, c])

  const hasA = Math.abs(a) > 0.001
  const delta = b * b - 4 * a * c
  const roots = []
  if (hasA) {
    if (delta > 0.0001) {
      roots.push((-b - Math.sqrt(delta)) / (2 * a), (-b + Math.sqrt(delta)) / (2 * a))
      roots.sort((p, q) => p - q)
    } else if (Math.abs(delta) <= 0.0001) {
      roots.push(-b / (2 * a))
    }
  } else if (Math.abs(b) > 0.001) {
    roots.push(-c / b)
  }
  const vx = hasA ? -b / (2 * a) : NaN
  const vy = hasA ? a * vx * vx + b * vx + c : c
  const sum = hasA && Math.abs(a) > 0.001 ? -b / a : NaN
  const product = hasA && Math.abs(a) > 0.001 ? c / a : NaN

  const { wrapRef, canvasRef } = useCanvas(440, ({ ctx, w, h, t }) => {
    background(ctx, w, h)
    const d = data.current
    const ox = w / 2
    const oy = h / 2 + 10
    const sx = Math.min((w - 70) / 16, 34)
    const sy = Math.min((h - 90) / 14, 25)
    plane(ctx, w, h, ox, oy, sx, sy)
    const xMax = (w - 24 - ox) / sx
    const yMax = (oy - 24) / sy

    // 抛物线
    ctx.strokeStyle = 'rgba(251, 191, 36, 0.96)'
    ctx.lineWidth = 3
    ctx.beginPath()
    let started = false
    for (let px = 18; px <= w - 14; px += 1.5) {
      const x = (px - ox) / sx
      const y = d.a * x * x + d.b * x + d.c
      const py = oy - y * sy
      if (y > yMax * 1.3 || y < -yMax * 1.3) {
        started = false
        continue
      }
      if (!started) {
        ctx.moveTo(px, py)
        started = true
      } else {
        ctx.lineTo(px, py)
      }
    }
    ctx.stroke()

    // 与 x 轴交点
    const dd = d.b * d.b - 4 * d.a * d.c
    if (Math.abs(d.a) > 0.001 && dd >= -0.0001) {
      const sq = Math.sqrt(Math.max(0, dd))
      const rs = dd < 0.0001 ? [-d.b / (2 * d.a)] : [(-d.b - sq) / (2 * d.a), (-d.b + sq) / (2 * d.a)]
      for (const r of rs) {
        if (Math.abs(r) > xMax) continue
        ctx.fillStyle = '#f87171'
        ctx.beginPath()
        ctx.arc(ox + r * sx, oy, 5 + Math.sin(t * 2) * 0.8, 0, TAU)
        ctx.fill()
        label(ctx, fmt(r, 2), ox + r * sx, oy + 20, { size: 10, align: 'center', color: '#f87171' })
      }
    }

    // 顶点
    if (Math.abs(d.a) > 0.001) {
      const vvx = -d.b / (2 * d.a)
      const vvy = d.a * vvx * vvx + d.b * vvx + d.c
      if (Math.abs(vvx) <= xMax && Math.abs(vvy) <= yMax * 1.2) {
        ctx.fillStyle = '#38bdf8'
        ctx.beginPath()
        ctx.arc(ox + vvx * sx, oy - vvy * sy, 4.5, 0, TAU)
        ctx.fill()
        label(ctx, `顶点 (${fmt(vvx, 2)}, ${fmt(vvy, 2)})`, ox + vvx * sx + 8, oy - vvy * sy - 8, {
          size: 9,
          color: '#38bdf8',
        })
      }
    }

    label(ctx, `Δ = b² − 4ac = ${fmt(dd)}`, 18, 28, { size: 13, color: '#fbbf24' })
    label(
      ctx,
      Math.abs(d.a) < 0.001 ? 'a = 0，退化为一次方程' : dd > 0.0001 ? '两个不同实根' : Math.abs(dd) <= 0.0001 ? '两个相等实根' : '没有实数根',
      w - 18,
      28,
      { align: 'right', size: 11, color: dd < 0 ? '#f87171' : '#4ade80' },
    )
  })

  return (
    <DemoShell
      wrapRef={wrapRef}
      canvasRef={canvasRef}
      controls={
        <>
          <Range label="二次项系数 a" value={a} display={fmt(a, 1)} min={-2} max={2} step={0.5} onChange={setA} />
          <Range label="一次项系数 b" value={b} display={fmt(b, 1)} min={-5} max={5} step={1} onChange={setB} />
          <Range label="常数项 c" value={c} display={fmt(c, 1)} min={-6} max={6} step={1} onChange={setC} />
        </>
      }
      readouts={[
        {
          label: '方程',
          value: hasA
            ? `${fmt(a, 1)}x² ${b >= 0 ? '+' : '−'} ${fmt(Math.abs(b), 1)}x ${c >= 0 ? '+' : '−'} ${fmt(Math.abs(c), 1)} = 0`
            : `一次方程 ${fmt(b, 1)}x ${c >= 0 ? '+' : '−'} ${fmt(Math.abs(c), 1)} = 0`,
        },
        { label: '判别式 Δ', value: hasA ? fmt(delta, 2) : '—' },
        { label: '根', value: roots.length ? roots.map((r) => `x = ${fmt(r, 3)}`).join('，') : '无实数根' },
        { label: '与 x 轴交点', value: hasA ? `${roots.length} 个` : roots.length ? '1 个' : '0 个' },
        { label: '顶点', value: hasA ? `(${fmt(vx, 2)}, ${fmt(vy, 2)})` : '—' },
        { label: '两根之和 / 积', value: hasA ? `${fmt(sum, 2)} / ${fmt(product, 2)}` : '—' },
      ]}
      note="一元二次方程 ax² + bx + c = 0（a ≠ 0）的根，就是抛物线 y = ax² + bx + c 与 x 轴交点的横坐标。判别式 Δ = b² − 4ac 大于零时有两个不同实根，等于零时有两个相等实根，小于零时没有实数根。韦达定理给出两根之和为 −b/a，两根之积为 c/a。"
    />
  )
}

/* 8. 不等式与数轴 */
export function InequalityDemo() {
  const [a, setA] = useState(2)
  const [b, setB] = useState(-4)
  const [op, setOp] = useState('>')
  const data = useRef({ a, b, op })
  useEffect(() => {
    data.current = { a, b, op }
  }, [a, b, op])

  const aZero = Math.abs(a) < 1e-9
  const strict = op === '>' || op === '<'
  let solution = ''
  let bound = NaN
  let goesRight = false
  let flipText = ''
  if (!aZero) {
    bound = -b / a
    goesRight = op === '>' || op === '≥'
    if (a < 0) goesRight = !goesRight
    solution = `x ${goesRight ? '>' : '<'}${strict ? '' : '='} ${fmt(bound, 2)}`
    flipText = a > 0 ? 'a > 0，不等号方向不变' : 'a < 0，两边除以负数，方向改变'
  } else {
    const holds = op === '>' ? b > 0 : op === '≥' ? b >= 0 : op === '<' ? b < 0 : b <= 0
    solution = holds ? '全体实数 R' : '空集 ∅'
    flipText = 'a = 0，不是一元一次不等式'
  }

  const { wrapRef, canvasRef } = useCanvas(440, ({ ctx, w, h, t }) => {
    background(ctx, w, h)
    const d = data.current
    const ox = 44
    const nw = w - 88
    const axisY = h / 2 + 4
    const scale = nw / 16
    const px = (v) => ox + (v + 8) * scale

    // 数轴
    ctx.strokeStyle = 'rgba(226, 232, 240, 0.7)'
    ctx.lineWidth = 2
    ctx.beginPath()
    ctx.moveTo(ox - 14, axisY)
    ctx.lineTo(ox + nw + 18, axisY)
    ctx.stroke()
    arrow(ctx, ox + nw + 2, axisY, ox + nw + 24, axisY, 'rgba(226, 232, 240, 0.75)', 2)
    label(ctx, 'x', ox + nw + 28, axisY - 8, { size: 12 })

    for (let i = -8; i <= 8; i++) {
      const x = px(i)
      ctx.strokeStyle = i === 0 ? 'rgba(226, 232, 240, 0.7)' : 'rgba(148, 163, 184, 0.4)'
      ctx.lineWidth = i === 0 ? 2 : 1
      ctx.beginPath()
      ctx.moveTo(x, axisY - (i === 0 ? 9 : 5))
      ctx.lineTo(x, axisY + (i === 0 ? 9 : 5))
      ctx.stroke()
      label(ctx, `${i}`, x, axisY + 22, {
        size: 9,
        align: 'center',
        color: 'rgba(148, 163, 184, 0.7)',
      })
    }

    const aa = d.a
    const bb = d.b
    const az = Math.abs(aa) < 1e-9
    const st = d.op === '>' || d.op === '<'
    let bd = NaN
    let right = false
    let valid = true
    if (!az) {
      bd = -bb / aa
      right = d.op === '>' || d.op === '≥'
      if (aa < 0) right = !right
    } else {
      valid = false
    }

    // 解集区间
    if (valid) {
      const startX = right ? px(clamp(bd, -8, 8)) : ox
      const endX = right ? ox + nw : px(clamp(bd, -8, 8))
      ctx.fillStyle = 'rgba(56, 189, 248, 0.18)'
      ctx.fillRect(Math.min(startX, endX), axisY - 10, Math.abs(endX - startX), 20)
      if (right && bd < 8) {
        arrow(ctx, ox + nw - 6, axisY, ox + nw + 24, axisY, 'rgba(56, 189, 248, 0.9)', 3)
      }
      if (!right && bd > -8) {
        arrow(ctx, ox + 2, axisY, ox - 22, axisY, 'rgba(56, 189, 248, 0.9)', 3)
      }
      // 临界点
      if (bd >= -8 && bd <= 8) {
        ctx.fillStyle = st ? '#0b1220' : '#38bdf8'
        ctx.strokeStyle = '#38bdf8'
        ctx.lineWidth = 2.5
        ctx.beginPath()
        ctx.arc(px(bd), axisY, 7 + Math.sin(t * 2.4) * 0.7, 0, TAU)
        ctx.fill()
        ctx.stroke()
        label(ctx, `${fmt(bd, 2)}`, px(bd), axisY - 18, {
          size: 11,
          align: 'center',
          color: '#38bdf8',
        })
      }
    }

    label(ctx, '数轴表示', 18, 28, { size: 13, color: '#fbbf24' })
    label(ctx, valid ? (right ? '向右侧无限延伸' : '向左侧无限延伸') : '请调整系数 a', w - 18, 28, {
      align: 'right',
      size: 11,
      color: 'rgba(148, 163, 184, 0.85)',
    })
    label(
      ctx,
      valid ? (st ? '空心点：不含临界值' : '实心点：包含临界值') : 'a = 0 时需单独判断',
      18,
      h - 24,
      { size: 10, color: 'rgba(148, 163, 184, 0.75)' },
    )
  })

  return (
    <DemoShell
      wrapRef={wrapRef}
      canvasRef={canvasRef}
      controls={
        <>
          <Range label="一次项系数 a" value={a} display={fmt(a, 0)} min={-5} max={5} step={1} onChange={setA} />
          <Range label="常数项 b" value={b} display={fmt(b, 0)} min={-8} max={8} step={1} onChange={setB} />
          <Choice
            label="不等号"
            value={op}
            onChange={setOp}
            options={[
              { value: '>', label: '>' },
              { value: '≥', label: '≥' },
              { value: '<', label: '<' },
            ]}
          />
        </>
      }
      readouts={[
        { label: '不等式', value: `${fmt(a, 0)}x ${b >= 0 ? '+' : '−'} ${fmt(Math.abs(b), 0)} ${op} 0` },
        { label: '解集', value: solution },
        { label: '临界点', value: aZero ? '—' : `x = ${fmt(bound, 2)}` },
        { label: '系数影响', value: flipText },
        {
          label: '数轴表示',
          value: aZero ? '无区间' : `${strict ? '空心点' : '实心点'}${goesRight ? '向右' : '向左'}`,
        },
      ]}
      note="解一元一次不等式和解方程类似，移项、合并同类项都不改变不等号方向；但两边同时乘或除以同一个负数时，不等号方向必须改变。数轴上，空心点表示不包含临界值，实心点表示包含，箭头指向解集延伸的一侧。"
    />
  )
}

/* 9. 数列与递推 */
export function SequenceDemo() {
  const [a1, setA1] = useState(2)
  const [p, setP] = useState(0.6)
  const [q, setQ] = useState(1)
  const data = useRef({ a1, p, q })
  useEffect(() => {
    data.current = { a1, p, q }
  }, [a1, p, q])

  const terms = [a1]
  for (let i = 1; i < 12; i++) terms.push(p * terms[i - 1] + q)
  const limit =
    Math.abs(p) < 0.999 ? q / (1 - p) : Math.abs(p - 1) < 0.001 && Math.abs(q) < 0.001 ? a1 : null
  let trend = ''
  if (Math.abs(p) < 0.999) {
    trend = p < 0 ? `摆动收敛于 ${fmt(limit, 3)}` : `单调收敛于 ${fmt(limit, 3)}`
  } else if (Math.abs(p - 1) < 0.001) {
    trend = Math.abs(q) < 0.001 ? '常数列' : '线性发散'
  } else if (Math.abs(p + 1) < 0.001) {
    trend = '在两项之间摆动'
  } else {
    trend = p < 0 ? '摆动发散' : '发散'
  }

  const { wrapRef, canvasRef } = useCanvas(440, ({ ctx, w, h, t }) => {
    background(ctx, w, h)
    const d = data.current
    const vals = [d.a1]
    for (let i = 1; i < 12; i++) vals.push(d.p * vals[i - 1] + d.q)
    const maxAbs = Math.max(2, ...vals.map((v) => Math.abs(v)))
    const yMax = Math.min(30, maxAbs * 1.2)
    const ox = 58
    const oy = h / 2 + 8
    const sx = (w - 100) / 13
    const sy = (h - 96) / (2 * yMax)
    const px = (n) => ox + n * sx
    const py = (v) => oy - clamp(v, -yMax * 1.1, yMax * 1.1) * sy

    // 网格
    ctx.strokeStyle = 'rgba(148, 163, 184, 0.12)'
    ctx.lineWidth = 1
    for (let n = 0; n <= 12; n++) {
      ctx.beginPath()
      ctx.moveTo(px(n), 22)
      ctx.lineTo(px(n), h - 16)
      ctx.stroke()
    }
    for (let i = -4; i <= 4; i++) {
      const v = (yMax * i) / 4
      ctx.beginPath()
      ctx.moveTo(24, py(v))
      ctx.lineTo(w - 16, py(v))
      ctx.stroke()
    }

    // 坐标轴
    ctx.strokeStyle = 'rgba(226, 232, 240, 0.58)'
    ctx.lineWidth = 2
    ctx.beginPath()
    ctx.moveTo(24, py(0))
    ctx.lineTo(w - 16, py(0))
    ctx.moveTo(ox, 22)
    ctx.lineTo(ox, h - 16)
    ctx.stroke()
    label(ctx, 'n', w - 18, py(0) - 8, { size: 12 })
    label(ctx, 'aₙ', ox + 8, 28, { size: 12 })
    for (let n = 1; n <= 12; n++) {
      label(ctx, `${n}`, px(n), py(0) + 17, { size: 8, align: 'center', color: 'rgba(148, 163, 184, 0.65)' })
    }

    // 折线
    ctx.strokeStyle = 'rgba(251, 191, 36, 0.75)'
    ctx.lineWidth = 2
    ctx.beginPath()
    vals.forEach((v, i) => {
      if (i === 0) ctx.moveTo(px(i + 1), py(v))
      else ctx.lineTo(px(i + 1), py(v))
    })
    ctx.stroke()

    // 散点
    const active = Math.floor(t * 1.6) % 12
    vals.forEach((v, i) => {
      const isActive = i === active
      ctx.fillStyle = isActive ? '#f8fafc' : 'rgba(56, 189, 248, 0.95)'
      ctx.beginPath()
      ctx.arc(px(i + 1), py(v), isActive ? 6 : 4, 0, TAU)
      ctx.fill()
      if (isActive) {
        ctx.strokeStyle = 'rgba(56, 189, 248, 0.7)'
        ctx.lineWidth = 2
        ctx.beginPath()
        ctx.arc(px(i + 1), py(v), 10 + Math.sin(t * 3) * 1.5, 0, TAU)
        ctx.stroke()
      }
    })

    // 极限参考线
    if (Math.abs(d.p) < 0.999 || (Math.abs(d.p - 1) < 0.001 && Math.abs(d.q) < 0.001)) {
      const lm = Math.abs(d.p) < 0.999 ? d.q / (1 - d.p) : d.a1
      if (Math.abs(lm) < yMax * 1.4) {
        ctx.setLineDash([5, 6])
        ctx.strokeStyle = 'rgba(74, 222, 128, 0.7)'
        ctx.lineWidth = 1.5
        ctx.beginPath()
        ctx.moveTo(24, py(lm))
        ctx.lineTo(w - 16, py(lm))
        ctx.stroke()
        ctx.setLineDash([])
        label(ctx, `极限 ${fmt(lm, 2)}`, w - 20, py(lm) - 7, { align: 'right', size: 9, color: '#4ade80' })
      }
    }

    label(ctx, `a₁ = ${fmt(d.a1, 1)}，aₙ₊₁ = ${fmt(d.p, 1)}aₙ ${d.q >= 0 ? '+' : '−'} ${fmt(Math.abs(d.q), 1)}`, 18, 28, {
      size: 12,
      color: '#fbbf24',
    })
    label(ctx, `前 12 项趋势`, w - 18, 28, { align: 'right', size: 10, color: 'rgba(148, 163, 184, 0.85)' })
  })

  return (
    <DemoShell
      wrapRef={wrapRef}
      canvasRef={canvasRef}
      controls={
        <>
          <Range label="首项 a₁" value={a1} display={fmt(a1, 1)} min={-4} max={4} step={1} onChange={setA1} />
          <Range label="递推系数 p" value={p} display={fmt(p, 1)} min={-1.5} max={1.5} step={0.1} onChange={setP} />
          <Range label="常数项 q" value={q} display={fmt(q, 1)} min={-3} max={3} step={0.5} onChange={setQ} />
        </>
      }
      readouts={[
        { label: '递推公式', value: `aₙ₊₁ = ${fmt(p, 1)}aₙ ${q >= 0 ? '+' : '−'} ${fmt(Math.abs(q), 1)}` },
        { label: '前 5 项', value: terms.slice(0, 5).map((v) => fmt(v, 2)).join('，') },
        { label: '第 10 项', value: fmt(terms[9], 3) },
        { label: '变化趋势', value: trend },
        { label: '极限值', value: limit == null ? '不存在' : fmt(limit, 3) },
        { label: '单调情况', value: Math.abs(p) < 0.001 ? '第二项起恒定' : p > 0 ? '保持同号，单调变化' : p < 0 ? '正负交替' : '常数列' },
      ]}
      note="递推公式给出相邻两项之间的关系，从首项出发可以依次算出每一项。当递推式形如 aₙ₊₁ = p·aₙ + q 且 |p| < 1 时，数列会收敛到 q/(1 − p)；p 为负数时数值正负交替，p 的绝对值大于等于 1 时通常发散。"
    />
  )
}

/* 10. 等差数列 */
export function ArithmeticDemo() {
  const [a1, setA1] = useState(3)
  const [d, setD] = useState(2)
  const [n, setN] = useState(8)
  const data = useRef({ a1, d, n })
  useEffect(() => {
    data.current = { a1, d, n }
  }, [a1, d, n])

  const an = a1 + (n - 1) * d
  const sum = (n * (a1 + an)) / 2

  const { wrapRef, canvasRef } = useCanvas(440, ({ ctx, w, h, t }) => {
    background(ctx, w, h)
    const dd = data.current
    const last = data.current.n
    const lastVal = dd.a1 + (last - 1) * dd.d
    const minV = Math.min(dd.a1, lastVal, 0)
    const maxV = Math.max(dd.a1, lastVal, 1)
    const pad = Math.max(2, (maxV - minV) * 0.2)
    const lo = minV - pad
    const hi = maxV + pad
    const ox = 58
    const sx = (w - 104) / 12
    const sy = (h - 100) / (hi - lo)
    const px = (k) => ox + k * sx
    const py = (v) => h - 48 - (v - lo) * sy

    // 网格
    ctx.strokeStyle = 'rgba(148, 163, 184, 0.12)'
    ctx.lineWidth = 1
    for (let k = 0; k <= 12; k++) {
      ctx.beginPath()
      ctx.moveTo(px(k), 22)
      ctx.lineTo(px(k), h - 20)
      ctx.stroke()
    }
    const step = Math.max(1, Math.round((hi - lo) / 6))
    for (let v = Math.ceil(lo / step) * step; v <= hi; v += step) {
      ctx.beginPath()
      ctx.moveTo(24, py(v))
      ctx.lineTo(w - 16, py(v))
      ctx.stroke()
      label(ctx, `${fmt(v, 0)}`, 20, py(v) + 4, { size: 8, align: 'right', color: 'rgba(148, 163, 184, 0.6)' })
    }

    // 坐标轴
    ctx.strokeStyle = 'rgba(226, 232, 240, 0.58)'
    ctx.lineWidth = 2
    ctx.beginPath()
    ctx.moveTo(24, py(0))
    ctx.lineTo(w - 16, py(0))
    ctx.moveTo(ox, 22)
    ctx.lineTo(ox, h - 20)
    ctx.stroke()
    label(ctx, 'n', w - 18, py(0) - 8, { size: 12 })
    label(ctx, 'aₙ', ox + 8, 28, { size: 12 })
    for (let k = 1; k <= last; k++) {
      label(ctx, `${k}`, px(k), py(0) + 16, { size: 8, align: 'center', color: 'rgba(148, 163, 184, 0.65)' })
    }

    // 直线
    ctx.strokeStyle = 'rgba(251, 191, 36, 0.9)'
    ctx.lineWidth = 2.5
    ctx.beginPath()
    ctx.moveTo(px(1), py(dd.a1))
    ctx.lineTo(px(last), py(lastVal))
    ctx.stroke()

    // 散点与公差标注
    const active = 1 + (Math.floor(t * 1.4) % last)
    for (let k = 1; k <= last; k++) {
      const v = dd.a1 + (k - 1) * dd.d
      const isActive = k === active
      ctx.fillStyle = isActive ? '#f8fafc' : 'rgba(56, 189, 248, 0.95)'
      ctx.beginPath()
      ctx.arc(px(k), py(v), isActive ? 6 : 4, 0, TAU)
      ctx.fill()
      if (isActive) {
        ctx.strokeStyle = 'rgba(56, 189, 248, 0.7)'
        ctx.lineWidth = 2
        ctx.beginPath()
        ctx.arc(px(k), py(v), 10 + Math.sin(t * 3) * 1.5, 0, TAU)
        ctx.stroke()
      }
    }

    // 首项与末项标注
    ctx.fillStyle = '#4ade80'
    ctx.beginPath()
    ctx.arc(px(1), py(dd.a1), 4.5, 0, TAU)
    ctx.fill()
    label(ctx, `a₁ = ${fmt(dd.a1, 1)}`, px(1) + 7, py(dd.a1) + 18, { size: 9, color: '#4ade80' })
    ctx.fillStyle = '#f87171'
    ctx.beginPath()
    ctx.arc(px(last), py(lastVal), 4.5, 0, TAU)
    ctx.fill()
    label(ctx, `a${last} = ${fmt(lastVal, 1)}`, px(last) - 7, py(lastVal) - 10, {
      size: 9,
      align: 'right',
      color: '#f87171',
    })

    label(ctx, `aₙ = ${fmt(dd.a1, 1)} + (n − 1) × ${fmt(dd.d, 1)}`, 18, 28, {
      size: 12,
      color: '#fbbf24',
    })
    label(ctx, `公差 d = ${fmt(dd.d, 1)}`, w - 18, 28, {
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
          <Range label="首项 a₁" value={a1} display={fmt(a1, 1)} min={-6} max={8} step={1} onChange={setA1} />
          <Range label="公差 d" value={d} display={fmt(d, 1)} min={-4} max={4} step={0.5} onChange={setD} />
          <Range label="项数 n" value={n} display={`${n} 项`} min={3} max={12} step={1} onChange={setN} />
        </>
      }
      readouts={[
        { label: '通项公式', value: `aₙ = ${fmt(a1, 1)} + (n − 1) × ${fmt(d, 1)}` },
        { label: `第 ${n} 项 a${n}`, value: fmt(an, 2) },
        { label: `前 ${n} 项和 S${n}`, value: fmt(sum, 2) },
        { label: '公差 d', value: fmt(d, 2) },
        { label: '平均项', value: fmt((a1 + an) / 2, 2) },
        { label: '数列单调性', value: d > 0 ? '递增' : d < 0 ? '递减' : '常数列' },
      ]}
      note="等差数列从第二项起，每一项与前一项的差都等于同一个常数 d，通项公式为 aₙ = a₁ + (n − 1)d。前 n 项和可以用 Sₙ = n(a₁ + aₙ)/2 计算，也可以写成 Sₙ = na₁ + n(n − 1)d/2。d 大于零时数列递增，小于零时递减。"
    />
  )
}