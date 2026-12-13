import { useEffect, useRef, useState } from 'react'
import { background, label, arrow, DemoShell, Range, Choice, clamp, useCanvas, useTicker } from './shared.jsx'

/* 通用：折线路径取点 */
function polylineInfo(pts) {
  const lens = []
  let total = 0
  for (let i = 1; i < pts.length; i++) {
    const l = Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1])
    lens.push(l)
    total += l
  }
  return { lens, total }
}

function pointOn(pts, info, s) {
  let d = clamp(s, 0, 1) * info.total
  for (let i = 0; i < info.lens.length; i++) {
    if (d <= info.lens[i] || i === info.lens.length - 1) {
      const f = info.lens[i] > 0 ? clamp(d / info.lens[i], 0, 1) : 0
      return [pts[i][0] + (pts[i + 1][0] - pts[i][0]) * f, pts[i][1] + (pts[i + 1][1] - pts[i][1]) * f]
    }
    d -= info.lens[i]
  }
  return pts[pts.length - 1]
}

/* 1. 消化与吸收 */
export function DigestionDemo() {
  const [food, setFood] = useState(320)
  const [enzyme, setEnzyme] = useState(65)
  const [motility, setMotility] = useState(55)
  const [running, setRunning] = useState(true)
  const state = useRef({ food, enzyme, motility, running })
  const progress = useRef(0)

  useEffect(() => {
    state.current = { food, enzyme, motility, running }
  }, [food, enzyme, motility, running])
  useTicker(running, 250)

  const rate = 0.006 + (enzyme / 100) * 0.018 + (motility / 100) * 0.01
  const absorbed = food * progress.current
  const absorbRate = food * rate * 0.32

  const { wrapRef, canvasRef } = useCanvas(440, ({ ctx, w, h, dt }) => {
    background(ctx, w, h)
    const d = state.current
    const r = 0.006 + (d.enzyme / 100) * 0.018 + (d.motility / 100) * 0.01
    if (d.running && progress.current < 1) progress.current = clamp(progress.current + dt * r, 0, 1)
    const p = progress.current

    const pts = [
      [0.14, 0.12], [0.14, 0.25], [0.19, 0.31], [0.27, 0.37], [0.22, 0.45],
      [0.29, 0.53], [0.37, 0.45], [0.45, 0.53], [0.53, 0.45], [0.61, 0.53],
      [0.69, 0.45], [0.77, 0.53], [0.83, 0.46], [0.85, 0.35], [0.80, 0.25],
      [0.69, 0.19], [0.55, 0.19], [0.41, 0.19], [0.28, 0.19], [0.20, 0.24],
    ].map(([x, y]) => [x * w, y * h])
    const info = polylineInfo(pts)
    const trace = () => {
      ctx.beginPath()
      pts.forEach(([x, y], i) => (i === 0 ? ctx.moveTo(x, y) : ctx.lineTo(x, y)))
    }

    ctx.lineJoin = 'round'
    ctx.lineCap = 'round'
    ctx.strokeStyle = 'rgba(251, 146, 60, 0.18)'
    ctx.lineWidth = 32
    trace()
    ctx.stroke()
    ctx.strokeStyle = 'rgba(10, 17, 30, 0.96)'
    ctx.lineWidth = 24
    trace()
    ctx.stroke()
    ctx.strokeStyle = 'rgba(251, 146, 60, 0.55)'
    ctx.lineWidth = 1.6
    trace()
    ctx.stroke()

    // 已吸收的营养颗粒
    if (p > 0.3) {
      for (let i = 0; i < 7; i++) {
        const x = w * 0.56 + ((t * 42 + i * 31) % (w * 0.34))
        const y = h * 0.62 + Math.sin(t * 2 + i) * 10
        ctx.beginPath()
        ctx.arc(x, y, 2.6, 0, Math.PI * 2)
        ctx.fillStyle = `rgba(74, 222, 128, ${0.35 + 0.35 * Math.sin(t * 2 + i)})`
        ctx.fill()
      }
    }

    const [bx, by] = pointOn(pts, info, p)
    const glow = ctx.createRadialGradient(bx, by, 2, bx, by, 20)
    glow.addColorStop(0, 'rgba(251, 191, 36, 0.9)')
    glow.addColorStop(1, 'rgba(251, 191, 36, 0)')
    ctx.fillStyle = glow
    ctx.beginPath()
    ctx.arc(bx, by, 20, 0, Math.PI * 2)
    ctx.fill()
    ctx.beginPath()
    ctx.arc(bx, by, 8, 0, Math.PI * 2)
    ctx.fillStyle = p >= 1 ? '#4ade80' : '#fbbf24'
    ctx.fill()
    label(ctx, p >= 1 ? '已完成消化' : '食物团', bx + 14, by - 10, { size: 10, color: '#fde68a' })

    label(ctx, '口腔', 0.10 * w, 0.08 * h, { size: 10, color: 'rgba(226,232,240,0.75)' })
    label(ctx, '食道', 0.155 * w, 0.20 * h, { size: 10, color: 'rgba(226,232,240,0.75)' })
    label(ctx, '胃', 0.30 * w, 0.35 * h, { size: 11, color: '#fbbf24' })
    label(ctx, '小肠（消化吸收主场所）', 0.40 * w, 0.60 * h, { size: 10, color: '#4ade80' })
    label(ctx, '大肠', 0.62 * w, 0.15 * h, { size: 11, color: 'rgba(251,146,60,0.9)' })

    label(ctx, `食物 ${d.food} g · 酶活性 ${d.enzyme}% · 蠕动 ${d.motility}%`, 18, 28, { size: 12 })
    label(ctx, `消化进度 ${(p * 100).toFixed(0)}%`, w - 18, 28, {
      align: 'right',
      size: 13,
      color: p >= 1 ? '#4ade80' : '#fbbf24',
    })
  })

  return (
    <DemoShell
      wrapRef={wrapRef}
      canvasRef={canvasRef}
      controls={
        <>
          <Range label="食物量" value={food} unit=" g" min={100} max={500} step={20} onChange={setFood} />
          <Range label="消化酶活性" value={enzyme} unit="%" min={0} max={100} step={5} onChange={setEnzyme} />
          <Range label="肠道蠕动" value={motility} unit="%" min={0} max={100} step={5} onChange={setMotility} />
          <div className="control control-actions">
            <button className="btn primary small" onClick={() => setRunning((v) => !v)}>
              {running ? '暂停' : '继续'}
            </button>
            <button className="btn ghost small" onClick={() => { progress.current = 0 }}>
              重新消化
            </button>
          </div>
        </>
      }
      readouts={[
        { label: '消化进度', value: `${(progress.current * 100).toFixed(0)}%`, color: '#fbbf24' },
        { label: '吸收速率', value: `${absorbRate.toFixed(1)} g/min` },
        { label: '已吸收食物', value: `${absorbed.toFixed(0)} g` },
        { label: '未消化食物', value: `${Math.max(0, food - absorbed).toFixed(0)} g` },
      ]}
      note="消化液中的酶把大分子物质分解成小分子，小肠绒毛再把这些小分子吸收进血液。酶活性越高、肠道蠕动越有力，食物团推进和消化吸收就越快。"
    />
  )
}

/* 2. 尿液形成 */
export function KidneyDemo() {
  const [flow, setFlow] = useState(1)
  const [pressure, setPressure] = useState(55)
  const [reabsorption, setReabsorption] = useState(99)
  const state = useRef({ flow, pressure, reabsorption })

  useEffect(() => {
    state.current = { flow, pressure, reabsorption }
  }, [flow, pressure, reabsorption])

  const gfr = flow * 125 * (pressure / 55)
  const reabsorbed = (gfr * reabsorption) / 100
  const urine = gfr - reabsorbed
  const dayUrine = (urine * 1440) / 1000
  const status = urine > 3 ? '尿量偏多' : urine < 0.6 ? '尿量偏少' : '尿量正常'

  const { wrapRef, canvasRef } = useCanvas(440, ({ ctx, w, h, t }) => {
    background(ctx, w, h)
    const d = state.current
    const g = d.flow * 125 * (d.pressure / 55)
    const re = (g * d.reabsorption) / 100
    const u = g - re
    const gx = w * 0.26
    const gy = h * 0.33

    // 肾小球与肾小囊
    ctx.beginPath()
    ctx.arc(gx, gy, 40, 0, Math.PI * 2)
    ctx.fillStyle = 'rgba(56, 189, 248, 0.08)'
    ctx.fill()
    ctx.strokeStyle = 'rgba(125, 211, 252, 0.55)'
    ctx.lineWidth = 3
    ctx.stroke()
    ctx.save()
    ctx.beginPath()
    ctx.arc(gx, gy, 36, Math.PI * 0.35, Math.PI * 1.9)
    ctx.strokeStyle = 'rgba(248, 113, 113, 0.85)'
    ctx.lineWidth = 4
    ctx.stroke()
    ctx.restore()

    // 毛细血管球
    ctx.strokeStyle = 'rgba(248, 113, 113, 0.8)'
    ctx.lineWidth = 2
    for (let i = 0; i < 4; i++) {
      ctx.beginPath()
      ctx.arc(gx, gy, 8 + i * 5, i * 0.8 + t * d.flow * 0.2, i * 0.8 + Math.PI * 1.4)
      ctx.stroke()
    }
    for (let i = 0; i < 8; i++) {
      const a = (i / 8) * Math.PI * 2 + t * 0.25 * d.flow
      ctx.beginPath()
      ctx.arc(gx + Math.cos(a) * 24, gy + Math.sin(a) * 24, 2.4, 0, Math.PI * 2)
      ctx.fillStyle = 'rgba(248, 113, 113, 0.9)'
      ctx.fill()
    }

    // 肾小管
    const pts = [
      [0.32, 0.40], [0.43, 0.46], [0.35, 0.52], [0.45, 0.58], [0.55, 0.50],
      [0.65, 0.57], [0.73, 0.47], [0.81, 0.53], [0.81, 0.68], [0.81, 0.82],
    ].map(([x, y]) => [x * w, y * h])
    const info = polylineInfo(pts)
    const trace = () => {
      ctx.beginPath()
      pts.forEach(([x, y], i) => (i === 0 ? ctx.moveTo(x, y) : ctx.lineTo(x, y)))
    }
    ctx.lineJoin = 'round'
    ctx.lineCap = 'round'
    ctx.strokeStyle = 'rgba(192, 132, 252, 0.2)'
    ctx.lineWidth = 20
    trace()
    ctx.stroke()
    ctx.strokeStyle = 'rgba(10, 17, 30, 0.95)'
    ctx.lineWidth = 13
    trace()
    ctx.stroke()
    ctx.strokeStyle = 'rgba(192, 132, 252, 0.7)'
    ctx.lineWidth = 1.6
    trace()
    ctx.stroke()

    // 液体流动
    for (let i = 0; i < 12; i++) {
      const s = (t * 0.12 * (0.5 + d.flow * 0.6) + i / 12) % 1
      const [x, y] = pointOn(pts, info, s)
      ctx.beginPath()
      ctx.arc(x, y, 3.4, 0, Math.PI * 2)
      ctx.fillStyle = s < 0.78 ? 'rgba(251, 191, 36, 0.9)' : 'rgba(251, 146, 60, 0.95)'
      ctx.fill()
    }

    // 重吸收箭头
    for (let i = 0; i < 3; i++) {
      const [x, y] = pointOn(pts, info, 0.25 + i * 0.18)
      arrow(ctx, x, y - 6, x - 22, y - 30, 'rgba(74, 222, 128, 0.65)', 1.6)
    }
    label(ctx, '重吸收', 0.34 * w, 0.30 * h, { size: 10, color: '#4ade80' })

    // 尿液出口
    const [ux, uy] = pts[pts.length - 1]
    ctx.beginPath()
    ctx.ellipse(ux, h - 42, 8, 12, 0, 0, Math.PI * 2)
    ctx.fillStyle = `rgba(251, 191, 36, ${0.35 + Math.min(0.5, u / 4) * 0.5})`
    ctx.fill()
    label(ctx, '尿液', ux + 14, h - 38, { size: 11, color: '#fbbf24' })

    label(ctx, '肾小球', gx - 34, gy - 50, { size: 11, color: '#f87171' })
    label(ctx, '肾小囊', gx + 30, gy + 52, { size: 10, color: '#7dd3fc' })
    label(ctx, '肾小管', 0.55 * w, 0.62 * h, { size: 11, color: '#c084fc' })
    label(ctx, '集合管', 0.83 * w, 0.72 * h, { size: 10, color: 'rgba(226,232,240,0.8)' })

    label(ctx, `肾血流量 ${d.flow.toFixed(1)} 单位 · 滤过压 ${d.pressure} mmHg`, 18, 28, { size: 12 })
    label(ctx, `尿量 ${(u * 1440 / 1000).toFixed(1)} L/天`, w - 18, 28, {
      align: 'right',
      size: 13,
      color: u > 3 ? '#f87171' : u < 0.6 ? '#38bdf8' : '#4ade80',
    })
  })

  return (
    <DemoShell
      wrapRef={wrapRef}
      canvasRef={canvasRef}
      controls={
        <>
          <Range label="肾血流量" value={flow} display={`${flow.toFixed(1)} 单位`} min={0.5} max={1.5} step={0.1} onChange={setFlow} />
          <Range label="肾小球滤过压" value={pressure} unit=" mmHg" min={30} max={80} step={1} onChange={setPressure} />
          <Range label="肾小管重吸收率" value={reabsorption} unit="%" min={80} max={99.5} step={0.5} onChange={setReabsorption} />
        </>
      }
      readouts={[
        { label: '滤过率 GFR', value: `${gfr.toFixed(0)} mL/min` },
        { label: '重吸收量', value: `${reabsorbed.toFixed(0)} mL/min`, color: '#4ade80' },
        { label: '尿量', value: `${urine.toFixed(2)} mL/min` },
        { label: '每日尿量', value: `${dayUrine.toFixed(1)} L`, color: status === '尿量正常' ? '#4ade80' : '#fbbf24' },
      ]}
      note="血液流经肾小球时，水和小分子物质被滤过形成原尿；原尿流经肾小管时，葡萄糖、大部分水和部分无机盐被重吸收，剩下的形成尿液。滤过压越高、血流量越大，滤过率通常越高。"
    />
  )
}

/* 3. 神经反射 */
export function ReflexDemo() {
  const [intensity, setIntensity] = useState(6)
  const [myelin, setMyelin] = useState('yes')
  const state = useRef({ intensity, myelin })
  const goRef = useRef(false)
  const startRef = useRef(-99)
  const firedRef = useRef(false)

  useEffect(() => {
    state.current = { intensity, myelin }
  }, [intensity, myelin])
  useTicker(true, 300)

  const threshold = 2.5
  const speed = myelin === 'yes' ? 100 : 35
  const reactionMs = firedRef.current ? (1100 / speed) + 14 - intensity * 0.8 + 2.2 : -1

  const { wrapRef, canvasRef } = useCanvas(440, ({ ctx, w, h, t }) => {
    background(ctx, w, h)
    const d = state.current
    if (goRef.current) {
      goRef.current = false
      startRef.current = t
      firedRef.current = true
    }
    const active = t - startRef.current < 3 && d.intensity >= threshold
    const rt = (1100 / speed) / 1000 + 0.022 - d.intensity * 0.001
    const dur = clamp(rt * 4.2, 0.18, 0.65)
    const raw = (t - startRef.current) / dur
    const prog = active ? clamp(raw, 0, 1) : 0
    const done = active && raw >= 1

    const rx = w * 0.12
    const ry = h * 0.62
    const cx = w * 0.5
    const cy = h * 0.3
    const ex = w * 0.88
    const ey = h * 0.62

    // 传入、传出神经
    ctx.lineCap = 'round'
    ctx.strokeStyle = d.myelin === 'yes' ? 'rgba(56, 189, 248, 0.65)' : 'rgba(148, 163, 184, 0.55)'
    ctx.lineWidth = d.myelin === 'yes' ? 10 : 6
    ctx.beginPath()
    ctx.moveTo(rx + 20, ry - 6)
    ctx.lineTo(cx - 48, cy + 26)
    ctx.stroke()
    ctx.strokeStyle = 'rgba(192, 132, 252, 0.65)'
    ctx.beginPath()
    ctx.moveTo(cx + 48, cy + 26)
    ctx.lineTo(ex - 20, ey - 6)
    ctx.stroke()

    // 髓鞘节段
    if (d.myelin === 'yes') {
      const segs = 5
      for (let i = 0; i < segs; i++) {
        const f = (i + 0.5) / segs
        const x = rx + 20 + (cx - 48 - (rx + 20)) * f
        const y = ry - 6 + (cy + 26 - (ry - 6)) * f
        ctx.beginPath()
        ctx.arc(x, y, 9, 0, Math.PI * 2)
        ctx.fillStyle = 'rgba(56, 189, 248, 0.85)'
        ctx.fill()
      }
    }

    // 感受器
    ctx.beginPath()
    ctx.arc(rx, ry, 20, 0, Math.PI * 2)
    ctx.fillStyle = prog > 0 && prog < 0.15 ? 'rgba(251, 191, 36, 0.75)' : 'rgba(251, 191, 36, 0.2)'
    ctx.fill()
    ctx.strokeStyle = 'rgba(251, 191, 36, 0.9)'
    ctx.lineWidth = 2
    ctx.stroke()

    // 神经中枢
    ctx.beginPath()
    ctx.roundRect(cx - 52, cy - 24, 104, 52, 12)
    ctx.fillStyle = prog > 0.42 && prog < 0.62 ? 'rgba(192, 132, 252, 0.3)' : 'rgba(192, 132, 252, 0.12)'
    ctx.fill()
    ctx.strokeStyle = 'rgba(192, 132, 252, 0.85)'
    ctx.lineWidth = 2
    ctx.stroke()
    label(ctx, '脊髓（神经中枢）', cx, cy + 4, { align: 'center', size: 10, color: '#e9d5ff' })

    // 效应器：肌肉
    const squeeze = done ? 1 - 0.18 * Math.abs(Math.sin(t * 8)) : 1
    ctx.save()
    ctx.translate(ex, ey)
    ctx.scale(squeeze, 1)
    ctx.beginPath()
    ctx.ellipse(0, 0, 32, 20, -0.25, 0, Math.PI * 2)
    ctx.fillStyle = done ? 'rgba(248, 113, 113, 0.55)' : 'rgba(248, 113, 113, 0.16)'
    ctx.fill()
    ctx.strokeStyle = 'rgba(248, 113, 113, 0.9)'
    ctx.lineWidth = 2
    ctx.stroke()
    ctx.restore()

    // 神经冲动光点
    if (active && prog > 0 && !done) {
      let x
      let y
      if (prog < 0.5) {
        const f = prog / 0.5
        x = rx + (cx - rx) * f
        y = ry + (cy - ry) * f
      } else {
        const f = (prog - 0.5) / 0.5
        x = cx + (ex - cx) * f
        y = cy + (ey - cy) * f
      }
      ctx.beginPath()
      ctx.arc(x, y, 7, 0, Math.PI * 2)
      ctx.fillStyle = '#f8fafc'
      ctx.fill()
      ctx.strokeStyle = '#38bdf8'
      ctx.lineWidth = 2
      ctx.stroke()
    }

    label(ctx, '感受器', rx, ry + 40, { align: 'center', size: 11 })
    label(ctx, '传入神经', w * 0.28, h * 0.42, { align: 'center', size: 10, color: '#7dd3fc' })
    label(ctx, '传出神经', w * 0.72, h * 0.42, { align: 'center', size: 10, color: '#c084fc' })
    label(ctx, '效应器（肌肉）', ex, ey + 38, { align: 'center', size: 11 })

    label(ctx, `刺激强度 ${d.intensity.toFixed(1)} · ${d.myelin === 'yes' ? '有髓鞘' : '无髓鞘'}`, 18, 28, { size: 12 })
    label(
      ctx,
      d.intensity < threshold ? '刺激过弱，未达到阈值' : done ? '肌肉收缩，完成反射' : active ? '神经冲动正在传导…' : '点击「给予刺激」',
      w - 18,
      28,
      { align: 'right', size: 12, color: d.intensity < threshold ? '#f87171' : done ? '#4ade80' : '#fbbf24' },
    )
  })

  return (
    <DemoShell
      wrapRef={wrapRef}
      canvasRef={canvasRef}
      controls={
        <>
          <Range label="刺激强度" value={intensity} display={intensity.toFixed(1)} min={0} max={10} step={0.5} onChange={setIntensity} />
          <Choice
            label="神经纤维髓鞘"
            value={myelin}
            options={[
              { value: 'yes', label: '有髓鞘' },
              { value: 'no', label: '无髓鞘' },
            ]}
            onChange={setMyelin}
          />
          <div className="control control-actions">
            <button
              className="btn primary small"
              onClick={() => {
                firedRef.current = true
                goRef.current = true
              }}
            >
              给予刺激
            </button>
          </div>
        </>
      }
      readouts={[
        { label: '刺激强度', value: `${intensity.toFixed(1)}（阈值 2.5）` },
        { label: '传导速度', value: `${speed} m/s`, color: '#38bdf8' },
        { label: '估算反应时间', value: reactionMs > 0 ? `${reactionMs.toFixed(0)} ms` : '尚未刺激' },
        { label: '反射弧完整性', value: '感受器 → 中枢 → 效应器' },
      ]}
      note="反射弧由感受器、传入神经、神经中枢、传出神经和效应器组成，任何一环受损都无法完成反射。有髓鞘的神经纤维传导更快；刺激必须达到一定强度才能引起反应。"
    />
  )
}

/* 4. 血糖调节 */
function glucoseAt(hr, meal, exercise, sens) {
  const base = 4.9 - exercise * 0.012
  const peak = (meal * 0.06) / Math.max(0.5, sens)
  const spike = peak * Math.exp(-((hr - 1.7) ** 2) / (2 * 1.15 ** 2))
  const dip = exercise * 0.022 * Math.exp(-((hr - 3.2) ** 2) / (2 * 1.5 ** 2))
  return clamp(base + spike - dip, 2.2, 12)
}

function insulinAt(hr, meal, sens) {
  const need = 1 + (1.2 - sens) * 0.7
  return clamp(8 + meal * 0.85 * need * Math.exp(-((hr - 2.0) ** 2) / (2 * 1.3 ** 2)), 0, 100)
}

export function BloodSugarDemo() {
  const [meal, setMeal] = useState(60)
  const [exercise, setExercise] = useState(30)
  const [sensitivity, setSensitivity] = useState(100)
  const state = useRef({ meal, exercise, sensitivity })
  const cursor = useRef(1.6)
  useTicker(true, 200)

  useEffect(() => {
    state.current = { meal, exercise, sensitivity }
  }, [meal, exercise, sensitivity])

  const sens = sensitivity / 100
  const now = cursor.current
  const currentGlucose = glucoseAt(now, meal, exercise, sens)
  const currentInsulin = insulinAt(now, meal, sens)
  let peak = 0
  for (let i = 0; i <= 120; i++) peak = Math.max(peak, glucoseAt((i / 120) * 12, meal, exercise, sens))
  const imbalanced = currentGlucose > 7.8 || currentGlucose < 3.9 || peak > 7.8
  const low = currentGlucose < 3.9

  const { wrapRef, canvasRef } = useCanvas(440, ({ ctx, w, h, t }) => {
    background(ctx, w, h)
    const d = state.current
    const s = d.sensitivity / 100
    const hr = (t * 0.3) % 12
    cursor.current = hr

    const gx = 58
    const gy = 66
    const gw = w - 98
    const gh = h - 150
    const X = (v) => gx + (v / 12) * gw
    const Y = (v) => gy + gh - (clamp(v, 2, 12) - 2) / 10 * gh
    const YI = (v) => gy + gh - (clamp(v, 0, 100) / 100) * gh

    // 网格
    ctx.strokeStyle = 'rgba(148, 163, 184, 0.14)'
    ctx.lineWidth = 1
    for (let i = 0; i <= 4; i++) {
      const y = gy + (gh * i) / 4
      ctx.beginPath()
      ctx.moveTo(gx, y)
      ctx.lineTo(gx + gw, y)
      ctx.stroke()
      label(ctx, `${(12 - (i / 4) * 10).toFixed(0)}`, gx - 8, y + 4, { align: 'right', size: 9, color: 'rgba(148,163,184,0.6)' })
    }
    for (let i = 0; i <= 6; i++) {
      const x = gx + (gw * i) / 6
      ctx.beginPath()
      ctx.moveTo(x, gy)
      ctx.lineTo(x, gy + gh)
      ctx.stroke()
      label(ctx, `${i * 2}h`, x, gy + gh + 16, { align: 'center', size: 9, color: 'rgba(148,163,184,0.6)' })
    }

    // 正常范围
    ctx.setLineDash([5, 5])
    ctx.strokeStyle = 'rgba(74, 222, 128, 0.45)'
    ctx.beginPath()
    ctx.moveTo(gx, Y(7.8))
    ctx.lineTo(gx + gw, Y(7.8))
    ctx.moveTo(gx, Y(3.9))
    ctx.lineTo(gx + gw, Y(3.9))
    ctx.stroke()
    ctx.setLineDash([])
    label(ctx, '7.8 上限', gx + gw - 2, Y(7.8) - 6, { align: 'right', size: 9, color: 'rgba(74,222,128,0.7)' })
    label(ctx, '3.9 下限', gx + gw - 2, Y(3.9) + 14, { align: 'right', size: 9, color: 'rgba(74,222,128,0.7)' })

    // 胰岛素曲线（虚线）
    ctx.strokeStyle = 'rgba(56, 189, 248, 0.55)'
    ctx.lineWidth = 1.6
    ctx.beginPath()
    for (let i = 0; i <= 120; i++) {
      const v = (i / 120) * 12
      const x = X(v)
      const y = YI(insulinAt(v, d.meal, s))
      if (i === 0) ctx.moveTo(x, y)
      else ctx.lineTo(x, y)
    }
    ctx.stroke()

    // 血糖曲线
    ctx.strokeStyle = '#fbbf24'
    ctx.lineWidth = 2.6
    ctx.beginPath()
    for (let i = 0; i <= 120; i++) {
      const v = (i / 120) * 12
      const x = X(v)
      const y = Y(glucoseAt(v, d.meal, d.exercise, s))
      if (i === 0) ctx.moveTo(x, y)
      else ctx.lineTo(x, y)
    }
    ctx.stroke()

    // 当前时刻
    const cg = glucoseAt(hr, d.meal, d.exercise, s)
    const ci = insulinAt(hr, d.meal, s)
    ctx.strokeStyle = 'rgba(226, 232, 240, 0.28)'
    ctx.lineWidth = 1
    ctx.beginPath()
    ctx.moveTo(X(hr), gy)
    ctx.lineTo(X(hr), gy + gh)
    ctx.stroke()
    ctx.beginPath()
    ctx.arc(X(hr), Y(cg), 5, 0, Math.PI * 2)
    ctx.fillStyle = '#f8fafc'
    ctx.fill()
    ctx.strokeStyle = '#fbbf24'
    ctx.lineWidth = 2
    ctx.stroke()
    ctx.beginPath()
    ctx.arc(X(hr), YI(ci), 4, 0, Math.PI * 2)
    ctx.fillStyle = '#38bdf8'
    ctx.fill()

    // 激素箭头
    const ax = gx + gw - 58
    if (cg > 7.8) {
      arrow(ctx, ax, gy + gh - 132, ax, gy + gh - 168, 'rgba(56, 189, 248, 0.9)', 2)
      label(ctx, '胰岛素 ↑', ax + 8, gy + gh - 150, { size: 10, color: '#38bdf8' })
    } else if (cg < 3.9) {
      arrow(ctx, ax, gy + gh - 168, ax, gy + gh - 132, 'rgba(248, 113, 113, 0.9)', 2)
      label(ctx, '胰高血糖素 ↑', ax + 8, gy + gh - 150, { size: 10, color: '#f87171' })
    } else {
      label(ctx, '激素分泌相对平衡', ax - 6, gy + gh - 148, { align: 'right', size: 10, color: 'rgba(74,222,128,0.85)' })
    }

    label(ctx, '血糖浓度（mmol/L）', gx, gy - 16, { size: 10, color: '#fbbf24' })
    label(ctx, '胰岛素（相对值）', gx + gw, gy - 16, { align: 'right', size: 10, color: '#38bdf8' })
    label(ctx, `进食 ${d.meal} g · 运动 ${d.exercise}% · 敏感度 ${d.sensitivity}%`, 18, 28, { size: 12 })
    label(ctx, `${hr.toFixed(1)} h 血糖 ${cg.toFixed(1)} mmol/L`, w - 18, 28, {
      align: 'right',
      size: 12,
      color: cg > 7.8 || cg < 3.9 ? '#f87171' : '#4ade80',
    })
  })

  return (
    <DemoShell
      wrapRef={wrapRef}
      canvasRef={canvasRef}
      controls={
        <>
          <Range label="进食量" value={meal} unit=" g" min={0} max={100} step={5} onChange={setMeal} />
          <Range label="运动量" value={exercise} unit="%" min={0} max={100} step={5} onChange={setExercise} />
          <Range label="胰岛素敏感度" value={sensitivity} unit="%" min={40} max={140} step={5} onChange={setSensitivity} />
        </>
      }
      readouts={[
        { label: '当前血糖', value: `${currentGlucose.toFixed(1)} mmol/L`, color: currentGlucose > 7.8 ? '#f87171' : currentGlucose < 3.9 ? '#38bdf8' : '#4ade80' },
        { label: '血糖峰值', value: `${peak.toFixed(1)} mmol/L` },
        { label: '当前胰岛素', value: `${currentInsulin.toFixed(0)}（相对值）` },
        { label: '调节状态', value: low ? '低血糖风险' : imbalanced ? '血糖偏高/失衡' : '血糖相对稳定', color: imbalanced ? '#f87171' : '#4ade80' },
      ]}
      note="进食后血糖升高，胰岛 B 细胞分泌胰岛素促进组织摄取和储存葡萄糖；运动消耗葡萄糖，敏感度越高降糖作用越明显。血糖长期过高或过低都会影响健康。"
    />
  )
}

/* 5. 免疫应答 */
export function ImmunityDemo() {
  const [pathogen, setPathogen] = useState(40)
  const [vaccine, setVaccine] = useState('none')
  const [antibody, setAntibody] = useState(10)
  const state = useRef({ pathogen, vaccine, antibody })
  const sim = useRef({ day: 0, pathogen: 40, antibody: 10, memory: 0, peak: 40 })
  useTicker(true, 200)

  useEffect(() => {
    state.current = { pathogen, vaccine, antibody }
    sim.current = {
      day: 0,
      pathogen,
      antibody,
      memory: vaccine === 'full' ? 45 : vaccine === 'partial' ? 25 : 0,
      peak: pathogen,
    }
  }, [pathogen, vaccine, antibody])

  const vacName = vaccine === 'full' ? '全程接种' : vaccine === 'partial' ? '部分接种' : '未接种'
  const vacc = vaccine === 'full' ? 1 : vaccine === 'partial' ? 0.5 : 0
  const memoryNow = clamp((vacc > 0 ? 35 : 0) + sim.current.antibody * 0.35, 0, 100)
  const status = sim.current.pathogen > 60 ? '感染期' : sim.current.pathogen > 10 ? '恢复期' : '病原体已清除'

  const { wrapRef, canvasRef } = useCanvas(440, ({ ctx, w, h, dt }) => {
    background(ctx, w, h)
    const d = state.current
    const s = sim.current
    if (s.day < 14) {
      const dd = dt * 0.6
      s.day = Math.min(14, s.day + dd)
      const v = d.vaccine === 'full' ? 1 : d.vaccine === 'partial' ? 0.5 : 0
      s.pathogen = clamp(s.pathogen + dd * s.pathogen * (0.55 - s.antibody * 0.03 - v * 0.38), 0, 160)
      s.antibody = clamp(s.antibody + dd * (s.pathogen * 0.15 + d.antibody * 0.05 + v * 10), 0, 100)
      s.memory = clamp((v > 0 ? 35 : 0) + s.antibody * 0.35, 0, 100)
      s.peak = Math.max(s.peak, s.pathogen)
    } else {
      s.day = 0
      s.pathogen = d.pathogen
      s.antibody = d.antibody
      s.peak = d.pathogen
    }

    const col1 = w * 0.2
    const col2 = w * 0.53
    const col3 = w * 0.83
    const top = 92

    label(ctx, '病原体', col1, top - 18, { align: 'center', size: 12, color: '#4ade80' })
    label(ctx, 'B 细胞与抗体', col2, top - 18, { align: 'center', size: 12, color: '#38bdf8' })
    label(ctx, '记忆细胞', col3, top - 18, { align: 'center', size: 12, color: '#c084fc' })

    // 病原体
    const pn = clamp(Math.round(s.pathogen / 8), 0, 18)
    for (let i = 0; i < pn; i++) {
      const x = col1 - 52 + (i % 6) * 21
      const y = top + 10 + Math.floor(i / 6) * 24
      ctx.beginPath()
      for (let k = 0; k < 6; k++) {
        const a = (k / 6) * Math.PI * 2
        ctx.moveTo(x + Math.cos(a) * 5, y + Math.sin(a) * 5)
        ctx.lineTo(x + Math.cos(a) * 9, y + Math.sin(a) * 9)
      }
      ctx.strokeStyle = '#4ade80'
      ctx.lineWidth = 1.6
      ctx.stroke()
      ctx.beginPath()
      ctx.arc(x, y, 5, 0, Math.PI * 2)
      ctx.fillStyle = 'rgba(74, 222, 128, 0.7)'
      ctx.fill()
    }

    // B 细胞
    const bc = clamp(Math.round(s.antibody / 18), 0, 6)
    for (let i = 0; i < bc; i++) {
      const x = col2 - 46 + (i % 3) * 34
      const y = top + 16 + Math.floor(i / 3) * 34
      ctx.beginPath()
      ctx.arc(x, y, 11, 0, Math.PI * 2)
      ctx.fillStyle = 'rgba(56, 189, 248, 0.2)'
      ctx.fill()
      ctx.strokeStyle = 'rgba(56, 189, 248, 0.85)'
      ctx.lineWidth = 2
      ctx.stroke()
      label(ctx, 'B', x, y + 4, { align: 'center', size: 9, color: '#7dd3fc' })
    }

    // 抗体
    const ab = clamp(Math.round(s.antibody / 5), 0, 18)
    for (let i = 0; i < ab; i++) {
      const x = col2 + 18 + (i % 5) * 22
      const y = top + 18 + Math.floor(i / 5) * 26
      ctx.strokeStyle = 'rgba(56, 189, 248, 0.85)'
      ctx.lineWidth = 2
      ctx.beginPath()
      ctx.moveTo(x, y + 7)
      ctx.lineTo(x, y)
      ctx.lineTo(x - 5, y - 6)
      ctx.moveTo(x, y)
      ctx.lineTo(x + 5, y - 6)
      ctx.stroke()
    }

    // 记忆细胞
    const mc = clamp(Math.round(s.memory / 12), 0, 8)
    for (let i = 0; i < mc; i++) {
      const x = col3 - 34 + (i % 4) * 22
      const y = top + 16 + Math.floor(i / 4) * 30
      ctx.beginPath()
      ctx.arc(x, y, 9, 0, Math.PI * 2)
      ctx.fillStyle = 'rgba(192, 132, 252, 0.22)'
      ctx.fill()
      ctx.strokeStyle = 'rgba(192, 132, 252, 0.9)'
      ctx.lineWidth = 2
      ctx.stroke()
      ctx.beginPath()
      ctx.arc(x, y, 3, 0, Math.PI * 2)
      ctx.fillStyle = '#c084fc'
      ctx.fill()
    }

    // 时间轴
    const tx = 60
    const tw = w - 120
    const ty = h - 58
    ctx.strokeStyle = 'rgba(148, 163, 184, 0.35)'
    ctx.lineWidth = 3
    ctx.beginPath()
    ctx.moveTo(tx, ty)
    ctx.lineTo(tx + tw, ty)
    ctx.stroke()
    const px = tx + (s.day / 14) * tw
    ctx.beginPath()
    ctx.arc(px, ty, 6, 0, Math.PI * 2)
    ctx.fillStyle = '#f8fafc'
    ctx.fill()
    ctx.strokeStyle = '#38bdf8'
    ctx.lineWidth = 2
    ctx.stroke()
    label(ctx, `第 ${s.day.toFixed(1)} 天`, px, ty - 12, { align: 'center', size: 10, color: '#7dd3fc' })
    label(ctx, '0 天', tx, ty + 18, { align: 'center', size: 9, color: 'rgba(148,163,184,0.7)' })
    label(ctx, '14 天', tx + tw, ty + 18, { align: 'center', size: 9, color: 'rgba(148,163,184,0.7)' })

    label(ctx, `病原体 ${d.pathogen} · ${d.vaccine === 'full' ? '全程接种' : d.vaccine === 'partial' ? '部分接种' : '未接种'}`, 18, 28, { size: 12 })
    label(ctx, status, w - 18, 28, {
      align: 'right',
      size: 12,
      color: s.pathogen > 60 ? '#f87171' : s.pathogen > 10 ? '#fbbf24' : '#4ade80',
    })
  })

  return (
    <DemoShell
      wrapRef={wrapRef}
      canvasRef={canvasRef}
      controls={
        <>
          <Range label="病原体数量" value={pathogen} min={10} max={100} step={5} onChange={setPathogen} />
          <Choice
            label="疫苗状态"
            value={vaccine}
            options={[
              { value: 'none', label: '未接种' },
              { value: 'partial', label: '部分接种' },
              { value: 'full', label: '全程接种' },
            ]}
            onChange={setVaccine}
          />
          <Range label="初始抗体水平" value={antibody} min={0} max={80} step={5} onChange={setAntibody} />
        </>
      }
      readouts={[
        { label: '抗体浓度', value: `${sim.current.antibody.toFixed(0)}（相对值）`, color: '#38bdf8' },
        { label: '病程峰值', value: `${sim.current.peak.toFixed(0)}（病原体量）` },
        { label: '记忆细胞', value: `${memoryNow.toFixed(0)}（相对值）`, color: '#c084fc' },
        { label: '免疫状态', value: status, color: status === '病原体已清除' ? '#4ade80' : '#fbbf24' },
      ]}
      note="病原体侵入后刺激 B 细胞增殖分化为浆细胞和记忆细胞，浆细胞分泌抗体与抗原结合。接种疫苗能让机体提前产生记忆细胞，再次感染时反应更快、病情更轻。"
    />
  )
}

/* 6. 遗传信息表达 */
const DNA_STAGES = {
  replication: { name: 'DNA 复制', pair: 'A–T、G–C', product: '两条子代 DNA' },
  transcription: { name: '转录', pair: 'A–U、T–A、G–C', product: 'mRNA' },
  translation: { name: '翻译', pair: '密码子–反密码子', product: '多肽链（蛋白质）' },
}

export function DnaDemo() {
  const [stage, setStage] = useState('replication')
  const [speed, setSpeed] = useState(1)
  const state = useRef({ stage, speed })
  const progress = useRef(0)
  useTicker(true, 200)

  useEffect(() => {
    state.current = { stage, speed }
  }, [stage, speed])

  useEffect(() => {
    progress.current = 0
  }, [stage])

  const info = DNA_STAGES[stage]
  const p = progress.current

  const { wrapRef, canvasRef } = useCanvas(440, ({ ctx, w, h, dt, t }) => {
    background(ctx, w, h)
    const d = state.current
    const inc = dt * 0.06 * d.speed
    progress.current = (progress.current + inc) % 1
    const pr = progress.current
    const x0 = 60
    const x1 = w - 60
    const yc = h * 0.34
    const amp = 24

    if (d.stage === 'replication' || d.stage === 'transcription') {
      const bubble = d.stage === 'transcription'
      const fork = x0 + pr * (x1 - x0)
      const bubbleW = 92
      const stop = bubble ? clamp(fork, x0 + bubbleW, x1) : x1

      for (const phase of [0, Math.PI]) {
        ctx.beginPath()
        for (let x = x0; x <= x1; x += 4) {
          let yy = yc + Math.sin(((x - x0) / 120) * Math.PI * 2 + phase) * amp
          if (bubble && Math.abs(x - fork) < bubbleW / 2) {
            yy = yc + (phase === 0 ? -17 : 17)
          }
          if (x === x0) ctx.moveTo(x, yy)
          else ctx.lineTo(x, yy)
        }
        ctx.strokeStyle = phase === 0 ? '#38bdf8' : '#c084fc'
        ctx.lineWidth = 3
        ctx.stroke()
      }

      // 碱基对
      for (let x = x0 + 10; x < x1; x += 20) {
        if (bubble && Math.abs(x - fork) < bubbleW / 2) continue
        const y1 = yc + Math.sin(((x - x0) / 120) * Math.PI * 2) * amp
        const y2 = yc + Math.sin(((x - x0) / 120) * Math.PI * 2 + Math.PI) * amp
        const pair = Math.round((x - x0) / 20) % 4
        ctx.strokeStyle = ['#4ade80', '#fbbf24', '#38bdf8', '#f472b6'][pair]
        ctx.globalAlpha = 0.55
        ctx.lineWidth = 2
        ctx.beginPath()
        ctx.moveTo(x, y1)
        ctx.lineTo(x, y2)
        ctx.stroke()
        ctx.globalAlpha = 1
      }

      if (bubble) {
        ctx.setLineDash([4, 4])
        ctx.strokeStyle = 'rgba(251, 191, 36, 0.65)'
        ctx.lineWidth = 1.5
        ctx.beginPath()
        ctx.moveTo(fork - bubbleW / 2, yc - 44)
        ctx.lineTo(fork - bubbleW / 2, yc + 44)
        ctx.moveTo(fork + bubbleW / 2, yc - 44)
        ctx.lineTo(fork + bubbleW / 2, yc + 44)
        ctx.stroke()
        ctx.setLineDash([])
        label(ctx, '转录泡', fork, yc - 52, { align: 'center', size: 10, color: '#fbbf24' })

        const len = Math.min(x1 - fork - 20, 120 + pr * 180)
        const my = h * 0.62
        ctx.strokeStyle = 'rgba(74, 222, 128, 0.9)'
        ctx.lineWidth = 3
        ctx.beginPath()
        ctx.moveTo(fork, my)
        ctx.lineTo(fork + len, my)
        ctx.stroke()
        const letters = ['A', 'U', 'G', 'C', 'A', 'U', 'C', 'G']
        for (let i = 0; i < Math.min(12, Math.floor(len / 22)); i++) {
          const lx = fork + 8 + i * 22
          label(ctx, letters[i % letters.length], lx, my - 8, { size: 9, color: '#86efac' })
        }
        label(ctx, 'mRNA（单链）', fork + len / 2, my + 20, { align: 'center', size: 11, color: '#4ade80' })
      } else {
        const newStrand = (phase, color) => {
          ctx.beginPath()
          for (let x = x0; x <= fork; x += 4) {
            const yy = yc + Math.sin(((x - x0) / 120) * Math.PI * 2 + phase) * (amp * 0.42)
            if (x === x0) ctx.moveTo(x, yy)
            else ctx.lineTo(x, yy)
          }
          ctx.strokeStyle = color
          ctx.lineWidth = 2
          ctx.stroke()
        }
        newStrand(0, 'rgba(74, 222, 128, 0.9)')
        newStrand(Math.PI, 'rgba(74, 222, 128, 0.9)')
        ctx.setLineDash([5, 5])
        ctx.strokeStyle = 'rgba(251, 191, 36, 0.75)'
        ctx.lineWidth = 1.5
        ctx.beginPath()
        ctx.moveTo(fork, yc - 60)
        ctx.lineTo(fork, yc + 60)
        ctx.stroke()
        ctx.setLineDash([])
        label(ctx, '复制叉', fork, yc - 68, { align: 'center', size: 10, color: '#fbbf24' })
        label(ctx, '子链', x0 + 28, yc + 46, { size: 10, color: '#4ade80' })
      }

      label(ctx, 'DNA 双螺旋', x0, yc - 60, { size: 11, color: '#7dd3fc' })
      label(ctx, d.stage === 'replication' ? '半保留复制' : '以一条链为模板', w - 18, 28, {
        align: 'right',
        size: 12,
        color: d.stage === 'replication' ? '#4ade80' : '#fbbf24',
      })
    } else {
      // 翻译
      const my = h * 0.36
      ctx.strokeStyle = 'rgba(74, 222, 128, 0.75)'
      ctx.lineWidth = 4
      ctx.beginPath()
      ctx.moveTo(x0, my)
      ctx.lineTo(x1, my)
      ctx.stroke()
      const codons = ['AUG', 'GCA', 'UUC', 'GAC', 'UAA', 'CCG', 'AGU', 'GGA']
      for (let i = 0; i < codons.length; i++) {
        const x = x0 + 30 + i * ((x1 - x0 - 60) / codons.length)
        if (x > x1 - 20) break
        label(ctx, codons[i], x, my + 16, { align: 'center', size: 10, color: '#86efac' })
      }
      label(ctx, 'mRNA', x0, my - 12, { size: 11, color: '#4ade80' })

      const ribX = x0 + 42 + pr * (x1 - x0 - 84)
      const ribY = my - 16
      ctx.beginPath()
      ctx.ellipse(ribX, ribY, 30, 20, 0, 0, Math.PI * 2)
      ctx.fillStyle = 'rgba(56, 189, 248, 0.18)'
      ctx.fill()
      ctx.strokeStyle = 'rgba(56, 189, 248, 0.85)'
      ctx.lineWidth = 2
      ctx.stroke()
      ctx.beginPath()
      ctx.ellipse(ribX, ribY + 13, 22, 11, 0, 0, Math.PI * 2)
      ctx.fillStyle = 'rgba(56, 189, 248, 0.14)'
      ctx.fill()
      ctx.stroke()
      label(ctx, '核糖体', ribX, ribY - 30, { align: 'center', size: 10, color: '#7dd3fc' })

      // 肽链
      const n = 4 + Math.floor(pr * 11)
      for (let i = 0; i < n; i++) {
        const x = ribX - 12 - (i % 4) * 13
        const y = ribY - 28 - Math.floor(i / 4) * 13
        ctx.beginPath()
        ctx.arc(x, y, 5, 0, Math.PI * 2)
        ctx.fillStyle = ['#fbbf24', '#f472b6', '#4ade80', '#c084fc'][i % 4]
        ctx.fill()
      }
      label(ctx, '多肽链', ribX - 60, ribY - 72, { size: 10, color: '#fbbf24' })

      // tRNA
      const tx = ribX + 34
      const ty = ribY + 34
      ctx.strokeStyle = 'rgba(192, 132, 252, 0.9)'
      ctx.lineWidth = 2
      ctx.beginPath()
      ctx.moveTo(tx, ty - 12)
      ctx.lineTo(tx, ty)
      ctx.lineTo(tx - 7, ty + 8)
      ctx.moveTo(tx, ty)
      ctx.lineTo(tx + 7, ty + 8)
      ctx.stroke()
      label(ctx, 'tRNA', tx + 14, ty + 2, { size: 10, color: '#c084fc' })
      label(ctx, '反密码子', tx, ty + 24, { align: 'center', size: 9, color: 'rgba(192,132,252,0.8)' })

      label(ctx, `肽链长度 ${n} 个氨基酸`, w - 18, 28, { align: 'right', size: 12, color: '#fbbf24' })
    }

    label(ctx, `阶段：${DNA_STAGES[d.stage].name} · 速度 ${d.speed.toFixed(1)}×`, 18, 28, { size: 12 })
  })

  return (
    <DemoShell
      wrapRef={wrapRef}
      canvasRef={canvasRef}
      controls={
        <>
          <Choice
            label="表达阶段"
            value={stage}
            options={[
              { value: 'replication', label: 'DNA 复制' },
              { value: 'transcription', label: '转录' },
              { value: 'translation', label: '翻译' },
            ]}
            onChange={setStage}
          />
          <Range label="延伸速度" value={speed} display={`${speed.toFixed(1)}×`} min={0.3} max={2.5} step={0.1} onChange={setSpeed} />
        </>
      }
      readouts={[
        { label: '当前阶段', value: info.name },
        { label: '碱基配对', value: info.pair },
        { label: '主要产物', value: info.product, color: '#4ade80' },
        { label: '阶段进度', value: `${(p * 100).toFixed(0)}%` },
      ]}
      note="DNA 复制发生在细胞分裂前的间期，以两条母链为模板合成子链；转录以 DNA 一条链为模板合成 mRNA，碱基 A 与 U 配对；翻译在核糖体上进行，tRNA 把氨基酸运来并连成肽链。"
    />
  )
}

/* 7. 自然选择 */
function selectionSeries(p0, s) {
  const arr = [p0]
  let p = p0
  for (let i = 0; i < 30; i++) {
    p = (p * (1 + s)) / (1 + s * p)
    arr.push(p)
  }
  return arr
}

export function SelectionDemo() {
  const [pressure, setPressure] = useState(50)
  const [initial, setInitial] = useState(20)
  const [popSize, setPopSize] = useState(100)
  const state = useRef({ pressure, initial, popSize })
  const genRef = useRef(0)
  useTicker(true, 250)

  useEffect(() => {
    state.current = { pressure, initial, popSize }
    genRef.current = 0
  }, [pressure, initial, popSize])

  const s = (pressure / 100) * 0.45
  const series = selectionSeries(initial / 100, s)
  const curP = series[clamp(Math.floor(genRef.current), 0, 30)]
  const direction = pressure < 10 ? '选择压力很弱，频率基本稳定' : '深色个体更适应环境，频率上升'

  const { wrapRef, canvasRef } = useCanvas(450, ({ ctx, w, h, t }) => {
    background(ctx, w, h)
    const d = state.current
    const sel = (d.pressure / 100) * 0.45
    const arr = selectionSeries(d.initial / 100, sel)
    const gen = (t * 0.45) % 30
    genRef.current = gen
    const i0 = Math.floor(gen)
    const i1 = Math.min(30, i0 + 1)
    const f = gen - i0
    const p = arr[i0] + (arr[i1] - arr[i0]) * f

    // 环境底色
    ctx.fillStyle = `rgba(56, 189, 248, ${0.02 + (d.pressure / 100) * 0.05})`
    ctx.fillRect(30, 56, w - 60, 138)

    // 种群点阵
    const cols = 20
    const rows = Math.ceil(d.popSize / cols)
    const ax = 44
    const aw = w - 88
    const ay = 66
    const ah = 118
    const sx = aw / cols
    const sy = ah / rows
    const r = Math.min(4.2, Math.max(1.8, sx * 0.32))
    const darkN = Math.round(p * d.popSize)
    for (let i = 0; i < d.popSize; i++) {
      const x = ax + (i % cols) * sx + sx / 2
      const y = ay + Math.floor(i / cols) * sy + sy / 2
      ctx.beginPath()
      ctx.arc(x, y, r, 0, Math.PI * 2)
      ctx.fillStyle = i < darkN ? '#38bdf8' : '#fbbf24'
      ctx.globalAlpha = 0.85
      ctx.fill()
      ctx.globalAlpha = 1
    }
    label(ctx, `种群个体 ${d.popSize} 只（深色 ${darkN} / 浅色 ${d.popSize - darkN}）`, ax, ay - 12, { size: 10, color: 'rgba(226,232,240,0.85)' })

    // 折线图
    const gx = 58
    const gy = 238
    const gw = w - 96
    const gh = h - 300
    const X = (g) => gx + (g / 30) * gw
    const Y = (v) => gy + gh - v * gh

    ctx.strokeStyle = 'rgba(148, 163, 184, 0.16)'
    ctx.lineWidth = 1
    for (let i = 0; i <= 4; i++) {
      const y = gy + (gh * i) / 4
      ctx.beginPath()
      ctx.moveTo(gx, y)
      ctx.lineTo(gx + gw, y)
      ctx.stroke()
      label(ctx, `${100 - i * 25}%`, gx - 8, y + 4, { align: 'right', size: 9, color: 'rgba(148,163,184,0.6)' })
    }
    for (let g = 0; g <= 30; g += 10) {
      const x = X(g)
      ctx.strokeStyle = 'rgba(148, 163, 184, 0.16)'
      ctx.beginPath()
      ctx.moveTo(x, gy)
      ctx.lineTo(x, gy + gh)
      ctx.stroke()
      label(ctx, `第 ${g} 代`, x, gy + gh + 16, { align: 'center', size: 9, color: 'rgba(148,163,184,0.6)' })
    }

    ctx.strokeStyle = 'rgba(251, 191, 36, 0.55)'
    ctx.lineWidth = 1.6
    ctx.beginPath()
    arr.forEach((v, i) => (i === 0 ? ctx.moveTo(X(i), Y(v)) : ctx.lineTo(X(i), Y(v))))
    ctx.stroke()

    ctx.strokeStyle = '#38bdf8'
    ctx.lineWidth = 3
    ctx.beginPath()
    for (let i = 0; i <= i0; i++) {
      const x = X(i)
      const y = Y(arr[i])
      if (i === 0) ctx.moveTo(x, y)
      else ctx.lineTo(x, y)
    }
    ctx.lineTo(X(gen), Y(p))
    ctx.stroke()

    ctx.beginPath()
    ctx.arc(X(gen), Y(p), 5, 0, Math.PI * 2)
    ctx.fillStyle = '#f8fafc'
    ctx.fill()
    ctx.strokeStyle = '#38bdf8'
    ctx.lineWidth = 2
    ctx.stroke()

    label(ctx, '深色等位基因频率', gx, gy - 12, { size: 10, color: '#38bdf8' })
    label(ctx, `当前第 ${gen.toFixed(1)} 代 · ${(p * 100).toFixed(1)}%`, w - 18, 28, {
      align: 'right',
      size: 12,
      color: '#38bdf8',
    })
    label(ctx, `环境压力 ${d.pressure}% · 初始深色频率 ${d.initial}%`, 18, 28, { size: 12 })
  })

  return (
    <DemoShell
      wrapRef={wrapRef}
      canvasRef={canvasRef}
      controls={
        <>
          <Range label="环境压力" value={pressure} unit="%" min={0} max={100} step={5} onChange={setPressure} />
          <Range label="初始深色基因频率" value={initial} unit="%" min={5} max={95} step={5} onChange={setInitial} />
          <Choice
            label="种群大小"
            value={popSize}
            options={[
              { value: 50, label: '50 只' },
              { value: 100, label: '100 只' },
              { value: 200, label: '200 只' },
            ]}
            onChange={setPopSize}
          />
        </>
      }
      readouts={[
        { label: '当前世代', value: `第 ${genRef.current.toFixed(1)} 代` },
        { label: '深色基因频率', value: `${(curP * 100).toFixed(1)}%`, color: '#38bdf8' },
        { label: '浅色基因频率', value: `${((1 - curP) * 100).toFixed(1)}%`, color: '#fbbf24' },
        { label: '选择方向', value: direction },
      ]}
      note="自然选择是定向的：环境压力使不利性状的个体更难存活和繁殖，相关等位基因频率逐代下降，有利基因频率逐代上升。突变和基因重组提供原材料，但不决定选择方向。"
    />
  )
}

/* 8. 植物向光性 */
export function PhototropismDemo() {
  const [angle, setAngle] = useState(35)
  const [intensity, setIntensity] = useState(70)
  const [dist, setDist] = useState('shaded')
  const state = useRef({ angle, intensity, dist })

  useEffect(() => {
    state.current = { angle, intensity, dist }
  }, [angle, intensity, dist])

  const response = (dist === 'shaded' ? 1 : dist === 'uniform' ? 0.2 : -0.6) * (intensity / 100)
  const bendPx = (angle / 60) * 110 * response
  const bendAngle = (Math.atan2(Math.abs(bendPx), 250) * 180) / Math.PI
  const growth = 0.4 + (intensity / 100) * 1.6
  const distName = dist === 'shaded' ? '背光侧较多' : dist === 'uniform' ? '两侧分布均匀' : '向光侧较多'

  const { wrapRef, canvasRef } = useCanvas(440, ({ ctx, w, h, t }) => {
    background(ctx, w, h)
    const d = state.current
    const resp = (d.dist === 'shaded' ? 1 : d.dist === 'uniform' ? 0.2 : -0.6) * (d.intensity / 100)
    const bend = (d.angle / 60) * 110 * resp
    const baseX = w * 0.5
    const baseY = h - 58
    const H = h - 178
    const tipX = baseX + bend
    const tipY = baseY - H

    // 光源
    const lsx = baseX + (d.angle / 60) * w * 0.36
    const lsy = 48
    const glow = ctx.createRadialGradient(lsx, lsy, 4, lsx, lsy, 54)
    glow.addColorStop(0, `rgba(251, 191, 36, ${0.25 + (d.intensity / 100) * 0.5})`)
    glow.addColorStop(1, 'rgba(251, 191, 36, 0)')
    ctx.fillStyle = glow
    ctx.beginPath()
    ctx.arc(lsx, lsy, 54, 0, Math.PI * 2)
    ctx.fill()
    ctx.beginPath()
    ctx.arc(lsx, lsy, 12, 0, Math.PI * 2)
    ctx.fillStyle = '#fbbf24'
    ctx.fill()
    label(ctx, '光源', lsx, lsy + 30, { align: 'center', size: 10, color: '#fde68a' })

    // 光线
    const rays = 5
    for (let i = 0; i < rays; i++) {
      const ty = 160 + i * 40
      const tx = baseX + (i - 2) * 18
      ctx.strokeStyle = `rgba(251, 191, 36, ${0.08 + (d.intensity / 100) * 0.22})`
      ctx.lineWidth = 1.2
      ctx.beginPath()
      ctx.moveTo(lsx, lsy + 12)
      ctx.lineTo(tx, ty)
      ctx.stroke()
    }

    // 花盆
    ctx.fillStyle = 'rgba(180, 83, 9, 0.85)'
    ctx.beginPath()
    ctx.moveTo(baseX - 42, baseY)
    ctx.lineTo(baseX + 42, baseY)
    ctx.lineTo(baseX + 30, baseY + 44)
    ctx.lineTo(baseX - 30, baseY + 44)
    ctx.closePath()
    ctx.fill()
    ctx.fillStyle = 'rgba(120, 53, 15, 0.9)'
    ctx.fillRect(baseX - 36, baseY - 6, 72, 8)

    // 幼苗茎
    ctx.strokeStyle = 'rgba(74, 222, 128, 0.9)'
    ctx.lineWidth = 10
    ctx.lineCap = 'round'
    ctx.beginPath()
    ctx.moveTo(baseX, baseY - 4)
    ctx.quadraticCurveTo(baseX + bend * 0.12, baseY - H * 0.55, tipX, tipY)
    ctx.stroke()
    ctx.strokeStyle = 'rgba(187, 247, 208, 0.65)'
    ctx.lineWidth = 3
    ctx.beginPath()
    ctx.moveTo(baseX, baseY - 4)
    ctx.quadraticCurveTo(baseX + bend * 0.12, baseY - H * 0.55, tipX, tipY)
    ctx.stroke()

    // 叶片
    const leafAngle = Math.atan2(bend, H)
    ctx.save()
    ctx.translate(tipX, tipY)
    ctx.rotate(leafAngle)
    for (const dir of [-1, 1]) {
      ctx.save()
      ctx.rotate(dir * 0.7)
      ctx.beginPath()
      ctx.ellipse(dir * 20, 0, 24, 10, 0, 0, Math.PI * 2)
      ctx.fillStyle = 'rgba(34, 197, 94, 0.85)'
      ctx.fill()
      ctx.strokeStyle = 'rgba(134, 239, 172, 0.9)'
      ctx.lineWidth = 1.5
      ctx.stroke()
      ctx.restore()
    }
    ctx.restore()

    // 生长素分布
    const side = d.dist === 'shaded' ? -Math.sign(d.angle) : d.dist === 'reversed' ? Math.sign(d.angle) : 0
    for (let i = 0; i < 9; i++) {
      const tt = 0.25 + (i / 9) * 0.68
      const offset = side === 0 ? (i % 2 === 0 ? 1 : -1) * 9 : side * 9
      const ax = baseX + bend * tt + offset
      const ay = baseY - H * tt + Math.sin(t * 2 + i) * 2
      ctx.beginPath()
      ctx.arc(ax, ay, 3.2, 0, Math.PI * 2)
      ctx.fillStyle = `rgba(251, 191, 36, ${0.45 + (d.intensity / 100) * 0.45})`
      ctx.fill()
    }
    label(ctx, '生长素', baseX + bend * 0.5 - 26, baseY - H * 0.5, { size: 10, color: '#fbbf24' })

    // 参考竖线
    ctx.setLineDash([4, 5])
    ctx.strokeStyle = 'rgba(148, 163, 184, 0.3)'
    ctx.lineWidth = 1
    ctx.beginPath()
    ctx.moveTo(baseX, baseY)
    ctx.lineTo(baseX, tipY - 20)
    ctx.stroke()
    ctx.setLineDash([])

    label(ctx, `光照方向 ${d.angle > 0 ? '右上方' : d.angle < 0 ? '左上方' : '正上方'} · 强度 ${d.intensity}%`, 18, 28, { size: 12 })
    label(ctx, `弯曲 ${bendAngle.toFixed(0)}°`, w - 18, 28, {
      align: 'right',
      size: 13,
      color: bendAngle > 2 ? '#4ade80' : 'rgba(148,163,184,0.85)',
    })
  })

  return (
    <DemoShell
      wrapRef={wrapRef}
      canvasRef={canvasRef}
      controls={
        <>
          <Range label="光照方向" value={angle} display={angle > 0 ? `偏右 ${angle}°` : angle < 0 ? `偏左 ${-angle}°` : '正上方'} min={-60} max={60} step={5} onChange={setAngle} />
          <Range label="光照强度" value={intensity} unit="%" min={0} max={100} step={5} onChange={setIntensity} />
          <Choice
            label="生长素分布"
            value={dist}
            options={[
              { value: 'shaded', label: '背光侧多' },
              { value: 'uniform', label: '两侧均匀' },
              { value: 'reversed', label: '向光侧多' },
            ]}
            onChange={setDist}
          />
        </>
      }
      readouts={[
        { label: '弯曲角度', value: `${bendAngle.toFixed(0)}°`, color: bendAngle > 2 ? '#4ade80' : 'rgba(148,163,184,0.85)' },
        { label: '生长速度', value: `${growth.toFixed(2)}（相对值）` },
        { label: '生长素分布', value: distName, color: '#fbbf24' },
        { label: '向光性强度', value: bendAngle > 8 ? '明显' : bendAngle > 2 ? '较弱' : '几乎不弯曲' },
      ]}
      note="单侧光使胚芽鞘尖端的生长素向背光侧运输，背光侧生长素浓度较高，细胞伸长更快，茎便弯向光源。生长素促进细胞伸长而非细胞分裂，浓度过高时还可能抑制生长。"
    />
  )
}