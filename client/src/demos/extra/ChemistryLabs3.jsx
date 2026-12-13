import { useEffect, useRef, useState } from 'react'
import { background, label, arrow, DemoShell, Range, Choice, clamp } from './shared.jsx'
import { useCanvas } from './shared.jsx'

const FARADAY = 96485

const PLATE_METALS = {
  cu: { name: '铜', symbol: 'Cu', ion: 'Cu²⁺', M: 63.5, n: 2, rho: 8.96, color: '#fb923c', dark: 'rgba(154, 52, 18, 0.92)' },
  ni: { name: '镍', symbol: 'Ni', ion: 'Ni²⁺', M: 58.7, n: 2, rho: 8.90, color: '#cbd5e1', dark: 'rgba(100, 116, 139, 0.92)' },
  ag: { name: '银', symbol: 'Ag', ion: 'Ag⁺', M: 107.9, n: 1, rho: 10.49, color: '#e2e8f0', dark: 'rgba(148, 163, 184, 0.92)' },
  zn: { name: '锌', symbol: 'Zn', ion: 'Zn²⁺', M: 65.4, n: 2, rho: 7.14, color: '#93c5fd', dark: 'rgba(59, 130, 246, 0.92)' },
}

function tubeOutline(ctx, x, top, r, bottom) {
  ctx.beginPath()
  ctx.moveTo(x - r, top)
  ctx.lineTo(x - r, bottom - r)
  ctx.quadraticCurveTo(x - r, bottom, x, bottom)
  ctx.quadraticCurveTo(x + r, bottom, x + r, bottom - r)
  ctx.lineTo(x + r, top)
}

function fillTube(ctx, x, top, r, bottom, frac, color) {
  ctx.save()
  tubeOutline(ctx, x, top, r, bottom)
  ctx.clip()
  const liquidTop = bottom - (bottom - top) * clamp(frac, 0, 1)
  ctx.fillStyle = color
  ctx.fillRect(x - r, liquidTop, r * 2, bottom - liquidTop)
  ctx.restore()
}

const SUP = { '-': '⁻', '0': '⁰', '1': '¹', '2': '²', '3': '³', '4': '⁴', '5': '⁵', '6': '⁶', '7': '⁷', '8': '⁸', '9': '⁹' }

function sup(n) {
  return String(n)
    .split('')
    .map((c) => SUP[c] || c)
    .join('')
}

function fmtConc(v) {
  if (v >= 0.01) return `${v.toFixed(3)} mol/L`
  if (v <= 0) return '0 mol/L'
  const e = Math.floor(Math.log10(v))
  const m = v / 10 ** e
  return `${m.toFixed(1)}×10${sup(e)} mol/L`
}

function pHColor(pH) {
  const p = clamp(pH, 0, 14)
  const hue = p <= 7 ? p * 17 : 119 + (p - 7) * 22
  return `hsl(${hue}, 82%, 56%)`
}

function indicatorInfo(kind, pH) {
  if (kind === 'litmus') {
    const color = pH < 5 ? 'rgba(239, 68, 68, 0.88)' : pH <= 8 ? 'rgba(168, 85, 247, 0.88)' : 'rgba(59, 130, 246, 0.9)'
    return {
      title: '石蕊',
      color,
      name: pH < 5 ? '红色' : pH <= 8 ? '紫色' : '蓝色',
      range: '变色范围约 pH 5～8',
      swatches: [
        { label: 'pH < 5 · 红色', color: 'rgba(239, 68, 68, 0.88)' },
        { label: 'pH 5～8 · 紫色', color: 'rgba(168, 85, 247, 0.88)' },
        { label: 'pH > 8 · 蓝色', color: 'rgba(59, 130, 246, 0.9)' },
      ],
    }
  }
  if (kind === 'phenolphthalein') {
    const color = pH < 8.2 ? 'rgba(226, 232, 240, 0.10)' : pH <= 10 ? 'rgba(244, 114, 182, 0.48)' : 'rgba(236, 72, 153, 0.9)'
    return {
      title: '酚酞',
      color,
      name: pH < 8.2 ? '无色' : pH <= 10 ? '浅红色' : '深红色',
      range: '变色范围约 pH 8.2～10',
      swatches: [
        { label: 'pH < 8.2 · 无色', color: 'rgba(226, 232, 240, 0.12)' },
        { label: 'pH 8.2～10 · 浅红', color: 'rgba(244, 114, 182, 0.48)' },
        { label: 'pH > 10 · 深红', color: 'rgba(236, 72, 153, 0.9)' },
      ],
    }
  }
  if (kind === 'methylorange') {
    const color = pH < 3.1 ? 'rgba(239, 68, 68, 0.88)' : pH <= 4.4 ? 'rgba(249, 115, 22, 0.88)' : 'rgba(250, 204, 21, 0.88)'
    return {
      title: '甲基橙',
      color,
      name: pH < 3.1 ? '红色' : pH <= 4.4 ? '橙色' : '黄色',
      range: '变色范围约 pH 3.1～4.4',
      swatches: [
        { label: 'pH < 3.1 · 红色', color: 'rgba(239, 68, 68, 0.88)' },
        { label: 'pH 3.1～4.4 · 橙色', color: 'rgba(249, 115, 22, 0.88)' },
        { label: 'pH > 4.4 · 黄色', color: 'rgba(250, 204, 21, 0.88)' },
      ],
    }
  }
  const name =
    pH < 3 ? '红色' : pH < 6 ? '橙黄色' : pH < 8 ? '绿色' : pH < 10 ? '蓝绿色' : pH < 12 ? '蓝色' : '紫色'
  return {
    title: '万能指示剂',
    color: pHColor(pH),
    name,
    range: '颜色随 pH 连续变化',
    swatches: [0.5, 3.5, 5.5, 7, 8.5, 10.5, 13].map((p) => ({
      label: `pH ${p.toFixed(1)}`,
      color: pHColor(p),
    })),
  }
}

/* 1. 电镀 */
export function ElectroplatingDemo() {
  const [current, setCurrent] = useState(2)
  const [minutes, setMinutes] = useState(30)
  const [metal, setMetal] = useState('cu')
  const data = useRef({ current, minutes, metal })
  useEffect(() => {
    data.current = { current, minutes, metal }
  }, [current, minutes, metal])

  const m = PLATE_METALS[metal]
  const charge = current * minutes * 60
  const mass = (m.M * charge) / (m.n * FARADAY)
  const area = 50
  const thickness = (mass / (m.rho * area)) * 1e4
  const currentDensity = current / 0.5

  const { wrapRef, canvasRef } = useCanvas(440, ({ ctx, w, h, t }) => {
    background(ctx, w, h)
    const d = data.current
    const mm = PLATE_METALS[d.metal]
    const secs = d.minutes * 60
    const dep = (mm.M * d.current * secs) / (mm.n * FARADAY)
    const th = (dep / (mm.rho * 50)) * 1e4
    const tankX = w * 0.5 - 160
    const tankW = 320
    const tankY = 112
    const tankH = h - 178
    const top = tankY + 26
    const bottom = tankY + tankH - 26
    const anodeX = tankX + 68
    const cathodeX = tankX + tankW - 68

    ctx.fillStyle = 'rgba(30, 64, 175, 0.16)'
    ctx.strokeStyle = 'rgba(148, 163, 184, 0.55)'
    ctx.lineWidth = 2
    ctx.beginPath()
    ctx.roundRect(tankX, tankY, tankW, tankH, 16)
    ctx.fill()
    ctx.stroke()

    ctx.fillStyle = 'rgba(56, 189, 248, 0.12)'
    ctx.fillRect(tankX + 4, tankY + 38, tankW - 8, tankH - 42)

    ctx.fillStyle = mm.dark
    ctx.strokeStyle = mm.color
    ctx.lineWidth = 2
    ctx.beginPath()
    ctx.roundRect(anodeX - 13, top, 26, bottom - top, 5)
    ctx.fill()
    ctx.stroke()

    const coat = clamp(th / 80, 0.06, 1) * 10 + 2
    ctx.fillStyle = mm.color
    ctx.beginPath()
    ctx.roundRect(cathodeX - 13 - coat, top - coat, 26 + coat * 2, bottom - top + coat * 2, 7)
    ctx.fill()
    ctx.fillStyle = 'rgba(100, 116, 139, 0.65)'
    ctx.strokeStyle = 'rgba(203, 213, 225, 0.55)'
    ctx.lineWidth = 1.5
    ctx.beginPath()
    ctx.roundRect(cathodeX - 13, top, 26, bottom - top, 5)
    ctx.fill()
    ctx.stroke()

    ctx.strokeStyle = 'rgba(226, 232, 240, 0.55)'
    ctx.lineWidth = 2
    ctx.beginPath()
    ctx.moveTo(anodeX, top)
    ctx.lineTo(anodeX, tankY - 26)
    ctx.lineTo(w * 0.5 - 18, tankY - 26)
    ctx.moveTo(cathodeX, top)
    ctx.lineTo(cathodeX, tankY - 26)
    ctx.lineTo(w * 0.5 + 18, tankY - 26)
    ctx.stroke()
    ctx.strokeStyle = 'rgba(251, 191, 36, 0.9)'
    ctx.lineWidth = 3
    ctx.beginPath()
    ctx.moveTo(w * 0.5 - 8, tankY - 38)
    ctx.lineTo(w * 0.5 - 8, tankY - 14)
    ctx.moveTo(w * 0.5 + 8, tankY - 32)
    ctx.lineTo(w * 0.5 + 8, tankY - 20)
    ctx.stroke()
    label(ctx, '+', w * 0.5 - 18, tankY - 34, { size: 13, color: '#f87171' })
    label(ctx, '−', w * 0.5 + 18, tankY - 30, { size: 15, color: '#38bdf8' })
    label(ctx, '直流电源', w * 0.5, tankY - 46, { align: 'center', size: 10, color: 'rgba(148, 163, 184, 0.9)' })

    for (let i = 0; i < 14; i++) {
      const phase = (t * 0.22 + i / 14) % 1
      const x = anodeX + 18 + (cathodeX - anodeX - 36) * phase
      const y = top + 22 + ((i * 37) % Math.max(20, bottom - top - 44))
      ctx.fillStyle = mm.color
      ctx.beginPath()
      ctx.arc(x, y + Math.sin(t * 2 + i) * 4, 3.2, 0, Math.PI * 2)
      ctx.fill()
    }
    arrow(ctx, anodeX + 30, tankY + 54, cathodeX - 30, tankY + 54, 'rgba(251, 191, 36, 0.55)', 1.5)

    for (let i = 0; i < 8; i++) {
      const yy = top + 14 + ((i * 41) % Math.max(20, bottom - top - 28))
      ctx.fillStyle = `rgba(255, 255, 255, ${0.3 + 0.22 * Math.sin(t * 3 + i)})`
      ctx.beginPath()
      ctx.arc(cathodeX - 13 - coat, yy, 1.8, 0, Math.PI * 2)
      ctx.fill()
    }

    label(ctx, '电镀原理示意', 18, 26, { size: 13 })
    label(ctx, `${mm.ion} + ${mm.n}e⁻ → ${mm.symbol}`, 18, 48, { size: 12, color: mm.color })
    label(ctx, `镀层厚度 ${th.toFixed(1)} µm`, w - 18, 26, { align: 'right', size: 12, color: '#fbbf24' })
    label(ctx, '阳极溶解', anodeX, bottom + 18, { align: 'center', size: 10, color: 'rgba(251, 191, 36, 0.9)' })
    label(ctx, '阴极析出', cathodeX, bottom + 18, { align: 'center', size: 10, color: '#4ade80' })
    label(ctx, '阳离子迁移方向', w * 0.5, tankY + 46, { align: 'center', size: 9, color: 'rgba(148, 163, 184, 0.8)' })
  })

  return (
    <DemoShell
      wrapRef={wrapRef}
      canvasRef={canvasRef}
      controls={
        <>
          <Range label="电流" value={current} display={`${current.toFixed(1)} A`} min={0.5} max={5} step={0.1} onChange={setCurrent} />
          <Range label="通电时间" value={minutes} unit=" min" min={5} max={60} step={1} onChange={setMinutes} />
          <Choice
            label="镀层金属"
            value={metal}
            onChange={setMetal}
            options={[
              { value: 'cu', label: '铜' },
              { value: 'ni', label: '镍' },
              { value: 'ag', label: '银' },
              { value: 'zn', label: '锌' },
            ]}
          />
        </>
      }
      readouts={[
        { label: '通过电量', value: `${(charge / 1000).toFixed(2)} kC` },
        { label: '析出质量', value: `${mass.toFixed(3)} g` },
        { label: '镀层厚度', value: `${thickness.toFixed(1)} µm`, color: '#fbbf24' },
        { label: '电流密度', value: `${currentDensity.toFixed(1)} A/dm²` },
      ]}
      note="电镀是电解的应用：阳极镀层金属溶解，阴极工件表面析出金属。由 m = MIt/(nF) 可算析出质量，再除以密度和受镀面积得到平均厚度；实际电流效率低于 100%，镀层厚度也不会完全均匀。"
    />
  )
}

/* 2. 金属腐蚀与防护 */
export function CorrosionDemo() {
  const [humidity, setHumidity] = useState(60)
  const [salt, setSalt] = useState(2)
  const [coating, setCoating] = useState('none')
  const data = useRef({ humidity, salt, coating })
  useEffect(() => {
    data.current = { humidity, salt, coating }
  }, [humidity, salt, coating])

  const humidityFactor = (humidity / 60) ** 1.8
  const saltFactor = 1 + salt * 0.45
  const coatingFactor = coating === 'none' ? 1 : coating === 'paint' ? 0.08 : 0.25
  const rate = 0.35 * humidityFactor * saltFactor * coatingFactor
  const rustArea = clamp(rate * 80, 2, 96)
  const level = rate < 0.1 ? '轻微' : rate < 0.5 ? '中等' : rate < 1.2 ? '较重' : '严重'

  const { wrapRef, canvasRef } = useCanvas(440, ({ ctx, w, h, t }) => {
    background(ctx, w, h)
    const d = data.current
    const hf = (d.humidity / 60) ** 1.8
    const sf = 1 + d.salt * 0.45
    const cf = d.coating === 'none' ? 1 : d.coating === 'paint' ? 0.08 : 0.25
    const rr = 0.35 * hf * sf * cf
    const area = clamp(rr * 80, 2, 96)
    const plateW = Math.min(270, w - 110)
    const plateH = h - 186
    const px = w * 0.5 - plateW / 2
    const py = 96

    ctx.fillStyle = 'rgba(100, 116, 139, 0.45)'
    ctx.strokeStyle = 'rgba(203, 213, 225, 0.55)'
    ctx.lineWidth = 2
    ctx.beginPath()
    ctx.roundRect(px, py, plateW, plateH, 10)
    ctx.fill()
    ctx.stroke()

    ctx.strokeStyle = 'rgba(226, 232, 240, 0.10)'
    ctx.lineWidth = 1
    for (let i = 1; i < 6; i++) {
      const yy = py + (plateH * i) / 6
      ctx.beginPath()
      ctx.moveTo(px + 8, yy)
      ctx.lineTo(px + plateW - 8, yy)
      ctx.stroke()
    }

    const spots = Math.max(3, Math.round(area / 3))
    for (let i = 0; i < spots; i++) {
      const x = px + 16 + ((i * 67) % Math.max(20, plateW - 32))
      const y = py + 16 + ((i * 43) % Math.max(20, plateH - 32))
      const r = 4 + (i % 5) * 1.8 + area * 0.045
      ctx.fillStyle = `rgba(194, 65, 12, ${0.4 + (i % 3) * 0.12})`
      ctx.beginPath()
      ctx.arc(x, y + Math.sin(t * 1.2 + i) * 1.6, r, 0, Math.PI * 2)
      ctx.fill()
      ctx.fillStyle = 'rgba(120, 53, 15, 0.55)'
      ctx.beginPath()
      ctx.arc(x + 1, y + 1, r * 0.45, 0, Math.PI * 2)
      ctx.fill()
    }

    if (d.humidity > 45) {
      const drops = Math.round(d.humidity / 12)
      for (let i = 0; i < drops; i++) {
        const x = px + 14 + ((i * 53) % Math.max(20, plateW - 28))
        const y = py + 14 + ((i * 71) % Math.max(20, plateH - 28))
        ctx.fillStyle = `rgba(125, 211, 252, ${0.18 + d.humidity / 300})`
        ctx.beginPath()
        ctx.arc(x, y, 2.4 + (i % 3), 0, Math.PI * 2)
        ctx.fill()
      }
    }

    if (d.salt > 0.5) {
      const crystals = Math.round(d.salt * 4)
      for (let i = 0; i < crystals; i++) {
        const x = px + 18 + ((i * 61) % Math.max(20, plateW - 36))
        const y = py + 18 + ((i * 29) % Math.max(20, plateH - 36))
        ctx.fillStyle = 'rgba(241, 245, 249, 0.75)'
        ctx.fillRect(x, y, 3, 3)
      }
    }

    if (d.coating === 'paint') {
      ctx.fillStyle = 'rgba(56, 189, 248, 0.20)'
      ctx.fillRect(px + 2, py + 2, plateW - 4, plateH - 4)
      ctx.strokeStyle = 'rgba(186, 230, 253, 0.35)'
      ctx.lineWidth = 5
      for (let i = 0; i < 7; i++) {
        const yy = py + 12 + (i * (plateH - 24)) / 7
        ctx.beginPath()
        ctx.moveTo(px + 8, yy)
        ctx.lineTo(px + plateW - 8, yy + 8)
        ctx.stroke()
      }
    } else if (d.coating === 'oil') {
      ctx.fillStyle = 'rgba(250, 204, 21, 0.12)'
      ctx.fillRect(px + 2, py + 2, plateW - 4, plateH - 4)
      ctx.strokeStyle = 'rgba(254, 240, 138, 0.35)'
      ctx.lineWidth = 2
      for (let i = 0; i < 5; i++) {
        ctx.beginPath()
        ctx.ellipse(px + 30 + i * 42, py + 24 + (i % 2) * 34, 16, 5, -0.3, 0, Math.PI * 2)
        ctx.stroke()
      }
    }

    label(ctx, '铁片腐蚀与防护', 18, 26, { size: 13 })
    label(ctx, `腐蚀速率 ${rr.toFixed(2)} mm/a`, w - 18, 26, {
      align: 'right',
      size: 12,
      color: rr > 0.5 ? '#f87171' : rr > 0.15 ? '#fbbf24' : '#4ade80',
    })
    label(
      ctx,
      d.coating === 'none' ? '无保护层：水和氧气直接接触铁片' : d.coating === 'paint' ? '油漆层隔绝水和氧气' : '矿物油膜隔绝水和氧气',
      w * 0.5,
      h - 22,
      { align: 'center', size: 11, color: d.coating === 'none' ? '#f87171' : '#4ade80' },
    )
  })

  return (
    <DemoShell
      wrapRef={wrapRef}
      canvasRef={canvasRef}
      controls={
        <>
          <Range label="空气湿度" value={humidity} unit="%" min={20} max={95} step={5} onChange={setHumidity} />
          <Range label="表面盐分" value={salt} display={`${salt.toFixed(1)}%`} min={0} max={5} step={0.5} onChange={setSalt} />
          <Choice
            label="防护方式"
            value={coating}
            onChange={setCoating}
            options={[
              { value: 'none', label: '无防护' },
              { value: 'paint', label: '刷油漆' },
              { value: 'oil', label: '涂矿物油' },
            ]}
          />
        </>
      }
      readouts={[
        { label: '腐蚀速率', value: `${rate.toFixed(2)} mm/a` },
        { label: '锈蚀面积', value: `${rustArea.toFixed(0)}%`, color: rustArea > 60 ? '#f87171' : '#fbbf24' },
        { label: '保护层', value: coating === 'none' ? '无' : coating === 'paint' ? '油漆层' : '矿物油膜' },
        { label: '腐蚀等级', value: level },
      ]}
      note="钢铁在潮湿空气中主要发生吸氧腐蚀。水膜是电化学腐蚀的必要条件，湿度越大越容易形成连续水膜；盐分提高水膜导电性并破坏钝化膜，会加速锈蚀。刷漆、涂油或镀锌都能隔离水和氧气，从而减缓腐蚀。"
    />
  )
}

/* 3. 硬水与软水 */
export function HardWaterDemo() {
  const [concentration, setConcentration] = useState(3)
  const [soap, setSoap] = useState(6)
  const data = useRef({ concentration, soap })
  useEffect(() => {
    data.current = { concentration, soap }
  }, [concentration, soap])

  const hardness = concentration * 100
  const category = hardness < 60 ? '软水' : hardness < 120 ? '中等硬水' : hardness < 180 ? '硬水' : '极硬水'
  const foamSoft = clamp(soap * 0.55, 0.2, 8)
  const foamHard = clamp((soap * 0.55) / (1 + hardness / 120), 0.2, 8)

  const { wrapRef, canvasRef } = useCanvas(440, ({ ctx, w, h, t }) => {
    background(ctx, w, h)
    const d = data.current
    const hard = d.concentration * 100
    const fs = clamp(d.soap * 0.55, 0.2, 8)
    const fh = clamp((d.soap * 0.55) / (1 + hard / 120), 0.2, 8)
    const top = 96
    const bottom = h - 116
    const r = 30
    const leftX = w * 0.34
    const rightX = w * 0.66
    const liquidFrac = 0.62

    const drawFoam = (x, foamCm, tint) => {
      const liquidTop = bottom - (bottom - top) * liquidFrac
      const foamH = clamp((foamCm / 8) * (bottom - top) * 0.3, 3, 62)
      const foamTop = liquidTop - foamH
      ctx.fillStyle = tint
      ctx.beginPath()
      ctx.roundRect(x - r + 3, foamTop, r * 2 - 6, foamH, 8)
      ctx.fill()
      for (let i = 0; i < 22; i++) {
        const bx = x - r + 8 + ((i * 17) % (r * 2 - 16))
        const by = foamTop + 4 + ((i * 11) % Math.max(4, foamH - 6))
        ctx.fillStyle = 'rgba(248, 250, 252, 0.55)'
        ctx.beginPath()
        ctx.arc(bx, by + Math.sin(t * 2 + i) * 1.2, 1.8 + (i % 3) * 0.8, 0, Math.PI * 2)
        ctx.fill()
      }
    }

    fillTube(ctx, leftX, top, r, bottom, liquidFrac, 'rgba(125, 211, 252, 0.28)')
    fillTube(ctx, rightX, top, r, bottom, liquidFrac, 'rgba(186, 230, 253, 0.30)')
    drawFoam(leftX, fs, 'rgba(241, 245, 249, 0.30)')
    drawFoam(rightX, fh, 'rgba(241, 245, 249, 0.28)')

    const ions = Math.round(d.concentration * 9)
    for (let i = 0; i < Math.min(ions, 48); i++) {
      const x = rightX - r + 8 + ((i * 29) % (r * 2 - 16))
      const y = bottom - 12 - ((i * 31) % Math.max(12, (bottom - top) * liquidFrac - 20))
      ctx.fillStyle = i % 2 === 0 ? 'rgba(251, 191, 36, 0.85)' : 'rgba(196, 181, 253, 0.85)'
      ctx.beginPath()
      ctx.arc(x, y + Math.sin(t * 1.6 + i) * 2, 2.2, 0, Math.PI * 2)
      ctx.fill()
    }

    ctx.strokeStyle = 'rgba(203, 213, 225, 0.75)'
    ctx.lineWidth = 2
    tubeOutline(ctx, leftX, top, r, bottom)
    ctx.stroke()
    tubeOutline(ctx, rightX, top, r, bottom)
    ctx.stroke()

    label(ctx, '硬水与软水对比', 18, 26, { size: 13 })
    label(ctx, `总硬度 ${hard.toFixed(0)} mg/L`, w - 18, 26, {
      align: 'right',
      size: 12,
      color: hard > 180 ? '#f87171' : hard > 120 ? '#fbbf24' : '#4ade80',
    })
    label(ctx, '蒸馏水', leftX, bottom + 24, { align: 'center', size: 12, color: '#7dd3fc' })
    label(ctx, '水样', rightX, bottom + 24, { align: 'center', size: 12, color: '#fbbf24' })
    label(ctx, `泡沫 ${fs.toFixed(1)} cm`, leftX, bottom + 44, { align: 'center', size: 10, color: 'rgba(148, 163, 184, 0.9)' })
    label(ctx, `泡沫 ${fh.toFixed(1)} cm`, rightX, bottom + 44, { align: 'center', size: 10, color: 'rgba(148, 163, 184, 0.9)' })
    label(ctx, 'Ca²⁺ / Mg²⁺', rightX + r - 4, top + 16, { align: 'right', size: 9, color: 'rgba(251, 191, 36, 0.85)' })
  })

  return (
    <DemoShell
      wrapRef={wrapRef}
      canvasRef={canvasRef}
      controls={
        <>
          <Range label="钙镁离子浓度" value={concentration} display={`${concentration.toFixed(1)} mmol/L`} min={0} max={6} step={0.1} onChange={setConcentration} />
          <Range label="肥皂加入量" value={soap} display={`${soap.toFixed(1)} 滴`} min={1} max={10} step={0.5} onChange={setSoap} />
        </>
      }
      readouts={[
        { label: '总硬度', value: `${hardness.toFixed(0)} mg/L（以 CaCO₃ 计）` },
        { label: '水的类别', value: category, color: hardness > 180 ? '#f87171' : hardness > 120 ? '#fbbf24' : '#4ade80' },
        { label: '水样泡沫', value: `${foamHard.toFixed(1)} cm` },
        { label: '钙镁离子浓度', value: `${concentration.toFixed(1)} mmol/L` },
      ]}
      note="硬水中的 Ca²⁺、Mg²⁺ 会与肥皂生成难溶的脂肪酸钙、脂肪酸镁沉淀，消耗肥皂并减少泡沫。硬度通常折算为 CaCO₃ 质量浓度：1 mmol/L 钙镁离子约相当于 100 mg/L CaCO₃。煮沸只能降低碳酸氢盐引起的暂时硬度。"
    />
  )
}

/* 4. 酸碱指示剂 */
export function IndicatorDemo() {
  const [pH, setPH] = useState(7)
  const [indicator, setIndicator] = useState('litmus')
  const data = useRef({ pH, indicator })
  useEffect(() => {
    data.current = { pH, indicator }
  }, [pH, indicator])

  const info = indicatorInfo(indicator, pH)
  const acidity = pH < 3 ? '强酸性' : pH < 7 ? '弱酸性' : pH === 7 ? '中性' : pH <= 11 ? '弱碱性' : '强碱性'

  const { wrapRef, canvasRef } = useCanvas(440, ({ ctx, w, h, t }) => {
    background(ctx, w, h)
    const d = data.current
    const inf = indicatorInfo(d.indicator, d.pH)
    const x = w * 0.36
    const top = 98
    const bottom = h - 102
    const r = 34

    fillTube(ctx, x, top, r, bottom, 0.66, inf.color)
    ctx.strokeStyle = 'rgba(203, 213, 225, 0.75)'
    ctx.lineWidth = 2
    tubeOutline(ctx, x, top, r, bottom)
    ctx.stroke()
    ctx.strokeStyle = 'rgba(226, 232, 240, 0.35)'
    ctx.lineWidth = 1
    const liquidTop = bottom - (bottom - top) * 0.66
    ctx.beginPath()
    ctx.moveTo(x - r + 2, liquidTop + Math.sin(t * 2) * 1.5)
    ctx.lineTo(x + r - 2, liquidTop + Math.sin(t * 2 + 1) * 1.5)
    ctx.stroke()

    ctx.fillStyle = 'rgba(203, 213, 225, 0.55)'
    ctx.beginPath()
    ctx.roundRect(x - 5, top - 48, 10, 26, 3)
    ctx.fill()
    const dropPhase = (t * 0.9) % 1
    const dropY = top - 30 + dropPhase * 60
    if (dropY < top) {
      ctx.fillStyle = inf.color
      ctx.beginPath()
      ctx.arc(x, dropY, 3.4, 0, Math.PI * 2)
      ctx.fill()
    }

    const panelX = Math.max(w * 0.58, 186)
    const panelW = Math.max(96, Math.min(160, w - panelX - 16))
    label(ctx, inf.title, panelX, 118, { size: 13 })
    label(ctx, `pH = ${d.pH.toFixed(1)}`, panelX, 144, { size: 12 })
    label(ctx, `颜色：${inf.name}`, panelX, 170, { size: 12, color: inf.color })
    label(ctx, inf.range, panelX, 192, { size: 10, color: 'rgba(148, 163, 184, 0.9)' })
    inf.swatches.forEach((s, i) => {
      const yy = 216 + i * 42
      ctx.fillStyle = s.color
      ctx.beginPath()
      ctx.roundRect(panelX, yy, panelW, 26, 6)
      ctx.fill()
      ctx.strokeStyle = 'rgba(226, 232, 240, 0.25)'
      ctx.lineWidth = 1
      ctx.stroke()
      label(ctx, s.label, panelX + 7, yy + 17, { size: 9, color: '#0b1220', weight: 700 })
    })

    label(ctx, '酸碱指示剂', 18, 26, { size: 13 })
    label(ctx, acidity, w - 18, 26, {
      align: 'right',
      size: 12,
      color: d.pH < 7 ? '#f87171' : d.pH > 7 ? '#38bdf8' : '#4ade80',
    })
  })

  return (
    <DemoShell
      wrapRef={wrapRef}
      canvasRef={canvasRef}
      controls={
        <>
          <Range label="溶液 pH" value={pH} display={pH.toFixed(1)} min={0} max={14} step={0.5} onChange={setPH} />
          <Choice
            label="指示剂"
            value={indicator}
            onChange={setIndicator}
            options={[
              { value: 'litmus', label: '石蕊' },
              { value: 'phenolphthalein', label: '酚酞' },
              { value: 'methylorange', label: '甲基橙' },
              { value: 'universal', label: '万能' },
            ]}
          />
        </>
      }
      readouts={[
        { label: '溶液 pH', value: pH.toFixed(1) },
        { label: '酸碱性', value: acidity },
        { label: '指示剂颜色', value: info.name, color: info.color },
        { label: '变色范围', value: info.range.replace('变色范围约 ', '').replace('颜色随 pH 连续变化', '随 pH 连续变化') },
      ]}
      note="指示剂本身是弱有机酸或弱有机碱，pH 改变时两种不同颜色的结构比例发生变化。石蕊适合粗略判断酸碱性，酚酞常用于酸碱滴定终点，甲基橙的变色范围偏酸性，万能指示剂则能连续显示不同 pH 的颜色。"
    />
  )
}

/* 5. pH 计算 */
export function PhCalcDemo() {
  const [exponent, setExponent] = useState(3)
  const [temperature, setTemperature] = useState(25)
  const data = useRef({ exponent, temperature })
  useEffect(() => {
    data.current = { exponent, temperature }
  }, [exponent, temperature])

  const pH = exponent
  const pKw = 14 - 0.023 * (temperature - 25)
  const pOH = pKw - pH
  const neutral = pKw / 2
  const acidity = pH < neutral - 0.05 ? '酸性' : pH > neutral + 0.05 ? '碱性' : '中性'
  const hConc = 10 ** -pH
  const ohConc = 10 ** -pOH

  const { wrapRef, canvasRef } = useCanvas(440, ({ ctx, w, h, t }) => {
    background(ctx, w, h)
    const d = data.current
    const hpH = d.exponent
    const hPkw = 14 - 0.023 * (d.temperature - 25)
    const hPoh = hPkw - hpH
    const hNeutral = hPkw / 2
    const hH = 10 ** -hpH
    const hOH = 10 ** -hPoh
    const bandX = 60
    const bandY = 108
    const bandW = w - 120
    const bandH = 30

    for (let i = 0; i < 28; i++) {
      const p = i / 2
      ctx.fillStyle = pHColor(p)
      ctx.fillRect(bandX + (i / 28) * bandW, bandY, bandW / 28 + 1, bandH)
    }
    ctx.strokeStyle = 'rgba(226, 232, 240, 0.3)'
    ctx.lineWidth = 1
    ctx.strokeRect(bandX, bandY, bandW, bandH)
    for (let i = 0; i <= 14; i += 2) {
      const x = bandX + (i / 14) * bandW
      label(ctx, String(i), x, bandY + bandH + 18, { align: 'center', size: 10, color: 'rgba(148, 163, 184, 0.9)' })
    }

    const markerX = bandX + (hpH / 14) * bandW
    ctx.fillStyle = '#f8fafc'
    ctx.beginPath()
    ctx.moveTo(markerX, bandY - 4)
    ctx.lineTo(markerX - 6, bandY - 14)
    ctx.lineTo(markerX + 6, bandY - 14)
    ctx.closePath()
    ctx.fill()
    ctx.strokeStyle = '#f8fafc'
    ctx.lineWidth = 2
    ctx.beginPath()
    ctx.moveTo(markerX, bandY - 14)
    ctx.lineTo(markerX, bandY + bandH + 4)
    ctx.stroke()
    label(ctx, `pH ${hpH.toFixed(1)}`, markerX, bandY - 20, { align: 'center', size: 11, color: '#f8fafc' })

    const neutralX = bandX + (hNeutral / 14) * bandW
    ctx.setLineDash([4, 4])
    ctx.strokeStyle = 'rgba(74, 222, 128, 0.8)'
    ctx.beginPath()
    ctx.moveTo(neutralX, bandY - 4)
    ctx.lineTo(neutralX, bandY + bandH + 4)
    ctx.stroke()
    ctx.setLineDash([])
    label(ctx, `中性 pH ${hNeutral.toFixed(2)}`, neutralX, bandY + bandH + 36, {
      align: 'center',
      size: 9,
      color: '#4ade80',
    })

    const barX = 112
    const barW = w - 224
    const hLen = clamp((1 - hpH / 14) * barW, 2, barW)
    const ohLen = clamp((hPoh / 14) * barW, 2, barW)
    ctx.fillStyle = 'rgba(15, 23, 42, 0.7)'
    ctx.fillRect(barX, 228, barW, 18)
    ctx.fillRect(barX, 288, barW, 18)
    ctx.fillStyle = 'rgba(248, 113, 113, 0.85)'
    ctx.fillRect(barX, 228, hLen, 18)
    ctx.fillStyle = 'rgba(56, 189, 248, 0.85)'
    ctx.fillRect(barX, 288, ohLen, 18)
    label(ctx, 'c(H⁺)', barX - 8, 241, { align: 'right', size: 11, color: '#f87171' })
    label(ctx, 'c(OH⁻)', barX - 8, 301, { align: 'right', size: 11, color: '#38bdf8' })
    label(ctx, fmtConc(hH), barX + barW, 241, { align: 'right', size: 10, color: 'rgba(226, 232, 240, 0.9)' })
    label(ctx, fmtConc(hOH), barX + barW, 301, { align: 'right', size: 10, color: 'rgba(226, 232, 240, 0.9)' })

    label(ctx, 'pH = −lg c(H⁺)', 18, 26, { size: 13 })
    label(ctx, `${d.temperature.toFixed(0)} ℃ · pKw = ${hPkw.toFixed(2)}`, w - 18, 26, {
      align: 'right',
      size: 11,
      color: 'rgba(148, 163, 184, 0.9)',
    })
    label(ctx, 'pH 越小，c(H⁺) 越大，酸性越强', w * 0.5, h - 22, {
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
          <Range
            label="氢离子浓度数量级"
            value={exponent}
            display={`10⁻${exponent.toFixed(1)} mol/L`}
            min={0}
            max={12}
            step={0.1}
            onChange={setExponent}
          />
          <Range label="温度" value={temperature} unit=" ℃" min={25} max={100} step={5} onChange={setTemperature} />
        </>
      }
      readouts={[
        { label: 'c(H⁺)', value: fmtConc(hConc) },
        { label: 'pH', value: pH.toFixed(1) },
        { label: 'pOH', value: pOH.toFixed(2) },
        { label: '酸碱性', value: acidity, color: acidity === '酸性' ? '#f87171' : acidity === '碱性' ? '#38bdf8' : '#4ade80' },
      ]}
      note="pH 是氢离子浓度常用对数的负值：pH = −lg c(H⁺)。25 ℃ 时 Kw = 1.0×10⁻¹⁴，pH + pOH = 14；温度升高，水的电离增强，Kw 增大，中性点 pH 会低于 7，因此判断酸碱性要看 pH 与 pKw/2 的关系。"
    />
  )
}

/* 6. 气体收集 */
const GAS_INFO = {
  o2: { name: '氧气', formula: 'O₂', color: 'rgba(56, 189, 248, 0.72)', density: 1.43 },
  h2: { name: '氢气', formula: 'H₂', color: 'rgba(74, 222, 128, 0.72)', density: 0.09 },
  co2: { name: '二氧化碳', formula: 'CO₂', color: 'rgba(148, 163, 184, 0.78)', density: 1.98 },
  cl2: { name: '氯气', formula: 'Cl₂', color: 'rgba(250, 204, 21, 0.72)', density: 3.17 },
}

export function GasCollectDemo() {
  const [gas, setGas] = useState('o2')
  const [method, setMethod] = useState('water')
  const [seconds, setSeconds] = useState(30)
  const data = useRef({ gas, method, seconds })
  useEffect(() => {
    data.current = { gas, method, seconds }
  }, [gas, method, seconds])

  const g = GAS_INFO[gas]
  let basePurity = 90
  if (method === 'water') basePurity = gas === 'co2' || gas === 'cl2' ? 82 : 99
  else if (method === 'up') basePurity = gas === 'h2' ? 60 : gas === 'o2' ? 92 : 98
  else basePurity = gas === 'h2' ? 98 : gas === 'o2' ? 65 : 55
  const purity = clamp(basePurity - Math.max(0, 20 - seconds) * 0.6, 40, 99.5)
  const volume = 250 * clamp(seconds / 50, 0, 1)
  const applicable =
    method === 'water' ? gas === 'o2' || gas === 'h2' : method === 'up' ? gas === 'co2' || gas === 'cl2' || gas === 'o2' : gas === 'h2'
  const methodName = method === 'water' ? '排水法' : method === 'up' ? '向上排空气法' : '向下排空气法'

  const { wrapRef, canvasRef } = useCanvas(440, ({ ctx, w, h, t }) => {
    background(ctx, w, h)
    const d = data.current
    const info = GAS_INFO[d.gas]
    let base = 90
    if (d.method === 'water') base = d.gas === 'co2' || d.gas === 'cl2' ? 82 : 99
    else if (d.method === 'up') base = d.gas === 'h2' ? 60 : d.gas === 'o2' ? 92 : 98
    else base = d.gas === 'h2' ? 98 : d.gas === 'o2' ? 65 : 55
    const pur = clamp(base - Math.max(0, 20 - d.seconds) * 0.6, 40, 99.5)
    const fill = clamp(d.seconds / 50, 0, 1)
    const inverted = d.method === 'down'
    const jarW = 112
    const jarH = h - 196
    const jarX = w * 0.5 - jarW / 2
    const jarY = 96
    const gasH = fill * jarH * 0.86
    const alpha = 0.18 + (pur / 100) * 0.5

    if (d.method === 'water') {
      ctx.fillStyle = 'rgba(56, 189, 248, 0.16)'
      ctx.fillRect(jarX + 2, jarY + 2, jarW - 4, jarH - 4)
      ctx.fillStyle = `rgba(186, 230, 253, ${alpha})`
      ctx.fillRect(jarX + 2, jarY + 2, jarW - 4, gasH)
    } else if (d.method === 'up') {
      ctx.fillStyle = 'rgba(15, 23, 42, 0.35)'
      ctx.fillRect(jarX + 2, jarY + 2, jarW - 4, jarH - 4)
      ctx.fillStyle = info.color.replace(/0\.\d+\)/, `${alpha})`)
      ctx.fillRect(jarX + 2, jarY + jarH - gasH, jarW - 4, gasH)
    } else {
      ctx.fillStyle = 'rgba(15, 23, 42, 0.35)'
      ctx.fillRect(jarX + 2, jarY + 2, jarW - 4, jarH - 4)
      ctx.fillStyle = info.color.replace(/0\.\d+\)/, `${alpha})`)
      ctx.fillRect(jarX + 2, jarY + 2, jarW - 4, gasH)
    }

    ctx.strokeStyle = 'rgba(203, 213, 225, 0.8)'
    ctx.lineWidth = 2
    if (!inverted) {
      ctx.beginPath()
      ctx.moveTo(jarX + 12, jarY)
      ctx.quadraticCurveTo(jarX, jarY, jarX, jarY + 12)
      ctx.lineTo(jarX, jarY + jarH - 12)
      ctx.quadraticCurveTo(jarX, jarY + jarH, jarX + 12, jarY + jarH)
      ctx.lineTo(jarX + jarW - 12, jarY + jarH)
      ctx.quadraticCurveTo(jarX + jarW, jarY + jarH, jarX + jarW, jarY + jarH - 12)
      ctx.lineTo(jarX + jarW, jarY + 12)
      ctx.quadraticCurveTo(jarX + jarW, jarY, jarX + jarW - 12, jarY)
      ctx.stroke()
      ctx.beginPath()
      ctx.moveTo(jarX - 5, jarY)
      ctx.lineTo(jarX + 12, jarY)
      ctx.moveTo(jarX + jarW - 12, jarY)
      ctx.lineTo(jarX + jarW + 5, jarY)
      ctx.stroke()
    } else {
      ctx.beginPath()
      ctx.moveTo(jarX, jarY + 12)
      ctx.quadraticCurveTo(jarX, jarY, jarX + 12, jarY)
      ctx.lineTo(jarX + jarW - 12, jarY)
      ctx.quadraticCurveTo(jarX + jarW, jarY, jarX + jarW, jarY + 12)
      ctx.lineTo(jarX + jarW, jarY + jarH - 12)
      ctx.moveTo(jarX + jarW, jarY + jarH - 12)
      ctx.lineTo(jarX + jarW, jarY + 12)
      ctx.moveTo(jarX, jarY + jarH - 12)
      ctx.lineTo(jarX, jarY + 12)
      ctx.stroke()
      ctx.beginPath()
      ctx.moveTo(jarX - 5, jarY + jarH)
      ctx.lineTo(jarX + 12, jarY + jarH)
      ctx.moveTo(jarX + jarW - 12, jarY + jarH)
      ctx.lineTo(jarX + jarW + 5, jarY + jarH)
      ctx.stroke()
    }

    const tubeY = inverted ? jarY + jarH - 34 : jarY + 42
    ctx.strokeStyle = 'rgba(148, 163, 184, 0.75)'
    ctx.lineWidth = 6
    ctx.lineCap = 'round'
    ctx.beginPath()
    ctx.moveTo(34, tubeY)
    ctx.lineTo(jarX + jarW / 2, tubeY)
    if (!inverted) {
      ctx.lineTo(jarX + jarW / 2, jarY + jarH - 28)
    } else {
      ctx.lineTo(jarX + jarW / 2, jarY + jarH - 58)
    }
    ctx.stroke()
    ctx.lineCap = 'butt'

    if (d.method === 'water') {
      for (let i = 0; i < 14; i++) {
        const phase = (t * 0.55 + i / 14) % 1
        const by = jarY + jarH - 30 - phase * (jarH - gasH - 48)
        const bx = jarX + jarW / 2 + Math.sin(t * 2 + i) * (6 + (i % 4) * 3)
        ctx.fillStyle = 'rgba(224, 242, 254, 0.72)'
        ctx.beginPath()
        ctx.arc(bx, by, 2 + (i % 3), 0, Math.PI * 2)
        ctx.fill()
      }
    } else if (d.method === 'up') {
      arrow(ctx, jarX + jarW / 2, jarY + 20, jarX + jarW / 2, jarY - 14, 'rgba(148, 163, 184, 0.6)', 1.5)
      label(ctx, '空气排出', jarX + jarW / 2 + 8, jarY + 12, { size: 9, color: 'rgba(148, 163, 184, 0.8)' })
    } else {
      arrow(ctx, jarX + jarW / 2, jarY + jarH - 12, jarX + jarW / 2, jarY + jarH + 22, 'rgba(148, 163, 184, 0.6)', 1.5)
      label(ctx, '空气排出', jarX + jarW / 2 + 8, jarY + jarH - 4, { size: 9, color: 'rgba(148, 163, 184, 0.8)' })
    }

    label(ctx, '气体收集方法', 18, 26, { size: 13 })
    label(ctx, `${info.name} ${info.formula}`, 18, 48, { size: 11, color: info.color })
    label(ctx, d.method === 'water' ? '排水法' : d.method === 'up' ? '向上排空气法' : '向下排空气法', w - 18, 26, {
      align: 'right',
      size: 12,
      color: '#fbbf24',
    })
    label(ctx, `纯度约 ${pur.toFixed(1)}%`, w - 18, 48, { align: 'right', size: 11, color: '#4ade80' })
    label(ctx, `已收集 ${(250 * fill).toFixed(0)} mL`, w * 0.5, h - 24, { align: 'center', size: 11 })
  })

  return (
    <DemoShell
      wrapRef={wrapRef}
      canvasRef={canvasRef}
      controls={
        <>
          <Choice
            label="待收集气体"
            value={gas}
            onChange={setGas}
            options={[
              { value: 'o2', label: '氧气' },
              { value: 'h2', label: '氢气' },
              { value: 'co2', label: '二氧化碳' },
              { value: 'cl2', label: '氯气' },
            ]}
          />
          <Choice
            label="收集方法"
            value={method}
            onChange={setMethod}
            options={[
              { value: 'water', label: '排水法' },
              { value: 'up', label: '向上排空气' },
              { value: 'down', label: '向下排空气' },
            ]}
          />
          <Range label="收集时间" value={seconds} unit=" s" min={10} max={60} step={5} onChange={setSeconds} />
        </>
      }
      readouts={[
        { label: '收集方法', value: methodName },
        { label: '收集纯度', value: `${purity.toFixed(1)}%`, color: applicable ? '#4ade80' : '#f87171' },
        { label: '已收集体积', value: `${volume.toFixed(0)} mL` },
        { label: '方法适用性', value: applicable ? '适用' : '不适用' },
      ]}
      note="排水法适合不溶于水或微溶于水的气体，如氧气、氢气；向上排空气法适合密度比空气大的气体，如二氧化碳、氯气；向下排空气法适合密度比空气小的氢气。排空气法常混有空气，纯度一般低于排水法，排水法收集的气体则含少量水蒸气。"
    />
  )
}

/* 7. 燃烧热 */
const FUELS = {
  methane: { name: '甲烷', formula: 'CH₄', energy: 55.6, o2PerG: 4.0 },
  ethanol: { name: '乙醇', formula: 'C₂H₅OH', energy: 29.7, o2PerG: 2.09 },
  hydrogen: { name: '氢气', formula: 'H₂', energy: 142.9, o2PerG: 8.0 },
}

export function CombustionHeatDemo() {
  const [mass, setMass] = useState(2)
  const [oxygen, setOxygen] = useState(100)
  const [fuel, setFuel] = useState('methane')
  const data = useRef({ mass, oxygen, fuel })
  useEffect(() => {
    data.current = { mass, oxygen, fuel }
  }, [mass, oxygen, fuel])

  const f = FUELS[fuel]
  const complete = mass * f.energy
  const oxygenFactor = clamp(oxygen / 100, 0, 1)
  const actual = complete * oxygenFactor
  const o2Need = mass * f.o2PerG
  const finalTemp = 25 + (actual * 1000 * 0.85) / (2000 * 4.18)

  const { wrapRef, canvasRef } = useCanvas(440, ({ ctx, w, h, t }) => {
    background(ctx, w, h)
    const d = data.current
    const fuelInfo = FUELS[d.fuel]
    const comp = d.mass * fuelInfo.energy
    const act = comp * clamp(d.oxygen / 100, 0, 1)
    const finalT = 25 + (act * 1000 * 0.85) / (2000 * 4.18)
    const cupW = Math.min(190, w - 190)
    const cupH = h - 238
    const cupX = w * 0.42 - cupW / 2
    const cupY = 112
    const intensity = clamp((d.mass / 5) * (d.oxygen / 100), 0.15, 1)

    ctx.strokeStyle = 'rgba(203, 213, 225, 0.65)'
    ctx.lineWidth = 3
    ctx.beginPath()
    ctx.moveTo(cupX, cupY)
    ctx.lineTo(cupX, cupY + cupH)
    ctx.lineTo(cupX + cupW, cupY + cupH)
    ctx.lineTo(cupX + cupW, cupY)
    ctx.stroke()
    ctx.fillStyle = 'rgba(56, 189, 248, 0.16)'
    ctx.fillRect(cupX + 3, cupY + 22, cupW - 6, cupH - 25)

    const bubbles = Math.round(6 + intensity * 20)
    for (let i = 0; i < bubbles; i++) {
      const bx = cupX + 12 + ((i * 31) % Math.max(20, cupW - 24))
      const by = cupY + 30 + ((t * 26 + i * 17) % Math.max(20, cupH - 40))
      ctx.fillStyle = `rgba(224, 242, 254, ${0.25 + intensity * 0.35})`
      ctx.beginPath()
      ctx.arc(bx, by, 2 + (i % 3), 0, Math.PI * 2)
      ctx.fill()
    }

    const flameH = 28 + intensity * 58
    const flick = Math.sin(t * 9) * 3 + Math.sin(t * 13.7) * 1.8
    ctx.fillStyle = 'rgba(249, 115, 22, 0.85)'
    ctx.beginPath()
    ctx.moveTo(cupX + cupW / 2 - 16, cupY + cupH + 16)
    ctx.bezierCurveTo(cupX + cupW / 2 - 20, cupY + cupH - flameH * 0.4, cupX + cupW / 2 - 6, cupY + cupH - flameH * 0.8, cupX + cupW / 2 + flick * 0.3, cupY + cupH - flameH)
    ctx.bezierCurveTo(cupX + cupW / 2 + 12, cupY + cupH - flameH * 0.7, cupX + cupW / 2 + 18, cupY + cupH - flameH * 0.3, cupX + cupW / 2 + 16, cupY + cupH + 16)
    ctx.closePath()
    ctx.fill()
    ctx.fillStyle = 'rgba(254, 240, 138, 0.9)'
    ctx.beginPath()
    ctx.ellipse(cupX + cupW / 2 + flick * 0.2, cupY + cupH - flameH * 0.34, 6, flameH * 0.22, 0, 0, Math.PI * 2)
    ctx.fill()

    const tx = cupX + cupW + 34
    const tTop = cupY + 16
    const tBot = cupY + cupH - 16
    ctx.strokeStyle = 'rgba(203, 213, 225, 0.6)'
    ctx.lineWidth = 2
    ctx.beginPath()
    ctx.roundRect(tx, tTop, 15, tBot - tTop, 7)
    ctx.stroke()
    const fillH = clamp((finalT - 20) / 80, 0.02, 1) * (tBot - tTop - 12)
    ctx.fillStyle = 'rgba(248, 113, 113, 0.9)'
    ctx.fillRect(tx + 4, tBot - 6 - fillH, 7, fillH)
    label(ctx, `${finalT.toFixed(1)} ℃`, tx + 22, tTop + 12, { size: 12, color: '#f87171' })
    label(ctx, '2.00 kg 水', tx + 22, tTop + 34, { size: 9, color: 'rgba(148, 163, 184, 0.85)' })

    label(ctx, '燃烧热与量热计', 18, 26, { size: 13 })
    label(ctx, `${fuelInfo.name} ${fuelInfo.formula} · ${d.mass.toFixed(1)} g`, 18, 48, {
      size: 11,
      color: 'rgba(148, 163, 184, 0.9)',
    })
    label(ctx, `氧气供给 ${d.oxygen.toFixed(0)}%`, w - 18, 26, {
      align: 'right',
      size: 12,
      color: d.oxygen < 100 ? '#f87171' : '#4ade80',
    })
    label(ctx, d.oxygen < 100 ? '燃料不完全燃烧' : '氧气充足，接近完全燃烧', w - 18, 48, {
      align: 'right',
      size: 10,
      color: d.oxygen < 100 ? '#f87171' : '#4ade80',
    })
  })

  return (
    <DemoShell
      wrapRef={wrapRef}
      canvasRef={canvasRef}
      controls={
        <>
          <Range label="燃料质量" value={mass} display={`${mass.toFixed(1)} g`} min={0.5} max={5} step={0.1} onChange={setMass} />
          <Range label="氧气供给" value={oxygen} display={`${oxygen.toFixed(0)}%`} min={50} max={150} step={5} onChange={setOxygen} />
          <Choice
            label="燃料种类"
            value={fuel}
            onChange={setFuel}
            options={[
              { value: 'methane', label: '甲烷' },
              { value: 'ethanol', label: '乙醇' },
              { value: 'hydrogen', label: '氢气' },
            ]}
          />
        </>
      }
      readouts={[
        { label: '完全燃烧放热', value: `${complete.toFixed(1)} kJ` },
        { label: '实际放热', value: `${actual.toFixed(1)} kJ`, color: oxygen < 100 ? '#f87171' : '#4ade80' },
        { label: '理论耗氧', value: `${o2Need.toFixed(1)} g` },
        { label: '体系终温', value: `${finalTemp.toFixed(1)} ℃` },
      ]}
      note="燃烧热指 1 mol 可燃物完全燃烧生成稳定氧化物时放出的热量。本实验用 2 kg 水吸收热量，按 Q = cmΔT 估算体系终温，并考虑约 15% 的热量损失。氧气不足时燃料不完全燃烧，部分碳生成一氧化碳，实际放热量和终温都会偏低。"
    />
  )
}

/* 8. 化学键 */
export function ChemicalBondDemo() {
  const [bond, setBond] = useState('ionic')
  const [distance, setDistance] = useState(100)
  const data = useRef({ bond, distance })
  useEffect(() => {
    data.current = { bond, distance }
  }, [bond, distance])

  const typical = bond === 'ionic' ? 'NaCl' : bond === 'covalent' ? 'H₂O 中的 O—H 键' : 'Fe 金属晶体'
  const behavior = bond === 'ionic' ? '电子完全转移' : bond === 'covalent' ? '共用电子对' : '自由电子共享'

  const { wrapRef, canvasRef } = useCanvas(440, ({ ctx, w, h, t }) => {
    background(ctx, w, h)
    const d = data.current
    const cx = w * 0.5
    const cy = h * 0.52
    const gap = 34 + (d.distance - 60) * 0.75

    const atom = (x, y, r, color, text, sub) => {
      ctx.fillStyle = color
      ctx.beginPath()
      ctx.arc(x, y, r, 0, Math.PI * 2)
      ctx.fill()
      ctx.strokeStyle = 'rgba(248, 250, 252, 0.55)'
      ctx.lineWidth = 2
      ctx.stroke()
      label(ctx, text, x, y + 5, { align: 'center', size: r > 30 ? 15 : 12, color: '#0b1220', weight: 700 })
      if (sub) label(ctx, sub, x, y + r + 17, { align: 'center', size: 10, color: 'rgba(226, 232, 240, 0.8)' })
    }

    if (d.bond === 'ionic') {
      const lx = cx - gap / 2 - 20
      const rx = cx + gap / 2 + 20
      atom(lx, cy, 38, 'rgba(251, 191, 36, 0.88)', 'Na', '钠原子')
      atom(rx, cy, 29, 'rgba(74, 222, 128, 0.88)', 'Cl', '氯原子')
      const phase = (t * 0.45) % 1
      const ex = lx + 38 + (rx - 29 - lx - 38) * phase
      ctx.fillStyle = '#38bdf8'
      ctx.beginPath()
      ctx.arc(ex, cy - 26, 4.5, 0, Math.PI * 2)
      ctx.fill()
      label(ctx, 'e⁻', ex + 7, cy - 30, { size: 9, color: '#38bdf8' })
      arrow(ctx, lx + 44, cy + 50, rx - 34, cy + 50, 'rgba(56, 189, 248, 0.7)', 1.5)
      label(ctx, '电子转移', cx, cy + 68, { align: 'center', size: 10, color: '#38bdf8' })
      label(ctx, 'Na⁺', lx, cy - 56, { align: 'center', size: 12, color: '#fbbf24' })
      label(ctx, 'Cl⁻', rx, cy - 46, { align: 'center', size: 12, color: '#4ade80' })
    } else if (d.bond === 'covalent') {
      const lx = cx - gap / 2
      const rx = cx + gap / 2
      ctx.strokeStyle = 'rgba(148, 163, 184, 0.5)'
      ctx.lineWidth = 2
      ctx.setLineDash([5, 5])
      ctx.beginPath()
      ctx.moveTo(lx, cy)
      ctx.lineTo(rx, cy)
      ctx.stroke()
      ctx.setLineDash([])
      atom(lx, cy, 27, 'rgba(226, 232, 240, 0.88)', 'H', '氢原子')
      atom(rx, cy, 34, 'rgba(248, 113, 113, 0.88)', 'O', '氧原子')
      const ex = cx + Math.cos(t * 2) * 12
      const ey = cy + Math.sin(t * 2) * 8
      ctx.fillStyle = '#38bdf8'
      ctx.beginPath()
      ctx.arc(ex - 5, ey, 3.8, 0, Math.PI * 2)
      ctx.arc(ex + 5, ey, 3.8, 0, Math.PI * 2)
      ctx.fill()
      label(ctx, '共用电子对', cx, cy + 56, { align: 'center', size: 11, color: '#38bdf8' })
    } else {
      ctx.fillStyle = 'rgba(56, 189, 248, 0.06)'
      ctx.beginPath()
      ctx.roundRect(cx - 112, cy - 96, 224, 192, 16)
      ctx.fill()
      for (let i = 0; i < 3; i++) {
        for (let j = 0; j < 3; j++) {
          const x = cx - 68 + i * 68
          const y = cy - 56 + j * 56
          atom(x, y, 19, 'rgba(251, 191, 36, 0.72)', '+', '')
        }
      }
      for (let i = 0; i < 16; i++) {
        const ex = cx + Math.sin(t * 0.8 + i * 1.7) * 96
        const ey = cy + Math.cos(t * 0.62 + i * 2.1) * 74
        ctx.fillStyle = 'rgba(56, 189, 248, 0.9)'
        ctx.beginPath()
        ctx.arc(ex, ey, 3, 0, Math.PI * 2)
        ctx.fill()
      }
      label(ctx, '自由电子在金属晶体中移动', cx, cy + 118, { align: 'center', size: 10, color: '#38bdf8' })
    }

    label(ctx, '化学键类型', 18, 26, { size: 13 })
    label(ctx, `典型物质：${typical}`, w - 18, 26, { align: 'right', size: 11, color: '#fbbf24' })
    label(ctx, behavior, 18, 48, { size: 11, color: 'rgba(148, 163, 184, 0.9)' })
    label(ctx, `原子间距 ${d.distance.toFixed(0)} pm`, w - 18, 48, { align: 'right', size: 10, color: 'rgba(148, 163, 184, 0.8)' })
  })

  return (
    <DemoShell
      wrapRef={wrapRef}
      canvasRef={canvasRef}
      controls={
        <>
          <Choice
            label="化学键类型"
            value={bond}
            onChange={setBond}
            options={[
              { value: 'ionic', label: '离子键' },
              { value: 'covalent', label: '共价键' },
              { value: 'metallic', label: '金属键' },
            ]}
          />
          <Range label="原子间距" value={distance} unit=" pm" min={60} max={160} step={5} onChange={setDistance} />
        </>
      }
      readouts={[
        { label: '化学键', value: bond === 'ionic' ? '离子键' : bond === 'covalent' ? '共价键' : '金属键' },
        { label: '电子行为', value: behavior },
        { label: '典型物质', value: typical },
        { label: '原子间距', value: `${distance} pm` },
        { label: '微粒间作用', value: bond === 'ionic' ? '静电引力' : bond === 'covalent' ? '共用电子对' : '金属键' },
      ]}
      note="离子键是阴、阳离子之间的静电作用，通常由活泼金属与活泼非金属通过电子转移形成；共价键是原子间共用电子对，电负性不同时会形成极性键；金属键是金属阳离子与自由电子之间的作用，使金属具有导电、导热和延展性。"
    />
  )
}

/* 9. 同分异构 */
const ISOMER_SETS = {
  c4h10: {
    formula: 'C₄H₁₀',
    mass: 58,
    list: [
      { name: '正丁烷', type: '直链', points: [[0, 0], [1, 0], [2, 0], [3, 0]], edges: [[0, 1], [1, 2], [2, 3]] },
      { name: '异丁烷', type: '支链', points: [[0, 0.8], [1, 0.8], [2, 0.8], [1, -0.2]], edges: [[0, 1], [1, 2], [1, 3]] },
    ],
  },
  c5h12: {
    formula: 'C₅H₁₂',
    mass: 72,
    list: [
      { name: '正戊烷', type: '直链', points: [[0, 0], [1, 0], [2, 0], [3, 0], [4, 0]], edges: [[0, 1], [1, 2], [2, 3], [3, 4]] },
      {
        name: '异戊烷',
        type: '支链',
        points: [[0, 0.6], [1, 0.6], [2, 0.6], [3, 0.6], [1, -0.4]],
        edges: [[0, 1], [1, 2], [2, 3], [1, 4]],
      },
      {
        name: '新戊烷',
        type: '支链',
        points: [[1.5, 0.6], [1.5, -0.6], [0.5, 0.6], [2.5, 0.6], [1.5, 1.6]],
        edges: [[0, 1], [0, 2], [0, 3], [0, 4]],
      },
    ],
  },
  c6h14: {
    formula: 'C₆H₁₄',
    mass: 86,
    list: [
      {
        name: '正己烷',
        type: '直链',
        points: [[0, 0], [1, 0], [2, 0], [3, 0], [4, 0], [5, 0]],
        edges: [[0, 1], [1, 2], [2, 3], [3, 4], [4, 5]],
      },
      {
        name: '2-甲基戊烷',
        type: '支链',
        points: [[0, 0.6], [1, 0.6], [2, 0.6], [3, 0.6], [4, 0.6], [1, -0.4]],
        edges: [[0, 1], [1, 2], [2, 3], [3, 4], [1, 5]],
      },
      {
        name: '3-甲基戊烷',
        type: '支链',
        points: [[0, 0.6], [1, 0.6], [2, 0.6], [3, 0.6], [4, 0.6], [2, -0.4]],
        edges: [[0, 1], [1, 2], [2, 3], [3, 4], [2, 5]],
      },
      {
        name: '2,2-二甲基丁烷',
        type: '支链',
        points: [[0, 0.6], [1, 0.6], [2, 0.6], [3, 0.6], [1, -0.4], [1, 1.6]],
        edges: [[0, 1], [1, 2], [2, 3], [1, 4], [1, 5]],
      },
      {
        name: '2,3-二甲基丁烷',
        type: '支链',
        points: [[0, 0.6], [1, 0.6], [2, 0.6], [3, 0.6], [1, -0.4], [2, -0.4]],
        edges: [[0, 1], [1, 2], [2, 3], [1, 4], [2, 5]],
      },
    ],
  },
}

export function IsomerDemo() {
  const [formula, setFormula] = useState('c4h10')
  const [index, setIndex] = useState(0)
  const data = useRef({ formula, index })
  useEffect(() => {
    data.current = { formula, index }
  }, [formula, index])

  const set = ISOMER_SETS[formula]
  const idx = Math.min(index, set.list.length - 1)
  const current = set.list[idx]

  const { wrapRef, canvasRef } = useCanvas(440, ({ ctx, w, h, t }) => {
    background(ctx, w, h)
    const d = data.current
    const s = ISOMER_SETS[d.formula]
    const active = Math.min(d.index, s.list.length - 1)
    const margin = 20
    const gap = 10
    const cols = 3
    const cardW = (w - margin * 2 - gap * (cols - 1)) / cols
    const cardH = 102
    const startY = 92

    s.list.forEach((item, i) => {
      const col = i % cols
      const row = Math.floor(i / cols)
      const x = margin + col * (cardW + gap)
      const y = startY + row * (cardH + 12)
      const selected = i === active
      ctx.fillStyle = selected ? 'rgba(251, 191, 36, 0.10)' : 'rgba(15, 23, 42, 0.45)'
      ctx.strokeStyle = selected ? 'rgba(251, 191, 36, 0.95)' : 'rgba(148, 163, 184, 0.35)'
      ctx.lineWidth = selected ? 2 : 1
      ctx.beginPath()
      ctx.roundRect(x, y, cardW, cardH, 10)
      ctx.fill()
      ctx.stroke()

      const pts = item.points
      const xs = pts.map((p) => p[0])
      const ys = pts.map((p) => p[1])
      const minX = Math.min(...xs)
      const maxX = Math.max(...xs)
      const minY = Math.min(...ys)
      const maxY = Math.max(...ys)
      const spanX = Math.max(1, maxX - minX)
      const spanY = Math.max(1, maxY - minY)
      const scale = Math.min((cardW - 34) / spanX, 50 / spanY)
      const ox = x + cardW / 2 - ((minX + maxX) / 2) * scale
      const oy = y + 44 - ((minY + maxY) / 2) * scale

      ctx.strokeStyle = selected ? 'rgba(251, 191, 36, 0.95)' : 'rgba(148, 163, 184, 0.65)'
      ctx.lineWidth = selected ? 3 : 2
      item.edges.forEach(([a, b]) => {
        ctx.beginPath()
        ctx.moveTo(ox + pts[a][0] * scale, oy + pts[a][1] * scale)
        ctx.lineTo(ox + pts[b][0] * scale, oy + pts[b][1] * scale)
        ctx.stroke()
      })
      pts.forEach((p) => {
        const px = ox + p[0] * scale
        const py = oy + p[1] * scale
        ctx.fillStyle = selected ? '#fbbf24' : 'rgba(203, 213, 225, 0.85)'
        ctx.beginPath()
        ctx.arc(px, py, selected ? 4 : 3, 0, Math.PI * 2)
        ctx.fill()
      })

      label(ctx, item.name, x + cardW / 2, y + cardH - 20, {
        align: 'center',
        size: 10,
        color: selected ? '#fbbf24' : 'rgba(226, 232, 240, 0.85)',
      })
      label(ctx, item.type, x + cardW / 2, y + cardH - 6, {
        align: 'center',
        size: 8,
        color: 'rgba(148, 163, 184, 0.8)',
      })
    })

    const rows = Math.ceil(s.list.length / cols)
    const bottomY = startY + rows * (cardH + 12) + 4
    label(ctx, `分子式 ${s.formula}`, 18, 26, { size: 13 })
    label(ctx, `同分异构体 ${s.list.length} 种`, w - 18, 26, { align: 'right', size: 12, color: '#fbbf24' })
    label(ctx, `当前：${current.name}（${current.type}）`, 18, 50, { size: 11, color: 'rgba(148, 163, 184, 0.9)' })
    label(ctx, `第 ${active + 1} / ${s.list.length} 种结构`, w - 18, 50, {
      align: 'right',
      size: 10,
      color: 'rgba(148, 163, 184, 0.8)',
    })
    if (bottomY < h - 18) {
      label(ctx, '碳骨架中的每个折点和端点代表一个碳原子', w * 0.5, h - 16, {
        align: 'center',
        size: 10,
        color: 'rgba(148, 163, 184, 0.7)',
      })
    }
  })

  return (
    <DemoShell
      wrapRef={wrapRef}
      canvasRef={canvasRef}
      controls={
        <>
          <Choice
            label="分子式"
            value={formula}
            onChange={(v) => {
              setFormula(v)
              setIndex(0)
            }}
            options={[
              { value: 'c4h10', label: 'C₄H₁₀' },
              { value: 'c5h12', label: 'C₅H₁₂' },
              { value: 'c6h14', label: 'C₆H₁₄' },
            ]}
          />
          <Range
            label="查看结构"
            value={idx + 1}
            display={`${idx + 1} / ${set.list.length}`}
            min={1}
            max={set.list.length}
            step={1}
            onChange={(v) => setIndex(v - 1)}
          />
        </>
      }
      readouts={[
        { label: '分子式', value: set.formula },
        { label: '同分异构体数', value: `${set.list.length} 种`, color: '#fbbf24' },
        { label: '当前结构', value: current.name },
        { label: '碳架类型', value: current.type },
        { label: '相对分子质量', value: String(set.mass) },
      ]}
      note="同分异构体是分子式相同而结构不同的化合物。烷烃的同分异构主要来自碳骨架的支链变化：丁烷有 2 种，戊烷有 3 种，己烷有 5 种。支链越多，分子间作用力通常越弱，沸点越低，所以正戊烷的沸点高于异戊烷，异戊烷又高于新戊烷。"
    />
  )
}

/* 10. 酯化反应 */
export function EsterificationDemo() {
  const [acid, setAcid] = useState(1)
  const [alcohol, setAlcohol] = useState(1)
  const [temperature, setTemperature] = useState(80)
  const data = useRef({ acid, alcohol, temperature })
  useEffect(() => {
    data.current = { acid, alcohol, temperature }
  }, [acid, alcohol, temperature])

  function solve(acidMol, alcoholMol, temp) {
    const T = temp + 273.15
    const K = 4.0 * Math.exp((4000 / 8.314) * (1 / T - 1 / 353.15))
    const A = K - 1
    const B = -K * (acidMol + alcoholMol)
    const C = K * acidMol * alcoholMol
    const disc = Math.max(0, B * B - 4 * A * C)
    const x = (-B - Math.sqrt(disc)) / (2 * A)
    return { K, x: clamp(x, 0, Math.min(acidMol, alcoholMol)) }
  }

  const { K, x } = solve(acid, alcohol, temperature)
  const limiting = Math.min(acid, alcohol)
  const conversion = limiting > 0 ? (x / limiting) * 100 : 0

  const { wrapRef, canvasRef } = useCanvas(440, ({ ctx, w, h, t }) => {
    background(ctx, w, h)
    const d = data.current
    const res = solve(d.acid, d.alcohol, d.temperature)
    const ester = res.x
    const flaskX = w * 0.34
    const flaskY = h * 0.64
    const flaskR = Math.min(46, w * 0.10)
    const receiverX = w * 0.74
    const receiverY = h - 168
    const receiverW = 82
    const receiverH = 112

    ctx.strokeStyle = 'rgba(203, 213, 225, 0.7)'
    ctx.lineWidth = 3
    ctx.beginPath()
    ctx.arc(flaskX, flaskY, flaskR, 0, Math.PI * 2)
    ctx.stroke()
    ctx.beginPath()
    ctx.moveTo(flaskX - 12, flaskY - flaskR + 6)
    ctx.lineTo(flaskX - 12, 104)
    ctx.lineTo(flaskX + 12, 104)
    ctx.lineTo(flaskX + 12, flaskY - flaskR + 6)
    ctx.stroke()

    ctx.save()
    ctx.beginPath()
    ctx.arc(flaskX, flaskY, flaskR - 3, 0, Math.PI * 2)
    ctx.clip()
    const liquidTop = flaskY + flaskR * 0.12
    ctx.fillStyle = 'rgba(251, 191, 36, 0.32)'
    ctx.fillRect(flaskX - flaskR, liquidTop, flaskR * 2, flaskR)
    ctx.restore()

    for (let i = 0; i < 16; i++) {
      const phase = (t * 0.5 + i / 16) % 1
      const bx = flaskX - flaskR + 12 + ((i * 29) % (flaskR * 2 - 24))
      const by = flaskY + flaskR - 8 - phase * (flaskR - 18)
      ctx.fillStyle = `rgba(254, 240, 138, ${0.2 + phase * 0.4})`
      ctx.beginPath()
      ctx.arc(bx, by, 2 + (i % 3), 0, Math.PI * 2)
      ctx.fill()
    }

    ctx.fillStyle = 'rgba(120, 53, 15, 0.75)'
    ctx.beginPath()
    ctx.moveTo(flaskX - flaskR - 10, flaskY + flaskR + 10)
    ctx.lineTo(flaskX + flaskR + 10, flaskY + flaskR + 10)
    ctx.lineTo(flaskX + flaskR + 2, flaskY + flaskR + 30)
    ctx.lineTo(flaskX - flaskR - 2, flaskY + flaskR + 30)
    ctx.closePath()
    ctx.fill()

    const flameH = 24 + (d.temperature / 120) * 26
    const flick = Math.sin(t * 9) * 2.4 + Math.sin(t * 14.2) * 1.4
    ctx.fillStyle = 'rgba(249, 115, 22, 0.85)'
    ctx.beginPath()
    ctx.moveTo(flaskX - 14, flaskY + flaskR + 30)
    ctx.bezierCurveTo(flaskX - 16, flaskY + flaskR + 14, flaskX - 5, flaskY + flaskR + 8, flaskX + flick * 0.2, flaskY + flaskR + 30 - flameH)
    ctx.bezierCurveTo(flaskX + 10, flaskY + flaskR + 12, flaskX + 16, flaskY + flaskR + 18, flaskX + 14, flaskY + flaskR + 30)
    ctx.closePath()
    ctx.fill()

    ctx.strokeStyle = 'rgba(148, 163, 184, 0.7)'
    ctx.lineWidth = 2
    ctx.beginPath()
    ctx.roundRect(flaskX - 22, 88, 44, 128, 8)
    ctx.stroke()
    ctx.fillStyle = 'rgba(56, 189, 248, 0.16)'
    ctx.fillRect(flaskX - 18, 92, 36, 120)
    for (let i = 0; i < 7; i++) {
      const phase = (t * 0.6 + i / 7) % 1
      const dy = 100 + phase * 100
      ctx.fillStyle = 'rgba(186, 230, 253, 0.65)'
      ctx.beginPath()
      ctx.arc(flaskX + Math.sin(t * 2 + i) * 4, dy, 2.2, 0, Math.PI * 2)
      ctx.fill()
    }
    label(ctx, '回流冷凝管', flaskX + 34, 100, { size: 9, color: 'rgba(148, 163, 184, 0.85)' })
    label(ctx, '水', flaskX + 34, 116, { size: 8, color: 'rgba(125, 211, 252, 0.85)' })

    ctx.strokeStyle = 'rgba(203, 213, 225, 0.65)'
    ctx.lineWidth = 2
    ctx.beginPath()
    ctx.moveTo(receiverX - receiverW / 2, receiverY)
    ctx.lineTo(receiverX - receiverW / 2, receiverY + receiverH)
    ctx.lineTo(receiverX + receiverW / 2, receiverY + receiverH)
    ctx.lineTo(receiverX + receiverW / 2, receiverY)
    ctx.stroke()
    const esterVol = ester * 98
    const waterVol = ester * 18 + 2
    const totalVol = esterVol + waterVol
    const layerH = Math.min(receiverH - 8, 18 + (totalVol / 60) * (receiverH - 30))
    const esterH = totalVol > 0 ? (esterVol / totalVol) * layerH : 0
    const waterH = layerH - esterH
    ctx.fillStyle = 'rgba(251, 191, 36, 0.42)'
    ctx.fillRect(receiverX - receiverW / 2 + 3, receiverY + receiverH - layerH, receiverW - 6, esterH)
    ctx.fillStyle = 'rgba(56, 189, 248, 0.35)'
    ctx.fillRect(receiverX - receiverW / 2 + 3, receiverY + receiverH - waterH, receiverW - 6, waterH)
    label(ctx, '乙酸乙酯层', receiverX, receiverY + receiverH - layerH + 14, {
      align: 'center',
      size: 8,
      color: '#fbbf24',
    })
    label(ctx, '水层', receiverX, receiverY + receiverH - 5, { align: 'center', size: 8, color: '#7dd3fc' })

    label(ctx, '酯化反应与回流', 18, 26, { size: 13 })
    label(ctx, `CH₃COOH + C₂H₅OH ⇌ CH₃COOC₂H₅ + H₂O`, 18, 48, { size: 10, color: 'rgba(226, 232, 240, 0.9)' })
    label(ctx, `${d.temperature.toFixed(0)} ℃`, w - 18, 26, { align: 'right', size: 12, color: '#fbbf24' })
    label(ctx, `平衡常数 K ≈ ${res.K.toFixed(2)}`, w - 18, 48, { align: 'right', size: 10, color: 'rgba(148, 163, 184, 0.85)' })
    label(ctx, `生成酯 ${ester.toFixed(2)} mol`, w * 0.5, h - 18, { align: 'center', size: 11, color: '#fbbf24' })
  })

  return (
    <DemoShell
      wrapRef={wrapRef}
      canvasRef={canvasRef}
      controls={
        <>
          <Range label="羧酸物质的量" value={acid} display={`${acid.toFixed(2)} mol`} min={0.2} max={1} step={0.05} onChange={setAcid} />
          <Range label="醇的物质的量" value={alcohol} display={`${alcohol.toFixed(2)} mol`} min={0.2} max={1} step={0.05} onChange={setAlcohol} />
          <Range label="反应温度" value={temperature} unit=" ℃" min={60} max={120} step={5} onChange={setTemperature} />
        </>
      }
      readouts={[
        { label: '平衡常数 K', value: K.toFixed(2) },
        { label: '生成酯', value: `${x.toFixed(2)} mol` },
        { label: '羧酸转化率', value: `${conversion.toFixed(1)}%` },
        { label: '平衡移动', value: acid > alcohol ? '增大酸量，正移' : alcohol > acid ? '增大醇量，正移' : '按化学计量比' },
        { label: '温度影响', value: temperature > 80 ? '速率加快，平衡略逆移' : temperature < 80 ? '速率较慢，平衡略正移' : '接近参考温度' },
      ]}
      note="羧酸与醇在浓硫酸催化下发生可逆的酯化反应，生成酯和水。增加羧酸或醇的浓度、移走生成的酯或水，都能使平衡向正反应方向移动；升高温度通常加快反应速率，但酯化反应略放热，平衡产率会略有下降。回流冷凝管可减少反应物挥发损失。"
    />
  )
}
