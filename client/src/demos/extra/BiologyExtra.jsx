import { useEffect, useRef, useState } from 'react'
import { background, label, arrow, DemoShell, Range, Choice, clamp } from './shared.jsx'
import { useCanvas, useTicker } from './shared.jsx'

/* 1. 酶活性 */
export function EnzymeDemo() {
  const [temp, setTemp] = useState(37)
  const [ph, setPh] = useState(7)
  const [kind, setKind] = useState('amylase')
  const state = useRef({ temp, ph, kind })
  useEffect(() => {
    state.current = { temp, ph, kind }
  }, [temp, ph, kind])

  const config = {
    amylase: { label: '唾液淀粉酶', optTemp: 37, optPh: 6.8, color: '#fbbf24' },
    pepsin: { label: '胃蛋白酶', optTemp: 37, optPh: 1.5, color: '#f472b6' },
  }[kind]

  const tempFactor = Math.exp(-((temp - config.optTemp) ** 2) / (2 * 11 ** 2))
  const phFactor = Math.exp(-((ph - config.optPh) ** 2) / (2 * 1.6 ** 2))
  const denatured = temp > 60
  const activity = denatured ? 0 : tempFactor * phFactor

  const { wrapRef, canvasRef } = useCanvas(440, ({ ctx, w, h, t }) => {
    background(ctx, w, h)
    const d = state.current
    const cfg = {
      amylase: { label: '唾液淀粉酶', optTemp: 37, optPh: 6.8, color: '#fbbf24' },
      pepsin: { label: '胃蛋白酶', optTemp: 37, optPh: 1.5, color: '#f472b6' },
    }[d.kind]
    const tf = Math.exp(-((d.temp - cfg.optTemp) ** 2) / (2 * 11 ** 2))
    const pf = Math.exp(-((d.ph - cfg.optPh) ** 2) / (2 * 1.6 ** 2))
    const denat = d.temp > 60
    const act = denat ? 0 : tf * pf

    const panelX = 26
    const panelY = 58
    const panelW = Math.min(300, w * 0.44)
    const panelH = 210
    ctx.fillStyle = 'rgba(15, 23, 42, 0.72)'
    ctx.strokeStyle = 'rgba(148, 163, 184, 0.25)'
    ctx.lineWidth = 1
    ctx.beginPath()
    ctx.roundRect(panelX, panelY, panelW, panelH, 12)
    ctx.fill()
    ctx.stroke()

    label(ctx, '反应速率', panelX + 14, panelY + 22, { size: 12, color: 'rgba(226, 232, 240, 0.9)' })

    // 温度曲线
    const gx = panelX + 16
    const gy = panelY + 44
    const gw = panelW - 32
    const gh = 62
    ctx.strokeStyle = 'rgba(148, 163, 184, 0.2)'
    ctx.beginPath()
    ctx.moveTo(gx, gy + gh)
    ctx.lineTo(gx + gw, gy + gh)
    ctx.stroke()
    ctx.strokeStyle = 'rgba(251, 191, 36, 0.85)'
    ctx.lineWidth = 2
    ctx.beginPath()
    for (let i = 0; i <= 100; i++) {
      const v = i > 60 ? 0 : Math.exp(-((i - cfg.optTemp) ** 2) / (2 * 11 ** 2))
      const x = gx + (i / 100) * gw
      const y = gy + gh - v * gh
      if (i === 0) ctx.moveTo(x, y)
      else ctx.lineTo(x, y)
    }
    ctx.stroke()
    const tx = gx + (d.temp / 100) * gw
    const tv = d.temp > 60 ? 0 : Math.exp(-((d.temp - cfg.optTemp) ** 2) / (2 * 11 ** 2))
    const ty = gy + gh - tv * gh
    ctx.beginPath()
    ctx.arc(tx, ty, 4, 0, Math.PI * 2)
    ctx.fillStyle = '#f8fafc'
    ctx.fill()
    ctx.strokeStyle = cfg.color
    ctx.stroke()
    label(ctx, '温度', gx, gy + gh + 13, { size: 10, color: 'rgba(148, 163, 184, 0.8)' })
    label(ctx, '0 ℃', gx, gy + gh + 26, { size: 9, color: 'rgba(148, 163, 184, 0.55)' })
    label(ctx, '100 ℃', gx + gw, gy + gh + 26, { size: 9, color: 'rgba(148, 163, 184, 0.55)', align: 'right' })

    // pH 曲线
    const px = gx
    const py = panelY + 152
    const pw = gw
    const phh = 34
    ctx.strokeStyle = 'rgba(148, 163, 184, 0.2)'
    ctx.beginPath()
    ctx.moveTo(px, py + phh)
    ctx.lineTo(px + pw, py + phh)
    ctx.stroke()
    ctx.strokeStyle = 'rgba(56, 189, 248, 0.85)'
    ctx.beginPath()
    for (let i = 0; i <= 140; i++) {
      const v = i / 10
      const val = Math.exp(-((v - cfg.optPh) ** 2) / (2 * 1.6 ** 2))
      const x = px + (v / 14) * pw
      const y = py + phh - val * phh
      if (i === 0) ctx.moveTo(x, y)
      else ctx.lineTo(x, y)
    }
    ctx.stroke()
    label(ctx, `最适 pH ${cfg.optPh}`, px, py - 8, { size: 10, color: 'rgba(148, 163, 184, 0.8)' })

    // 反应示意
    const cx = w * 0.7
    const cy = h * 0.52
    ctx.beginPath()
    ctx.arc(cx, cy, 58, 0, Math.PI * 2)
    ctx.fillStyle = denat ? 'rgba(100, 116, 139, 0.28)' : 'rgba(56, 189, 248, 0.14)'
    ctx.fill()
    ctx.strokeStyle = denat ? 'rgba(148, 163, 184, 0.4)' : 'rgba(56, 189, 248, 0.5)'
    ctx.lineWidth = 2
    ctx.stroke()

    // 酶的形状
    ctx.save()
    ctx.translate(cx, cy)
    ctx.rotate(denat ? 0.7 : 0)
    const active = !denat && act > 0.25
    ctx.strokeStyle = denat ? 'rgba(148, 163, 184, 0.5)' : cfg.color
    ctx.lineWidth = 5
    ctx.beginPath()
    ctx.arc(0, 0, 34, Math.PI * 0.16, Math.PI * 1.25)
    ctx.stroke()
    ctx.beginPath()
    ctx.arc(0, 0, 20, Math.PI * 1.25, Math.PI * 1.75)
    ctx.stroke()
    ctx.restore()

    const n = 10
    for (let i = 0; i < n; i++) {
      const a = (i / n) * Math.PI * 2 + t * (active ? 0.9 : 0.15)
      const r = 50 + Math.sin(t * 2 + i) * 7
      const x = cx + Math.cos(a) * r
      const y = cy + Math.sin(a) * r
      ctx.beginPath()
      ctx.arc(x, y, 5, 0, Math.PI * 2)
      ctx.fillStyle = denat ? 'rgba(100, 116, 139, 0.55)' : 'rgba(251, 191, 36, 0.8)'
      ctx.fill()
    }

    label(ctx, cfg.label, cx, cy - 82, { align: 'center', size: 13, color: cfg.color })
    label(ctx, denat ? '高温使酶变性失活' : act > 0.6 ? '酶活性高' : act > 0.2 ? '酶活性一般' : '酶活性很低', cx, cy + 86, {
      align: 'center',
      size: 12,
      color: denat ? '#f87171' : act > 0.6 ? '#4ade80' : '#fbbf24',
    })
    label(ctx, `相对活性 ${(act * 100).toFixed(0)}%`, 20, 30, { size: 13 })
  })

  return (
    <DemoShell
      wrapRef={wrapRef}
      canvasRef={canvasRef}
      controls={
        <>
          <Choice
            label="酶的种类"
            value={kind}
            options={[
              { value: 'amylase', label: '唾液淀粉酶' },
              { value: 'pepsin', label: '胃蛋白酶' },
            ]}
            onChange={setKind}
          />
          <Range label="温度" value={temp} unit=" ℃" min={0} max={100} step={1} onChange={setTemp} />
          <Range label="pH" value={ph} display={ph.toFixed(1)} min={0} max={14} step={0.1} onChange={setPh} />
          <div className="control control-actions">
            <button className="btn ghost small" onClick={() => { setTemp(37); setPh(kind === 'pepsin' ? 1.5 : 6.8) }}>
              回到最适条件
            </button>
          </div>
        </>
      }
      readouts={[
        { label: '最适温度', value: `${config.optTemp} ℃` },
        { label: '最适 pH', value: `${config.optPh}` },
        { label: '相对活性', value: `${(activity * 100).toFixed(0)}%`, color: denatured ? '#f87171' : '#4ade80' },
        { label: '酶的状态', value: denatured ? '变性失活' : activity > 0.6 ? '活性高' : '活性较低' },
      ]}
      note="酶在最适温度和最适 pH 下活性最高。温度过高会使酶的空间结构被破坏而永久失活；低温只是抑制活性，不会破坏结构。"
    />
  )
}

/* 2. 渗透作用 */
export function OsmosisDemo() {
  const [concentration, setConcentration] = useState(0.9)
  const [cellType, setCellType] = useState('plant')
  const state = useRef({ concentration, cellType })
  useEffect(() => {
    state.current = { concentration, cellType }
  }, [concentration, cellType])

  const inside = 0.9
  const delta = concentration - inside
  const status = delta > 0.08 ? '失水皱缩' : delta < -0.08 ? '吸水膨胀' : '形态基本不变'

  const { wrapRef, canvasRef } = useCanvas(430, ({ ctx, w, h, t }) => {
    background(ctx, w, h)
    const d = state.current
    const outside = d.concentration
    const diff = outside - 0.9
    const shrink = clamp(1 - diff * 0.32, 0.52, 1.26)
    const cx = w / 2
    const cy = h * 0.52
    const base = 82

    // 培养液
    ctx.fillStyle = 'rgba(56, 189, 248, 0.08)'
    ctx.fillRect(40, 60, w - 80, h - 120)
    for (let i = 0; i < 34; i++) {
      const x = 56 + ((i * 83) % (w - 112))
      const y = 80 + ((i * 57) % (h - 160))
      ctx.beginPath()
      ctx.arc(x, y, 2.4, 0, Math.PI * 2)
      ctx.fillStyle = 'rgba(148, 163, 184, 0.35)'
      ctx.fill()
    }

    ctx.save()
    ctx.translate(cx, cy)
    if (d.cellType === 'plant') {
      const ww = base * shrink
      const hh = base * 0.82 * shrink
      // 细胞壁
      ctx.strokeStyle = 'rgba(74, 222, 128, 0.85)'
      ctx.lineWidth = 7
      ctx.beginPath()
      ctx.roundRect(-base - 6, -base * 0.9, (base + 6) * 2, base * 1.8, 16)
      ctx.stroke()
      // 原生质体
      ctx.fillStyle = 'rgba(74, 222, 128, 0.14)'
      ctx.strokeStyle = 'rgba(134, 239, 172, 0.9)'
      ctx.lineWidth = 2
      ctx.beginPath()
      ctx.ellipse(0, 0, ww, hh, 0, 0, Math.PI * 2)
      ctx.fill()
      ctx.stroke()
      // 液泡
      ctx.beginPath()
      ctx.ellipse(0, 0, ww * 0.62, hh * 0.62, 0, 0, Math.PI * 2)
      ctx.fillStyle = 'rgba(56, 189, 248, 0.2)'
      ctx.fill()
      ctx.strokeStyle = 'rgba(125, 211, 252, 0.7)'
      ctx.stroke()
      // 细胞核
      ctx.beginPath()
      ctx.arc(ww * 0.5, -hh * 0.3, 11, 0, Math.PI * 2)
      ctx.fillStyle = 'rgba(192, 132, 252, 0.8)'
      ctx.fill()
      if (diff > 0.15) {
        ctx.setLineDash([5, 5])
        ctx.strokeStyle = 'rgba(248, 113, 113, 0.5)'
        ctx.beginPath()
        ctx.ellipse(0, 0, base * 0.9, base * 0.74, 0, 0, Math.PI * 2)
        ctx.stroke()
        ctx.setLineDash([])
      }
    } else {
      const r = base * 0.74 * shrink
      ctx.beginPath()
      ctx.arc(0, 0, r, 0, Math.PI * 2)
      ctx.fillStyle = 'rgba(251, 191, 36, 0.16)'
      ctx.fill()
      ctx.strokeStyle = 'rgba(251, 191, 36, 0.85)'
      ctx.lineWidth = 3
      ctx.stroke()
      ctx.beginPath()
      ctx.arc(r * 0.35, -r * 0.3, 13, 0, Math.PI * 2)
      ctx.fillStyle = 'rgba(192, 132, 252, 0.8)'
      ctx.fill()
      if (shrink > 1.18) {
        for (let i = 0; i < 7; i++) {
          const a = (i / 7) * Math.PI * 2
          ctx.beginPath()
          ctx.moveTo(Math.cos(a) * r, Math.sin(a) * r)
          ctx.lineTo(Math.cos(a) * r * 1.14, Math.sin(a) * r * 1.14)
          ctx.strokeStyle = 'rgba(248, 113, 113, 0.65)'
          ctx.lineWidth = 2
          ctx.stroke()
        }
      }
    }
    ctx.restore()

    // 水分子箭头
    const dir = diff > 0 ? -1 : 1
    if (Math.abs(diff) > 0.08) {
      for (let i = 0; i < 8; i++) {
        const a = (i / 8) * Math.PI * 2 + t * 0.4
        const r1 = base + 34
        const r2 = base + 8
        const x1 = cx + Math.cos(a) * r1
        const y1 = cy + Math.sin(a) * r1
        const x2 = cx + Math.cos(a) * (r2 + Math.max(0, -dir) * 0)
        const y2 = cy + Math.sin(a) * r2
        if (dir < 0) arrow(ctx, x1, y1, x2, y2, 'rgba(56, 189, 248, 0.8)', 2)
        else arrow(ctx, x2, y2, x1, y1, 'rgba(248, 113, 113, 0.8)', 2)
      }
    }

    label(ctx, `外界溶液 ${outside.toFixed(2)} mol/L`, 20, 30, { size: 13 })
    label(ctx, `细胞液约 0.90 mol/L`, 20, 52, { size: 11, color: 'rgba(148, 163, 184, 0.8)' })
    label(ctx, status, w - 18, 30, {
      align: 'right',
      size: 14,
      color: diff > 0.08 ? '#f87171' : diff < -0.08 ? '#38bdf8' : '#4ade80',
    })
  })

  return (
    <DemoShell
      wrapRef={wrapRef}
      canvasRef={canvasRef}
      controls={
        <>
          <Choice
            label="细胞类型"
            value={cellType}
            options={[
              { value: 'plant', label: '植物细胞' },
              { value: 'animal', label: '动物细胞' },
            ]}
            onChange={setCellType}
          />
          <Range label="外界溶液浓度" value={concentration} display={`${concentration.toFixed(2)} mol/L`} min={0.1} max={2} step={0.05} onChange={setConcentration} />
          <div className="control control-actions">
            <button className="btn ghost small" onClick={() => setConcentration(0.9)}>
              等渗溶液
            </button>
            <button className="btn ghost small" onClick={() => setConcentration(1.6)}>
              高渗溶液
            </button>
          </div>
        </>
      }
      readouts={[
        { label: '外界浓度', value: `${concentration.toFixed(2)} mol/L` },
        { label: '细胞液浓度', value: '0.90 mol/L' },
        { label: '水的净流向', value: delta > 0.08 ? '细胞 → 外界' : delta < -0.08 ? '外界 → 细胞' : '大致平衡' },
        { label: '细胞状态', value: cellType === 'plant' && delta > 0.12 ? '质壁分离' : status },
      ]}
      note="水分子通过半透膜从低浓度一侧向高浓度一侧扩散。外界浓度高时细胞失水，植物细胞会出现质壁分离；外界浓度低时细胞吸水，动物细胞可能胀破。"
    />
  )
}

/* 3. 呼吸作用 */
export function RespirationDemo() {
  const [oxygen, setOxygen] = useState(21)
  const [temp, setTemp] = useState(25)
  const [germinating, setGerminating] = useState(true)
  const [running, setRunning] = useState(true)
  const state = useRef({ oxygen, temp, germinating, running })
  const co2 = useRef(0)
  useEffect(() => {
    state.current = { oxygen, temp, germinating, running }
  }, [oxygen, temp, germinating, running])

  const tempFactor = temp > 45 ? clamp(1 - (temp - 45) / 30, 0.05, 1) : clamp(temp / 30, 0.15, 1)
  const rate = (germinating ? 1 : 0.18) * (0.2 + oxygen / 100) * tempFactor
  useTicker(running)

  const { wrapRef, canvasRef } = useCanvas(440, ({ ctx, w, h, dt, t }) => {
    background(ctx, w, h)
    const d = state.current
    const tf = d.temp > 45 ? clamp(1 - (d.temp - 45) / 30, 0.05, 1) : clamp(d.temp / 30, 0.15, 1)
    const r = (d.germinating ? 1 : 0.18) * (0.2 + d.oxygen / 100) * tf
    if (d.running) co2.current = Math.min(100, co2.current + dt * r * 6)

    const cx = w / 2
    const top = 100
    const bottom = h - 90
    const flaskW = Math.min(230, w * 0.36)

    // 锥形瓶
    ctx.strokeStyle = 'rgba(203, 213, 225, 0.75)'
    ctx.lineWidth = 2.5
    ctx.beginPath()
    ctx.moveTo(cx - 34, top - 26)
    ctx.lineTo(cx - 34, top + 30)
    ctx.lineTo(cx - flaskW / 2, bottom - 26)
    ctx.quadraticCurveTo(cx - flaskW / 2 - 8, bottom, cx - flaskW / 2 + 24, bottom)
    ctx.lineTo(cx + flaskW / 2 - 24, bottom)
    ctx.quadraticCurveTo(cx + flaskW / 2 + 8, bottom, cx + flaskW / 2, bottom - 26)
    ctx.lineTo(cx + 34, top + 30)
    ctx.lineTo(cx + 34, top - 26)
    ctx.stroke()

    // 种子
    const seeds = [
      [-46, -10], [-26, 8], [0, -4], [28, 10], [48, -8], [10, 22], [-12, 26],
    ]
    seeds.forEach(([dx, dy], i) => {
      ctx.beginPath()
      ctx.ellipse(cx + dx, bottom - 44 + dy, 10, 7, 0.4 + i * 0.3, 0, Math.PI * 2)
      ctx.fillStyle = d.germinating ? 'rgba(217, 119, 6, 0.9)' : 'rgba(120, 113, 108, 0.9)'
      ctx.fill()
      if (d.germinating) {
        ctx.strokeStyle = 'rgba(134, 239, 172, 0.8)'
        ctx.lineWidth = 1.5
        ctx.beginPath()
        ctx.moveTo(cx + dx, bottom - 48 + dy)
        ctx.quadraticCurveTo(cx + dx + 6, bottom - 62 + dy, cx + dx + 2, bottom - 72 + dy)
        ctx.stroke()
      }
    })

    // 气体分子
    if (d.running) {
      for (let i = 0; i < 22; i++) {
        const a = (t * 0.7 + i / 22) * Math.PI * 2
        const rr = 18 + ((i * 37) % 60)
        const x = cx + Math.cos(a) * rr
        const y = bottom - 70 - Math.abs(Math.sin(a)) * 90
        ctx.beginPath()
        ctx.arc(x, y, 2.2 + (i % 2), 0, Math.PI * 2)
        ctx.fillStyle = 'rgba(148, 163, 184, 0.6)'
        ctx.fill()
      }
    }

    // 导管与石灰水
    const tubeX = cx + 34
    ctx.strokeStyle = 'rgba(203, 213, 225, 0.7)'
    ctx.lineWidth = 3
    ctx.beginPath()
    ctx.moveTo(tubeX, top - 26)
    ctx.lineTo(tubeX, top - 44)
    ctx.lineTo(w - 90, top - 44)
    ctx.lineTo(w - 90, 150)
    ctx.stroke()

    ctx.strokeStyle = 'rgba(203, 213, 225, 0.75)'
    ctx.lineWidth = 2
    ctx.beginPath()
    ctx.roundRect(w - 128, 150, 76, 150, 8)
    ctx.stroke()
    const turbid = clamp(co2.current / 60, 0, 1)
    ctx.fillStyle = `rgba(226, 232, 240, ${0.12 + turbid * 0.5})`
    ctx.fillRect(w - 125, 220, 70, 77)
    label(ctx, '石灰水', w - 90, 322, { align: 'center', size: 11, color: 'rgba(148, 163, 184, 0.8)' })
    label(ctx, turbid > 0.6 ? '明显变浑浊' : turbid > 0.2 ? '开始变浑浊' : '仍然澄清', w - 90, 340, {
      align: 'center',
      size: 11,
      color: turbid > 0.6 ? '#fbbf24' : 'rgba(148, 163, 184, 0.7)',
    })
    if (d.running && turbid > 0.02) {
      for (let i = 0; i < 8; i++) {
        const x = w - 90 + Math.sin(t * 2 + i) * 16
        const y = 225 + ((t * 30 + i * 12) % 60)
        ctx.beginPath()
        ctx.arc(x, y, 2.5, 0, Math.PI * 2)
        ctx.fillStyle = 'rgba(226, 232, 240, 0.6)'
        ctx.fill()
      }
    }

    label(ctx, d.germinating ? '萌发的种子' : '休眠的种子', cx, top - 46, { align: 'center', size: 13 })
    label(ctx, `O₂ ${d.oxygen}% · ${d.temp} ℃`, 20, 30, { size: 12 })
    label(ctx, `CO₂ 相对量 ${co2.current.toFixed(0)}`, w - 18, 30, { align: 'right', size: 12, color: '#fbbf24' })
    label(ctx, d.running ? (r > 0.6 ? '呼吸旺盛' : '呼吸缓慢') : '已停止', cx, bottom + 36, {
      align: 'center',
      size: 12,
      color: d.running ? '#4ade80' : '#94a3b8',
    })
  })

  return (
    <DemoShell
      wrapRef={wrapRef}
      canvasRef={canvasRef}
      controls={
        <>
          <Choice
            label="种子状态"
            value={germinating ? 'on' : 'off'}
            options={[
              { value: 'on', label: '萌发种子' },
              { value: 'off', label: '休眠种子' },
            ]}
            onChange={(v) => setGerminating(v === 'on')}
          />
          <Range label="氧气浓度" value={oxygen} unit="%" min={0} max={100} step={1} onChange={setOxygen} />
          <Range label="温度" value={temp} unit=" ℃" min={0} max={60} step={1} onChange={setTemp} />
          <div className="control control-actions">
            <button className="btn primary small" onClick={() => setRunning((v) => !v)}>
              {running ? '暂停' : '继续'}
            </button>
            <button className="btn ghost small" onClick={() => { co2.current = 0 }}>
              清空石灰水
            </button>
          </div>
        </>
      }
      readouts={[
        { label: '呼吸速率', value: `${(rate * 100).toFixed(0)} 相对值`, color: '#4ade80' },
        { label: 'CO₂ 产量', value: `${co2.current.toFixed(0)} 相对值` },
        { label: '氧气浓度', value: `${oxygen}%` },
        { label: '种子状态', value: germinating ? '萌发中' : '休眠' },
      ]}
      note="种子呼吸作用消耗氧气、产生二氧化碳，二氧化碳能使澄清石灰水变浑浊。温度过高会使呼吸酶失活；氧气浓度越高，有氧呼吸越旺盛。"
    />
  )
}

/* 4. 血型遗传 */
const BLOOD = {
  A: { label: 'A 型', alleles: ['IA', 'i'], color: '#f87171' },
  B: { label: 'B 型', alleles: ['IB', 'i'], color: '#38bdf8' },
  AB: { label: 'AB 型', alleles: ['IA', 'IB'], color: '#c084fc' },
  O: { label: 'O 型', alleles: ['i', 'i'], color: '#4ade80' },
}

export function BloodTypeDemo() {
  const [father, setFather] = useState('A')
  const [mother, setMother] = useState('B')
  const state = useRef({ father, mother })
  useEffect(() => {
    state.current = { father, mother }
  }, [father, mother])

  const f = BLOOD[father]
  const m = BLOOD[mother]
  const combos = []
  for (const a of f.alleles) {
    for (const b of m.alleles) combos.push([a, b].sort().join(''))
  }
  const genotypeToType = (g) => {
    if (g.includes('IA') && g.includes('IB')) return 'AB'
    if (g.includes('IA')) return 'A'
    if (g.includes('IB')) return 'B'
    return 'O'
  }
  const counts = { A: 0, B: 0, AB: 0, O: 0 }
  for (const g of combos) counts[genotypeToType(g)] += 1
  const total = combos.length

  const { wrapRef, canvasRef } = useCanvas(430, ({ ctx, w, h }) => {
    background(ctx, w, h)
    const d = state.current
    const dad = BLOOD[d.father]
    const mom = BLOOD[d.mother]
    const cs = []
    for (const a of dad.alleles) {
      for (const b of mom.alleles) cs.push([a, b].sort().join(''))
    }
    const typeOf = (g) => {
      if (g.includes('IA') && g.includes('IB')) return 'AB'
      if (g.includes('IA')) return 'A'
      if (g.includes('IB')) return 'B'
      return 'O'
    }

    const cx = w / 2
    const size = Math.min(78, w / 7)
    const top = 110

    label(ctx, '父亲', cx - size * 1.7, top - 20, { align: 'center', size: 12, color: dad.color })
    label(ctx, dad.label, cx - size * 1.7, top - 4, { align: 'center', size: 13 })
    label(ctx, '母亲', cx + size * 1.7, top - 20, { align: 'center', size: 12, color: mom.color })
    label(ctx, mom.label, cx + size * 1.7, top - 4, { align: 'center', size: 13 })

    // 表头
    ;['', ...mom.alleles].forEach((text, i) => {
      if (!text) return
      const x = cx + (i - 0.5) * size
      ctx.fillStyle = 'rgba(148, 163, 184, 0.08)'
      ctx.fillRect(x - size / 2, top, size, size)
      ctx.strokeStyle = 'rgba(148, 163, 184, 0.2)'
      ctx.strokeRect(x - size / 2, top, size, size)
      label(ctx, text, x, top + size / 2 + 5, { align: 'center', size: 14, color: mom.color })
    })
    dad.alleles.forEach((allele, r) => {
      const y = top + size + r * size
      ctx.fillStyle = 'rgba(148, 163, 184, 0.08)'
      ctx.fillRect(cx - 1.5 * size, y, size, size)
      ctx.strokeStyle = 'rgba(148, 163, 184, 0.2)'
      ctx.strokeRect(cx - 1.5 * size, y, size, size)
      label(ctx, allele, cx - size, y + size / 2 + 5, { align: 'center', size: 14, color: dad.color })

      mom.alleles.forEach((other, c) => {
        const g = [allele, other].sort().join('')
        const type = typeOf(g)
        const x = cx + (c - 0.5) * size
        ctx.fillStyle = `${BLOOD[type].color}26`
        ctx.fillRect(x - size / 2, y, size, size)
        ctx.strokeStyle = 'rgba(148, 163, 184, 0.25)'
        ctx.strokeRect(x - size / 2, y, size, size)
        label(ctx, g, x, y + size / 2 - 2, { align: 'center', size: 12, color: 'rgba(226, 232, 240, 0.9)' })
        label(ctx, type, x, y + size / 2 + 17, { align: 'center', size: 11, color: BLOOD[type].color })
      })
    })

    // 概率条
    const barY = top + size * 3 + 48
    const types = ['A', 'B', 'AB', 'O']
    let offset = 0
    const barW = Math.min(w - 120, 460)
    const startX = cx - barW / 2
    const counts = { A: 0, B: 0, AB: 0, O: 0 }
    cs.forEach((g) => {
      counts[typeOf(g)] += 1
    })
    types.forEach((type) => {
      const frac = counts[type] / cs.length
      if (frac > 0) {
        ctx.fillStyle = BLOOD[type].color
        ctx.fillRect(startX + offset * barW, barY, frac * barW, 22)
        if (frac > 0.14) {
          label(ctx, `${type} ${(frac * 100).toFixed(0)}%`, startX + (offset + frac / 2) * barW, barY + 15, {
            align: 'center',
            size: 11,
            color: '#0b1220',
            weight: 700,
          })
        }
        offset += frac
      }
    })
    label(ctx, '子代血型概率', cx, barY - 10, { align: 'center', size: 12 })
    label(ctx, '父母各提供一个等位基因', cx, barY + 52, {
      align: 'center',
      size: 11,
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
            label="父亲血型"
            value={father}
            options={Object.entries(BLOOD).map(([id, v]) => ({ value: id, label: v.label }))}
            onChange={setFather}
          />
          <Choice
            label="母亲血型"
            value={mother}
            options={Object.entries(BLOOD).map(([id, v]) => ({ value: id, label: v.label }))}
            onChange={setMother}
          />
          <div className="control control-actions">
            <button className="btn ghost small" onClick={() => { setFather('A'); setMother('B') }}>
              重置
            </button>
          </div>
        </>
      }
      readouts={[
        { label: '父亲基因型', value: f.alleles.join(' ') },
        { label: '母亲基因型', value: m.alleles.join(' ') },
        { label: '子代可能血型', value: Object.entries(counts).filter(([, n]) => n > 0).map(([t]) => t).join(' / ') },
        { label: 'O 型概率', value: `${((counts.O / total) * 100).toFixed(0)}%` },
      ]}
      note="ABO 血型由 IA、IB、i 三个等位基因决定。IA 和 IB 对 i 显性，IA 与 IB 共显性。父母各提供一个等位基因，组合决定子代血型。"
    />
  )
}

/* 5. 食物链能量 */
const LEVELS = [
  { name: '生产者', example: '草', color: '#4ade80' },
  { name: '初级消费者', example: '兔', color: '#fbbf24' },
  { name: '次级消费者', example: '狐', color: '#fb923c' },
  { name: '三级消费者', example: '狼', color: '#f87171' },
  { name: '四级消费者', example: '虎', color: '#c084fc' },
]

export function FoodChainDemo() {
  const [efficiency, setEfficiency] = useState(15)
  const [levels, setLevels] = useState(4)
  const state = useRef({ efficiency, levels })
  useEffect(() => {
    state.current = { efficiency, levels }
  }, [efficiency, levels])

  const energies = [10000]
  for (let i = 1; i < levels; i++) energies.push(energies[i - 1] * (efficiency / 100))

  const { wrapRef, canvasRef } = useCanvas(460, ({ ctx, w, h, t }) => {
    background(ctx, w, h)
    const d = state.current
    const ens = [10000]
    for (let i = 1; i < d.levels; i++) ens.push(ens[i - 1] * (d.efficiency / 100))
    const baseY = h - 70
    const maxH = h - 160
    const n = d.levels
    const gap = Math.min(120, (w - 120) / n)
    const startX = w / 2 - ((n - 1) * gap) / 2
    const maxEnergy = ens[0]

    for (let i = 0; i < n; i++) {
      const x = startX + i * gap
      const bh = Math.max(8, (ens[i] / maxEnergy) * maxH)
      const meta = LEVELS[i]
      const bw = Math.min(gap * 0.62, 96)
      const grad = ctx.createLinearGradient(x, baseY - bh, x, baseY)
      grad.addColorStop(0, `${meta.color}dd`)
      grad.addColorStop(1, `${meta.color}44`)
      ctx.fillStyle = grad
      ctx.beginPath()
      ctx.roundRect(x - bw / 2, baseY - bh, bw, bh, 6)
      ctx.fill()
      ctx.strokeStyle = `${meta.color}cc`
      ctx.lineWidth = 1.5
      ctx.stroke()

      label(ctx, `${ens[i].toFixed(0)}`, x, baseY - bh - 8, {
        align: 'center',
        size: 11,
        color: meta.color,
      })
      label(ctx, meta.name, x, baseY + 20, { align: 'center', size: 11 })
      label(ctx, meta.example, x, baseY + 36, {
        align: 'center',
        size: 10,
        color: 'rgba(148, 163, 184, 0.75)',
      })

      if (i > 0) {
        const px = x - gap
        const py = baseY - ((ens[i - 1] / maxEnergy) * maxH) / 2
        const arrowX = (px + x) / 2
        arrow(ctx, arrowX - 14, py - 18, arrowX + 14, py - 18, 'rgba(148, 163, 184, 0.6)', 2)
        label(ctx, `${d.efficiency}%`, arrowX, py - 26, {
          align: 'center',
          size: 10,
          color: 'rgba(251, 191, 36, 0.85)',
        })
      }
    }

    ctx.strokeStyle = 'rgba(148, 163, 184, 0.35)'
    ctx.lineWidth = 1
    ctx.beginPath()
    ctx.moveTo(40, baseY)
    ctx.lineTo(w - 40, baseY)
    ctx.stroke()

    label(ctx, '能量金字塔（相对值）', 20, 30, { size: 13 })
    label(ctx, `顶层剩余 ${((ens[n - 1] / ens[0]) * 100).toFixed(3)}%`, w - 18, 30, {
      align: 'right',
      size: 12,
      color: '#fbbf24',
    })
    label(ctx, t > 0 ? '能量沿食物链单向流动、逐级递减' : '', w / 2, h - 24, {
      align: 'center',
      size: 11,
      color: 'rgba(148, 163, 184, 0.65)',
    })
  })

  return (
    <DemoShell
      wrapRef={wrapRef}
      canvasRef={canvasRef}
      controls={
        <>
          <Range label="能量传递效率" value={efficiency} unit="%" min={1} max={30} step={1} onChange={setEfficiency} />
          <Choice
            label="营养级数量"
            value={levels}
            options={[2, 3, 4, 5].map((n) => ({ value: n, label: `${n} 级` }))}
            onChange={setLevels}
          />
          <div className="control control-actions">
            <button className="btn ghost small" onClick={() => { setEfficiency(15); setLevels(4) }}>
              重置
            </button>
          </div>
        </>
      }
      readouts={[
        { label: '生产者能量', value: '10000' },
        { label: '最高营养级', value: energies[energies.length - 1].toFixed(1) },
        { label: '总传递效率', value: `${((energies[energies.length - 1] / 10000) * 100).toFixed(3)}%` },
        { label: '食物链级数', value: `${levels} 级` },
      ]}
      note="能量沿食物链单向流动、逐级递减，传递效率通常只有 10%–20%。营养级越多，顶层获得的能量越少，所以食物链一般不超过五个营养级。"
    />
  )
}

/* 6. 种群增长 */
export function PopulationDemo() {
  const [rate, setRate] = useState(0.6)
  const [capacity, setCapacity] = useState(600)
  const [logistic, setLogistic] = useState(true)
  const [running, setRunning] = useState(true)
  const state = useRef({ rate, capacity, logistic, running })
  const sim = useRef({ t: 0, n: 20 })

  useEffect(() => {
    state.current = { rate, capacity, logistic, running }
    sim.current = { t: 0, n: 20 }
  }, [rate, capacity, logistic, running])
  useTicker(running, 200)

  const { wrapRef, canvasRef } = useCanvas(450, ({ ctx, w, h, dt }) => {
    background(ctx, w, h)
    const d = state.current
    const s = sim.current
    if (d.running) {
      const dtv = dt * 0.9
      s.t += dtv
      if (d.logistic) {
        s.n += d.rate * s.n * (1 - s.n / d.capacity) * dtv
      } else {
        s.n *= Math.exp(d.rate * dtv)
      }
      s.n = Math.min(s.n, d.capacity * 2.4)
    }

    const gx = 64
    const gy = 54
    const gw = w - 110
    const gh = h - 140
    const maxN = Math.max(d.capacity * 1.2, s.n * 1.1, 40)
    const tMax = 24
    const X = (tt) => gx + (clamp(tt, 0, tMax) / tMax) * gw
    const Y = (n) => gy + gh - clamp(n / maxN, 0, 1) * gh

    ctx.strokeStyle = 'rgba(148, 163, 184, 0.22)'
    ctx.lineWidth = 1
    for (let i = 0; i <= 4; i++) {
      const y = gy + (gh * i) / 4
      ctx.beginPath()
      ctx.moveTo(gx, y)
      ctx.lineTo(gx + gw, y)
      ctx.stroke()
      label(ctx, `${Math.round(maxN * (1 - i / 4))}`, gx - 8, y + 4, {
        align: 'right',
        size: 9,
        color: 'rgba(148, 163, 184, 0.6)',
      })
    }
    ctx.strokeStyle = 'rgba(148, 163, 184, 0.45)'
    ctx.beginPath()
    ctx.moveTo(gx, gy)
    ctx.lineTo(gx, gy + gh)
    ctx.lineTo(gx + gw, gy + gh)
    ctx.stroke()

    if (d.logistic) {
      ctx.setLineDash([5, 5])
      ctx.strokeStyle = 'rgba(251, 191, 36, 0.5)'
      ctx.beginPath()
      ctx.moveTo(gx, Y(d.capacity))
      ctx.lineTo(gx + gw, Y(d.capacity))
      ctx.stroke()
      ctx.setLineDash([])
      label(ctx, `K = ${d.capacity}`, gx + gw, Y(d.capacity) - 7, {
        align: 'right',
        size: 10,
        color: '#fbbf24',
      })
    }

    ctx.strokeStyle = '#38bdf8'
    ctx.lineWidth = 2.4
    ctx.beginPath()
    for (let i = 0; i <= 240; i++) {
      const tt = (i / 240) * tMax
      let n
      if (d.logistic) {
        n = d.capacity / (1 + ((d.capacity - 20) / 20) * Math.exp(-d.rate * tt))
      } else {
        n = 20 * Math.exp(d.rate * tt)
      }
      const x = X(tt)
      const y = Y(n)
      if (i === 0) ctx.moveTo(x, y)
      else ctx.lineTo(x, y)
    }
    ctx.stroke()

    const px = X(s.t)
    const py = Y(s.n)
    ctx.beginPath()
    ctx.arc(px, py, 5, 0, Math.PI * 2)
    ctx.fillStyle = '#f8fafc'
    ctx.fill()
    ctx.strokeStyle = '#38bdf8'
    ctx.lineWidth = 2
    ctx.stroke()

    label(ctx, '时间', gx + gw, gy + gh + 24, { align: 'right', size: 10, color: 'rgba(148, 163, 184, 0.7)' })
    label(ctx, '种群数量 N', gx - 48, gy - 14, { size: 10, color: 'rgba(148, 163, 184, 0.7)' })
    label(ctx, `N = ${s.n.toFixed(0)} · t = ${s.t.toFixed(1)}`, 20, 28, { size: 13 })
    label(ctx, d.logistic ? 'S 形增长（资源有限）' : 'J 形增长（资源无限）', w - 18, 28, {
      align: 'right',
      size: 12,
      color: d.logistic ? '#4ade80' : '#f87171',
    })
  })

  return (
    <DemoShell
      wrapRef={wrapRef}
      canvasRef={canvasRef}
      controls={
        <>
          <Choice
            label="增长模型"
            value={logistic ? 'logistic' : 'exponential'}
            options={[
              { value: 'logistic', label: '逻辑斯谛（S 形）' },
              { value: 'exponential', label: '指数（J 形）' },
            ]}
            onChange={(v) => setLogistic(v === 'logistic')}
          />
          <Range label="增长率 r" value={rate} display={rate.toFixed(2)} min={0.1} max={1.2} step={0.05} onChange={setRate} />
          <Range label="环境容纳量 K" value={capacity} min={100} max={1200} step={50} onChange={setCapacity} />
          <div className="control control-actions">
            <button className="btn primary small" onClick={() => setRunning((v) => !v)}>
              {running ? '暂停' : '继续'}
            </button>
            <button className="btn ghost small" onClick={() => { sim.current = { t: 0, n: 20 } }}>
              重新开始
            </button>
          </div>
        </>
      }
      readouts={[
        { label: '当前数量', value: sim.current.n.toFixed(0) },
        { label: '环境容纳量 K', value: `${capacity}` },
        { label: '增长模型', value: logistic ? '逻辑斯谛增长' : '指数增长' },
        { label: '增长速率', value: logistic ? '接近 K 时趋近 0' : '持续增大' },
      ]}
      note="资源无限时种群呈 J 形指数增长；资源有限时，随着数量接近环境容纳量 K，增长逐渐变慢并稳定下来，呈 S 形曲线。"
    />
  )
}

/* 7. 有丝分裂 */
const STAGES = [
  { name: '间期', desc: 'DNA 复制，蛋白质合成，细胞适度生长', progress: 0 },
  { name: '前期', desc: '染色体出现，核膜核仁逐渐消失，纺锤体形成', progress: 0.25 },
  { name: '中期', desc: '染色体着丝点排列在赤道板上，形态最清晰', progress: 0.5 },
  { name: '后期', desc: '着丝点分裂，姐妹染色单体分开移向两极', progress: 0.75 },
  { name: '末期', desc: '染色体解螺旋，核膜核仁重建，细胞一分为二', progress: 1 },
]

export function MitosisDemo() {
  const [stage, setStage] = useState(0)

  const { wrapRef, canvasRef } = useCanvas(440, ({ ctx, w, h, t }) => {
    background(ctx, w, h)
    const idx = stage
    const cx = w / 2
    const cy = h / 2 - 10
    const R = Math.min(150, w * 0.22)

    // 细胞轮廓
    const split = idx === 4 ? clamp((t % 1) * 2, 0, 1) : 0
    ctx.strokeStyle = 'rgba(251, 191, 36, 0.75)'
    ctx.lineWidth = 3
    ctx.fillStyle = 'rgba(251, 191, 36, 0.06)'
    if (idx === 4) {
      const off = 26 * split
      for (const dir of [-1, 1]) {
        ctx.beginPath()
        ctx.ellipse(cx + dir * (R * 0.55 + off), cy, R * 0.72, R, 0, 0, Math.PI * 2)
        ctx.fill()
        ctx.stroke()
      }
    } else {
      ctx.beginPath()
      ctx.ellipse(cx, cy, R, R * 0.88, 0, 0, Math.PI * 2)
      ctx.fill()
      ctx.stroke()
    }

    // 核膜
    if (idx <= 1) {
      ctx.strokeStyle = 'rgba(192, 132, 252, 0.6)'
      ctx.lineWidth = 2
      ctx.setLineDash([4, 4])
      ctx.beginPath()
      ctx.ellipse(cx, cy, R * 0.7, R * 0.62, 0, 0, Math.PI * 2)
      ctx.stroke()
      ctx.setLineDash([])
      if (idx === 0) {
        ctx.beginPath()
        ctx.arc(cx + R * 0.26, cy - R * 0.18, 13, 0, Math.PI * 2)
        ctx.fillStyle = 'rgba(192, 132, 252, 0.65)'
        ctx.fill()
      }
    }

    // 染色体
    const drawChromosome = (x, y, angle, color, splitGap = 0) => {
      ctx.save()
      ctx.translate(x, y)
      ctx.rotate(angle)
      for (const dir of [-1, 1]) {
        ctx.beginPath()
        ctx.roundRect(dir > 0 ? splitGap / 2 : -splitGap / 2 - 7, -21, 7, 42, 3.5)
        ctx.fillStyle = color
        ctx.fill()
      }
      ctx.restore()
    }

    if (idx === 0) {
      // 染色质丝
      for (let i = 0; i < 5; i++) {
        ctx.strokeStyle = `rgba(56, 189, 248, ${0.3 + i * 0.1})`
        ctx.lineWidth = 2
        ctx.beginPath()
        for (let k = 0; k <= 24; k++) {
          const a = (k / 24) * Math.PI * 3 + i
          const r = R * 0.46 + Math.sin(a * 2 + i) * 12
          const x = cx + Math.cos(a) * r
          const y = cy + Math.sin(a) * r * 0.7
          if (k === 0) ctx.moveTo(x, y)
          else ctx.lineTo(x, y)
        }
        ctx.stroke()
      }
    } else if (idx === 1) {
      for (let i = 0; i < 4; i++) {
        const a = (i / 4) * Math.PI * 2 + 0.4
        drawChromosome(cx + Math.cos(a) * R * 0.38, cy + Math.sin(a) * R * 0.34, a, 'rgba(56, 189, 248, 0.9)')
      }
    } else if (idx === 2) {
      for (let i = 0; i < 4; i++) {
        drawChromosome(cx - R * 0.36 + i * R * 0.24, cy, 0, 'rgba(56, 189, 248, 0.95)')
      }
      ctx.setLineDash([3, 4])
      ctx.strokeStyle = 'rgba(251, 191, 36, 0.5)'
      ctx.beginPath()
      ctx.moveTo(cx - R * 0.6, cy)
      ctx.lineTo(cx + R * 0.6, cy)
      ctx.stroke()
      ctx.setLineDash([])
    } else if (idx === 3) {
      for (let i = 0; i < 4; i++) {
        const y = cy - 34 + (i % 2) * 68
        drawChromosome(cx - R * 0.52, y, 0.2, 'rgba(56, 189, 248, 0.95)', 32)
        drawChromosome(cx + R * 0.52, y, -0.2, 'rgba(56, 189, 248, 0.95)', 32)
      }
      for (const dir of [-1, 1]) {
        ctx.strokeStyle = 'rgba(148, 163, 184, 0.4)'
        ctx.lineWidth = 1.5
        ctx.beginPath()
        ctx.moveTo(cx + dir * R * 0.2, cy - R * 0.6)
        ctx.lineTo(cx + dir * R * 0.8, cy)
        ctx.lineTo(cx + dir * R * 0.2, cy + R * 0.6)
        ctx.stroke()
      }
    } else {
      for (const dir of [-1, 1]) {
        for (let i = 0; i < 3; i++) {
          drawChromosome(cx + dir * (R * 0.5 + 26 * split), cy - 24 + i * 24, 0.1, 'rgba(56, 189, 248, 0.8)', 12)
        }
      }
      ctx.strokeStyle = 'rgba(251, 191, 36, 0.6)'
      ctx.lineWidth = 2
      ctx.setLineDash([6, 6])
      ctx.beginPath()
      ctx.moveTo(cx, cy - R * 0.95)
      ctx.lineTo(cx, cy + R * 0.95)
      ctx.stroke()
      ctx.setLineDash([])
    }

    label(ctx, STAGES[idx].name, cx, 34, { align: 'center', size: 16, color: '#38bdf8' })
    label(ctx, STAGES[idx].desc, cx, h - 28, { align: 'center', size: 11, color: 'rgba(148, 163, 184, 0.8)' })
  })

  return (
    <DemoShell
      wrapRef={wrapRef}
      canvasRef={canvasRef}
      controls={
        <>
          <Range label="细胞分裂阶段" value={stage} display={STAGES[stage].name} min={0} max={4} step={1} onChange={setStage} />
          <div className="segmented">
            {STAGES.map((s, i) => (
              <button key={s.name} className={stage === i ? 'active' : ''} onClick={() => setStage(i)}>
                {s.name}
              </button>
            ))}
          </div>
          <div className="control control-actions">
            <button className="btn ghost small" onClick={() => setStage(0)}>
              从头开始
            </button>
          </div>
        </>
      }
      readouts={[
        { label: '当前阶段', value: STAGES[stage].name },
        { label: '染色体数', value: stage === 0 ? '2n（复制后）' : stage === 3 ? '2n → 4n 暂时加倍' : '2n' },
        { label: 'DNA 数', value: stage === 0 ? '4n' : stage === 3 || stage === 4 ? '4n → 2n' : '4n' },
        { label: '子细胞', value: stage === 4 ? '2 个，与母细胞相同' : '尚未形成' },
      ]}
      note="有丝分裂间期完成 DNA 复制；前期染色体出现，中期排列在赤道板上，后期姐妹染色单体分开，末期形成两个染色体数目与母细胞相同的子细胞。"
    />
  )
}
