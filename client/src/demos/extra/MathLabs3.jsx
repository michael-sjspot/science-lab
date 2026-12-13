import { useEffect, useRef, useState } from 'react'
import { background, label, arrow, DemoShell, Range, Choice, clamp, useCanvas } from './shared.jsx'

const TAU = Math.PI * 2

function fmt(v, digits = 2) {
  if (!Number.isFinite(v)) return '—'
  return (Math.abs(v) < 0.0005 ? 0 : v).toFixed(digits)
}

function fact(n) {
  let r = 1
  for (let i = 2; i <= n; i++) r *= i
  return r
}

const SUP = ['⁰', '¹', '²', '³', '⁴', '⁵', '⁶', '⁷', '⁸', '⁹']
function sup(n) {
  return String(n)
    .split('')
    .map((ch) => SUP[Number(ch)] ?? ch)
    .join('')
}

/* 1. 等比数列 */
export function GeometricDemo() {
  const [first, setFirst] = useState(2)
  const [ratio, setRatio] = useState(1.5)
  const [count, setCount] = useState(6)
  const data = useRef({ first, ratio, count })
  useEffect(() => {
    data.current = { first, ratio, count }
  }, [first, ratio, count])

  const seq = []
  let cur = first
  for (let i = 0; i < count; i++) {
    seq.push(cur)
    cur *= ratio
  }
  const last = seq[seq.length - 1]
  const sum = Math.abs(ratio - 1) < 1e-9 ? first * count : (first * (1 - ratio ** count)) / (1 - ratio)
  const trend = ratio > 1.0001 ? '递增' : ratio < 0.9999 ? '递减' : '保持不变'

  const { wrapRef, canvasRef } = useCanvas(440, ({ ctx, w, h, t }) => {
    background(ctx, w, h)
    const d = data.current
    const vals = []
    let v = d.first
    for (let i = 0; i < d.count; i++) {
      vals.push(v)
      v *= d.ratio
    }
    const maxV = Math.max(...vals, 0.001)
    const sumNow =
      Math.abs(d.ratio - 1) < 1e-9
        ? d.first * d.count
        : (d.first * (1 - d.ratio ** d.count)) / (1 - d.ratio)
    const left = 64
    const right = w - 40
    const top = 84
    const bottom = h - 72
    const sy = (bottom - top) / (maxV * 1.15)
    const stepX = (right - left) / Math.max(1, d.count - 1)

    ctx.strokeStyle = 'rgba(148, 163, 184, 0.12)'
    ctx.lineWidth = 1
    for (let i = 0; i <= 4; i++) {
      const yy = bottom - ((bottom - top) * i) / 4
      ctx.beginPath()
      ctx.moveTo(left, yy)
      ctx.lineTo(right, yy)
      ctx.stroke()
      label(ctx, fmt((maxV * 1.15 * i) / 4, 1), left - 8, yy + 4, {
        size: 9,
        align: 'right',
        color: 'rgba(148, 163, 184, 0.55)',
      })
    }

    ctx.strokeStyle = 'rgba(226, 232, 240, 0.55)'
    ctx.lineWidth = 2
    ctx.beginPath()
    ctx.moveTo(left, top - 10)
    ctx.lineTo(left, bottom)
    ctx.lineTo(right + 12, bottom)
    ctx.stroke()
    label(ctx, 'n', right + 16, bottom + 4, { size: 11 })
    label(ctx, 'aₙ', left - 12, top - 16, { size: 11 })

    vals.forEach((val, i) => {
      const x = left + i * stepX
      const y = bottom - val * sy
      const bw = Math.min(34, stepX * 0.55)
      ctx.fillStyle = i === vals.length - 1 ? 'rgba(251, 191, 36, 0.26)' : 'rgba(56, 189, 248, 0.14)'
      ctx.fillRect(x - bw / 2, y, bw, bottom - y)
      label(ctx, `${i + 1}`, x, bottom + 18, {
        size: 9,
        align: 'center',
        color: 'rgba(148, 163, 184, 0.7)',
      })
    })

    ctx.strokeStyle = 'rgba(125, 211, 252, 0.5)'
    ctx.lineWidth = 2
    ctx.beginPath()
    vals.forEach((val, i) => {
      const x = left + i * stepX
      const y = bottom - val * sy
      if (i === 0) ctx.moveTo(x, y)
      else ctx.lineTo(x, y)
    })
    ctx.stroke()

    vals.forEach((val, i) => {
      const x = left + i * stepX
      const y = bottom - val * sy
      const on = i === vals.length - 1
      ctx.fillStyle = on ? '#fbbf24' : '#38bdf8'
      ctx.beginPath()
      ctx.arc(x, y, on ? 5 + Math.sin(t * 3) * 1.1 : 3.6, 0, TAU)
      ctx.fill()
      if (on || vals.length <= 8) {
        label(ctx, fmt(val), x, y - 12, {
          size: 9,
          align: 'center',
          color: on ? '#fbbf24' : 'rgba(186, 230, 253, 0.8)',
        })
      }
    })

    label(ctx, `aₙ = ${fmt(d.first, 1)} × ${fmt(d.ratio, 1)}ⁿ⁻¹`, 18, 30, { size: 14, color: '#fbbf24' })
    label(
      ctx,
      d.ratio > 1.0001 ? '公比大于 1，项越来越大' : d.ratio < 0.9999 ? '公比小于 1，项越来越小' : '公比为 1，各项相等',
      w - 18,
      30,
      { align: 'right', size: 11, color: 'rgba(148, 163, 184, 0.85)' },
    )
    label(ctx, `Sₙ = ${fmt(sumNow)}`, 18, 52, { size: 11, color: 'rgba(148, 163, 184, 0.75)' })
  })

  return (
    <DemoShell
      wrapRef={wrapRef}
      canvasRef={canvasRef}
      controls={
        <>
          <Range label="首项 a₁" value={first} display={fmt(first, 1)} min={1} max={5} step={0.5} onChange={setFirst} />
          <Range label="公比 q" value={ratio} display={fmt(ratio, 1)} min={0.5} max={2} step={0.1} onChange={setRatio} />
          <Range label="项数 n" value={count} unit=" 项" min={3} max={12} step={1} onChange={setCount} />
        </>
      }
      readouts={[
        { label: '第 n 项 aₙ', value: fmt(last) },
        { label: '前 n 项和 Sₙ', value: fmt(sum) },
        { label: '相邻项之比', value: fmt(ratio, 1) },
        { label: '增长趋势', value: trend },
      ]}
      note="等比数列的通项为 aₙ = a₁qⁿ⁻¹，每一项都由前一项乘公比得到。q > 1 时数列递增且越涨越快，0 < q < 1 时递减，q = 1 时各项相等；前 n 项和用 Sₙ = a₁(1 − qⁿ)/(1 − q) 计算，q = 1 时改为 Sₙ = na₁。"
    />
  )
}

/* 2. 排列组合计数 */
export function CountingDemo() {
  const [n, setN] = useState(5)
  const [kRaw, setKRaw] = useState(2)
  const k = Math.min(kRaw, n)
  const data = useRef({ n, k })
  useEffect(() => {
    data.current = { n, k }
  }, [n, k])

  const perm = fact(n) / fact(n - k)
  const comb = perm / fact(k)
  const kFact = fact(k)

  const { wrapRef, canvasRef } = useCanvas(440, ({ ctx, w, h, t }) => {
    background(ctx, w, h)
    const d = data.current
    const p = fact(d.n) / fact(d.n - d.k)
    const c = p / fact(d.k)
    const kf = fact(d.k)
    const gap = Math.min(60, (w - 80) / d.n)
    const cw = Math.min(46, gap * 0.76)
    const startX = (w - gap * (d.n - 1)) / 2
    const cardY = 70

    label(ctx, `从 ${d.n} 个不同元素中取出 ${d.k} 个`, 18, 28, { size: 13 })
    label(ctx, `k = ${d.k}`, w - 18, 28, { align: 'right', size: 11, color: 'rgba(148, 163, 184, 0.85)' })

    for (let i = 0; i < d.n; i++) {
      const x = startX + i * gap
      const on = i < d.k
      const pulse = on && i === d.k - 1 ? Math.sin(t * 3) * 1.5 : 0
      ctx.fillStyle = on ? 'rgba(251, 191, 36, 0.22)' : 'rgba(56, 189, 248, 0.08)'
      ctx.strokeStyle = on ? 'rgba(251, 191, 36, 0.9)' : 'rgba(148, 163, 184, 0.45)'
      ctx.lineWidth = 2
      ctx.beginPath()
      ctx.roundRect(x - cw / 2, cardY - 22 - pulse, cw, 44 + pulse * 2, 8)
      ctx.fill()
      ctx.stroke()
      label(ctx, `${i + 1}`, x, cardY + 5, {
        align: 'center',
        size: 14,
        color: on ? '#fbbf24' : 'rgba(226, 232, 240, 0.7)',
      })
    }

    label(ctx, `排列 A(${d.n}, ${d.k}) = ${factorsText(p, d.n, d.k)}`, 26, 146, {
      size: 12,
      color: 'rgba(226, 232, 240, 0.92)',
    })
    label(ctx, `组合 C(${d.n}, ${d.k}) = A(${d.n}, ${d.k}) ÷ k! = ${p} ÷ ${kf} = ${c}`, 26, 172, {
      size: 12,
      color: '#38bdf8',
    })

    // 组合格子
    const cols = Math.max(1, Math.min(c, Math.ceil(Math.sqrt(c * 1.7))))
    const rows = Math.ceil(c / cols)
    const cell = Math.min(24, (w - 110) / cols, Math.max(10, (h - 280) / rows))
    const gx = (w - cols * cell) / 2
    const gy = 206
    label(ctx, `每一种组合对应一个格子，共 ${c} 格`, 26, gy - 12, {
      size: 10,
      color: 'rgba(148, 163, 184, 0.75)',
    })
    for (let i = 0; i < c; i++) {
      const col = i % cols
      const row = Math.floor(i / cols)
      ctx.fillStyle = i % 2 === 0 ? 'rgba(74, 222, 128, 0.55)' : 'rgba(56, 189, 248, 0.5)'
      ctx.beginPath()
      ctx.roundRect(gx + col * cell + 1.5, gy + row * cell + 1.5, cell - 3, cell - 3, 3)
      ctx.fill()
    }
    label(ctx, `A(${d.n}, ${d.k}) = C(${d.n}, ${d.k}) × k!`, w - 18, h - 18, {
      align: 'right',
      size: 11,
      color: 'rgba(148, 163, 184, 0.85)',
    })
  })

  function factorsText(p, nn, kk) {
    const items = []
    for (let i = 0; i < kk; i++) items.push(nn - i)
    return `${items.join(' × ')} = ${p}`
  }

  return (
    <DemoShell
      wrapRef={wrapRef}
      canvasRef={canvasRef}
      controls={
        <>
          <Range label="元素总数 n" value={n} unit=" 个" min={3} max={8} step={1} onChange={setN} />
          <Range label="取出个数 k" value={k} display={`${k} 个`} min={1} max={n} step={1} onChange={setKRaw} />
        </>
      }
      readouts={[
        { label: '排列数 A(n,k)', value: `${perm}` },
        { label: '组合数 C(n,k)', value: `${comb}` },
        { label: '阶乘 k!', value: `${kFact}` },
        { label: '关系式', value: `${perm} = ${comb} × ${kFact}` },
      ]}
      note="排列讲究顺序，从 n 个元素中取 k 个排成一列，共有 A(n,k) = n!/(n−k)! 种；组合不讲顺序，还要再除以 k! 消除重复，所以 C(n,k) = A(n,k)/k!。两条公式的联系就是 A(n,k) = C(n,k) × k!。"
    />
  )
}

/* 3. 二项式定理 */
export function BinomialDemo() {
  const [n, setN] = useState(5)
  const [rRaw, setRRaw] = useState(2)
  const [focus, setFocus] = useState('coeff')
  const r = Math.min(rRaw, n)
  const data = useRef({ n, r, focus })
  useEffect(() => {
    data.current = { n, r, focus }
  }, [n, r, focus])

  const row = []
  for (let i = 0; i <= n; i++) row.push(Math.round(fact(n) / (fact(i) * fact(n - i))))
  const coeff = row[r]
  const maxCoeff = Math.max(...row)
  const sumCoeff = 2 ** n

  const { wrapRef, canvasRef } = useCanvas(440, ({ ctx, w, h, t }) => {
    background(ctx, w, h)
    const d = data.current
    const rows = []
    for (let i = 0; i <= d.n; i++) {
      const line = []
      for (let j = 0; j <= i; j++) line.push(Math.round(fact(i) / (fact(j) * fact(i - j))))
      rows.push(line)
    }
    const topY = 104
    const rowGap = (250) / Math.max(1, d.n)
    const cellW = Math.min(46, (w - 110) / (d.n + 1))
    const cx = w / 2

    for (let i = 0; i < rows.length; i++) {
      const yy = topY + i * rowGap
      const line = rows[i]
      for (let j = 0; j < line.length; j++) {
        const x = cx + (j - i / 2) * cellW
        const py = topY + (i - 1) * rowGap
        if (j > 0) {
          ctx.strokeStyle = 'rgba(148, 163, 184, 0.2)'
          ctx.lineWidth = 1
          ctx.beginPath()
          ctx.moveTo(x, yy)
          ctx.lineTo(x - cellW / 2, py)
          ctx.stroke()
        }
        if (j < i) {
          ctx.strokeStyle = 'rgba(148, 163, 184, 0.2)'
          ctx.lineWidth = 1
          ctx.beginPath()
          ctx.moveTo(x, yy)
          ctx.lineTo(x + cellW / 2, py)
          ctx.stroke()
        }
      }
    }

    for (let i = 0; i < rows.length; i++) {
      const yy = topY + i * rowGap
      const line = rows[i]
      for (let j = 0; j < line.length; j++) {
        const x = cx + (j - i / 2) * cellW
        const last = i === d.n
        const pick = last && j === d.r
        const mirror = d.focus === 'sum' && last
        let fill = 'rgba(56, 189, 248, 0.12)'
        let stroke = 'rgba(148, 163, 184, 0.4)'
        let color = 'rgba(226, 232, 240, 0.85)'
        if (last) {
          fill = mirror ? 'rgba(74, 222, 128, 0.18)' : 'rgba(251, 191, 36, 0.16)'
          stroke = mirror ? 'rgba(74, 222, 128, 0.75)' : 'rgba(251, 191, 36, 0.7)'
          color = '#fbbf24'
        }
        if (pick) {
          fill = 'rgba(248, 113, 113, 0.3)'
          stroke = 'rgba(248, 113, 113, 0.95)'
          color = '#fecaca'
        }
        ctx.fillStyle = fill
        ctx.strokeStyle = stroke
        ctx.lineWidth = pick ? 2.5 : 1.5
        ctx.beginPath()
        ctx.arc(x, yy, Math.min(cellW * 0.38, 14) + (pick ? Math.sin(t * 4) * 1.2 : 0), 0, TAU)
        ctx.fill()
        ctx.stroke()
        label(ctx, `${line[j]}`, x, yy + 4, { size: 10, align: 'center', color })
      }
      label(ctx, `n=${i}`, 24, yy + 4, { size: 9, color: 'rgba(148, 163, 184, 0.55)' })
    }

    // 展开式（自动换行）
    const terms = []
    for (let i = 0; i <= d.n; i++) {
      const c = rows[d.n][i]
      const pa = d.n - i
      const pb = i
      let term = ''
      if (c !== 1 || (pa === 0 && pb === 0)) term += `${c}`
      if (pa > 0) term += `a${pa > 1 ? sup(pa) : ''}`
      if (pb > 0) term += `b${pb > 1 ? sup(pb) : ''}`
      terms.push(term)
    }
    const expr = `(a + b)${sup(d.n)} = ${terms.join(' + ')}`
    ctx.font = '600 11px "Segoe UI", sans-serif'
    let line = ''
    let ly = h - 48
    for (const ch of expr) {
      if (ctx.measureText(line + ch).width > w - 64 && line) {
        label(ctx, line, 32, ly, { size: 11, color: 'rgba(226, 232, 240, 0.9)' })
        line = ch
        ly += 17
      } else {
        line += ch
      }
    }
    if (line) label(ctx, line, 32, ly, { size: 11, color: 'rgba(226, 232, 240, 0.9)' })

    label(ctx, `杨辉三角 · 第 ${d.n} 行`, 24, 30, { size: 13, color: '#fbbf24' })
    label(ctx, `系数和 2${sup(d.n)} = ${2 ** d.n}`, w - 24, 30, {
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
          <Range label="指数 n" value={n} min={1} max={8} step={1} onChange={setN} />
          <Range label="高亮第 r 项" value={r} display={`r = ${r}`} min={0} max={n} step={1} onChange={setRRaw} />
          <Choice
            label="关注"
            value={focus}
            onChange={setFocus}
            options={[
              { value: 'coeff', label: '各项系数' },
              { value: 'sum', label: '系数和' },
            ]}
          />
        </>
      }
      readouts={[
        { label: `第 r 项系数 C(${n},${r})`, value: `${coeff}` },
        { label: '系数和 2ⁿ', value: `${sumCoeff}` },
        { label: '最大系数', value: `${maxCoeff}` },
        { label: '展开式项数', value: `${n + 1} 项` },
      ]}
      note="二项式定理把 (a + b)ⁿ 展开成 n + 1 项，第 r + 1 项为 C(n,r)aⁿ⁻ʳbʳ。杨辉三角第 n 行正好是各项系数，左右对称；整行系数之和等于 2ⁿ，因为令 a = b = 1 时左边就是 2ⁿ。"
    />
  )
}

/* 4. 向量运算 */
export function VectorDemo() {
  const [ax, setAx] = useState(3)
  const [ay, setAy] = useState(2)
  const [bx, setBx] = useState(-2)
  const [by, setBy] = useState(3)
  const data = useRef({ ax, ay, bx, by })
  useEffect(() => {
    data.current = { ax, ay, bx, by }
  }, [ax, ay, bx, by])

  const dot = ax * bx + ay * by
  const modA = Math.hypot(ax, ay)
  const modB = Math.hypot(bx, by)
  const angle = modA > 1e-6 && modB > 1e-6 ? (Math.acos(clamp(dot / (modA * modB), -1, 1)) * 180) / Math.PI : null

  const { wrapRef, canvasRef } = useCanvas(440, ({ ctx, w, h, t }) => {
    background(ctx, w, h)
    const d = data.current
    const s = Math.min((w - 120) / 12, (h - 150) / 12, 30)
    const ox = w * 0.42
    const oy = h * 0.58

    ctx.strokeStyle = 'rgba(148, 163, 184, 0.12)'
    ctx.lineWidth = 1
    for (let i = -5; i <= 5; i++) {
      ctx.beginPath()
      ctx.moveTo(ox + i * s, oy - 5 * s)
      ctx.lineTo(ox + i * s, oy + 5 * s)
      ctx.moveTo(ox - 5 * s, oy + i * s)
      ctx.lineTo(ox + 5 * s, oy + i * s)
      ctx.stroke()
    }
    ctx.strokeStyle = 'rgba(226, 232, 240, 0.5)'
    ctx.lineWidth = 1.5
    ctx.beginPath()
    ctx.moveTo(ox - 5 * s - 12, oy)
    ctx.lineTo(ox + 5 * s + 16, oy)
    ctx.moveTo(ox, oy - 5 * s - 12)
    ctx.lineTo(ox, oy + 5 * s + 16)
    ctx.stroke()
    label(ctx, 'x', ox + 5 * s + 20, oy - 5, { size: 10 })
    label(ctx, 'y', ox + 8, oy - 5 * s - 16, { size: 10 })

    const aX = ox + d.ax * s
    const aY = oy - d.ay * s
    const bX = ox + d.bx * s
    const bY = oy - d.by * s
    const sX = ox + (d.ax + d.bx) * s
    const sY = oy - (d.ay + d.by) * s

    ctx.setLineDash([5, 5])
    ctx.strokeStyle = 'rgba(148, 163, 184, 0.45)'
    ctx.lineWidth = 1.5
    ctx.beginPath()
    ctx.moveTo(aX, aY)
    ctx.lineTo(sX, sY)
    ctx.moveTo(bX, bY)
    ctx.lineTo(sX, sY)
    ctx.stroke()
    ctx.setLineDash([])

    arrow(ctx, ox, oy, aX, aY, 'rgba(251, 191, 36, 0.95)', 3)
    arrow(ctx, ox, oy, bX, bY, 'rgba(56, 189, 248, 0.95)', 3)
    arrow(ctx, ox, oy, sX, sY, 'rgba(74, 222, 128, 0.9)', 2.5)

    label(ctx, 'a', aX + 8, aY - 6, { size: 12, color: '#fbbf24' })
    label(ctx, 'b', bX + 8, bY - 6, { size: 12, color: '#38bdf8' })
    label(ctx, 'a + b', sX + 8, sY + 4, { size: 12, color: '#4ade80' })

    if (Math.hypot(d.ax, d.ay) > 0.001 && Math.hypot(d.bx, d.by) > 0.001) {
      let a1 = Math.atan2(-d.ay, d.ax)
      let a2 = Math.atan2(-d.by, d.bx)
      let diff = a2 - a1
      while (diff > Math.PI) diff -= TAU
      while (diff < -Math.PI) diff += TAU
      const anticlockwise = diff < 0
      ctx.strokeStyle = 'rgba(248, 113, 113, 0.8)'
      ctx.lineWidth = 1.5
      ctx.beginPath()
      ctx.arc(ox, oy, 40, a1, a1 + diff, anticlockwise)
      ctx.stroke()
      const mid = a1 + diff / 2
      label(ctx, `${angle == null ? '—' : fmt(angle, 1)}°`, ox + Math.cos(mid) * 58, oy + Math.sin(mid) * 58, {
        size: 10,
        align: 'center',
        color: '#f87171',
      })
    }

    ctx.fillStyle = '#f8fafc'
    ctx.beginPath()
    ctx.arc(ox, oy, 3.5 + Math.sin(t * 2.5) * 0.8, 0, TAU)
    ctx.fill()

    label(ctx, `a = (${d.ax}, ${d.ay})`, 18, 28, { size: 12, color: '#fbbf24' })
    label(ctx, `b = (${d.bx}, ${d.by})`, 18, 48, { size: 12, color: '#38bdf8' })
    label(ctx, `a + b = (${d.ax + d.bx}, ${d.ay + d.by})`, w - 18, 28, {
      align: 'right',
      size: 12,
      color: '#4ade80',
    })
    label(ctx, `a · b = ${d.ax * d.bx + d.ay * d.by}`, w - 18, 48, {
      align: 'right',
      size: 12,
      color: '#f87171',
    })
  })

  return (
    <DemoShell
      wrapRef={wrapRef}
      canvasRef={canvasRef}
      controls={
        <>
          <Range label="a 的横坐标" value={ax} min={-4} max={4} step={1} onChange={setAx} />
          <Range label="a 的纵坐标" value={ay} min={-4} max={4} step={1} onChange={setAy} />
          <Range label="b 的横坐标" value={bx} min={-4} max={4} step={1} onChange={setBx} />
          <Range label="b 的纵坐标" value={by} min={-4} max={4} step={1} onChange={setBy} />
        </>
      }
      readouts={[
        { label: '和向量 a + b', value: `(${ax + bx}, ${ay + by})` },
        { label: '点积 a · b', value: `${dot}` },
        { label: '模 |a| 与 |b|', value: `${fmt(modA)}，${fmt(modB)}` },
        { label: '夹角 θ', value: angle == null ? '—' : `${fmt(angle, 1)}°` },
      ]}
      note="向量加法满足平行四边形法则：把 a 和 b 首尾相接，和向量就是平行四边形的对角线。点积 a · b = x₁x₂ + y₁y₂ = |a||b|cosθ，它把长度和夹角联系起来；点积为零时两向量垂直，点积为正时夹角小于 90°。"
    />
  )
}

/* 5. 正弦定理与余弦定理 */
export function SineCosineDemo() {
  const [b, setB] = useState(6)
  const [c, setC] = useState(5)
  const [angA, setAngA] = useState(50)
  const data = useRef({ b, c, angA })
  useEffect(() => {
    data.current = { b, c, angA }
  }, [b, c, angA])

  const ar = (angA * Math.PI) / 180
  const a = Math.sqrt(b * b + c * c - 2 * b * c * Math.cos(ar))
  const B = (Math.atan2(b * Math.sin(ar), c - b * Math.cos(ar)) * 180) / Math.PI
  const C = 180 - angA - B
  const twoR = a / Math.sin(ar)

  const { wrapRef, canvasRef } = useCanvas(440, ({ ctx, w, h, t }) => {
    background(ctx, w, h)
    const d = data.current
    const rad = (d.angA * Math.PI) / 180
    const ux = d.b * Math.cos(rad)
    const uy = d.b * Math.sin(rad)
    const minX = Math.min(0, ux)
    const maxX = Math.max(d.c, ux)
    const scale = Math.min((w - 150) / Math.max(maxX - minX, 0.001), (h - 200) / Math.max(uy, 0.001), 62)
    const ox = 78 - minX * scale
    const oy = h - 92
    const A = [ox, oy]
    const Bp = [ox + d.c * scale, oy]
    const Cp = [ox + ux * scale, oy - uy * scale]
    const gx = (A[0] + Bp[0] + Cp[0]) / 3
    const gy = (A[1] + Bp[1] + Cp[1]) / 3

    ctx.fillStyle = 'rgba(56, 189, 248, 0.12)'
    ctx.strokeStyle = 'rgba(125, 211, 252, 0.9)'
    ctx.lineWidth = 2.5
    ctx.beginPath()
    ctx.moveTo(A[0], A[1])
    ctx.lineTo(Bp[0], Bp[1])
    ctx.lineTo(Cp[0], Cp[1])
    ctx.closePath()
    ctx.fill()
    ctx.stroke()

    const push = (pt, name, color) => {
      const dx = pt[0] - gx
      const dy = pt[1] - gy
      const len = Math.hypot(dx, dy) || 1
      label(ctx, name, pt[0] + (dx / len) * 20, pt[1] + (dy / len) * 20 + 4, {
        size: 13,
        align: 'center',
        color,
      })
      ctx.fillStyle = color
      ctx.beginPath()
      ctx.arc(pt[0], pt[1], 4 + Math.sin(t * 2.2) * 0.7, 0, TAU)
      ctx.fill()
    }
    push(A, 'A', '#fbbf24')
    push(Bp, 'B', '#38bdf8')
    push(Cp, 'C', '#4ade80')

    const sideLabel = (p, q, text, color) => {
      const mx = (p[0] + q[0]) / 2
      const my = (p[1] + q[1]) / 2
      const dx = mx - gx
      const dy = my - gy
      const len = Math.hypot(dx, dy) || 1
      label(ctx, text, mx + (dx / len) * 18, my + (dy / len) * 18 + 4, {
        size: 11,
        align: 'center',
        color,
      })
    }
    sideLabel(Bp, Cp, `a = ${fmt(Math.sqrt(d.b ** 2 + d.c ** 2 - 2 * d.b * d.c * Math.cos(rad)))}`, '#f87171')
    sideLabel(A, Cp, `b = ${fmt(d.b)}`, '#fbbf24')
    sideLabel(A, Bp, `c = ${fmt(d.c)}`, '#4ade80')

    // 角 A 的弧
    ctx.strokeStyle = 'rgba(248, 113, 113, 0.85)'
    ctx.lineWidth = 1.5
    ctx.beginPath()
    ctx.arc(A[0], A[1], 38, -rad, 0)
    ctx.stroke()
    label(ctx, `A = ${d.angA}°`, A[0] + Math.cos(-rad / 2) * 58, A[1] + Math.sin(-rad / 2) * 58, {
      size: 10,
      align: 'center',
      color: '#f87171',
    })

    const angleArc = (v, p1, p2, radius) => {
      const a1 = Math.atan2(p1[1] - v[1], p1[0] - v[0])
      const a2 = Math.atan2(p2[1] - v[1], p2[0] - v[0])
      let diff = a2 - a1
      while (diff > Math.PI) diff -= TAU
      while (diff < -Math.PI) diff += TAU
      ctx.beginPath()
      ctx.arc(v[0], v[1], radius, a1, a1 + diff, diff < 0)
      ctx.stroke()
      const mid = a1 + diff / 2
      return [v[0] + Math.cos(mid) * (radius + 18), v[1] + Math.sin(mid) * (radius + 18)]
    }
    ctx.strokeStyle = 'rgba(251, 191, 36, 0.7)'
    const bp = angleArc(Bp, A, Cp, 26)
    label(ctx, `B ≈ ${fmt((Math.atan2(d.b * Math.sin(rad), d.c - d.b * Math.cos(rad)) * 180) / Math.PI, 1)}°`, bp[0], bp[1] + 4, {
      size: 9,
      align: 'center',
      color: '#fbbf24',
    })
    ctx.strokeStyle = 'rgba(74, 222, 128, 0.7)'
    const cp = angleArc(Cp, A, Bp, 24)
    label(ctx, `C ≈ ${fmt(180 - d.angA - (Math.atan2(d.b * Math.sin(rad), d.c - d.b * Math.cos(rad)) * 180) / Math.PI, 1)}°`, cp[0], cp[1] + 4, {
      size: 9,
      align: 'center',
      color: '#4ade80',
    })

    label(ctx, 'a² = b² + c² − 2bc·cosA', 18, 30, { size: 12, color: 'rgba(226, 232, 240, 0.9)' })
    label(ctx, 'a / sinA = b / sinB = c / sinC = 2R', 18, 51, {
      size: 11,
      color: 'rgba(148, 163, 184, 0.9)',
    })
    label(ctx, `2R = ${fmt(a / Math.sin(rad))}`, w - 18, 30, {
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
          <Range label="边 b（AC）" value={b} display={fmt(b, 1)} min={3} max={8} step={0.5} onChange={setB} />
          <Range label="边 c（AB）" value={c} display={fmt(c, 1)} min={3} max={8} step={0.5} onChange={setC} />
          <Range label="夹角 A" value={angA} unit="°" min={20} max={140} step={5} onChange={setAngA} />
        </>
      }
      readouts={[
        { label: '边 a（余弦定理）', value: fmt(a) },
        { label: '角 B（正弦定理）', value: `${fmt(B, 1)}°` },
        { label: '角 C', value: `${fmt(C, 1)}°` },
        { label: '外接圆直径 2R', value: fmt(twoR) },
      ]}
      note="已知两边 b、c 和它们的夹角 A，先用余弦定理 a² = b² + c² − 2bc·cosA 求出第三边，再用正弦定理 a/sinA = b/sinB 求出角 B，最后由内角和得到角 C。三个比值都等于外接圆直径 2R。"
    />
  )
}

/* 6. 三角形面积 */
export function TriangleAreaDemo() {
  const [mode, setMode] = useState('bh')
  const [base, setBase] = useState(7)
  const [height, setHeight] = useState(4)
  const [p, setP] = useState(6)
  const [q, setQ] = useState(5)
  const [deg, setDeg] = useState(50)
  const data = useRef({ mode, base, height, p, q, deg })
  useEffect(() => {
    data.current = { mode, base, height, p, q, deg }
  }, [mode, base, height, p, q, deg])

  const th = (deg * Math.PI) / 180
  const area = mode === 'bh' ? 0.5 * base * height : 0.5 * p * q * Math.sin(th)

  const { wrapRef, canvasRef } = useCanvas(440, ({ ctx, w, h, t }) => {
    background(ctx, w, h)
    const d = data.current
    const rad = (d.deg * Math.PI) / 180
    const pts =
      d.mode === 'bh'
        ? [
            [0, 0],
            [d.base, 0],
            [d.base * 0.34, d.height],
          ]
        : [
            [0, 0],
            [d.p, 0],
            [d.q * Math.cos(rad), d.q * Math.sin(rad)],
          ]
    const minX = Math.min(pts[0][0], pts[1][0], pts[2][0])
    const maxX = Math.max(pts[0][0], pts[1][0], pts[2][0])
    const maxY = Math.max(pts[0][1], pts[1][1], pts[2][1])
    const scale = Math.min((w - 130) / Math.max(maxX - minX, 0.001), (h - 190) / Math.max(maxY, 0.001), 66)
    const ox = (w - (maxX - minX) * scale) / 2 - minX * scale
    const oy = h - 84
    const S = pts.map((pt) => [ox + pt[0] * scale, oy - pt[1] * scale])
    const A = S[0]
    const B = S[1]
    const C = S[2]
    const gx = (A[0] + B[0] + C[0]) / 3
    const gy = (A[1] + B[1] + C[1]) / 3

    ctx.fillStyle = 'rgba(251, 191, 36, 0.13)'
    ctx.strokeStyle = 'rgba(251, 191, 36, 0.9)'
    ctx.lineWidth = 2.5
    ctx.beginPath()
    ctx.moveTo(A[0], A[1])
    ctx.lineTo(B[0], B[1])
    ctx.lineTo(C[0], C[1])
    ctx.closePath()
    ctx.fill()
    ctx.stroke()

    // 底边
    ctx.strokeStyle = 'rgba(56, 189, 248, 0.95)'
    ctx.lineWidth = 4
    ctx.beginPath()
    ctx.moveTo(A[0], A[1])
    ctx.lineTo(B[0], B[1])
    ctx.stroke()
    label(ctx, `底 = ${fmt(d.mode === 'bh' ? d.base : d.p)}`, (A[0] + B[0]) / 2, A[1] + 22, {
      size: 11,
      align: 'center',
      color: '#38bdf8',
    })

    // 高
    const foot = [C[0], A[1]]
    ctx.setLineDash([5, 5])
    ctx.strokeStyle = 'rgba(248, 113, 113, 0.9)'
    ctx.lineWidth = 2
    ctx.beginPath()
    ctx.moveTo(C[0], C[1])
    ctx.lineTo(foot[0], foot[1])
    ctx.stroke()
    ctx.setLineDash([])
    const hVal = d.mode === 'bh' ? d.height : d.q * Math.sin(rad)
    label(ctx, `高 = ${fmt(hVal)}`, C[0] + 8, (C[1] + foot[1]) / 2, {
      size: 11,
      color: '#f87171',
    })

    // 直角标记
    if (foot[0] > A[0] && foot[0] < B[0]) {
      ctx.strokeStyle = 'rgba(248, 113, 113, 0.75)'
      ctx.lineWidth = 1.4
      ctx.beginPath()
      ctx.moveTo(foot[0] - 9, foot[1])
      ctx.lineTo(foot[0] - 9, foot[1] - 9)
      ctx.lineTo(foot[0], foot[1] - 9)
      ctx.stroke()
    }

    if (d.mode === 'sas' && Math.abs(Math.cos(rad)) > 0.0001) {
      ctx.strokeStyle = 'rgba(74, 222, 128, 0.8)'
      ctx.lineWidth = 1.5
      ctx.beginPath()
      ctx.arc(A[0], A[1], 34, -rad, 0)
      ctx.stroke()
      label(ctx, `${d.deg}°`, A[0] + Math.cos(-rad / 2) * 54, A[1] + Math.sin(-rad / 2) * 54, {
        size: 10,
        align: 'center',
        color: '#4ade80',
      })
      label(ctx, `边 q = ${fmt(d.q)}`, (A[0] + C[0]) / 2 - 12, (A[1] + C[1]) / 2 - 8, {
        size: 11,
        color: '#4ade80',
      })
    }

    label(ctx, `S = ${d.mode === 'bh' ? '½ × 底 × 高' : '½ · p · q · sinθ'}`, 18, 30, {
      size: 13,
      color: '#fbbf24',
    })
    label(ctx, `S = ${fmt(d.mode === 'bh' ? (d.base * d.height) / 2 : (d.p * d.q * Math.sin(rad)) / 2)}`, w - 18, 30, {
      align: 'right',
      size: 13,
      color: '#4ade80',
    })
    label(ctx, d.mode === 'bh' ? '同底等高的三角形面积都相等' : '夹角越大，面积越大（正弦值在 0° 到 90° 间增大）', w - 18, h - 18, {
      align: 'right',
      size: 9,
      color: 'rgba(148, 163, 184, 0.7)',
    })
  })

  return (
    <DemoShell
      wrapRef={wrapRef}
      canvasRef={canvasRef}
      controls={
        <>
          <Choice
            label="计算方式"
            value={mode}
            onChange={setMode}
            options={[
              { value: 'bh', label: '底 × 高' },
              { value: 'sas', label: '两边夹角' },
            ]}
          />
          {mode === 'bh' ? (
            <>
              <Range label="底边长度" value={base} display={fmt(base, 1)} min={3} max={10} step={0.5} onChange={setBase} />
              <Range label="高" value={height} display={fmt(height, 1)} min={1.5} max={7} step={0.5} onChange={setHeight} />
            </>
          ) : (
            <>
              <Range label="边 p" value={p} display={fmt(p, 1)} min={3} max={9} step={0.5} onChange={setP} />
              <Range label="边 q" value={q} display={fmt(q, 1)} min={3} max={9} step={0.5} onChange={setQ} />
              <Range label="夹角 θ" value={deg} unit="°" min={20} max={150} step={5} onChange={setDeg} />
            </>
          )}
        </>
      }
      readouts={
        mode === 'bh'
          ? [
              { label: '面积 S', value: fmt(area) },
              { label: '底边', value: fmt(base, 1) },
              { label: '高', value: fmt(height, 1) },
              { label: '公式', value: 'S = ½ah' },
            ]
          : [
              { label: '面积 S', value: fmt(area) },
              { label: '边 p', value: fmt(p, 1) },
              { label: '边 q', value: fmt(q, 1) },
              { label: '公式', value: 'S = ½pq·sinθ' },
            ]
      }
      note="三角形面积最基本的公式是底乘高除以二。若已知两边及其夹角，可以用 S = ½pq·sinθ：夹角从 0° 增大到 90° 时正弦值变大，面积也随之增大。同底等高的三角形，无论顶点在平行线上怎样移动，面积都保持不变。"
    />
  )
}

/* 7. 相似三角形 */
export function SimilarDemo() {
  const [k, setK] = useState(0.6)
  const [big, setBig] = useState(7)
  const data = useRef({ k, big })
  useEffect(() => {
    data.current = { k, big }
  }, [k, big])

  const smallBase = big * k
  const ratioArea = k * k

  const { wrapRef, canvasRef } = useCanvas(440, ({ ctx, w, h, t }) => {
    background(ctx, w, h)
    const d = data.current
    const scale = Math.min((w - 90) / (d.big * (1 + d.k) + 2), (h - 200) / (d.big * 0.72), 56)
    const baseline = h - 78
    const bigW = d.big * scale
    const bigH = d.big * 0.72 * scale
    const x0 = 40
    const x1 = x0 + bigW + 34
    const smallW = bigW * d.k
    const smallH = bigH * d.k

    const bigPts = [
      [x0, baseline],
      [x0 + bigW, baseline],
      [x0 + bigW * 0.42, baseline - bigH],
    ]
    const smallPts = [
      [x1, baseline],
      [x1 + smallW, baseline],
      [x1 + smallW * 0.42, baseline - smallH],
    ]

    ctx.fillStyle = 'rgba(251, 191, 36, 0.16)'
    ctx.strokeStyle = 'rgba(251, 191, 36, 0.9)'
    ctx.lineWidth = 2.5
    ctx.beginPath()
    bigPts.forEach((pt, i) => (i === 0 ? ctx.moveTo(pt[0], pt[1]) : ctx.lineTo(pt[0], pt[1])))
    ctx.closePath()
    ctx.fill()
    ctx.stroke()

    ctx.fillStyle = 'rgba(74, 222, 128, 0.18)'
    ctx.strokeStyle = `rgba(74, 222, 128, ${0.75 + Math.sin(t * 2.5) * 0.2})`
    ctx.lineWidth = 2.5
    ctx.beginPath()
    smallPts.forEach((pt, i) => (i === 0 ? ctx.moveTo(pt[0], pt[1]) : ctx.lineTo(pt[0], pt[1])))
    ctx.closePath()
    ctx.fill()
    ctx.stroke()

    ctx.setLineDash([5, 5])
    ctx.strokeStyle = 'rgba(148, 163, 184, 0.45)'
    ctx.lineWidth = 1.2
    ctx.beginPath()
    ctx.moveTo(bigPts[2][0], bigPts[2][1])
    ctx.lineTo(bigPts[2][0], baseline)
    ctx.moveTo(smallPts[2][0], smallPts[2][1])
    ctx.lineTo(smallPts[2][0], baseline)
    ctx.stroke()
    ctx.setLineDash([])

    label(ctx, `底 a = ${fmt(d.big, 1)}`, (bigPts[0][0] + bigPts[1][0]) / 2, baseline + 22, {
      align: 'center',
      size: 11,
      color: '#fbbf24',
    })
    label(ctx, `底 ka = ${fmt(d.big * d.k, 1)}`, (smallPts[0][0] + smallPts[1][0]) / 2, baseline + 22, {
      align: 'center',
      size: 11,
      color: '#4ade80',
    })
    label(ctx, `高 h = ${fmt(d.big * 0.72, 1)}`, bigPts[2][0] + 8, baseline - bigH / 2, {
      size: 10,
      color: 'rgba(251, 191, 36, 0.85)',
    })
    label(ctx, `kh = ${fmt(d.big * 0.72 * d.k, 1)}`, smallPts[2][0] + 8, baseline - smallH / 2, {
      size: 10,
      color: 'rgba(74, 222, 128, 0.9)',
    })

    label(ctx, `相似比 k = ${fmt(d.k, 2)}`, 18, 30, { size: 13, color: '#4ade80' })
    label(ctx, `周长比 = k = ${fmt(d.k, 2)}`, 18, 52, { size: 11, color: 'rgba(148, 163, 184, 0.9)' })
    label(ctx, `面积比 = k² = ${fmt(d.k * d.k, 2)}`, w - 18, 30, {
      align: 'right',
      size: 11,
      color: '#38bdf8',
    })
    label(ctx, '对应边成比例，对应角相等', w - 18, 52, {
      align: 'right',
      size: 10,
      color: 'rgba(148, 163, 184, 0.75)',
    })
  })

  return (
    <DemoShell
      wrapRef={wrapRef}
      canvasRef={canvasRef}
      controls={
        <>
          <Range label="相似比 k" value={k} display={fmt(k, 2)} min={0.25} max={0.9} step={0.05} onChange={setK} />
          <Range label="大三角形底边 a" value={big} display={fmt(big, 1)} min={4} max={9} step={0.5} onChange={setBig} />
        </>
      }
      readouts={[
        { label: '相似比 k', value: fmt(k, 2) },
        { label: '对应边', value: `${fmt(big, 1)} : ${fmt(smallBase, 1)}` },
        { label: '周长比', value: fmt(k, 2) },
        { label: '面积比', value: fmt(ratioArea, 2) },
      ]}
      note="两个三角形如果对应角相等、对应边成比例，就叫做相似三角形，对应边的比值叫相似比 k。相似三角形的周长比等于相似比，面积比等于相似比的平方。所以相似比缩小一半时，周长也缩小一半，面积却只剩原来的四分之一。"
    />
  )
}

/* 8. 圆与切线 */
export function TangentDemo() {
  const [r, setR] = useState(3)
  const [dist, setDist] = useState(5)
  const data = useRef({ r, dist })
  useEffect(() => {
    data.current = { r, dist }
  }, [r, dist])

  const relation = dist > r + 1e-6 ? '相离' : Math.abs(dist - r) <= 1e-6 ? '相切' : '相交'
  const tangentLen = dist > r ? Math.sqrt(dist * dist - r * r) : null
  const chordLen = dist < r ? 2 * Math.sqrt(r * r - dist * dist) : 0

  const { wrapRef, canvasRef } = useCanvas(440, ({ ctx, w, h, t }) => {
    background(ctx, w, h)
    const d = data.current
    const scale = Math.min(30, 115 / Math.max(d.r, 1), 155 / Math.max(d.dist, 1))
    const R = d.r * scale
    const cx = w * 0.42
    const cy = 92 + R
    const lineY = cy + d.dist * scale
    const rel = d.dist > d.r + 1e-6 ? '相离' : Math.abs(d.dist - d.r) <= 1e-6 ? '相切' : '相交'

    ctx.strokeStyle = 'rgba(125, 211, 252, 0.9)'
    ctx.lineWidth = 2.5
    ctx.fillStyle = 'rgba(56, 189, 248, 0.1)'
    ctx.beginPath()
    ctx.arc(cx, cy, R, 0, TAU)
    ctx.fill()
    ctx.stroke()
    ctx.fillStyle = '#f8fafc'
    ctx.beginPath()
    ctx.arc(cx, cy, 3, 0, TAU)
    ctx.fill()
    label(ctx, 'O', cx - 14, cy + 4, { size: 10, color: 'rgba(226, 232, 240, 0.85)' })

    // 直线
    ctx.strokeStyle = 'rgba(251, 191, 36, 0.9)'
    ctx.lineWidth = 2.5
    ctx.beginPath()
    ctx.moveTo(24, lineY)
    ctx.lineTo(w - 24, lineY)
    ctx.stroke()
    label(ctx, '直线 l', w - 24, lineY - 10, { align: 'right', size: 10, color: '#fbbf24' })

    // 圆心到直线的距离
    ctx.setLineDash([5, 5])
    ctx.strokeStyle = 'rgba(148, 163, 184, 0.65)'
    ctx.lineWidth = 1.5
    ctx.beginPath()
    ctx.moveTo(cx, cy)
    ctx.lineTo(cx, lineY)
    ctx.stroke()
    ctx.setLineDash([])
    label(ctx, `d = ${fmt(d.dist)}`, cx + 8, (cy + lineY) / 2, { size: 10, color: 'rgba(226, 232, 240, 0.8)' })

    if (d.dist > d.r + 1e-6) {
      const tl = Math.sqrt(d.dist * d.dist - d.r * d.r)
      const tx = cx + ((d.r * tl) / d.dist) * scale
      const ty = cy + ((d.r * d.r) / d.dist) * scale
      const px = cx
      const py = lineY

      ctx.strokeStyle = 'rgba(74, 222, 128, 0.95)'
      ctx.lineWidth = 2.5
      ctx.beginPath()
      ctx.moveTo(px, py)
      ctx.lineTo(tx, ty)
      ctx.stroke()
      ctx.fillStyle = '#4ade80'
      ctx.beginPath()
      ctx.arc(tx, ty, 4.5 + Math.sin(t * 3) * 1, 0, TAU)
      ctx.fill()

      // 垂直标记
      const ux = (px - tx) / Math.hypot(px - tx, py - ty)
      const uy = (py - ty) / Math.hypot(px - tx, py - ty)
      const nx = (cx - tx) / R
      const ny = (cy - ty) / R
      ctx.strokeStyle = 'rgba(74, 222, 128, 0.8)'
      ctx.lineWidth = 1.4
      ctx.beginPath()
      ctx.moveTo(tx + ux * 9, ty + uy * 9)
      ctx.lineTo(tx + ux * 9 + nx * 9, ty + uy * 9 + ny * 9)
      ctx.lineTo(tx + nx * 9, ty + ny * 9)
      ctx.stroke()

      label(ctx, `切线长 = ${fmt(tl)}`, (px + tx) / 2 + 8, (py + ty) / 2, { size: 10, color: '#4ade80' })
      label(ctx, 'P', px + 6, py + 16, { size: 10, color: 'rgba(226, 232, 240, 0.8)' })
    } else if (d.dist < d.r - 1e-6) {
      const half = Math.sqrt(d.r * d.r - d.dist * d.dist) * scale
      ctx.strokeStyle = 'rgba(248, 113, 113, 0.95)'
      ctx.lineWidth = 3
      ctx.beginPath()
      ctx.moveTo(cx - half, lineY)
      ctx.lineTo(cx + half, lineY)
      ctx.stroke()
      ctx.fillStyle = '#f87171'
      ctx.beginPath()
      ctx.arc(cx - half, lineY, 4, 0, TAU)
      ctx.fill()
      ctx.beginPath()
      ctx.arc(cx + half, lineY, 4, 0, TAU)
      ctx.fill()
      label(ctx, `弦长 = ${fmt(2 * Math.sqrt(d.r * d.r - d.dist * d.dist))}`, cx + half + 10, lineY - 10, {
        size: 10,
        color: '#f87171',
      })
    } else {
      ctx.fillStyle = '#4ade80'
      ctx.beginPath()
      ctx.arc(cx, lineY, 5, 0, TAU)
      ctx.fill()
      label(ctx, '切点', cx + 10, lineY - 12, { size: 10, color: '#4ade80' })
    }

    label(ctx, `r = ${fmt(d.r)} · d = ${fmt(d.dist)}`, 18, 30, { size: 13 })
    label(ctx, rel, w - 18, 30, {
      align: 'right',
      size: 13,
      color: rel === '相离' ? '#38bdf8' : rel === '相切' ? '#4ade80' : '#f87171',
    })
  })

  return (
    <DemoShell
      wrapRef={wrapRef}
      canvasRef={canvasRef}
      controls={
        <>
          <Range label="圆的半径 r" value={r} display={fmt(r, 1)} min={1} max={5} step={0.5} onChange={setR} />
          <Range label="圆心到直线距离 d" value={dist} display={fmt(dist, 1)} min={0} max={8} step={0.5} onChange={setDist} />
        </>
      }
      readouts={[
        { label: '半径 r', value: fmt(r, 1) },
        { label: '圆心距 d', value: fmt(dist, 1) },
        { label: '位置关系', value: relation },
        { label: '切线长', value: tangentLen == null ? '—' : fmt(tangentLen) },
        { label: '弦长', value: dist < r ? fmt(chordLen) : '0' },
      ]}
      note="比较圆心到直线的距离 d 与半径 r，就能判断位置关系：d > r 相离，d = r 相切，d < r 相交。相切时半径与切线垂直；从圆外一点向圆引切线，切线长满足 PT² = d² − r²，两条切线长度相等。相交时弦长由垂径定理得到，等于 2√(r² − d²)。"
    />
  )
}

/* 9. 立体几何体积 */
export function SolidVolumeDemo() {
  const [shape, setShape] = useState('cylinder')
  const [r, setR] = useState(2)
  const [hh, setH] = useState(5)
  const data = useRef({ shape, r, hh })
  useEffect(() => {
    data.current = { shape, r, hh }
  }, [shape, r, hh])

  const base = Math.PI * r * r
  const volume = shape === 'cylinder' ? base * hh : shape === 'cone' ? (base * hh) / 3 : (4 / 3) * Math.PI * r ** 3
  const surface =
    shape === 'cylinder'
      ? 2 * base + 2 * Math.PI * r * hh
      : shape === 'cone'
        ? base + Math.PI * r * Math.sqrt(r * r + hh * hh)
        : 4 * Math.PI * r * r
  const ratio = shape === 'cylinder' ? 1 : shape === 'cone' ? 1 / 3 : 2 / 3

  const { wrapRef, canvasRef } = useCanvas(440, ({ ctx, w, h, t }) => {
    background(ctx, w, h)
    const d = data.current
    const scale = Math.min(30, 225 / Math.max(d.hh, 2 * d.r), 200 / Math.max(2 * d.r, 1))
    const cx = w * 0.42
    const cy = h * 0.53

    if (d.shape === 'cylinder') {
      const R = d.r * scale
      const ry = R * 0.3
      const hhPx = d.hh * scale
      const topY = cy - hhPx / 2
      const botY = cy + hhPx / 2

      ctx.fillStyle = 'rgba(56, 189, 248, 0.16)'
      ctx.strokeStyle = 'rgba(125, 211, 252, 0.9)'
      ctx.lineWidth = 2.5
      ctx.beginPath()
      ctx.moveTo(cx - R, topY)
      ctx.lineTo(cx - R, botY)
      ctx.ellipse(cx, botY, R, ry, 0, Math.PI, 0, true)
      ctx.lineTo(cx + R, topY)
      ctx.closePath()
      ctx.fill()
      ctx.stroke()

      ctx.fillStyle = 'rgba(125, 211, 252, 0.2)'
      ctx.beginPath()
      ctx.ellipse(cx, topY, R, ry, 0, 0, TAU)
      ctx.fill()
      ctx.stroke()

      ctx.setLineDash([4, 4])
      ctx.strokeStyle = 'rgba(148, 163, 184, 0.6)'
      ctx.lineWidth = 1.2
      ctx.beginPath()
      ctx.ellipse(cx, botY, R, ry, 0, Math.PI, TAU)
      ctx.stroke()
      ctx.setLineDash([])

      label(ctx, `r = ${fmt(d.r, 1)}`, cx, botY + ry + 20, { size: 10, align: 'center', color: '#38bdf8' })
      ctx.setLineDash([4, 4])
      ctx.strokeStyle = 'rgba(251, 191, 36, 0.7)'
      ctx.beginPath()
      ctx.moveTo(cx, topY)
      ctx.lineTo(cx, botY)
      ctx.stroke()
      ctx.setLineDash([])
      label(ctx, `h = ${fmt(d.hh, 1)}`, cx + 10, cy, { size: 10, color: '#fbbf24' })
    } else if (d.shape === 'cone') {
      const R = d.r * scale
      const ry = R * 0.3
      const hhPx = d.hh * scale
      const baseY = cy + hhPx / 2
      const apexY = baseY - hhPx

      ctx.fillStyle = 'rgba(251, 191, 36, 0.15)'
      ctx.strokeStyle = 'rgba(251, 191, 36, 0.9)'
      ctx.lineWidth = 2.5
      ctx.beginPath()
      ctx.moveTo(cx, apexY)
      ctx.lineTo(cx - R, baseY)
      ctx.ellipse(cx, baseY, R, ry, 0, Math.PI, 0, true)
      ctx.closePath()
      ctx.fill()
      ctx.stroke()

      ctx.setLineDash([4, 5])
      ctx.strokeStyle = 'rgba(148, 163, 184, 0.65)'
      ctx.lineWidth = 1.2
      ctx.beginPath()
      ctx.ellipse(cx, baseY, R, ry, 0, Math.PI, TAU)
      ctx.stroke()
      ctx.setLineDash([])

      ctx.strokeStyle = 'rgba(148, 163, 184, 0.7)'
      ctx.beginPath()
      ctx.ellipse(cx, baseY, R, ry, 0, 0, Math.PI)
      ctx.stroke()

      label(ctx, `r = ${fmt(d.r, 1)}`, cx, baseY + ry + 20, { size: 10, align: 'center', color: '#38bdf8' })
      ctx.setLineDash([4, 4])
      ctx.strokeStyle = 'rgba(248, 113, 113, 0.7)'
      ctx.beginPath()
      ctx.moveTo(cx, apexY)
      ctx.lineTo(cx, baseY)
      ctx.stroke()
      ctx.setLineDash([])
      label(ctx, `h = ${fmt(d.hh, 1)}`, cx + 10, (apexY + baseY) / 2, { size: 10, color: '#f87171' })
    } else {
      const R = d.r * scale
      const grd = ctx.createRadialGradient(cx - R * 0.35, cy - R * 0.4, R * 0.12, cx, cy, R)
      grd.addColorStop(0, 'rgba(186, 230, 253, 0.75)')
      grd.addColorStop(1, 'rgba(14, 116, 144, 0.55)')
      ctx.fillStyle = grd
      ctx.strokeStyle = 'rgba(125, 211, 252, 0.95)'
      ctx.lineWidth = 2.5
      ctx.beginPath()
      ctx.arc(cx, cy, R, 0, TAU)
      ctx.fill()
      ctx.stroke()

      ctx.setLineDash([4, 5])
      ctx.strokeStyle = 'rgba(148, 163, 184, 0.6)'
      ctx.lineWidth = 1.2
      ctx.beginPath()
      ctx.ellipse(cx, cy, R, R * 0.3, 0, 0, TAU)
      ctx.stroke()
      ctx.setLineDash([])
      ctx.strokeStyle = 'rgba(226, 232, 240, 0.45)'
      ctx.beginPath()
      ctx.ellipse(cx, cy, R, R * 0.3, 0, 0, Math.PI)
      ctx.stroke()

      ctx.strokeStyle = 'rgba(251, 191, 36, 0.75)'
      ctx.lineWidth = 1.5
      ctx.beginPath()
      ctx.moveTo(cx, cy)
      ctx.lineTo(cx + R, cy)
      ctx.stroke()
      label(ctx, `r = ${fmt(d.r, 1)}`, cx + R / 2, cy - 8, { size: 10, align: 'center', color: '#fbbf24' })
    }

    label(ctx, shape === 'cylinder' ? '圆柱' : shape === 'cone' ? '圆锥' : '球', 18, 30, {
      size: 13,
      color: '#fbbf24',
    })
    label(ctx, `r = ${fmt(d.r, 1)}${d.shape === 'sphere' ? '' : ` · h = ${fmt(d.hh, 1)}`}`, 18, 51, {
      size: 11,
      color: 'rgba(148, 163, 184, 0.9)',
    })
    const pulse = 0.75 + Math.sin(t * 2) * 0.15
    label(ctx, shape === 'sphere' ? 'V = 4/3 πr³' : shape === 'cone' ? 'V = 1/3 πr²h' : 'V = πr²h', w - 18, 30, {
      align: 'right',
      size: 11,
      color: `rgba(74, 222, 128, ${pulse})`,
    })
  })

  return (
    <DemoShell
      wrapRef={wrapRef}
      canvasRef={canvasRef}
      controls={
        <>
          <Choice
            label="立体图形"
            value={shape}
            onChange={setShape}
            options={[
              { value: 'cylinder', label: '圆柱' },
              { value: 'cone', label: '圆锥' },
              { value: 'sphere', label: '球' },
            ]}
          />
          <Range label={shape === 'sphere' ? '球的半径 r' : '底面半径 r'} value={r} display={fmt(r, 1)} min={1} max={4} step={0.5} onChange={setR} />
          {shape !== 'sphere' && (
            <Range label="高 h" value={hh} display={fmt(hh, 1)} min={2} max={8} step={0.5} onChange={setH} />
          )}
        </>
      }
      readouts={[
        { label: '体积 V', value: fmt(volume) },
        { label: '表面积 S', value: fmt(surface) },
        { label: '底面积', value: fmt(base) },
        { label: shape === 'sphere' ? '与等半径高 2r 柱体比' : '与同底等高柱体比', value: `${fmt(ratio * 100, 1)}%` },
      ]}
      note="柱体的体积等于底面积乘高，圆锥的体积是等底等高柱体的三分之一，球的体积是三分之四 πr³、表面积是四 πr²。半径和高的单位要统一，体积单位是长度单位的三次方，表面积单位是二次方。"
    />
  )
}

/* 10. 扇形与弧长 */
export function SectorDemo() {
  const [r, setR] = useState(5)
  const [deg, setDeg] = useState(120)
  const data = useRef({ r, deg })
  useEffect(() => {
    data.current = { r, deg }
  }, [r, deg])

  const theta = (deg * Math.PI) / 180
  const arc = r * theta
  const area = 0.5 * r * r * theta
  const chord = 2 * r * Math.sin(theta / 2)
  const perimeter = arc + 2 * r

  const { wrapRef, canvasRef } = useCanvas(440, ({ ctx, w, h, t }) => {
    background(ctx, w, h)
    const d = data.current
    const th = (d.deg * Math.PI) / 180
    const ox = w * 0.45
    const oy = h * 0.56
    const R = 58 + ((d.r - 2) / 6) * 78
    const start = -Math.PI / 2
    const end = start + th
    const mx = ox + Math.cos(start + th / 2) * R
    const my = oy + Math.sin(start + th / 2) * R
    const p1 = [ox + Math.cos(start) * R, oy + Math.sin(start) * R]
    const p2 = [ox + Math.cos(end) * R, oy + Math.sin(end) * R]

    ctx.fillStyle = 'rgba(251, 191, 36, 0.13)'
    ctx.strokeStyle = 'rgba(251, 191, 36, 0.9)'
    ctx.lineWidth = 2
    ctx.beginPath()
    ctx.moveTo(ox, oy)
    ctx.arc(ox, oy, R, start, end)
    ctx.closePath()
    ctx.fill()

    ctx.strokeStyle = 'rgba(251, 191, 36, 0.95)'
    ctx.lineWidth = 3.5
    ctx.beginPath()
    ctx.arc(ox, oy, R, start, end)
    ctx.stroke()

    ctx.strokeStyle = 'rgba(148, 163, 184, 0.8)'
    ctx.lineWidth = 2
    ctx.beginPath()
    ctx.moveTo(ox, oy)
    ctx.lineTo(p1[0], p1[1])
    ctx.moveTo(ox, oy)
    ctx.lineTo(p2[0], p2[1])
    ctx.stroke()

    ctx.setLineDash([5, 5])
    ctx.strokeStyle = 'rgba(56, 189, 248, 0.9)'
    ctx.lineWidth = 2
    ctx.beginPath()
    ctx.moveTo(p1[0], p1[1])
    ctx.lineTo(p2[0], p2[1])
    ctx.stroke()
    ctx.setLineDash([])

    ctx.fillStyle = '#f8fafc'
    ctx.beginPath()
    ctx.arc(ox, oy, 4, 0, TAU)
    ctx.fill()
    label(ctx, 'O', ox - 13, oy - 6, { size: 10, color: 'rgba(226, 232, 240, 0.85)' })

    ctx.strokeStyle = 'rgba(248, 113, 113, 0.85)'
    ctx.lineWidth = 1.5
    ctx.beginPath()
    ctx.arc(ox, oy, 34, start, end)
    ctx.stroke()
    label(ctx, `${d.deg}°`, ox + Math.cos(start + th / 2) * 54, oy + Math.sin(start + th / 2) * 54, {
      size: 10,
      align: 'center',
      color: '#f87171',
    })

    label(ctx, `r = ${fmt(d.r, 1)}`, (ox + p1[0]) / 2 - 8, (oy + p1[1]) / 2 - 6, {
      size: 10,
      color: 'rgba(226, 232, 240, 0.85)',
    })
    label(ctx, `弧长 ${fmt(arc)}`, mx + Math.cos(start + th / 2) * 20, my + Math.sin(start + th / 2) * 20, {
      size: 10,
      align: 'center',
      color: '#fbbf24',
    })
    label(ctx, `面积 ${fmt(area)}`, ox + Math.cos(start + th / 2) * R * 0.55, oy + Math.sin(start + th / 2) * R * 0.55, {
      size: 10,
      align: 'center',
      color: 'rgba(74, 222, 128, 0.95)',
    })
    label(ctx, `弦 ${fmt(2 * d.r * Math.sin(th / 2))}`, (p1[0] + p2[0]) / 2, (p1[1] + p2[1]) / 2 + 18, {
      size: 9,
      align: 'center',
      color: '#38bdf8',
    })

    const dotAng = start + th * ((t * 0.12) % 1)
    ctx.fillStyle = '#f8fafc'
    ctx.beginPath()
    ctx.arc(ox + Math.cos(dotAng) * R, oy + Math.sin(dotAng) * R, 4, 0, TAU)
    ctx.fill()

    label(ctx, `l = rθ = ${fmt(d.r, 1)} × ${fmt(th, 2)}`, 18, 30, { size: 12, color: '#fbbf24' })
    label(ctx, `S = ½r²θ = ${fmt(area)}`, 18, 51, { size: 11, color: 'rgba(74, 222, 128, 0.9)' })
    label(ctx, `圆心角 ${fmt(th, 2)} rad`, w - 18, 30, {
      align: 'right',
      size: 11,
      color: 'rgba(148, 163, 184, 0.9)',
    })
  })

  return (
    <DemoShell
      wrapRef={wrapRef}
      canvasRef={canvasRef}
      controls={
        <>
          <Range label="半径 r" value={r} display={fmt(r, 1)} min={2} max={8} step={0.5} onChange={setR} />
          <Range label="圆心角 θ" value={deg} unit="°" min={20} max={330} step={5} onChange={setDeg} />
        </>
      }
      readouts={[
        { label: '弧长 l', value: fmt(arc) },
        { label: '扇形面积 S', value: fmt(area) },
        { label: '弦长', value: fmt(chord) },
        { label: '圆心角（弧度）', value: fmt(theta, 3) },
        { label: '扇形周长', value: fmt(perimeter) },
      ]}
      note="用弧度制表示圆心角时，弧长 l = rθ，扇形面积 S = ½r²θ = ½lr。角度制下弧长为 nπr/180，面积为 nπr²/360。弦长由等腰三角形得到，等于 2r·sin(θ/2)；圆心角越大，弧、面积和弦长都随之增大。"
    />
  )
}
