import { useEffect, useRef, useState } from 'react'
import { background, label, arrow, DemoShell, Range, Choice, clamp, useCanvas } from './shared.jsx'

const TAU = Math.PI * 2

function fmt(v, digits = 2) {
  if (!Number.isFinite(v)) return '—'
  return (Math.abs(v) < 0.0005 ? 0 : v).toFixed(digits)
}

function quadrantOf(deg) {
  const a = ((deg % 360) + 360) % 360
  if (Math.abs(a % 90) < 0.0001) return '坐标轴上'
  return `第 ${Math.floor(a / 90) + 1} 象限`
}

function gcd(a, b) {
  let x = Math.abs(a)
  let y = Math.abs(b)
  while (y) {
    const r = x % y
    x = y
    y = r
  }
  return x || 1
}

/* 1. 二次函数 */
export function QuadraticDemo() {
  const [a, setA] = useState(1)
  const [b, setB] = useState(-2)
  const [c, setC] = useState(-3)
  const data = useRef({ a, b, c })
  useEffect(() => {
    data.current = { a, b, c }
  }, [a, b, c])

  const hasA = Math.abs(a) > 0.0001
  const delta = b * b - 4 * a * c
  const vx = hasA ? -b / (2 * a) : 0
  const vy = hasA ? a * vx * vx + b * vx + c : c
  const roots = []
  if (hasA) {
    if (delta > 0.0001) {
      roots.push((-b - Math.sqrt(delta)) / (2 * a), (-b + Math.sqrt(delta)) / (2 * a))
      roots.sort((p, q) => p - q)
    } else if (Math.abs(delta) <= 0.0001) {
      roots.push(-b / (2 * a))
    }
  } else if (Math.abs(b) > 0.0001) {
    roots.push(-c / b)
  }
  const rootText = roots.length ? roots.map((r) => `(${fmt(r)}, 0)`).join('、') : '无交点'
  const eq = `y = ${fmt(a, 1)}x² ${b >= 0 ? '+' : '−'} ${fmt(Math.abs(b), 1)}x ${c >= 0 ? '+' : '−'} ${fmt(Math.abs(c), 1)}`

  const { wrapRef, canvasRef } = useCanvas(440, ({ ctx, w, h }) => {
    background(ctx, w, h)
    const d = data.current
    const sx = Math.min((w - 80) / 16, 34)
    const sy = Math.min((h - 80) / 14, 34)
    const ox = w / 2
    const oy = h / 2 + 8
    const px = (x) => ox + x * sx
    const py = (y) => oy - y * sy

    // 网格
    ctx.strokeStyle = 'rgba(148, 163, 184, 0.13)'
    ctx.lineWidth = 1
    for (let i = -8; i <= 8; i++) {
      ctx.beginPath()
      ctx.moveTo(px(i), 20)
      ctx.lineTo(px(i), h - 20)
      ctx.stroke()
    }
    for (let i = -7; i <= 7; i++) {
      ctx.beginPath()
      ctx.moveTo(30, py(i))
      ctx.lineTo(w - 20, py(i))
      ctx.stroke()
    }

    // 坐标轴
    ctx.strokeStyle = 'rgba(226, 232, 240, 0.6)'
    ctx.lineWidth = 2
    ctx.beginPath()
    ctx.moveTo(30, oy)
    ctx.lineTo(w - 20, oy)
    ctx.moveTo(ox, 20)
    ctx.lineTo(ox, h - 20)
    ctx.stroke()
    label(ctx, 'x', w - 22, oy - 8, { size: 12 })
    label(ctx, 'y', ox + 8, 28, { size: 12 })
    for (let i = -6; i <= 6; i += 2) {
      if (i === 0) continue
      label(ctx, `${i}`, px(i), oy + 16, { size: 9, align: 'center', color: 'rgba(148, 163, 184, 0.6)' })
    }

    // 抛物线
    ctx.save()
    ctx.beginPath()
    ctx.rect(0, 0, w, h)
    ctx.clip()
    ctx.strokeStyle = 'rgba(251, 191, 36, 0.96)'
    ctx.lineWidth = 3
    ctx.beginPath()
    let started = false
    for (let x = 30; x <= w - 20; x += 2) {
      const mx = (x - ox) / sx
      const my = d.a * mx * mx + d.b * mx + d.c
      const yy = py(my)
      if (yy < -80 || yy > h + 80) {
        started = false
        continue
      }
      if (!started) {
        ctx.moveTo(x, yy)
        started = true
      } else {
        ctx.lineTo(x, yy)
      }
    }
    ctx.stroke()
    ctx.restore()

    // 对称轴
    if (Math.abs(d.a) > 0.0001) {
      const ax = px(-d.b / (2 * d.a))
      ctx.setLineDash([5, 6])
      ctx.strokeStyle = 'rgba(56, 189, 248, 0.55)'
      ctx.lineWidth = 1.5
      ctx.beginPath()
      ctx.moveTo(ax, 20)
      ctx.lineTo(ax, h - 20)
      ctx.stroke()
      ctx.setLineDash([])
      label(ctx, '对称轴', ax + 6, h - 26, { size: 9, color: '#38bdf8' })
    }

    // 顶点
    if (Math.abs(d.a) > 0.0001) {
      const vertex = { x: -d.b / (2 * d.a), y: d.a * (-d.b / (2 * d.a)) ** 2 + d.b * (-d.b / (2 * d.a)) + d.c }
      const vxp = px(vertex.x)
      const vyp = py(vertex.y)
      ctx.fillStyle = '#38bdf8'
      ctx.beginPath()
      ctx.arc(vxp, vyp, 5, 0, TAU)
      ctx.fill()
      label(ctx, `顶点 (${fmt(vertex.x)}, ${fmt(vertex.y)})`, vxp + 9, vyp - 9, { size: 10, color: '#38bdf8' })
    }

    // 与 x 轴交点
    if (Math.abs(d.a) > 0.0001) {
      const dd = d.b * d.b - 4 * d.a * d.c
      if (dd >= -0.0001) {
        const sq = Math.sqrt(Math.max(0, dd))
        const rs = dd < 0.0001 ? [-d.b / (2 * d.a)] : [(-d.b - sq) / (2 * d.a), (-d.b + sq) / (2 * d.a)]
        for (const r of rs) {
          ctx.fillStyle = '#f87171'
          ctx.beginPath()
          ctx.arc(px(r), oy, 4.5, 0, TAU)
          ctx.fill()
        }
      }
    }

    label(ctx, eq, 18, 28, { size: 14, color: '#fbbf24' })
    label(ctx, Math.abs(d.a) < 0.0001 ? 'a = 0，图像退化为直线' : d.a > 0 ? 'a > 0，开口向上' : 'a < 0，开口向下', w - 18, 28, {
      align: 'right',
      size: 11,
      color: 'rgba(148, 163, 184, 0.85)',
    })
    label(ctx, `Δ = b² − 4ac = ${fmt(d.b * d.b - 4 * d.a * d.c)}`, 18, 50, {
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
          <Range label="二次项系数 a" value={a} display={fmt(a, 1)} min={-2} max={2} step={0.1} onChange={setA} />
          <Range label="一次项系数 b" value={b} display={fmt(b, 1)} min={-4} max={4} step={0.5} onChange={setB} />
          <Range label="常数项 c" value={c} display={fmt(c, 1)} min={-4} max={4} step={0.5} onChange={setC} />
        </>
      }
      readouts={[
        { label: '函数解析式', value: eq },
        { label: '顶点', value: hasA ? `(${fmt(vx)}, ${fmt(vy)})` : '无（a = 0）' },
        { label: '对称轴', value: hasA ? `x = ${fmt(vx)}` : '无' },
        { label: '判别式 Δ', value: hasA ? `${fmt(delta)} · ${roots.length} 个交点` : '—' },
        { label: '与 x 轴交点', value: rootText },
      ]}
      note="二次函数 y = ax² + bx + c 的图像是抛物线。a 决定开口方向和宽窄，对称轴为 x = −b/(2a)，顶点纵坐标为 (4ac − b²)/(4a)。判别式 Δ = b² − 4ac 的正负决定抛物线与 x 轴交点个数。"
    />
  )
}

/* 2. 三角函数单位圆 */
export function UnitCircleDemo() {
  const [angle, setAngle] = useState(135)
  const [projection, setProjection] = useState('sin')
  const data = useRef({ angle, projection })
  useEffect(() => {
    data.current = { angle, projection }
  }, [angle, projection])

  const rad = (angle * Math.PI) / 180
  const sinV = Math.sin(rad)
  const cosV = Math.cos(rad)
  const tanV = Math.abs(cosV) < 1e-6 ? null : sinV / cosV
  const projectionValue = projection === 'sin' ? sinV : projection === 'cos' ? cosV : tanV

  const { wrapRef, canvasRef } = useCanvas(440, ({ ctx, w, h, t }) => {
    background(ctx, w, h)
    const d = data.current
    const r = (d.angle * Math.PI) / 180
    const sv = Math.sin(r)
    const cv = Math.cos(r)
    const tv = Math.abs(cv) < 1e-6 ? null : sv / cv
    const cx = w * 0.46
    const cy = h * 0.52
    const R = Math.min(126, h * 0.31)

    // 坐标轴
    ctx.strokeStyle = 'rgba(226, 232, 240, 0.42)'
    ctx.lineWidth = 1.5
    ctx.beginPath()
    ctx.moveTo(cx - R - 46, cy)
    ctx.lineTo(cx + R + 74, cy)
    ctx.moveTo(cx, cy - R - 46)
    ctx.lineTo(cx, cy + R + 40)
    ctx.stroke()
    label(ctx, 'x', cx + R + 80, cy - 6, { size: 11 })
    label(ctx, 'y', cx + 8, cy - R - 50, { size: 11 })

    // 单位圆
    ctx.strokeStyle = 'rgba(148, 163, 184, 0.75)'
    ctx.lineWidth = 2.5
    ctx.beginPath()
    ctx.arc(cx, cy, R, 0, TAU)
    ctx.stroke()
    ctx.fillStyle = 'rgba(56, 189, 248, 0.05)'
    ctx.fill()
    label(ctx, '单位圆 r = 1', cx, cy + R + 26, { size: 10, align: 'center', color: 'rgba(148, 163, 184, 0.75)' })

    // 角的扇形
    ctx.fillStyle = 'rgba(251, 191, 36, 0.12)'
    ctx.beginPath()
    ctx.moveTo(cx, cy)
    ctx.arc(cx, cy, R, 0, -r, true)
    ctx.closePath()
    ctx.fill()
    ctx.strokeStyle = 'rgba(251, 191, 36, 0.55)'
    ctx.lineWidth = 2
    ctx.beginPath()
    ctx.arc(cx, cy, R, 0, -r, true)
    ctx.stroke()

    const px = cx + R * cv
    const py = cy - R * sv
    const active = (key) => d.projection === key

    // 正弦投影
    ctx.strokeStyle = active('sin') ? 'rgba(248, 113, 113, 1)' : 'rgba(248, 113, 113, 0.35)'
    ctx.lineWidth = active('sin') ? 3 : 1.5
    ctx.beginPath()
    ctx.moveTo(px, py)
    ctx.lineTo(px, cy)
    ctx.stroke()
    if (active('sin')) {
      label(ctx, `sinθ = ${fmt(sv)}`, px + 8, (py + cy) / 2, { size: 10, color: '#f87171' })
    }

    // 余弦投影
    ctx.strokeStyle = active('cos') ? 'rgba(74, 222, 128, 1)' : 'rgba(74, 222, 128, 0.35)'
    ctx.lineWidth = active('cos') ? 3 : 1.5
    ctx.beginPath()
    ctx.moveTo(cx, cy)
    ctx.lineTo(px, cy)
    ctx.stroke()
    if (active('cos')) {
      label(ctx, `cosθ = ${fmt(cv)}`, (cx + px) / 2, cy + 18, { size: 10, align: 'center', color: '#4ade80' })
    }

    // 正切投影
    if (tv !== null && Math.abs(tv) < 40) {
      ctx.strokeStyle = active('tan') ? 'rgba(251, 146, 60, 1)' : 'rgba(251, 146, 60, 0.32)'
      ctx.lineWidth = active('tan') ? 3 : 1.5
      ctx.beginPath()
      ctx.moveTo(cx + R, cy)
      ctx.lineTo(cx + R, cy - R * tv)
      ctx.stroke()
      ctx.setLineDash([4, 5])
      ctx.strokeStyle = 'rgba(251, 146, 60, 0.35)'
      ctx.lineWidth = 1
      ctx.beginPath()
      ctx.moveTo(cx, cy)
      ctx.lineTo(cx + R, cy - R * tv)
      ctx.stroke()
      ctx.setLineDash([])
      if (active('tan')) {
        label(ctx, `tanθ = ${fmt(tv)}`, cx + R + 8, cy - R * tv * 0.5, { size: 10, color: '#fb923c' })
      }
    }

    // 终边
    ctx.strokeStyle = 'rgba(125, 211, 252, 0.95)'
    ctx.lineWidth = 3
    ctx.beginPath()
    ctx.moveTo(cx, cy)
    ctx.lineTo(px, py)
    ctx.stroke()

    // 圆上的动点
    ctx.fillStyle = '#f8fafc'
    ctx.beginPath()
    ctx.arc(px, py, 5 + Math.sin(t * 2) * 0.8, 0, TAU)
    ctx.fill()
    ctx.strokeStyle = '#38bdf8'
    ctx.lineWidth = 2
    ctx.stroke()

    // 角度文字
    const mid = r / 2
    label(ctx, `${d.angle}°`, cx + Math.cos(mid) * (R + 24), cy - Math.sin(mid) * (R + 24), {
      size: 10,
      align: 'center',
      color: '#fbbf24',
    })
    label(ctx, `θ = ${d.angle}°，弧度 ${fmt((d.angle * Math.PI) / 180, 2)} rad`, 18, 28, { size: 13 })
    label(ctx, quadrantOf(d.angle), w - 18, 28, { align: 'right', size: 12, color: '#38bdf8' })
    label(ctx, `P(${fmt(cv)}, ${fmt(sv)})`, w - 18, 50, {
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
          <Range label="旋转角度 θ" value={angle} unit="°" min={0} max={360} step={5} onChange={setAngle} />
          <Choice
            label="突出投影"
            value={projection}
            onChange={setProjection}
            options={[
              { value: 'sin', label: '正弦' },
              { value: 'cos', label: '余弦' },
              { value: 'tan', label: '正切' },
            ]}
          />
        </>
      }
      readouts={[
        { label: '角度与弧度', value: `${angle}° / ${fmt((angle * Math.PI) / 180, 2)} rad` },
        { label: 'sinθ', value: fmt(sinV, 3) },
        { label: 'cosθ', value: fmt(cosV, 3) },
        { label: 'tanθ', value: tanV === null ? '不存在' : fmt(tanV, 3) },
        { label: '所在象限', value: quadrantOf(angle) },
        {
          label: '当前投影',
          value: `${projection === 'sin' ? 'sin' : projection === 'cos' ? 'cos' : 'tan'} = ${projectionValue === null ? '不存在' : fmt(projectionValue, 3)}`,
        },
      ]}
      note="把角的顶点放在原点、始边与 x 轴正半轴重合，终边与单位圆的交点坐标为 (cosθ, sinθ)。因此 sin²θ + cos²θ = 1。正切等于正弦除以余弦，当终边落在 y 轴上时余弦为零，正切不存在。"
    />
  )
}

/* 3. 勾股定理 */
export function PythagorasDemo() {
  const [a, setA] = useState(3)
  const [b, setB] = useState(4)
  const data = useRef({ a, b })
  useEffect(() => {
    data.current = { a, b }
  }, [a, b])

  const c = Math.hypot(a, b)
  const area = (a * b) / 2

  const { wrapRef, canvasRef } = useCanvas(440, ({ ctx, w, h }) => {
    background(ctx, w, h)
    const d = data.current
    const A1 = d.a
    const B1 = d.b
    const C1 = Math.hypot(A1, B1)
    const s = Math.min(44, 330 / Math.max(A1 + 2 * B1, 2 * A1 + B1))
    const ax = w / 2 - (A1 / 2) * s
    const ay = h / 2 + (B1 / 2) * s
    const P = (x, y) => [ax + x * s, ay - y * s]
    const poly = (pts, fill, stroke) => {
      ctx.beginPath()
      pts.forEach(([x, y], i) => {
        const [sx, sy] = P(x, y)
        if (i === 0) ctx.moveTo(sx, sy)
        else ctx.lineTo(sx, sy)
      })
      ctx.closePath()
      if (fill) {
        ctx.fillStyle = fill
        ctx.fill()
      }
      if (stroke) {
        ctx.strokeStyle = stroke
        ctx.lineWidth = 2
        ctx.stroke()
      }
    }

    // 三个正方形
    poly(
      [
        [0, 0],
        [A1, 0],
        [A1, -A1],
        [0, -A1],
      ],
      'rgba(56, 189, 248, 0.2)',
      'rgba(56, 189, 248, 0.8)',
    )
    poly(
      [
        [0, 0],
        [0, B1],
        [-B1, B1],
        [-B1, 0],
      ],
      'rgba(74, 222, 128, 0.18)',
      'rgba(74, 222, 128, 0.8)',
    )
    poly(
      [
        [A1, 0],
        [0, B1],
        [B1, B1 + A1],
        [A1 + B1, A1],
      ],
      'rgba(251, 191, 36, 0.2)',
      'rgba(251, 191, 36, 0.85)',
    )

    // 直角三角形
    poly(
      [
        [0, 0],
        [A1, 0],
        [0, B1],
      ],
      'rgba(15, 23, 42, 0.35)',
      'rgba(248, 250, 252, 0.95)',
    )

    // 直角标记
    const [rx2, ry2] = P(0.55, 0)
    const [rx3, ry3] = P(0.55, 0.55)
    const [rx4, ry4] = P(0, 0.55)
    ctx.strokeStyle = 'rgba(248, 113, 113, 0.95)'
    ctx.lineWidth = 1.8
    ctx.beginPath()
    ctx.moveTo(rx2, ry2)
    ctx.lineTo(rx3, ry3)
    ctx.lineTo(rx4, ry4)
    ctx.stroke()

    // 边长标注
    const [max1, may1] = P(A1 / 2, 0)
    const [mbx1, mby1] = P(0, B1 / 2)
    const [mcx1, mcy1] = P(A1 / 2, B1 / 2)
    label(ctx, `a = ${fmt(A1, 1)}`, max1, may1 + 18, { size: 11, align: 'center', color: '#7dd3fc' })
    label(ctx, `b = ${fmt(B1, 1)}`, mbx1 - 12, mby1, { size: 11, align: 'right', color: '#4ade80' })
    label(ctx, `c = ${fmt(C1)}`, mcx1 + 14, mcy1 - 6, { size: 11, color: '#fbbf24' })

    // 面积标注
    const [sax, say] = P(A1 / 2, -A1 / 2)
    const [sbx, sby] = P(-B1 / 2, B1 / 2)
    const [scx, scy] = P((A1 + B1) / 2, (A1 + B1) / 2)
    label(ctx, `a² = ${fmt(A1 * A1, 1)}`, sax, say + 4, { size: 12, align: 'center', color: '#7dd3fc' })
    label(ctx, `b² = ${fmt(B1 * B1, 1)}`, sbx, sby + 4, { size: 12, align: 'center', color: '#4ade80' })
    label(ctx, `c² = ${fmt(C1 * C1)}`, scx, scy + 4, { size: 12, align: 'center', color: '#fbbf24' })

    // 顶点字母
    const [vax, vay] = P(0, 0)
    const [vbx, vby] = P(A1, 0)
    const [vcx, vcy] = P(0, B1)
    label(ctx, 'A', vax - 12, vay + 14, { size: 11, color: '#94a3b8' })
    label(ctx, 'B', vbx + 6, vby + 14, { size: 11, color: '#94a3b8' })
    label(ctx, 'C', vcx - 10, vcy - 6, { size: 11, color: '#94a3b8' })

    label(ctx, 'a² + b² = c²', 18, 28, { size: 15, color: '#fbbf24' })
    label(ctx, `${fmt(A1 * A1, 1)} + ${fmt(B1 * B1, 1)} = ${fmt(C1 * C1)}`, w - 18, 28, {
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
          <Range label="直角边 a" value={a} display={fmt(a, 1)} min={2} max={7} step={0.5} onChange={setA} />
          <Range label="直角边 b" value={b} display={fmt(b, 1)} min={2} max={7} step={0.5} onChange={setB} />
        </>
      }
      readouts={[
        { label: '直角边 a', value: fmt(a, 1) },
        { label: '直角边 b', value: fmt(b, 1) },
        { label: '斜边 c', value: fmt(c, 2) },
        { label: 'a² + b²', value: fmt(a * a + b * b, 2) },
        { label: 'c²', value: fmt(c * c, 2) },
        { label: '三角形面积', value: fmt(area, 2) },
      ]}
      note="勾股定理：直角三角形两条直角边的平方和等于斜边的平方，即 a² + b² = c²。图中三个正方形的面积分别等于两条直角边和斜边的平方，两个小正方形的面积之和正好等于大正方形的面积。"
    />
  )
}

/* 4. 圆的周长与面积 */
export function CircleDemo() {
  const [radius, setRadius] = useState(3)
  const [focus, setFocus] = useState('circumference')
  const data = useRef({ radius, focus })
  useEffect(() => {
    data.current = { radius, focus }
  }, [radius, focus])

  const circumference = TAU * radius
  const area = Math.PI * radius * radius

  const { wrapRef, canvasRef } = useCanvas(440, ({ ctx, w, h, t }) => {
    background(ctx, w, h)
    const d = data.current
    const R = 24 + d.radius * 11
    const cx = Math.max(130, w * 0.3)
    const cy = 145

    // 圆
    ctx.fillStyle = d.focus === 'area' ? 'rgba(251, 191, 36, 0.16)' : 'rgba(56, 189, 248, 0.08)'
    ctx.beginPath()
    ctx.arc(cx, cy, R, 0, TAU)
    ctx.fill()
    ctx.strokeStyle = d.focus === 'circumference' ? 'rgba(56, 189, 248, 1)' : 'rgba(148, 163, 184, 0.7)'
    ctx.lineWidth = d.focus === 'circumference' ? 5 : 2.5
    ctx.stroke()

    // 面积模式：转动的扇形
    if (d.focus === 'area') {
      ctx.fillStyle = 'rgba(251, 191, 36, 0.2)'
      ctx.beginPath()
      ctx.moveTo(cx, cy)
      ctx.arc(cx, cy, R, -t * 0.7, -t * 0.7 + 0.7)
      ctx.closePath()
      ctx.fill()
    } else {
      // 周长模式：沿圆周移动的高亮弧
      const start = -t * 0.9
      ctx.strokeStyle = 'rgba(125, 211, 252, 1)'
      ctx.lineWidth = 7
      ctx.beginPath()
      ctx.arc(cx, cy, R, start, start + 0.8)
      ctx.stroke()
    }

    // 半径
    ctx.strokeStyle = '#f87171'
    ctx.lineWidth = 2.5
    ctx.beginPath()
    ctx.moveTo(cx, cy)
    ctx.lineTo(cx + R, cy)
    ctx.stroke()
    ctx.fillStyle = '#f87171'
    ctx.beginPath()
    ctx.arc(cx, cy, 4, 0, TAU)
    ctx.fill()
    label(ctx, `r = ${fmt(d.radius, 1)} cm`, cx + R / 2, cy - 10, { size: 11, align: 'center', color: '#f87171' })

    // 直径
    ctx.setLineDash([5, 5])
    ctx.strokeStyle = 'rgba(226, 232, 240, 0.45)'
    ctx.lineWidth = 1.5
    ctx.beginPath()
    ctx.moveTo(cx - R, cy)
    ctx.lineTo(cx + R, cy)
    ctx.stroke()
    ctx.setLineDash([])

    label(ctx, `圆周长 C = 2πr = ${fmt(TAU * d.radius)} cm`, 18, 28, { size: 13, color: '#7dd3fc' })
    label(ctx, `圆面积 S = πr² = ${fmt(Math.PI * d.radius * d.radius)} cm²`, 18, 50, {
      size: 12,
      color: '#fbbf24',
    })
    label(ctx, d.focus === 'circumference' ? '突出显示圆周' : '突出显示圆面', w - 18, 28, {
      align: 'right',
      size: 11,
      color: d.focus === 'circumference' ? '#38bdf8' : '#fbbf24',
    })

    // 底部滚动示意
    const scale = Math.min(12, (w - 160) / (TAU * 5))
    const rr = d.radius * scale
    const trackY = h - 38
    const startX = 52 + rr
    const endX = startX + TAU * rr
    const phase = (t * 0.32) % 2
    const f = phase < 1 ? phase : 2 - phase
    const wheelX = startX + f * TAU * rr
    const wheelY = trackY - rr

    ctx.strokeStyle = 'rgba(148, 163, 184, 0.5)'
    ctx.lineWidth = 1.5
    ctx.beginPath()
    ctx.moveTo(startX - rr - 8, trackY)
    ctx.lineTo(endX + rr + 12, trackY)
    ctx.stroke()
    arrow(ctx, endX + rr, trackY, endX + rr + 22, trackY, 'rgba(148, 163, 184, 0.7)', 1.5)

    // 起点与终点的虚影
    for (const x of [startX, endX]) {
      ctx.strokeStyle = 'rgba(148, 163, 184, 0.28)'
      ctx.lineWidth = 1.5
      ctx.beginPath()
      ctx.arc(x, trackY - rr, rr, 0, TAU)
      ctx.stroke()
      ctx.setLineDash([3, 4])
      ctx.beginPath()
      ctx.moveTo(x, trackY)
      ctx.lineTo(x, trackY - rr * 2 - 6)
      ctx.stroke()
      ctx.setLineDash([])
    }

    // 滚动轮
    ctx.fillStyle = 'rgba(56, 189, 248, 0.16)'
    ctx.strokeStyle = '#38bdf8'
    ctx.lineWidth = 2.5
    ctx.beginPath()
    ctx.arc(wheelX, wheelY, rr, 0, TAU)
    ctx.fill()
    ctx.stroke()
    const rot = f * TAU
    ctx.beginPath()
    ctx.moveTo(wheelX, wheelY)
    ctx.lineTo(wheelX + Math.cos(rot) * rr, wheelY + Math.sin(rot) * rr)
    ctx.stroke()
    ctx.fillStyle = '#fbbf24'
    ctx.beginPath()
    ctx.arc(wheelX + Math.cos(rot) * rr, wheelY + Math.sin(rot) * rr, 3.5, 0, TAU)
    ctx.fill()

    label(ctx, '滚动一周 = 圆的周长', 18, h - 150, {
      size: 11,
      color: 'rgba(148, 163, 184, 0.88)',
    })
    label(ctx, `一周 = 2πr = ${fmt(TAU * d.radius)} cm`, w - 18, h - 146, {
      align: 'right',
      size: 10,
      color: '#fbbf24',
    })
  })

  return (
    <DemoShell
      wrapRef={wrapRef}
      canvasRef={canvasRef}
      controls={
        <>
          <Range label="圆的半径 r" value={radius} display={`${fmt(radius, 1)} cm`} min={1} max={5} step={0.1} onChange={setRadius} />
          <Choice
            label="突出显示"
            value={focus}
            onChange={setFocus}
            options={[
              { value: 'circumference', label: '周长' },
              { value: 'area', label: '面积' },
            ]}
          />
        </>
      }
      readouts={[
        { label: '半径 r', value: `${fmt(radius, 1)} cm` },
        { label: '直径 d', value: `${fmt(radius * 2, 1)} cm` },
        { label: '周长 C = 2πr', value: `${fmt(circumference)} cm` },
        { label: '面积 S = πr²', value: `${fmt(area)} cm²` },
        { label: '周长 ÷ 直径', value: fmt(circumference / (radius * 2), 4) },
      ]}
      note="圆的周长等于直径乘圆周率，即 C = 2πr；圆的面积等于 π 乘半径的平方，即 S = πr²。把圆沿直线滚动一周，圆心前进的距离正好是圆的周长，半径越大，滚动一周走过的路程越长。"
    />
  )
}

/* 5. 平均数与统计图 */
export function StatsDemo() {
  const [values, setValues] = useState([3, 5, 5, 7, 9])
  const data = useRef(values)
  useEffect(() => {
    data.current = values
  }, [values])

  const sum = values.reduce((acc, v) => acc + v, 0)
  const mean = sum / Math.max(1, values.length)
  const sorted = [...values].sort((p, q) => p - q)
  const mid = sorted.length / 2
  const median =
    sorted.length % 2 === 0 ? (sorted[mid - 1] + sorted[mid]) / 2 : sorted[Math.floor(mid)]
  const counts = {}
  for (const v of values) counts[v] = (counts[v] || 0) + 1
  let modeCount = 0
  for (const key of Object.keys(counts)) modeCount = Math.max(modeCount, counts[key])
  const modes = Object.keys(counts)
    .filter((key) => counts[key] === modeCount)
    .map(Number)
  const modeText = modeCount <= 1 ? '无' : modes.join('、')
  const range = Math.max(...values) - Math.min(...values)

  const update = (index, next) => {
    setValues((prev) => prev.map((v, i) => (i === index ? next : v)))
  }

  const { wrapRef, canvasRef } = useCanvas(440, ({ ctx, w, h, t }) => {
    background(ctx, w, h)
    const list = data.current
    const n = list.length
    const left = 54
    const right = w - 32
    const top = 66
    const bottom = h - 66
    const plotH = bottom - top
    const maxV = 10
    const slot = (right - left) / n

    // 纵向刻度
    ctx.strokeStyle = 'rgba(148, 163, 184, 0.14)'
    ctx.lineWidth = 1
    for (let v = 0; v <= maxV; v += 2) {
      const y = bottom - (v / maxV) * plotH
      ctx.beginPath()
      ctx.moveTo(left, y)
      ctx.lineTo(right, y)
      ctx.stroke()
      label(ctx, `${v}`, left - 10, y + 4, { size: 9, align: 'right', color: 'rgba(148, 163, 184, 0.6)' })
    }

    // 柱状图
    for (let i = 0; i < n; i++) {
      const v = list[i]
      const x = left + i * slot + slot * 0.18
      const bw = slot * 0.64
      const bh = (v / maxV) * plotH
      const grd = ctx.createLinearGradient(0, bottom - bh, 0, bottom)
      grd.addColorStop(0, 'rgba(56, 189, 248, 0.9)')
      grd.addColorStop(1, 'rgba(14, 116, 144, 0.6)')
      ctx.fillStyle = grd
      ctx.beginPath()
      ctx.roundRect(x, bottom - bh, bw, bh, 5)
      ctx.fill()
      ctx.strokeStyle = 'rgba(125, 211, 252, 0.7)'
      ctx.lineWidth = 1
      ctx.stroke()
      label(ctx, `${v}`, x + bw / 2, bottom - bh - 7, { size: 11, align: 'center', color: '#e2e8f0' })
      label(ctx, `数据${i + 1}`, x + bw / 2, bottom + 18, { size: 9, align: 'center', color: 'rgba(148, 163, 184, 0.7)' })
    }

    // 平均线
    const meanY = bottom - (sum / n / maxV) * plotH
    ctx.setLineDash([6, 6])
    ctx.strokeStyle = 'rgba(251, 191, 36, 0.95)'
    ctx.lineWidth = 2
    ctx.beginPath()
    ctx.moveTo(left, meanY)
    ctx.lineTo(right, meanY)
    ctx.stroke()
    ctx.setLineDash([])
    ctx.fillStyle = '#fbbf24'
    ctx.beginPath()
    ctx.arc(right - 4, meanY, 3 + Math.sin(t * 2) * 0.6, 0, TAU)
    ctx.fill()
    label(ctx, `平均数 ${fmt(sum / n, 2)}`, right, meanY - 8, { size: 11, align: 'right', color: '#fbbf24' })

    // 中位线
    const sortedList = [...list].sort((p, q) => p - q)
    const m = sortedList.length / 2
    const med = sortedList.length % 2 === 0 ? (sortedList[m - 1] + sortedList[m]) / 2 : sortedList[Math.floor(m)]
    const medY = bottom - (med / maxV) * plotH
    ctx.setLineDash([3, 5])
    ctx.strokeStyle = 'rgba(74, 222, 128, 0.8)'
    ctx.lineWidth = 1.5
    ctx.beginPath()
    ctx.moveTo(left, medY)
    ctx.lineTo(right, medY)
    ctx.stroke()
    ctx.setLineDash([])
    label(ctx, `中位数 ${fmt(med, 2)}`, left, medY - 7, { size: 10, color: '#4ade80' })
  })

  return (
    <DemoShell
      wrapRef={wrapRef}
      canvasRef={canvasRef}
      controls={
        <>
          {values.map((v, i) => (
            <Range
              key={i}
              label={`数据 ${i + 1}`}
              value={v}
              unit=""
              min={0}
              max={10}
              step={1}
              onChange={(next) => update(i, next)}
            />
          ))}
          <div className="control control-actions">
            <button
              className="btn primary small"
              disabled={values.length >= 7}
              onClick={() => setValues((prev) => (prev.length < 7 ? [...prev, 5] : prev))}
            >
              增加数据
            </button>
            <button
              className="btn ghost small"
              disabled={values.length <= 3}
              onClick={() => setValues((prev) => (prev.length > 3 ? prev.slice(0, -1) : prev))}
            >
              删除数据
            </button>
            <button className="btn ghost small" onClick={() => setValues([3, 5, 5, 7, 9])}>
              重置
            </button>
          </div>
        </>
      }
      readouts={[
        { label: '数据个数', value: `${values.length} 个` },
        { label: '平均数', value: fmt(mean, 2) },
        { label: '中位数', value: fmt(median, 2) },
        { label: '众数', value: modeText },
        { label: '极差', value: `${range}` },
      ]}
      note="平均数 = 数据总和 ÷ 数据个数，能反映整体水平，但容易受极端值影响；中位数是排序后正中间的数，受极端值影响较小；众数是出现次数最多的数。极差 = 最大值 − 最小值，用来描述数据的波动范围。"
    />
  )
}

/* 6. 数轴与分数 */
export function FractionLineDemo() {
  const [num, setNum] = useState(3)
  const [den, setDen] = useState(4)
  const data = useRef({ num, den })
  useEffect(() => {
    data.current = { num, den }
  }, [num, den])

  const value = num / den
  const g = gcd(num, den)
  const simple = `${num / g}/${den / g}`
  const decimal = value
  const percent = value * 100
  const whole = Math.floor(value)
  const isWhole = Math.abs(value - whole) < 1e-9
  const posText = isWhole ? `恰好等于 ${whole}` : `在 ${whole} 与 ${whole + 1} 之间`
  const typeText = num < den ? '真分数' : num === den ? '等于 1' : '假分数'

  const { wrapRef, canvasRef } = useCanvas(440, ({ ctx, w, h }) => {
    background(ctx, w, h)
    const d = data.current
    const v = d.num / d.den
    const axisY = h * 0.56
    const x0 = 54
    const x1 = w - 54
    const X = (val) => x0 + ((x1 - x0) * val) / 6

    // 分数条
    const stripY = axisY - 88
    const stripH = 26
    const segW = (x1 - x0) / 6 / d.den
    for (let i = 0; i < d.num; i++) {
      const xa = x0 + i * segW
      ctx.fillStyle = i % 2 === 0 ? 'rgba(56, 189, 248, 0.55)' : 'rgba(56, 189, 248, 0.28)'
      ctx.fillRect(xa, stripY, Math.max(1, segW - 1), stripH)
    }
    ctx.strokeStyle = 'rgba(125, 211, 252, 0.55)'
    ctx.lineWidth = 1
    ctx.strokeRect(x0, stripY, Math.max(1, d.num * segW), stripH)
    label(ctx, `把每个单位平均分成 ${d.den} 份，取 ${d.num} 份`, x0, stripY - 10, {
      size: 10,
      color: 'rgba(148, 163, 184, 0.85)',
    })

    // 数轴
    arrow(ctx, x0 - 18, axisY, x1 + 24, axisY, 'rgba(226, 232, 240, 0.75)', 2)
    label(ctx, 'x', x1 + 28, axisY - 8, { size: 11 })

    // 整数刻度
    for (let i = 0; i <= 6; i++) {
      const x = X(i)
      ctx.strokeStyle = 'rgba(226, 232, 240, 0.65)'
      ctx.lineWidth = 1.5
      ctx.beginPath()
      ctx.moveTo(x, axisY - 8)
      ctx.lineTo(x, axisY + 8)
      ctx.stroke()
      label(ctx, `${i}`, x, axisY + 24, { size: 10, align: 'center', color: 'rgba(148, 163, 184, 0.85)' })
    }

    // 所在整数段的细分刻度
    const k = Math.min(5, Math.floor(v))
    for (let i = 0; i <= d.den; i++) {
      const x = X(k + i / d.den)
      ctx.strokeStyle = 'rgba(148, 163, 184, 0.45)'
      ctx.lineWidth = 1
      ctx.beginPath()
      ctx.moveTo(x, axisY - 4)
      ctx.lineTo(x, axisY + 4)
      ctx.stroke()
    }

    // 0 到分数值的高亮区间
    ctx.fillStyle = 'rgba(251, 191, 36, 0.18)'
    ctx.fillRect(x0, axisY - 3, Math.max(0, X(v) - x0), 6)

    // 分数点
    const px = X(v)
    ctx.strokeStyle = 'rgba(251, 191, 36, 0.65)'
    ctx.setLineDash([4, 5])
    ctx.lineWidth = 1.5
    ctx.beginPath()
    ctx.moveTo(px, axisY)
    ctx.lineTo(px, stripY + stripH + 8)
    ctx.stroke()
    ctx.setLineDash([])
    ctx.fillStyle = '#fbbf24'
    ctx.beginPath()
    ctx.arc(px, axisY, 6, 0, TAU)
    ctx.fill()
    ctx.strokeStyle = '#0b1220'
    ctx.lineWidth = 1.5
    ctx.stroke()

    label(ctx, `${d.num}/${d.den}`, px, axisY - 16, { size: 13, align: 'center', color: '#fbbf24' })
    label(ctx, `= ${fmt(v)}`, px, axisY + 42, { size: 11, align: 'center', color: '#e2e8f0' })

    label(ctx, `${d.num}/${d.den} = ${fmt(v)} = ${fmt(v * 100, 1)}%`, 18, 28, { size: 14, color: '#fbbf24' })
    label(ctx, typeText, w - 18, 28, {
      align: 'right',
      size: 11,
      color: num < den ? '#4ade80' : '#f87171',
    })
    label(ctx, `数轴位置：${isWhole ? `恰好等于 ${whole}` : `在 ${whole} 与 ${whole + 1} 之间`}`, w - 18, 50, {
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
          <Range label="分子" value={num} min={1} max={12} step={1} onChange={setNum} />
          <Range label="分母" value={den} min={2} max={12} step={1} onChange={setDen} />
        </>
      }
      readouts={[
        { label: '分数', value: `${num}/${den}` },
        { label: '最简分数', value: g === 1 ? `${num}/${den}` : simple },
        { label: '小数', value: fmt(decimal, 4) },
        { label: '百分数', value: `${fmt(percent, 2)}%` },
        { label: '数轴位置', value: posText },
        { label: '分数类型', value: typeText },
      ]}
      note="分数可以看成把单位 1 平均分成若干份后取其中的几份。分子除以分母就得到小数，再乘 100% 得到百分数。在数轴上，把 0 到 1 这一段平均分成 d 份，从 0 向右数 n 份，就找到 n/d 对应的点。"
    />
  )
}

/* 7. 方程天平 */
export function BalanceDemo() {
  const [coef, setCoef] = useState(3)
  const [leftConst, setLeftConst] = useState(5)
  const [rightConst, setRightConst] = useState(20)
  const [guess, setGuess] = useState(0)
  const data = useRef({ coef, leftConst, rightConst, guess })
  useEffect(() => {
    data.current = { coef, leftConst, rightConst, guess }
  }, [coef, leftConst, rightConst, guess])

  const solution = (rightConst - leftConst) / coef
  const leftValue = coef * guess + leftConst
  const balanced = Math.abs(leftValue - rightConst) < 0.001
  const equation = `${coef}x + ${leftConst} = ${rightConst}`

  const { wrapRef, canvasRef } = useCanvas(440, ({ ctx, w, h }) => {
    background(ctx, w, h)
    const d = data.current
    const left = d.coef * d.guess + d.leftConst
    const right = d.rightConst
    const sol = (d.rightConst - d.leftConst) / d.coef
    const diff = left - right
    const tilt = clamp(diff / 20, -0.2, 0.2)
    const pivotX = w / 2
    const pivotY = h * 0.46
    const L = Math.min(152, w * 0.3)
    const leftEnd = { x: pivotX - L * Math.cos(tilt), y: pivotY + L * Math.sin(tilt) }
    const rightEnd = { x: pivotX + L * Math.cos(tilt), y: pivotY - L * Math.sin(tilt) }
    const panDrop = 64
    const panW = Math.min(108, L * 0.78)
    const leftPanY = leftEnd.y + panDrop
    const rightPanY = rightEnd.y + panDrop

    // 支架
    ctx.strokeStyle = 'rgba(148, 163, 184, 0.75)'
    ctx.lineWidth = 4
    ctx.beginPath()
    ctx.moveTo(pivotX, pivotY)
    ctx.lineTo(pivotX, h - 62)
    ctx.stroke()
    ctx.fillStyle = 'rgba(148, 163, 184, 0.35)'
    ctx.beginPath()
    ctx.moveTo(pivotX - 58, h - 58)
    ctx.lineTo(pivotX + 58, h - 58)
    ctx.lineTo(pivotX + 34, h - 44)
    ctx.lineTo(pivotX - 34, h - 44)
    ctx.closePath()
    ctx.fill()

    // 横梁
    ctx.strokeStyle = balanced ? 'rgba(74, 222, 128, 0.95)' : 'rgba(251, 191, 36, 0.95)'
    ctx.lineWidth = 6
    ctx.beginPath()
    ctx.moveTo(leftEnd.x, leftEnd.y)
    ctx.lineTo(rightEnd.x, rightEnd.y)
    ctx.stroke()
    ctx.fillStyle = 'rgba(226, 232, 240, 0.85)'
    ctx.beginPath()
    ctx.arc(pivotX, pivotY, 8, 0, TAU)
    ctx.fill()

    const drawPan = (end, panY, items, color) => {
      ctx.strokeStyle = 'rgba(148, 163, 184, 0.6)'
      ctx.lineWidth = 1.5
      ctx.beginPath()
      ctx.moveTo(end.x, end.y)
      ctx.lineTo(end.x, panY)
      ctx.stroke()
      ctx.strokeStyle = 'rgba(226, 232, 240, 0.55)'
      ctx.lineWidth = 2
      ctx.beginPath()
      ctx.arc(end.x, panY, panW / 2, 0, Math.PI)
      ctx.stroke()
      ctx.fillStyle = 'rgba(15, 23, 42, 0.4)'
      ctx.beginPath()
      ctx.arc(end.x, panY, panW / 2, 0, Math.PI)
      ctx.closePath()
      ctx.fill()

      // 未知数方块
      const xs = items.boxes
      const boxSize = 18
      const boxGap = 5
      const totalW = xs * boxSize + Math.max(0, xs - 1) * boxGap
      for (let i = 0; i < xs; i++) {
        const bx = end.x - totalW / 2 + i * (boxSize + boxGap)
        const by = panY - 50
        ctx.fillStyle = 'rgba(251, 191, 36, 0.9)'
        ctx.strokeStyle = '#fef3c7'
        ctx.lineWidth = 1.2
        ctx.beginPath()
        ctx.roundRect(bx, by, boxSize, boxSize, 4)
        ctx.fill()
        ctx.stroke()
        label(ctx, 'x', bx + boxSize / 2, by + 13, { size: 10, align: 'center', color: '#0f172a', weight: 700 })
      }

      // 单位砝码
      const ws = items.weights
      const radius = ws > 8 ? 4 : 5
      const gap = radius * 2 + 1.5
      const rowCount = ws > 6 ? Math.ceil(ws / 6) : 1
      for (let i = 0; i < ws; i++) {
        const row = Math.floor(i / 6)
        const col = i % 6
        const itemsInRow = Math.min(6, ws - row * 6)
        const rowW = itemsInRow * (radius * 2) + (itemsInRow - 1) * 1.5
        const wx = end.x - rowW / 2 + radius + col * gap
        const wy = panY - 14 - (rowCount - 1 - row) * (radius * 2 + 2)
        ctx.fillStyle = color
        ctx.beginPath()
        ctx.arc(wx, wy, radius, 0, TAU)
        ctx.fill()
      }
    }

    drawPan(leftEnd, leftPanY, { boxes: d.coef, weights: d.leftConst }, 'rgba(56, 189, 248, 0.85)')
    drawPan(rightEnd, rightPanY, { boxes: 0, weights: d.rightConst }, 'rgba(74, 222, 128, 0.85)')

    label(ctx, `左盘：${d.coef} 个 x 和 ${d.leftConst} 个 1`, leftEnd.x, leftPanY + 26, {
      size: 10,
      align: 'center',
      color: '#7dd3fc',
    })
    label(ctx, `右盘：${d.rightConst} 个 1`, rightEnd.x, rightPanY + 26, {
      size: 10,
      align: 'center',
      color: '#4ade80',
    })

    label(ctx, `方程：${d.coef}x + ${d.leftConst} = ${d.rightConst}`, 18, 28, { size: 14, color: '#fbbf24' })
    label(ctx, balanced ? '天平平衡' : diff > 0 ? '左边偏重，天平向左倾斜' : '右边偏重，天平向右倾斜', w - 18, 28, {
      align: 'right',
      size: 12,
      color: balanced ? '#4ade80' : '#f87171',
    })
    label(ctx, `当 x = ${fmt(d.guess, 1)} 时：左边 = ${fmt(left, 2)}，右边 = ${fmt(right, 2)}`, 18, 50, {
      size: 11,
      color: 'rgba(148, 163, 184, 0.9)',
    })
    label(ctx, `理论解 x = (${d.rightConst} − ${d.leftConst}) ÷ ${d.coef} = ${fmt(sol)}`, 18, h - 26, {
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
          <Range label="未知数系数 a" value={coef} min={1} max={4} step={1} onChange={setCoef} />
          <Range label="左边常数 b" value={leftConst} min={0} max={8} step={1} onChange={setLeftConst} />
          <Range label="右边常数 c" value={rightConst} min={0} max={12} step={1} onChange={setRightConst} />
          <Range label="当前 x 的取值" value={guess} display={fmt(guess, 1)} min={0} max={8} step={0.5} onChange={setGuess} />
        </>
      }
      readouts={[
        { label: '方程', value: equation },
        { label: '理论解 x', value: fmt(solution, 3) },
        { label: '当前左边', value: fmt(leftValue, 2) },
        { label: '右边', value: fmt(rightConst, 2) },
        { label: '天平状态', value: balanced ? '平衡' : leftValue > rightConst ? '左边重' : '右边重' },
      ]}
      note="把方程想象成一台天平：左边放 a 个 x 方块和 b 个单位砝码，右边放 c 个单位砝码。两边质量相等时天平平衡。由 ax + b = c，移项得 ax = c − b，两边同时除以 a，就得到 x = (c − b)/a。"
    />
  )
}

function transformXY(x, y, d) {
  if (d.mode === 'translate') return [x + d.dx, y + d.dy]
  if (d.mode === 'rotate') {
    const r = (d.angle * Math.PI) / 180
    return [x * Math.cos(r) - y * Math.sin(r), x * Math.sin(r) + y * Math.cos(r)]
  }
  if (d.mode === 'reflect') {
    const r = (d.axis * Math.PI) / 180
    const c2 = Math.cos(2 * r)
    const s2 = Math.sin(2 * r)
    return [x * c2 + y * s2, x * s2 - y * c2]
  }
  return [x * d.k, y * d.k]
}

/* 8. 几何变换 */
export function TransformDemo() {
  const [mode, setMode] = useState('translate')
  const [dx, setDx] = useState(3)
  const [dy, setDy] = useState(2)
  const [angle, setAngle] = useState(90)
  const [axis, setAxis] = useState(90)
  const [k, setK] = useState(1.5)
  const data = useRef({ mode, dx, dy, angle, axis, k })
  useEffect(() => {
    data.current = { mode, dx, dy, angle, axis, k }
  }, [mode, dx, dy, angle, axis, k])

  const base = [
    [1, 1],
    [3, 1],
    [1, 2],
  ]
  const moved = base.map(([x, y]) => transformXY(x, y, { mode, dx, dy, angle, axis, k }))
  const paramText =
    mode === 'translate'
      ? `水平位移 ${dx}，竖直位移 ${dy}`
      : mode === 'rotate'
        ? `绕原点旋转 ${angle}°`
        : mode === 'reflect'
          ? `关于倾角 ${axis}° 的直线对称`
          : `以原点为中心，位似比 ${fmt(k, 2)}`
  const relation = mode === 'dilate' ? '相似（位似）' : '全等'

  const { wrapRef, canvasRef } = useCanvas(440, ({ ctx, w, h, t }) => {
    background(ctx, w, h)
    const d = data.current
    const pts = [
      [1, 1],
      [3, 1],
      [1, 2],
    ]
    const mapped = pts.map(([x, y]) => transformXY(x, y, d))
    const scale = Math.min((w - 90) / 14, (h - 90) / 12)
    const ox = w * 0.38
    const oy = h * 0.6
    const X = (x) => ox + x * scale
    const Y = (y) => oy - y * scale

    // 网格
    ctx.strokeStyle = 'rgba(148, 163, 184, 0.12)'
    ctx.lineWidth = 1
    for (let x = -8; x <= 15; x++) {
      const px = X(x)
      if (px < 20 || px > w - 16) continue
      ctx.beginPath()
      ctx.moveTo(px, 18)
      ctx.lineTo(px, h - 18)
      ctx.stroke()
    }
    for (let y = -8; y <= 12; y++) {
      const py = Y(y)
      if (py < 18 || py > h - 18) continue
      ctx.beginPath()
      ctx.moveTo(20, py)
      ctx.lineTo(w - 16, py)
      ctx.stroke()
    }

    // 坐标轴
    ctx.strokeStyle = 'rgba(226, 232, 240, 0.55)'
    ctx.lineWidth = 2
    ctx.beginPath()
    ctx.moveTo(20, oy)
    ctx.lineTo(w - 16, oy)
    ctx.moveTo(ox, 18)
    ctx.lineTo(ox, h - 18)
    ctx.stroke()
    label(ctx, 'x', w - 18, oy - 8, { size: 11 })
    label(ctx, 'y', ox + 8, 26, { size: 11 })

    // 对称轴
    if (d.mode === 'reflect') {
      const r = (d.axis * Math.PI) / 180
      ctx.setLineDash([6, 6])
      ctx.strokeStyle = 'rgba(251, 191, 36, 0.6)'
      ctx.lineWidth = 1.8
      ctx.beginPath()
      ctx.moveTo(X(-Math.cos(r) * 10), Y(-Math.sin(r) * 10))
      ctx.lineTo(X(Math.cos(r) * 14), Y(Math.sin(r) * 14))
      ctx.stroke()
      ctx.setLineDash([])
      label(ctx, `对称轴 ${d.axis}°`, w - 20, 48, { size: 10, align: 'right', color: '#fbbf24' })
    }

    const drawPoly = (list, fill, stroke) => {
      ctx.beginPath()
      list.forEach(([x, y], i) => {
        const px = X(x)
        const py = Y(y)
        if (i === 0) ctx.moveTo(px, py)
        else ctx.lineTo(px, py)
      })
      ctx.closePath()
      ctx.fillStyle = fill
      ctx.fill()
      ctx.strokeStyle = stroke
      ctx.lineWidth = 2.5
      ctx.stroke()
    }

    // 原图
    drawPoly(pts, 'rgba(56, 189, 248, 0.16)', 'rgba(56, 189, 248, 0.95)')
    // 变换后的图形
    drawPoly(mapped, 'rgba(251, 191, 36, 0.2)', 'rgba(251, 191, 36, 0.98)')

    // 对应点虚线
    ctx.setLineDash([4, 5])
    ctx.strokeStyle = 'rgba(226, 232, 240, 0.4)'
    ctx.lineWidth = 1
    for (let i = 0; i < pts.length; i++) {
      ctx.beginPath()
      ctx.moveTo(X(pts[i][0]), Y(pts[i][1]))
      ctx.lineTo(X(mapped[i][0]), Y(mapped[i][1]))
      ctx.stroke()
    }
    ctx.setLineDash([])

    // 平移箭头
    if (d.mode === 'translate') {
      const c0 = [pts.reduce((acc, p) => acc + p[0], 0) / 3, pts.reduce((acc, p) => acc + p[1], 0) / 3]
      const c1 = [mapped.reduce((acc, p) => acc + p[0], 0) / 3, mapped.reduce((acc, p) => acc + p[1], 0) / 3]
      arrow(ctx, X(c0[0]), Y(c0[1]), X(c1[0]), Y(c1[1]), 'rgba(251, 191, 36, 0.85)', 2)
    }

    // 位似射线
    if (d.mode === 'dilate') {
      ctx.strokeStyle = 'rgba(251, 191, 36, 0.28)'
      ctx.lineWidth = 1
      for (let i = 0; i < pts.length; i++) {
        ctx.beginPath()
        ctx.moveTo(ox, oy)
        ctx.lineTo(X(mapped[i][0]), Y(mapped[i][1]))
        ctx.stroke()
      }
    }

    const names = ['A', 'B', 'C']
    for (let i = 0; i < pts.length; i++) {
      const [px, py] = [X(pts[i][0]), Y(pts[i][1])]
      ctx.fillStyle = '#38bdf8'
      ctx.beginPath()
      ctx.arc(px, py, 4, 0, TAU)
      ctx.fill()
      label(ctx, names[i], px - 12, py - 7, { size: 10, color: '#7dd3fc' })

      const [mx, my] = [X(mapped[i][0]), Y(mapped[i][1])]
      ctx.fillStyle = '#fbbf24'
      ctx.beginPath()
      ctx.arc(mx, my, i === 0 ? 5 + Math.sin(t * 2) * 0.8 : 4, 0, TAU)
      ctx.fill()
      label(ctx, `${names[i]}′`, mx + 7, my - 7, { size: 10, color: '#fbbf24' })
    }

    label(ctx, '蓝色为原图，黄色为变换后的图形', 18, 28, { size: 12 })
    label(ctx, paramText, 18, 50, { size: 11, color: 'rgba(148, 163, 184, 0.9)' })
    label(ctx, relation, w - 18, 28, {
      align: 'right',
      size: 12,
      color: d.mode === 'dilate' ? '#fbbf24' : '#4ade80',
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
              { value: 'rotate', label: '旋转' },
              { value: 'reflect', label: '轴对称' },
              { value: 'dilate', label: '位似' },
            ]}
          />
          {mode === 'translate' && (
            <>
              <Range label="水平位移" value={dx} display={`${dx}`} min={-4} max={4} step={1} onChange={setDx} />
              <Range label="竖直位移" value={dy} display={`${dy}`} min={-4} max={4} step={1} onChange={setDy} />
            </>
          )}
          {mode === 'rotate' && <Range label="旋转角度" value={angle} unit="°" min={0} max={360} step={15} onChange={setAngle} />}
          {mode === 'reflect' && <Range label="对称轴倾角" value={axis} unit="°" min={0} max={180} step={15} onChange={setAxis} />}
          {mode === 'dilate' && (
            <Range label="位似比 k" value={k} display={fmt(k, 2)} min={0.5} max={2.5} step={0.25} onChange={setK} />
          )}
        </>
      }
      readouts={[
        { label: '变换类型', value: mode === 'translate' ? '平移' : mode === 'rotate' ? '旋转' : mode === 'reflect' ? '轴对称' : '位似' },
        { label: '变换参数', value: paramText },
        { label: '点 A 的坐标', value: `(1, 1) → (${fmt(moved[0][0])}, ${fmt(moved[0][1])})` },
        { label: '面积比', value: mode === 'dilate' ? `1 : ${fmt(k * k, 2)}` : '1 : 1' },
        { label: '图形关系', value: relation },
      ]}
      note="平移只改变图形位置，旋转和轴对称改变方向但不改变形状与大小，因此变换前后的图形全等。位似是特殊的相似变换，对应点连线都经过位似中心，对应边互相平行，面积比等于位似比的平方。"
    />
  )
}

