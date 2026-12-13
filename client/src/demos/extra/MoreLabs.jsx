import { useEffect, useRef, useState } from 'react'
import { background, label, arrow, DemoShell, Range, Choice, clamp } from './shared.jsx'
import { useCanvas, useTicker } from './shared.jsx'

/* 1. 斜面小车 */
export function InclineDemo() {
  const [angle, setAngle] = useState(30)
  const [mu, setMu] = useState(0.15)
  const [mass, setMass] = useState(2)
  const [running, setRunning] = useState(false)
  const anim = useRef({ t: 0, running: false })
  const data = useRef({ angle, mu })
  const L = 3

  useEffect(() => {
    data.current = { angle, mu }
    anim.current = { t: 0, running: false }
    setRunning(false)
  }, [angle, mu])

  const rad = (angle * Math.PI) / 180
  const a = 9.8 * (Math.sin(rad) - mu * Math.cos(rad))
  const canMove = a > 0.01
  const time = canMove ? Math.sqrt((2 * L) / a) : Infinity
  const speed = canMove ? a * time : 0
  useTicker(running)

  const { wrapRef, canvasRef } = useCanvas(440, ({ ctx, w, h, dt }) => {
    background(ctx, w, h)
    const d = data.current
    const r = (d.angle * Math.PI) / 180
    const acc = 9.8 * (Math.sin(r) - d.mu * Math.cos(r))
    const ground = h - 52
    const left = 66
    const right = w - 48
    const topY = ground - Math.min(h - 150, (right - left) * Math.tan(r))
    const scale = (right - left) / (L * Math.cos(r))
    const aState = anim.current
    if (aState.running) {
      aState.t += dt
      const travel = 0.5 * Math.max(acc, 0) * aState.t * aState.t
      if (travel >= L) {
        aState.t = Math.sqrt((2 * L) / Math.max(acc, 0.01))
        aState.running = false
        setRunning(false)
      }
    }
    const s = clamp(0.5 * Math.max(acc, 0) * aState.t * aState.t, 0, L)

    // 斜面
    ctx.fillStyle = 'rgba(59, 130, 246, 0.14)'
    ctx.strokeStyle = 'rgba(96, 165, 250, 0.65)'
    ctx.lineWidth = 3
    ctx.beginPath()
    ctx.moveTo(left, ground)
    ctx.lineTo(right, ground)
    ctx.lineTo(right, topY)
    ctx.closePath()
    ctx.fill()
    ctx.stroke()

    // 高度刻度
    ctx.strokeStyle = 'rgba(148, 163, 184, 0.35)'
    ctx.lineWidth = 1
    for (let i = 1; i < 5; i++) {
      const yy = ground - ((ground - topY) * i) / 5
      ctx.beginPath()
      ctx.moveTo(right + 6, yy)
      ctx.lineTo(right + 16, yy)
      ctx.stroke()
      label(ctx, `${(L * Math.sin(r) * i / 5).toFixed(1)}m`, right + 20, yy + 4, {
        size: 9,
        color: 'rgba(148, 163, 184, 0.65)',
      })
    }

    // 小车位置
    const cx = left + s * Math.cos(r) * scale
    const cy = ground - s * Math.sin(r) * scale
    ctx.save()
    ctx.translate(cx, cy)
    ctx.rotate(-r)
    ctx.fillStyle = '#fbbf24'
    ctx.strokeStyle = '#fef3c7'
    ctx.lineWidth = 2
    ctx.beginPath()
    ctx.roundRect(-18, -22, 36, 20, 5)
    ctx.fill()
    ctx.stroke()
    ctx.fillStyle = '#0f172a'
    ctx.beginPath()
    ctx.arc(-11, 0, 5, 0, Math.PI * 2)
    ctx.arc(11, 0, 5, 0, Math.PI * 2)
    ctx.fill()
    ctx.restore()

    // 力箭头
    const gLen = 44
    arrow(ctx, cx, cy, cx, cy + gLen, 'rgba(248, 113, 113, 0.9)')
    label(ctx, 'mg', cx + 7, cy + gLen, { color: '#f87171', size: 11 })
    const nLen = 36
    const nx = cx - Math.sin(r) * nLen
    const ny = cy - Math.cos(r) * nLen
    arrow(ctx, cx, cy, nx, ny, 'rgba(74, 222, 128, 0.9)')
    label(ctx, 'N', nx - 10, ny - 4, { color: '#4ade80', size: 11 })
    if (s < L && aState.t > 0 && acc > 0.01) {
      arrow(ctx, cx, cy, cx + Math.cos(r) * 30, cy - Math.sin(r) * 30, 'rgba(56, 189, 248, 0.9)')
    }

    label(ctx, `倾角 ${d.angle}° · 动摩擦因数 ${d.mu.toFixed(2)}`, 18, 28, { size: 13 })
    label(
      ctx,
      acc <= 0.01 ? '摩擦力足够大，小车保持静止' : running ? '小车正在下滑…' : aState.t > 0 ? '已到达斜面底端' : '点击「释放小车」',
      w - 18,
      28,
      { align: 'right', size: 12, color: acc <= 0.01 ? '#f87171' : running ? '#fbbf24' : '#4ade80' },
    )
  })

  return (
    <DemoShell
      wrapRef={wrapRef}
      canvasRef={canvasRef}
      controls={
        <>
          <Range label="斜面倾角" value={angle} unit="°" min={5} max={45} step={1} onChange={setAngle} />
          <Range label="动摩擦因数 μ" value={mu} display={mu.toFixed(2)} min={0} max={0.6} step={0.01} onChange={setMu} />
          <Range label="小车质量" value={mass} unit=" kg" min={1} max={5} step={0.5} onChange={setMass} />
          <div className="control control-actions">
            <button
              className="btn primary small"
              disabled={running || !canMove}
              onClick={() => {
                anim.current = { t: 0, running: true }
                setRunning(true)
              }}
            >
              释放小车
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
        { label: '加速度 a', value: canMove ? `${a.toFixed(2)} m/s²` : '0（静止）' },
        { label: '下滑时间 t', value: canMove ? `${time.toFixed(2)} s` : '—' },
        { label: '到底速度 v', value: canMove ? `${speed.toFixed(2)} m/s` : '—' },
        { label: '小车质量', value: `${mass} kg` },
      ]}
      note="沿斜面方向：mg sinθ − μmg cosθ = ma，质量 m 被约掉，所以下滑快慢与小车质量无关。增大摩擦或减小倾角，小车会变慢，摩擦足够大时甚至不会下滑。"
    />
  )
}

/* 2. 电场中的带电粒子 */
export function ElectricFieldDemo() {
  const [field, setField] = useState(4)
  const [speed, setSpeed] = useState(2)
  const [sign, setSign] = useState('negative')
  const data = useRef({ field, speed, sign })
  useEffect(() => {
    data.current = { field, speed, sign }
  }, [field, speed, sign])

  const L = 0.2
  const gap = 0.04
  const qm = 1.76e11
  const a = qm * field * 1000
  const v = speed * 1e7
  const flight = L / v
  const defl = 0.5 * a * flight * flight
  const hit = defl > gap / 2

  const { wrapRef, canvasRef } = useCanvas(440, ({ ctx, w, h, t }) => {
    background(ctx, w, h)
    const d = data.current
    const dir = d.sign === 'positive' ? 1 : -1
    const acc = qm * d.field * 1000
    const vv = d.speed * 1e7
    const ft = L / vv
    const dy = 0.5 * acc * ft * ft
    const hitPlate = dy > gap / 2

    const px = 58
    const pw = w - 116
    const axis = h * 0.5
    const gapPx = Math.min(190, h * 0.44)
    const topPlate = axis - gapPx / 2
    const botPlate = axis + gapPx / 2

    // 极板
    ctx.strokeStyle = 'rgba(148, 163, 184, 0.75)'
    ctx.lineWidth = 6
    ctx.beginPath()
    ctx.moveTo(px, topPlate)
    ctx.lineTo(px + pw, topPlate)
    ctx.moveTo(px, botPlate)
    ctx.lineTo(px + pw, botPlate)
    ctx.stroke()
    label(ctx, '+', px + 12, topPlate - 12, { size: 16, color: '#f87171' })
    label(ctx, '−', px + 12, botPlate + 22, { size: 18, color: '#38bdf8' })
    label(ctx, '上极板', px + pw - 8, topPlate - 12, { size: 10, align: 'right', color: 'rgba(148, 163, 184, 0.8)' })
    label(ctx, '下极板', px + pw - 8, botPlate + 20, { size: 10, align: 'right', color: 'rgba(148, 163, 184, 0.8)' })

    // 电场线
    ctx.setLineDash([4, 7])
    ctx.strokeStyle = 'rgba(248, 113, 113, 0.22)'
    ctx.lineWidth = 1
    for (let i = 0; i <= 8; i++) {
      const x = px + (pw * i) / 8
      ctx.beginPath()
      ctx.moveTo(x, topPlate + 8)
      ctx.lineTo(x, botPlate - 8)
      ctx.stroke()
    }
    ctx.setLineDash([])

    // 理论轨迹
    ctx.strokeStyle = 'rgba(251, 191, 36, 0.35)'
    ctx.lineWidth = 2
    ctx.beginPath()
    for (let i = 0; i <= 60; i++) {
      const frac = i / 60
      const yy = axis + dir * ((0.5 * acc * (ft * frac) ** 2) / (gap / 2)) * (gapPx / 2)
      const x = px + pw * frac
      if (i === 0) ctx.moveTo(x, yy)
      else ctx.lineTo(x, yy)
    }
    ctx.stroke()

    const cycle = ft + 0.7
    const phase = t % cycle
    const frac = clamp(phase / ft, 0, 1)
    const x = px + pw * frac
    const yRaw = axis + dir * ((0.5 * acc * (ft * frac) ** 2) / (gap / 2)) * (gapPx / 2)
    const y = clamp(yRaw, topPlate + 8, botPlate - 8)
    ctx.fillStyle = 'rgba(56, 189, 248, 0.14)'
    ctx.beginPath()
    ctx.arc(x, y, 18, 0, Math.PI * 2)
    ctx.fill()
    ctx.fillStyle = d.sign === 'positive' ? '#f87171' : '#38bdf8'
    ctx.beginPath()
    ctx.arc(x, y, 6, 0, Math.PI * 2)
    ctx.fill()
    label(ctx, d.sign === 'positive' ? '+' : '−', x, y + 3, {
      align: 'center',
      size: 9,
      color: '#0f172a',
      weight: 700,
    })

    label(ctx, `E = ${d.field} kV/m`, 18, 28, { size: 13 })
    label(ctx, `v₀ = ${d.speed.toFixed(1)} × 10⁷ m/s`, 18, 48, { size: 11, color: 'rgba(148, 163, 184, 0.85)' })
    label(ctx, hitPlate ? '粒子打在极板上' : '粒子穿出电场', w - 18, 28, {
      align: 'right',
      size: 12,
      color: hitPlate ? '#f87171' : '#4ade80',
    })
  })

  return (
    <DemoShell
      wrapRef={wrapRef}
      canvasRef={canvasRef}
      controls={
        <>
          <Range label="电场强度 E" value={field} unit=" kV/m" min={1} max={10} step={0.5} onChange={setField} />
          <Range label="入射速度 v₀" value={speed} display={`${speed.toFixed(1)} × 10⁷ m/s`} min={1} max={5} step={0.2} onChange={setSpeed} />
          <Choice
            label="粒子电性"
            value={sign}
            onChange={setSign}
            options={[
              { value: 'negative', label: '电子（−）' },
              { value: 'positive', label: '正电荷（+）' },
            ]}
          />
        </>
      }
      readouts={[
        { label: '加速度 a', value: `${(a / 1e15).toFixed(2)} × 10¹⁵ m/s²` },
        { label: '偏转距离 y', value: `${(defl * 100).toFixed(2)} cm` },
        { label: '飞行时间 t', value: `${(flight * 1e9).toFixed(2)} ns` },
        { label: '运动结果', value: hit ? '打在极板' : '穿出电场' },
      ]}
      note="带电粒子垂直进入匀强电场后，水平方向匀速、竖直方向匀加速，轨迹是一条抛物线。极板越长、电场越强、入射速度越小，偏转越明显；正负电荷的偏转方向相反。"
    />
  )
}

/* 3. 化学平衡 */
export function EquilibriumDemo() {
  const [temp, setTemp] = useState(25)
  const [pressure, setPressure] = useState(1)
  const [catalyst, setCatalyst] = useState(false)
  const data = useRef({ temp, pressure, catalyst })
  useEffect(() => {
    data.current = { temp, pressure, catalyst }
  }, [temp, pressure, catalyst])

  const K = 0.15 * Math.exp((-57000 / 8.314) * (1 / (temp + 273.15) - 1 / 298.15))
  const kp = K * pressure
  const extent = Math.sqrt(kp / (4 * pressure + kp))
  const no2 = (2 * extent) / (1 + extent)
  const rate = catalyst ? 2.4 : 1

  const { wrapRef, canvasRef } = useCanvas(440, ({ ctx, w, h, t }) => {
    background(ctx, w, h)
    const d = data.current
    const k = 0.15 * Math.exp((-57000 / 8.314) * (1 / (d.temp + 273.15) - 1 / 298.15))
    const kpp = k * d.pressure
    const x = Math.sqrt(kpp / (4 * d.pressure + kpp))
    const frac = (2 * x) / (1 + x)
    const r = d.catalyst ? 2.4 : 1

    const bx = 34
    const by = 60
    const bw = Math.min(330, w * 0.5)
    const bh = h - 120
    const brown = clamp(Math.round(120 + frac * 120), 0, 255)
    ctx.fillStyle = `rgba(${brown}, ${Math.round(70 + frac * 60)}, 32, ${0.16 + frac * 0.5})`
    ctx.strokeStyle = 'rgba(148, 163, 184, 0.45)'
    ctx.lineWidth = 2
    ctx.beginPath()
    ctx.roundRect(bx, by, bw, bh, 14)
    ctx.fill()
    ctx.stroke()

    // 分子：N2O4 成对，NO2 单个
    const count = 26
    const no2Count = Math.round(frac * count)
    for (let i = 0; i < count; i++) {
      const ang = i * 2.399 + t * 0.00035 * (i % 5)
      const rr = 18 + ((i * 37) % 100)
      const px = bx + bw / 2 + Math.cos(ang) * rr * 0.9
      const py = by + bh / 2 + Math.sin(ang * 1.3) * rr * 1.4
      if (i < no2Count) {
        ctx.fillStyle = 'rgba(251, 146, 60, 0.92)'
        ctx.beginPath()
        ctx.arc(px, py, 5, 0, Math.PI * 2)
        ctx.fill()
        ctx.fillStyle = 'rgba(248, 113, 113, 0.75)'
        ctx.beginPath()
        ctx.arc(px + 6, py - 4, 3.5, 0, Math.PI * 2)
        ctx.fill()
      } else {
        ctx.fillStyle = 'rgba(125, 211, 252, 0.65)'
        ctx.beginPath()
        ctx.arc(px - 6, py, 5.5, 0, Math.PI * 2)
        ctx.fill()
        ctx.fillStyle = 'rgba(148, 163, 184, 0.55)'
        ctx.beginPath()
        ctx.arc(px + 6, py, 5.5, 0, Math.PI * 2)
        ctx.fill()
      }
    }

    label(ctx, 'N₂O₄ ⇌ 2NO₂', bx + 14, by + 24, { size: 15, color: '#f8fafc' })
    label(ctx, `NO₂ 体积分数 ${(frac * 100).toFixed(1)}%`, bx + 14, by + 46, {
      size: 11,
      color: 'rgba(254, 215, 170, 0.95)',
    })

    // 右侧平衡条
    const rx = bx + bw + 30
    const rw = Math.max(90, w - rx - 34)
    const barH = 18
    const labels = ['正反应速率', '逆反应速率']
    const values = [1 - x, (x * x * d.pressure) / Math.max(k, 0.001)]
    const maxV = Math.max(values[0], values[1], 0.001)
    labels.forEach((name, i) => {
      const yy = by + 38 + i * 58
      ctx.fillStyle = 'rgba(15, 23, 42, 0.7)'
      ctx.fillRect(rx, yy, rw, barH)
      ctx.fillStyle = i === 0 ? 'rgba(56, 189, 248, 0.85)' : 'rgba(251, 146, 60, 0.85)'
      ctx.fillRect(rx, yy, (rw * values[i]) / maxV, barH)
      label(ctx, name, rx, yy - 8, { size: 11, color: 'rgba(226, 232, 240, 0.9)' })
      label(ctx, `${(values[i] * r).toFixed(2)}`, rx + rw, yy - 8, {
        align: 'right',
        size: 10,
        color: 'rgba(148, 163, 184, 0.8)',
      })
    })

    label(ctx, `温度 ${d.temp} ℃`, rx, by + 170, { size: 12 })
    label(ctx, `压强 ${d.pressure.toFixed(1)} atm`, rx, by + 192, { size: 12 })
    label(ctx, d.catalyst ? '催化剂：已加入（加快速率，不改变平衡）' : '催化剂：未加入', rx, by + 214, {
      size: 10,
      color: d.catalyst ? '#4ade80' : 'rgba(148, 163, 184, 0.75)',
    })
    label(ctx, '升温颜色变深，加压颜色变浅', w - 18, h - 22, {
      align: 'right',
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
          <Range label="温度" value={temp} unit=" ℃" min={0} max={80} step={1} onChange={setTemp} />
          <Range label="压强" value={pressure} display={`${pressure.toFixed(1)} atm`} min={0.5} max={3} step={0.1} onChange={setPressure} />
          <Choice
            label="催化剂"
            value={catalyst ? 'yes' : 'no'}
            onChange={(v) => setCatalyst(v === 'yes')}
            options={[
              { value: 'no', label: '不加' },
              { value: 'yes', label: '加入' },
            ]}
          />
        </>
      }
      readouts={[
        { label: '平衡常数 K', value: K.toFixed(2) },
        { label: 'NO₂ 体积分数', value: `${(no2 * 100).toFixed(1)}%` },
        { label: '正反应速率', value: (rate * (1 - extent)).toFixed(2) },
        { label: '逆反应速率', value: (rate * extent * extent * pressure).toFixed(2) },
      ]}
      note="N₂O₄ 分解为 NO₂ 是吸热反应：升温使平衡向正反应方向移动，颜色变深；加压使平衡向气体分子数较少的一侧移动，颜色变浅。催化剂只加快达到平衡的速度，不改变平衡位置。"
    />
  )
}

/* 4. 结晶提纯 */
export function CrystallizationDemo() {
  const [temp, setTemp] = useState(60)
  const [water, setWater] = useState(100)
  const [solute, setSolute] = useState(80)
  const data = useRef({ temp, water, solute })
  useEffect(() => {
    data.current = { temp, water, solute }
  }, [temp, water, solute])

  const solubility = 20 + 0.9 * temp
  const capacity = (solubility * water) / 100
  const dissolved = Math.min(solute, capacity)
  const crystals = Math.max(0, solute - capacity)
  const saturation = capacity > 0 ? (dissolved / capacity) * 100 : 0

  const { wrapRef, canvasRef } = useCanvas(440, ({ ctx, w, h, t }) => {
    background(ctx, w, h)
    const d = data.current
    const s = 20 + 0.9 * d.temp
    const cap = (s * d.water) / 100
    const dis = Math.min(d.solute, cap)
    const cry = Math.max(0, d.solute - cap)
    const sat = cap > 0 ? dis / cap : 0

    const bx = w * 0.5 - 110
    const bw = 220
    const by = 58
    const bh = h - 128
    const liquidH = (d.water / 150) * (bh - 22)

    // 烧杯
    ctx.strokeStyle = 'rgba(148, 163, 184, 0.7)'
    ctx.lineWidth = 3
    ctx.beginPath()
    ctx.moveTo(bx, by)
    ctx.lineTo(bx, by + bh)
    ctx.lineTo(bx + bw, by + bh)
    ctx.lineTo(bx + bw, by)
    ctx.stroke()

    // 溶液
    ctx.fillStyle = `rgba(56, 189, 248, ${0.12 + sat * 0.28})`
    ctx.fillRect(bx + 3, by + bh - liquidH, bw - 6, liquidH - 3)

    // 溶解的粒子
    const particles = Math.round(dis / 4)
    for (let i = 0; i < Math.min(particles, 90); i++) {
      const px = bx + 14 + ((i * 53) % (bw - 28))
      const py = by + bh - 14 - ((i * 31) % Math.max(20, liquidH - 28))
      ctx.fillStyle = `rgba(125, 211, 252, ${0.28 + sat * 0.35})`
      ctx.beginPath()
      ctx.arc(px, py + Math.sin(t * 1.5 + i) * 2, 2.2, 0, Math.PI * 2)
      ctx.fill()
    }

    // 晶体
    if (cry > 0) {
      const n = Math.min(70, Math.round(cry / 2))
      for (let i = 0; i < n; i++) {
        const px = bx + 12 + ((i * 47) % (bw - 24))
        const py = by + bh - 8 - ((i * 19) % Math.max(12, Math.min(48, cry * 0.7)))
        ctx.fillStyle = 'rgba(241, 245, 249, 0.9)'
        ctx.beginPath()
        ctx.moveTo(px, py - 4)
        ctx.lineTo(px + 4, py)
        ctx.lineTo(px, py + 4)
        ctx.lineTo(px - 4, py)
        ctx.closePath()
        ctx.fill()
      }
    }

    // 温度计
    const tx = bx + bw + 40
    const tTop = by + 24
    const tBot = by + bh - 24
    ctx.strokeStyle = 'rgba(148, 163, 184, 0.55)'
    ctx.lineWidth = 2
    ctx.beginPath()
    ctx.roundRect(tx, tTop, 16, tBot - tTop, 8)
    ctx.stroke()
    const fill = (d.temp / 100) * (tBot - tTop - 12)
    ctx.fillStyle = 'rgba(248, 113, 113, 0.85)'
    ctx.fillRect(tx + 4, tBot - 6 - fill, 8, fill)

    label(ctx, `${d.temp} ℃`, tx + 24, tTop + 8, { size: 12 })
    label(ctx, `溶解度 ${s.toFixed(1)} g/100g 水`, tx + 24, tTop + 30, { size: 10, color: 'rgba(148, 163, 184, 0.8)' })
    label(ctx, `水 ${d.water} g`, tx + 24, tTop + 50, { size: 10, color: 'rgba(148, 163, 184, 0.8)' })
    label(ctx, cry > 0 ? `析出晶体 ${cry.toFixed(0)} g` : '尚未饱和，没有晶体析出', w / 2, h - 24, {
      align: 'center',
      size: 12,
      color: cry > 0 ? '#f8fafc' : 'rgba(148, 163, 184, 0.8)',
    })
  })

  return (
    <DemoShell
      wrapRef={wrapRef}
      canvasRef={canvasRef}
      controls={
        <>
          <Range label="溶液温度" value={temp} unit=" ℃" min={10} max={80} step={1} onChange={setTemp} />
          <Range label="水的质量" value={water} unit=" g" min={50} max={150} step={5} onChange={setWater} />
          <Range label="加入溶质" value={solute} unit=" g" min={10} max={140} step={5} onChange={setSolute} />
        </>
      }
      readouts={[
        { label: '该温度溶解度', value: `${solubility.toFixed(1)} g` },
        { label: '已溶解', value: `${dissolved.toFixed(0)} g` },
        { label: '析出晶体', value: `${crystals.toFixed(0)} g` },
        { label: '饱和度', value: `${saturation.toFixed(0)}%` },
      ]}
      note="大多数固体的溶解度随温度升高而增大。把饱和溶液降温，溶解能力下降，多余溶质就会以晶体形式析出，这就是降温结晶；蒸发溶剂也能让溶液达到饱和并析出晶体。"
    />
  )
}

/* 5. 心脏泵血 */
export function HeartDemo() {
  const [rate, setRate] = useState(72)
  const [volume, setVolume] = useState(70)
  const [resistance, setResistance] = useState(1)
  const data = useRef({ rate, volume, resistance })
  useEffect(() => {
    data.current = { rate, volume, resistance }
  }, [rate, volume, resistance])

  const output = (rate * volume) / 1000
  const systolic = 90 + (output - 5) * 6 + (resistance - 1) * 16
  const diastolic = 58 + (output - 5) * 4 + (resistance - 1) * 10

  const { wrapRef, canvasRef } = useCanvas(440, ({ ctx, w, h, t }) => {
    background(ctx, w, h)
    const d = data.current
    const co = (d.rate * d.volume) / 1000
    const period = 60 / d.rate
    const phase = (t % period) / period
    const pulse = 1 + 0.1 * Math.exp(-((phase - 0.08) ** 2) / 0.003)

    const cx = w * 0.5
    const cy = h * 0.48
    const heartW = 78 * pulse
    const heartH = 92 * pulse

    // 循环路径
    ctx.strokeStyle = 'rgba(248, 113, 113, 0.18)'
    ctx.lineWidth = 22
    ctx.beginPath()
    ctx.ellipse(cx, cy, w * 0.32, h * 0.33, 0, 0, Math.PI * 2)
    ctx.stroke()
    ctx.strokeStyle = 'rgba(56, 189, 248, 0.14)'
    ctx.lineWidth = 14
    ctx.beginPath()
    ctx.ellipse(cx, cy, w * 0.23, h * 0.24, 0, 0, Math.PI * 2)
    ctx.stroke()

    // 血细胞
    const dots = 26
    for (let i = 0; i < dots; i++) {
      const ang = (i / dots) * Math.PI * 2 + t * (0.35 + co * 0.09)
      const rx = w * 0.32
      const ry = h * 0.33
      const x = cx + Math.cos(ang) * rx
      const y = cy + Math.sin(ang) * ry
      ctx.fillStyle = i % 3 === 0 ? 'rgba(56, 189, 248, 0.85)' : 'rgba(248, 113, 113, 0.85)'
      ctx.beginPath()
      ctx.ellipse(x, y, 4, 2.4, ang, 0, Math.PI * 2)
      ctx.fill()
    }

    // 心脏
    const grd = ctx.createRadialGradient(cx - 18, cy - 22, 8, cx, cy, heartW)
    grd.addColorStop(0, 'rgba(248, 113, 113, 0.95)')
    grd.addColorStop(1, 'rgba(185, 28, 28, 0.9)')
    ctx.fillStyle = grd
    ctx.beginPath()
    ctx.moveTo(cx, cy + heartH * 0.45)
    ctx.bezierCurveTo(cx - heartW, cy + heartH * 0.1, cx - heartW * 0.85, cy - heartH * 0.55, cx, cy - heartH * 0.18)
    ctx.bezierCurveTo(cx + heartW * 0.85, cy - heartH * 0.55, cx + heartW, cy + heartH * 0.1, cx, cy + heartH * 0.45)
    ctx.closePath()
    ctx.fill()
    ctx.strokeStyle = 'rgba(254, 226, 226, 0.8)'
    ctx.lineWidth = 2
    ctx.stroke()

    // 心搏标记
    const beat = phase < 0.12 ? '收缩期' : phase < 0.42 ? '射血' : '舒张期'
    label(ctx, `心率 ${d.rate} 次/分`, 18, 28, { size: 13 })
    label(ctx, `每搏输出量 ${d.volume} mL`, 18, 50, { size: 11, color: 'rgba(148, 163, 184, 0.85)' })
    label(ctx, `${beat}`, w - 18, 28, { align: 'right', size: 13, color: '#f87171' })
    label(ctx, `心输出量 ${co.toFixed(1)} L/min`, w - 18, 52, {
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
          <Range label="心率" value={rate} unit=" 次/分" min={45} max={150} step={1} onChange={setRate} />
          <Range label="每搏输出量" value={volume} unit=" mL" min={40} max={110} step={5} onChange={setVolume} />
          <Range label="外周阻力" value={resistance} display={`${resistance.toFixed(1)} 倍`} min={0.5} max={2} step={0.1} onChange={setResistance} />
        </>
      }
      readouts={[
        { label: '心输出量', value: `${output.toFixed(1)} L/min` },
        { label: '估算收缩压', value: `${Math.round(systolic)} mmHg` },
        { label: '估算舒张压', value: `${Math.round(diastolic)} mmHg` },
        { label: '每分搏动', value: `${rate} 次` },
      ]}
      note="心输出量 = 心率 × 每搏输出量。运动时心率加快、每搏输出量增大，心输出量随之提高；外周阻力增大时，动脉血压会升高。数值为教学估算，不是临床测量结果。"
    />
  )
}

/* 6. 蒸腾作用 */
export function TranspirationDemo() {
  const [light, setLight] = useState(60)
  const [humidity, setHumidity] = useState(50)
  const [wind, setWind] = useState(2)
  const data = useRef({ light, humidity, wind })
  useEffect(() => {
    data.current = { light, humidity, wind }
  }, [light, humidity, wind])

  const rate = (light / 100) * (1 - humidity / 130) * (0.55 + wind * 0.22)

  const { wrapRef, canvasRef } = useCanvas(440, ({ ctx, w, h, t }) => {
    background(ctx, w, h)
    const d = data.current
    const r = (d.light / 100) * (1 - d.humidity / 130) * (0.55 + d.wind * 0.22)
    const cx = w * 0.5

    // 花盆
    const potY = h - 76
    ctx.fillStyle = 'rgba(180, 83, 9, 0.75)'
    ctx.beginPath()
    ctx.moveTo(cx - 52, potY)
    ctx.lineTo(cx + 52, potY)
    ctx.lineTo(cx + 38, potY + 52)
    ctx.lineTo(cx - 38, potY + 52)
    ctx.closePath()
    ctx.fill()

    // 茎
    const stemTop = 92
    ctx.strokeStyle = 'rgba(74, 222, 128, 0.85)'
    ctx.lineWidth = 7
    ctx.beginPath()
    ctx.moveTo(cx, potY)
    ctx.lineTo(cx, stemTop)
    ctx.stroke()

    // 叶片
    const leaves = [
      { x: cx - 58, y: 150, r: -0.55 },
      { x: cx + 58, y: 185, r: 0.55 },
      { x: cx - 50, y: 235, r: -0.35 },
      { x: cx + 50, y: 270, r: 0.35 },
    ]
    for (const leaf of leaves) {
      ctx.save()
      ctx.translate(leaf.x, leaf.y)
      ctx.rotate(leaf.r)
      ctx.fillStyle = 'rgba(34, 197, 94, 0.7)'
      ctx.strokeStyle = 'rgba(134, 239, 172, 0.85)'
      ctx.lineWidth = 2
      ctx.beginPath()
      ctx.ellipse(0, 0, 42, 16, 0, 0, Math.PI * 2)
      ctx.fill()
      ctx.stroke()
      ctx.restore()
    }

    // 水柱上升
    for (let i = 0; i < 8; i++) {
      const yy = potY - ((t * 55 * r + i * 38) % (potY - stemTop))
      ctx.fillStyle = `rgba(56, 189, 248, ${0.35 + r * 0.35})`
      ctx.beginPath()
      ctx.arc(cx + Math.sin(yy * 0.12) * 2, yy, 2.6, 0, Math.PI * 2)
      ctx.fill()
    }

    // 水蒸气
    const vapors = Math.round(4 + r * 18)
    for (let i = 0; i < vapors; i++) {
      const base = leaves[i % leaves.length]
      const ang = -1.2 + (i % 3) * 0.6
      const dist = 18 + ((t * 26 * (0.5 + d.wind * 0.2) + i * 29) % 70)
      const x = base.x + Math.cos(ang) * dist + d.wind * 5
      const y = base.y + Math.sin(ang) * dist - dist * 0.35
      ctx.fillStyle = `rgba(186, 230, 253, ${clamp(0.5 - dist / 180, 0.08, 0.45)})`
      ctx.beginPath()
      ctx.arc(x, y, 4 + (i % 3), 0, Math.PI * 2)
      ctx.fill()
    }

    // 气孔示意
    const stomaX = cx - 58
    const stomaY = 150
    const openness = clamp(r, 0.08, 1)
    ctx.strokeStyle = 'rgba(226, 232, 240, 0.7)'
    ctx.lineWidth = 2
    ctx.beginPath()
    ctx.ellipse(stomaX, stomaY, 9, 4 + openness * 5, -0.55, 0, Math.PI * 2)
    ctx.stroke()

    label(ctx, `蒸腾速率 ${(r * 100).toFixed(0)}%`, 18, 28, { size: 13 })
    label(ctx, `光照 ${d.light}% · 湿度 ${d.humidity}% · 风速 ${d.wind.toFixed(0)} m/s`, 18, 50, {
      size: 10,
      color: 'rgba(148, 163, 184, 0.85)',
    })
    label(ctx, `气孔${openness > 0.55 ? '张开' : openness > 0.25 ? '半开' : '接近关闭'}`, w - 18, 28, {
      align: 'right',
      size: 12,
      color: openness > 0.4 ? '#4ade80' : 'rgba(148, 163, 184, 0.8)',
    })
  })

  return (
    <DemoShell
      wrapRef={wrapRef}
      canvasRef={canvasRef}
      controls={
        <>
          <Range label="光照强度" value={light} unit="%" min={0} max={100} step={5} onChange={setLight} />
          <Range label="空气湿度" value={humidity} unit="%" min={10} max={90} step={5} onChange={setHumidity} />
          <Range label="风速" value={wind} unit=" m/s" min={0} max={6} step={1} onChange={setWind} />
        </>
      }
      readouts={[
        { label: '蒸腾速率', value: `${(rate * 100).toFixed(0)}%` },
        { label: '估算日失水', value: `${(rate * 1.8).toFixed(1)} L` },
        { label: '气孔状态', value: rate > 0.55 ? '张开' : rate > 0.25 ? '半开' : '接近关闭' },
        { label: '蒸腾拉力', value: rate > 0.6 ? '强' : rate > 0.3 ? '中' : '弱' },
      ]}
      note="气孔是水分散失的门户。光照增强使气孔张开，蒸腾加快；空气越干燥、风越大，叶片周围水汽越容易被带走，蒸腾也越快。蒸腾产生的拉力还能帮助水分从根部上升到叶片。"
    />
  )
}

/* 7. 望远镜 */
export function TelescopeDemo() {
  const [objective, setObjective] = useState(60)
  const [eyepiece, setEyepiece] = useState(6)
  const [aperture, setAperture] = useState(60)
  const data = useRef({ objective, eyepiece, aperture })
  useEffect(() => {
    data.current = { objective, eyepiece, aperture }
  }, [objective, eyepiece, aperture])

  const magnification = objective / eyepiece
  const tube = objective + eyepiece
  const exitPupil = aperture / magnification

  const { wrapRef, canvasRef } = useCanvas(430, ({ ctx, w, h, t }) => {
    background(ctx, w, h)
    const d = data.current
    const mag = d.objective / d.eyepiece
    const axis = h * 0.54
    const sx = 42
    const objX = Math.min(w * 0.58, 250)
    const eyeX = Math.min(w - 52, objX + Math.min(190, (d.objective + d.eyepiece) * 1.45))
    const rayTop = axis - 56
    const rayBot = axis + 56

    // 光轴
    ctx.setLineDash([5, 6])
    ctx.strokeStyle = 'rgba(148, 163, 184, 0.4)'
    ctx.lineWidth = 1
    ctx.beginPath()
    ctx.moveTo(sx - 16, axis)
    ctx.lineTo(w - 22, axis)
    ctx.stroke()
    ctx.setLineDash([])

    // 远处星光
    for (let i = 0; i < 14; i++) {
      const x = sx - 10 + ((i * 19) % 34)
      const y = 60 + ((i * 47) % (h - 140))
      ctx.fillStyle = `rgba(226, 232, 240, ${0.25 + 0.25 * Math.sin(t * 2 + i)})`
      ctx.beginPath()
      ctx.arc(x, y, 1.4, 0, Math.PI * 2)
      ctx.fill()
    }

    // 物镜
    ctx.strokeStyle = 'rgba(125, 211, 252, 0.95)'
    ctx.lineWidth = 5
    ctx.beginPath()
    ctx.moveTo(objX, axis - 78)
    ctx.lineTo(objX, axis + 78)
    ctx.stroke()
    label(ctx, `物镜 f₁=${d.objective}cm`, objX - 6, axis - 90, { size: 11, color: '#7dd3fc', align: 'center' })

    // 目镜
    ctx.strokeStyle = 'rgba(251, 191, 36, 0.95)'
    ctx.lineWidth = 5
    ctx.beginPath()
    ctx.moveTo(eyeX, axis - 46)
    ctx.lineTo(eyeX, axis + 46)
    ctx.stroke()
    label(ctx, `目镜 f₂=${d.eyepiece}cm`, eyeX + 4, axis - 58, { size: 11, color: '#fbbf24', align: 'center' })

    // 平行光入射
    arrow(ctx, sx, rayTop, objX, rayTop, 'rgba(226, 232, 240, 0.65)', 1.5)
    arrow(ctx, sx, rayBot, objX, rayBot, 'rgba(226, 232, 240, 0.65)', 1.5)
    label(ctx, '来自远处物体的平行光', sx + 2, rayTop - 10, { size: 10, color: 'rgba(226, 232, 240, 0.65)' })

    // 物镜会聚到焦平面
    const focusX = objX + Math.min(90, d.objective * 1.2)
    ctx.strokeStyle = 'rgba(56, 189, 248, 0.65)'
    ctx.lineWidth = 1.6
    ctx.beginPath()
    ctx.moveTo(objX, rayTop)
    ctx.lineTo(focusX, axis)
    ctx.moveTo(objX, rayBot)
    ctx.lineTo(focusX, axis)
    ctx.stroke()

    // 中间像
    const imageH = 18
    ctx.strokeStyle = 'rgba(248, 113, 113, 0.95)'
    ctx.lineWidth = 3
    ctx.beginPath()
    ctx.moveTo(focusX, axis)
    ctx.lineTo(focusX, axis - imageH)
    ctx.stroke()
    ctx.fillStyle = 'rgba(248, 113, 113, 0.95)'
    ctx.beginPath()
    ctx.moveTo(focusX, axis - imageH - 4)
    ctx.lineTo(focusX - 5, axis - imageH + 2)
    ctx.lineTo(focusX + 5, axis - imageH + 2)
    ctx.closePath()
    ctx.fill()
    label(ctx, '中间像', focusX, axis + 18, { size: 10, color: '#f87171', align: 'center' })

    // 目镜出射平行光
    arrow(ctx, eyeX, axis, w - 24, axis - 30, 'rgba(74, 222, 128, 0.9)', 2)
    arrow(ctx, eyeX, axis, w - 24, axis + 30, 'rgba(74, 222, 128, 0.9)', 2)
    label(ctx, '眼睛看到放大的虚像', w - 24, axis - 44, {
      align: 'right',
      size: 10,
      color: '#4ade80',
    })

    label(ctx, `放大倍数 ${mag.toFixed(0)}×`, 18, 28, { size: 13 })
    label(ctx, `镜筒长约 ${(d.objective + d.eyepiece).toFixed(0)} cm`, 18, 50, {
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
          <Range label="物镜焦距 f₁" value={objective} unit=" cm" min={30} max={90} step={5} onChange={setObjective} />
          <Range label="目镜焦距 f₂" value={eyepiece} unit=" cm" min={2} max={12} step={1} onChange={setEyepiece} />
          <Range label="物镜口径" value={aperture} unit=" mm" min={30} max={100} step={5} onChange={setAperture} />
        </>
      }
      readouts={[
        { label: '放大倍数', value: `${magnification.toFixed(1)}×` },
        { label: '镜筒长度', value: `${tube} cm` },
        { label: '出射光瞳', value: `${exitPupil.toFixed(1)} mm` },
        { label: '聚光能力', value: `${(aperture ** 2 / 900).toFixed(1)} 倍` },
      ]}
      note="开普勒望远镜用物镜把远处物体的平行光会聚成中间像，再用目镜把中间像放大成虚像。放大倍数约等于物镜焦距除以目镜焦距：物镜焦距越长、目镜焦距越短，倍数越高。"
    />
  )
}

/* 8. 眼睛与视力矫正 */
export function EyeCorrectionDemo() {
  const [condition, setCondition] = useState('myopia')
  const [corrected, setCorrected] = useState(false)
  const data = useRef({ condition, corrected })
  useEffect(() => {
    data.current = { condition, corrected }
  }, [condition, corrected])

  const power = condition === 'myopia' ? '-3.00 D' : condition === 'hyperopia' ? '+2.50 D' : '无需矫正'

  const { wrapRef, canvasRef } = useCanvas(430, ({ ctx, w, h, t }) => {
    background(ctx, w, h)
    const d = data.current
    const cx = w * 0.56
    const cy = h * 0.52
    const R = Math.min(118, h * 0.3)
    const retinaX = cx + R - 6
    const offset = d.corrected ? 0 : d.condition === 'myopia' ? -26 : d.condition === 'hyperopia' ? 26 : 0
    const focusX = retinaX + offset

    // 眼球
    ctx.fillStyle = 'rgba(226, 232, 240, 0.08)'
    ctx.strokeStyle = 'rgba(148, 163, 184, 0.8)'
    ctx.lineWidth = 3
    ctx.beginPath()
    ctx.arc(cx, cy, R, 0, Math.PI * 2)
    ctx.fill()
    ctx.stroke()

    // 视网膜
    ctx.strokeStyle = 'rgba(248, 113, 113, 0.9)'
    ctx.lineWidth = 9
    ctx.beginPath()
    ctx.arc(cx, cy, R - 5, -0.62, 0.62)
    ctx.stroke()
    label(ctx, '视网膜', retinaX + 14, cy - 56, { size: 10, color: '#f87171' })

    // 晶状体
    const lensX = cx - R + 24
    ctx.fillStyle = 'rgba(125, 211, 252, 0.28)'
    ctx.strokeStyle = 'rgba(125, 211, 252, 0.9)'
    ctx.lineWidth = 2
    ctx.beginPath()
    ctx.ellipse(lensX, cy, 16, 44, 0, 0, Math.PI * 2)
    ctx.fill()
    ctx.stroke()

    // 矫正镜片
    if (d.corrected && d.condition !== 'normal') {
      const gx = lensX - 72
      ctx.strokeStyle = 'rgba(251, 191, 36, 0.9)'
      ctx.lineWidth = 2
      for (let i = 0; i < 4; i++) {
        ctx.beginPath()
        ctx.arc(gx, cy, 38 + i * 3, -0.6, 0.6)
        ctx.stroke()
      }
      label(ctx, d.condition === 'myopia' ? '凹透镜' : '凸透镜', gx, cy - 54, {
        size: 10,
        color: '#fbbf24',
        align: 'center',
      })
    }

    // 入射光线
    const srcX = Math.max(18, lensX - 180)
    const srcY = cy - 40
    const srcY2 = cy + 40
    ctx.strokeStyle = 'rgba(226, 232, 240, 0.5)'
    ctx.lineWidth = 1.4
    ctx.beginPath()
    ctx.moveTo(srcX, srcY)
    ctx.lineTo(lensX, cy - 30)
    ctx.lineTo(focusX, cy)
    ctx.moveTo(srcX, srcY2)
    ctx.lineTo(lensX, cy + 30)
    ctx.lineTo(focusX, cy)
    ctx.stroke()
    label(ctx, '远处物体', srcX, cy + 76, { size: 10, color: 'rgba(226, 232, 240, 0.7)' })

    // 焦点与视网膜光斑
    ctx.fillStyle = offset === 0 ? 'rgba(74, 222, 128, 0.95)' : 'rgba(248, 113, 113, 0.95)'
    ctx.beginPath()
    ctx.arc(focusX, cy, 5, 0, Math.PI * 2)
    ctx.fill()
    if (offset !== 0) {
      ctx.strokeStyle = 'rgba(248, 113, 113, 0.6)'
      ctx.lineWidth = 2
      ctx.beginPath()
      ctx.arc(retinaX, cy, 13, -1.1, 1.1)
      ctx.stroke()
      label(ctx, '模糊光斑', retinaX + 18, cy + 42, { size: 10, color: '#f87171' })
    } else {
      label(ctx, '清晰成像', retinaX + 18, cy + 42, { size: 10, color: '#4ade80' })
    }

    label(ctx, d.condition === 'myopia' ? '近视眼' : d.condition === 'hyperopia' ? '远视眼' : '正常眼', 18, 28, {
      size: 13,
    })
    label(ctx, d.corrected ? '已佩戴矫正镜片' : '未佩戴矫正镜片', 18, 50, {
      size: 11,
      color: d.corrected ? '#4ade80' : 'rgba(148, 163, 184, 0.85)',
    })
    label(ctx, `像成在视网膜${offset < 0 ? '前' : offset > 0 ? '后' : '上'}`, w - 18, 28, {
      align: 'right',
      size: 12,
      color: offset === 0 ? '#4ade80' : '#f87171',
    })
  })

  return (
    <DemoShell
      wrapRef={wrapRef}
      canvasRef={canvasRef}
      controls={
        <>
          <Choice
            label="眼睛状态"
            value={condition}
            onChange={(v) => {
              setCondition(v)
              setCorrected(false)
            }}
            options={[
              { value: 'normal', label: '正常' },
              { value: 'myopia', label: '近视' },
              { value: 'hyperopia', label: '远视' },
            ]}
          />
          <Choice
            label="矫正镜片"
            value={corrected ? 'on' : 'off'}
            onChange={(v) => setCorrected(v === 'on')}
            options={[
              { value: 'off', label: '不戴' },
              { value: 'on', label: '戴上' },
            ]}
          />
        </>
      }
      readouts={[
        { label: '视力状态', value: condition === 'myopia' ? '近视' : condition === 'hyperopia' ? '远视' : '正常' },
        { label: '所需镜片', value: power },
        { label: '矫正后', value: corrected || condition === 'normal' ? '清晰' : '模糊' },
        { label: '像的位置', value: condition === 'myopia' ? '视网膜前' : condition === 'hyperopia' ? '视网膜后' : '视网膜上' },
      ]}
      note="近视眼的晶状体折光能力太强，远处物体的像落在视网膜前，需要凹透镜先让光线发散；远视眼相反，像落在视网膜后，需要凸透镜帮助会聚。戴镜后像重新落在视网膜上，视觉就清晰了。"
    />
  )
}

/* 9. 一次函数实验室 */
export function LinearFunctionDemo() {
  const [k, setK] = useState(1)
  const [b, setB] = useState(1)
  const data = useRef({ k, b })
  useEffect(() => {
    data.current = { k, b }
  }, [k, b])

  const xIntercept = Math.abs(k) < 0.001 ? null : -b / k

  const { wrapRef, canvasRef } = useCanvas(430, ({ ctx, w, h, t }) => {
    background(ctx, w, h)
    const d = data.current
    const cx = w / 2
    const cy = h / 2
    const sx = Math.min((w - 70) / 12, 46)
    const sy = Math.min((h - 54) / 16, 26)

    // 网格
    ctx.strokeStyle = 'rgba(148, 163, 184, 0.16)'
    ctx.lineWidth = 1
    for (let i = -6; i <= 6; i++) {
      const x = cx + i * sx
      ctx.beginPath()
      ctx.moveTo(x, 24)
      ctx.lineTo(x, h - 18)
      ctx.stroke()
    }
    for (let i = -8; i <= 8; i++) {
      const y = cy + i * sy
      ctx.beginPath()
      ctx.moveTo(30, y)
      ctx.lineTo(w - 18, y)
      ctx.stroke()
    }

    // 坐标轴
    ctx.strokeStyle = 'rgba(226, 232, 240, 0.65)'
    ctx.lineWidth = 2
    ctx.beginPath()
    ctx.moveTo(30, cy)
    ctx.lineTo(w - 18, cy)
    ctx.moveTo(cx, 24)
    ctx.lineTo(cx, h - 18)
    ctx.stroke()
    label(ctx, 'x', w - 20, cy - 8, { size: 12 })
    label(ctx, 'y', cx + 8, 30, { size: 12 })

    // 直线
    const xMin = (30 - cx) / sx
    const xMax = (w - 18 - cx) / sx
    const y1 = d.k * xMin + d.b
    const y2 = d.k * xMax + d.b
    ctx.strokeStyle = 'rgba(251, 191, 36, 0.95)'
    ctx.lineWidth = 3
    ctx.beginPath()
    ctx.moveTo(30, cy - y1 * sy)
    ctx.lineTo(w - 18, cy - y2 * sy)
    ctx.stroke()

    // 截距
    if (Math.abs(d.k) > 0.001) {
      const xi = -d.b / d.k
      if (xi >= xMin && xi <= xMax) {
        ctx.fillStyle = '#38bdf8'
        ctx.beginPath()
        ctx.arc(cx + xi * sx, cy, 5, 0, Math.PI * 2)
        ctx.fill()
        label(ctx, `(${xi.toFixed(1)}, 0)`, cx + xi * sx, cy + 20, { size: 10, color: '#38bdf8', align: 'center' })
      }
    }
    ctx.fillStyle = '#f87171'
    ctx.beginPath()
    ctx.arc(cx, cy - d.b * sy, 5, 0, Math.PI * 2)
    ctx.fill()
    label(ctx, `(0, ${d.b.toFixed(1)})`, cx + 10, cy - d.b * sy - 8, { size: 10, color: '#f87171' })

    // 动点
    const px = 2
    const py = d.k * px + d.b
    const dotX = cx + px * sx
    const dotY = cy - py * sy
    ctx.fillStyle = 'rgba(74, 222, 128, 0.95)'
    ctx.beginPath()
    ctx.arc(dotX, dotY, 5 + Math.sin(t * 2) * 1.2, 0, Math.PI * 2)
    ctx.fill()
    label(ctx, `(${px}, ${py.toFixed(1)})`, dotX + 8, dotY - 8, { size: 10, color: '#4ade80' })

    // 斜率三角形
    ctx.setLineDash([4, 5])
    ctx.strokeStyle = 'rgba(148, 163, 184, 0.55)'
    ctx.beginPath()
    ctx.moveTo(cx, cy - d.b * sy)
    ctx.lineTo(cx + sx, cy - d.b * sy)
    ctx.lineTo(cx + sx, cy - (d.k + d.b) * sy)
    ctx.stroke()
    ctx.setLineDash([])
    label(ctx, '1', cx + sx / 2, cy - d.b * sy + 16, { size: 9, align: 'center', color: 'rgba(148, 163, 184, 0.8)' })
    label(ctx, `${d.k.toFixed(1)}`, cx + sx + 8, cy - (d.k / 2 + d.b) * sy, {
      size: 9,
      color: 'rgba(148, 163, 184, 0.8)',
    })

    label(ctx, `y = ${d.k.toFixed(1)}x ${d.b >= 0 ? '+' : '−'} ${Math.abs(d.b).toFixed(1)}`, 18, 28, {
      size: 14,
      color: '#fbbf24',
    })
    label(ctx, d.k > 0 ? 'k > 0，直线从左下向右上' : d.k < 0 ? 'k < 0，直线从左上向右下' : 'k = 0，直线水平', w - 18, 28, {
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
          <Range label="斜率 k" value={k} display={k.toFixed(1)} min={-3} max={3} step={0.1} onChange={setK} />
          <Range label="截距 b" value={b} display={b.toFixed(1)} min={-6} max={6} step={0.5} onChange={setB} />
        </>
      }
      readouts={[
        { label: '函数解析式', value: `y = ${k.toFixed(1)}x ${b >= 0 ? '+' : '−'} ${Math.abs(b).toFixed(1)}` },
        { label: '斜率 k', value: k.toFixed(1) },
        { label: '与 y 轴交点', value: `(0, ${b.toFixed(1)})` },
        { label: '与 x 轴交点', value: xIntercept == null ? '无（k=0）' : `(${xIntercept.toFixed(2)}, 0)` },
      ]}
      note="一次函数 y = kx + b 的图像是一条直线。k 决定倾斜方向和陡峭程度：k > 0 时上升，k < 0 时下降，|k| 越大越陡；b 是直线与 y 轴交点的纵坐标。"
    />
  )
}

/* 10. 概率模拟 */
export function ProbabilityDemo() {
  const [bias, setBias] = useState(0.5)
  const [heads, setHeads] = useState(0)
  const [tails, setTails] = useState(0)
  const [history, setHistory] = useState([])
  const data = useRef({ bias, heads, tails, history })
  useEffect(() => {
    data.current = { bias, heads, tails, history }
  }, [bias, heads, tails, history])

  useEffect(() => {
    setHeads(0)
    setTails(0)
    setHistory([])
  }, [bias])

  function flip(n) {
    let h = 0
    for (let i = 0; i < n; i++) {
      if (Math.random() < bias) h += 1
    }
    setHeads((prev) => {
      const next = prev + h
      setTails((prevTails) => {
        const nextTails = prevTails + (n - h)
        const total = next + nextTails
        setHistory((prevHistory) => [...prevHistory.slice(-199), next / Math.max(1, total)])
        return nextTails
      })
      return next
    })
  }

  const total = heads + tails
  const freq = total ? heads / total : 0

  const { wrapRef, canvasRef } = useCanvas(430, ({ ctx, w, h, t }) => {
    background(ctx, w, h)
    const d = data.current
    const tot = d.heads + d.tails
    const f = tot ? d.heads / tot : 0

    // 硬币
    const cx = 92
    const cy = 116
    ctx.fillStyle = 'rgba(251, 191, 36, 0.18)'
    ctx.strokeStyle = 'rgba(251, 191, 36, 0.9)'
    ctx.lineWidth = 3
    ctx.beginPath()
    ctx.arc(cx, cy, 46, 0, Math.PI * 2)
    ctx.fill()
    ctx.stroke()
    ctx.fillStyle = 'rgba(251, 191, 36, 0.92)'
    ctx.font = '700 26px "Segoe UI", sans-serif'
    ctx.textAlign = 'center'
    ctx.textBaseline = 'middle'
    ctx.fillText(f >= 0.5 ? '正' : '反', cx, cy + 1)
    ctx.textAlign = 'left'
    ctx.textBaseline = 'alphabetic'
    label(ctx, `正面概率 ${(d.bias * 100).toFixed(0)}%`, cx, cy + 68, { size: 11, align: 'center' })

    // 频率条
    const bx = 200
    const by = 64
    const bw = Math.max(120, w - bx - 46)
    const rows = [
      { name: '正面', n: d.heads, color: 'rgba(251, 191, 36, 0.9)' },
      { name: '反面', n: d.tails, color: 'rgba(56, 189, 248, 0.9)' },
    ]
    const maxN = Math.max(1, d.heads, d.tails)
    rows.forEach((row, i) => {
      const yy = by + i * 58
      ctx.fillStyle = 'rgba(15, 23, 42, 0.7)'
      ctx.fillRect(bx, yy, bw, 20)
      ctx.fillStyle = row.color
      ctx.fillRect(bx, yy, (bw * row.n) / maxN, 20)
      label(ctx, `${row.name} ${row.n} 次`, bx, yy - 7, { size: 11 })
      label(ctx, `${tot ? ((row.n / tot) * 100).toFixed(1) : '0.0'}%`, bx + bw, yy - 7, {
        align: 'right',
        size: 10,
        color: 'rgba(148, 163, 184, 0.85)',
      })
    })

    // 收敛曲线
    const gx = 34
    const gy = 210
    const gw = w - 68
    const gh = h - 272
    ctx.strokeStyle = 'rgba(148, 163, 184, 0.22)'
    ctx.lineWidth = 1
    ctx.beginPath()
    ctx.moveTo(gx, gy + gh)
    ctx.lineTo(gx + gw, gy + gh)
    ctx.moveTo(gx, gy)
    ctx.lineTo(gx, gy + gh)
    ctx.stroke()
    ctx.setLineDash([4, 5])
    ctx.strokeStyle = 'rgba(74, 222, 128, 0.65)'
    ctx.beginPath()
    ctx.moveTo(gx, gy + gh * (1 - d.bias))
    ctx.lineTo(gx + gw, gy + gh * (1 - d.bias))
    ctx.stroke()
    ctx.setLineDash([])
    label(ctx, '理论概率', gx + 6, gy + gh * (1 - d.bias) - 5, { size: 9, color: '#4ade80' })

    if (d.history.length > 1) {
      ctx.strokeStyle = 'rgba(251, 191, 36, 0.95)'
      ctx.lineWidth = 2
      ctx.beginPath()
      d.history.forEach((v, i) => {
        const x = gx + (i / Math.max(1, d.history.length - 1)) * gw
        const y = gy + gh * (1 - v)
        if (i === 0) ctx.moveTo(x, y)
        else ctx.lineTo(x, y)
      })
      ctx.stroke()
    }
    label(ctx, '正面频率随试验次数的变化', gx, gy - 10, { size: 10, color: 'rgba(148, 163, 184, 0.8)' })
    label(ctx, `共 ${tot} 次 · 正面频率 ${(f * 100).toFixed(1)}%`, gx, gy + gh + 18, { size: 11 })
  })

  return (
    <DemoShell
      wrapRef={wrapRef}
      canvasRef={canvasRef}
      controls={
        <>
          <Range label="正面概率" value={bias} display={`${(bias * 100).toFixed(0)}%`} min={0.1} max={0.9} step={0.05} onChange={setBias} />
          <div className="control control-actions">
            <button className="btn primary small" onClick={() => flip(10)}>
              投 10 次
            </button>
            <button className="btn ghost small" onClick={() => flip(100)}>
              投 100 次
            </button>
            <button className="btn ghost small" onClick={() => flip(1000)}>
              投 1000 次
            </button>
            <button
              className="btn ghost small"
              onClick={() => {
                setHeads(0)
                setTails(0)
                setHistory([])
              }}
            >
              重置
            </button>
          </div>
        </>
      }
      readouts={[
        { label: '总试验次数', value: `${total} 次` },
        { label: '正面次数', value: `${heads} 次` },
        { label: '正面频率', value: `${(freq * 100).toFixed(1)}%` },
        { label: '与理论偏差', value: `${(Math.abs(freq - bias) * 100).toFixed(1)}%` },
      ]}
      note="大量重复试验中，随机事件发生的频率会稳定在某个常数附近，这个常数就是概率。试验次数越多，频率通常越接近理论概率，但每一次投掷的结果仍然是随机的。"
    />
  )
}