import { useEffect, useRef, useState } from 'react'
import { background, label, arrow, DemoShell, Range, Choice, clamp, useCanvas } from './shared.jsx'

const SUB_DIGITS = '₀₁₂₃₄₅₆₇₈₉'

function sub(n) {
  return String(n)
    .split('')
    .map((d) => SUB_DIGITS[Number(d)])
    .join('')
}

function num(v, digits = 1) {
  return Number(v.toFixed(digits)).toString()
}

/* 1. 质量守恒 */
export function MassConservationDemo() {
  const [carbon, setCarbon] = useState(6)
  const [oxygen, setOxygen] = useState(16)
  const data = useRef({ carbon, oxygen })
  useEffect(() => {
    data.current = { carbon, oxygen }
  }, [carbon, oxygen])

  const ratio = 8 / 3
  const consumedC = Math.min(carbon, oxygen / ratio)
  const consumedO = consumedC * ratio
  const product = consumedC + consumedO
  const excessC = carbon - consumedC
  const excessO = oxygen - consumedO
  const total = carbon + oxygen
  const reacted = consumedC > 0.001
  const exact = reacted && Math.abs(carbon * ratio - oxygen) < 0.15
  const leftOver = excessC + excessO
  const status = !reacted
    ? '尚未反应'
    : exact
      ? '恰好完全反应'
      : excessC > 0.001
        ? `碳过量 ${num(excessC)} g`
        : `氧气过量 ${num(excessO)} g`

  const { wrapRef, canvasRef } = useCanvas(440, ({ ctx, w, h, t }) => {
    background(ctx, w, h)
    const d = data.current
    const cc = Math.min(d.carbon, d.oxygen / ratio)
    const co = cc * ratio
    const prod = cc + co
    const exC = d.carbon - cc
    const exO = d.oxygen - co
    const totalNow = d.carbon + d.oxygen
    const reactedNow = cc > 0.001
    const exactNow = reactedNow && Math.abs(d.carbon * ratio - d.oxygen) < 0.15

    const boxW = clamp(w * 0.3, 110, 200)
    const boxH = 178
    const boxY = 106
    const leftX = w / 2 - boxW - 26
    const rightX = w / 2 + 26
    const cx = w / 2
    const beamY = 64

    // 天平横梁
    ctx.strokeStyle = 'rgba(148, 163, 184, 0.6)'
    ctx.lineWidth = 3
    ctx.beginPath()
    ctx.moveTo(leftX + boxW / 2, beamY)
    ctx.lineTo(rightX + boxW / 2, beamY)
    ctx.stroke()
    ctx.fillStyle = 'rgba(148, 163, 184, 0.75)'
    ctx.beginPath()
    ctx.moveTo(cx, beamY)
    ctx.lineTo(cx - 13, beamY + 18)
    ctx.lineTo(cx + 13, beamY + 18)
    ctx.closePath()
    ctx.fill()
    ctx.strokeStyle = 'rgba(148, 163, 184, 0.35)'
    ctx.lineWidth = 1.5
    for (const px of [leftX + boxW / 2, rightX + boxW / 2]) {
      ctx.beginPath()
      ctx.moveTo(px, beamY)
      ctx.lineTo(px, boxY)
      ctx.stroke()
    }

    const drawBox = (x, tone) => {
      ctx.fillStyle = 'rgba(56, 189, 248, 0.05)'
      ctx.strokeStyle = tone
      ctx.lineWidth = 2
      ctx.beginPath()
      ctx.roundRect(x, boxY, boxW, boxH, 14)
      ctx.fill()
      ctx.stroke()
    }
    drawBox(leftX, 'rgba(125, 211, 252, 0.6)')
    drawBox(rightX, 'rgba(251, 191, 36, 0.6)')

    const drawParticle = (kind, x, y) => {
      if (kind === 'C') {
        ctx.fillStyle = 'rgba(148, 163, 184, 0.95)'
        ctx.beginPath()
        ctx.arc(x, y, 5, 0, Math.PI * 2)
        ctx.fill()
      } else if (kind === 'O2') {
        ctx.fillStyle = 'rgba(248, 113, 113, 0.9)'
        ctx.beginPath()
        ctx.arc(x - 4, y, 4, 0, Math.PI * 2)
        ctx.arc(x + 4, y, 4, 0, Math.PI * 2)
        ctx.fill()
      } else {
        ctx.fillStyle = 'rgba(148, 163, 184, 0.95)'
        ctx.beginPath()
        ctx.arc(x, y, 5, 0, Math.PI * 2)
        ctx.fill()
        ctx.fillStyle = 'rgba(248, 113, 113, 0.9)'
        ctx.beginPath()
        ctx.arc(x - 9, y - 2, 3.4, 0, Math.PI * 2)
        ctx.arc(x + 9, y - 2, 3.4, 0, Math.PI * 2)
        ctx.fill()
      }
    }

    const place = (i, bx, bw) => {
      const cols = 4
      const cw = (bw - 24) / cols
      const col = i % cols
      const row = Math.floor(i / cols)
      return [bx + 12 + cw * (col + 0.5), boxY + 28 + row * 25 + Math.sin(t * 1.6 + i) * 2]
    }

    const nC = Math.min(12, Math.round(d.carbon))
    const nO2 = Math.min(10, Math.round(d.oxygen * 0.4))
    const leftList = [...Array(nC).fill('C'), ...Array(nO2).fill('O2')].slice(0, 20)
    leftList.forEach((kind, i) => {
      const [px, py] = place(i, leftX, boxW)
      drawParticle(kind, px, Math.min(py, boxY + boxH - 16))
    })

    const nP = Math.min(14, Math.round(prod))
    const eC = Math.min(6, Math.round(exC))
    const eO = Math.min(6, Math.round(exO * 0.4))
    const rightList = [...Array(nP).fill('CO2'), ...Array(eC).fill('C'), ...Array(eO).fill('O2')].slice(0, 20)
    rightList.forEach((kind, i) => {
      const [px, py] = place(i, rightX, boxW)
      drawParticle(kind, px, Math.min(py, boxY + boxH - 16))
    })

    label(ctx, '反应前', leftX + boxW / 2, 92, { align: 'center', size: 11, color: 'rgba(148, 163, 184, 0.9)' })
    label(ctx, '反应后（密闭）', rightX + boxW / 2, 92, { align: 'center', size: 11, color: 'rgba(148, 163, 184, 0.9)' })

    label(ctx, `C ${num(d.carbon)} g + O₂ ${num(d.oxygen)} g`, leftX + boxW / 2, 306, {
      align: 'center',
      size: 10,
      color: 'rgba(226, 232, 240, 0.82)',
    })
    label(ctx, `总质量 ${num(totalNow)} g`, leftX + boxW / 2, 326, { align: 'center', size: 12, color: '#7dd3fc' })
    label(ctx, `CO₂ ${num(prod)} g + 剩余 ${num(exC + exO)} g`, rightX + boxW / 2, 306, {
      align: 'center',
      size: 10,
      color: 'rgba(226, 232, 240, 0.82)',
    })
    label(ctx, `总质量 ${num(totalNow)} g`, rightX + boxW / 2, 326, { align: 'center', size: 12, color: '#fbbf24' })

    label(ctx, 'C + O₂ → CO₂', 18, 28, { size: 13 })
    label(ctx, '天平示数始终相等', w - 18, 28, { align: 'right', size: 10, color: 'rgba(148, 163, 184, 0.8)' })
    label(
      ctx,
      !reactedNow ? '没有发生反应，容器内仍为反应物' : exactNow ? '恰好完全反应，无剩余反应物' : exC > 0.001 ? `反应后还剩碳 ${num(exC)} g` : `反应后还剩氧气 ${num(exO)} g`,
      cx,
      h - 22,
      { align: 'center', size: 13, color: !reactedNow ? 'rgba(148, 163, 184, 0.85)' : exactNow ? '#4ade80' : '#fbbf24' },
    )
  })

  return (
    <DemoShell
      wrapRef={wrapRef}
      canvasRef={canvasRef}
      controls={
        <>
          <Range label="碳的质量" value={carbon} unit=" g" min={0} max={12} step={0.5} onChange={setCarbon} />
          <Range label="氧气的质量" value={oxygen} unit=" g" min={0} max={40} step={0.5} onChange={setOxygen} />
        </>
      }
      readouts={[
        { label: '反应前总质量', value: `${num(total)} g` },
        { label: '反应后总质量', value: `${num(total)} g`, color: '#4ade80' },
        { label: '生成 CO₂', value: `${num(product)} g` },
        { label: '剩余反应物', value: `${num(leftOver)} g` },
        { label: '反应状态', value: status, color: exact ? '#4ade80' : reacted ? '#fbbf24' : undefined },
      ]}
      note="在密闭容器中，碳与氧气按 3:8 的质量比反应生成二氧化碳，生成物质量等于参加反应的两种反应物质量之和，所以反应前后总质量不变。某一种反应物过量时，过量部分留在容器里，总质量仍然守恒。"
    />
  )
}

/* 2. 化学式与化合价 */
const VALENCE_CATIONS = [
  { key: 'Na', name: '钠', formula: 'Na', charge: 1, mass: 23, poly: false },
  { key: 'Ca', name: '钙', formula: 'Ca', charge: 2, mass: 40, poly: false },
  { key: 'Al', name: '铝', formula: 'Al', charge: 3, mass: 27, poly: false },
  { key: 'NH4', name: '铵根', formula: 'NH₄', charge: 1, mass: 18, poly: true },
]
const VALENCE_ANIONS = [
  { key: 'Cl', name: '氯', formula: 'Cl', charge: 1, mass: 35.5, poly: false },
  { key: 'O', name: '氧', formula: 'O', charge: 2, mass: 16, poly: false },
  { key: 'SO4', name: '硫酸根', formula: 'SO₄', charge: 2, mass: 96, poly: true },
  { key: 'OH', name: '氢氧根', formula: 'OH', charge: 1, mass: 17, poly: true },
]

function gcd(a, b) {
  return b ? gcd(b, a % b) : a
}

function ionPart(ion, count) {
  const base = ion.poly && count > 1 ? `(${ion.formula})` : ion.formula
  return `${base}${count > 1 ? sub(count) : ''}`
}

export function ValenceDemo() {
  const [cationKey, setCationKey] = useState('Ca')
  const [anionKey, setAnionKey] = useState('Cl')
  const data = useRef({ cationKey, anionKey })
  useEffect(() => {
    data.current = { cationKey, anionKey }
  }, [cationKey, anionKey])

  const cat = VALENCE_CATIONS.find((c) => c.key === cationKey) ?? VALENCE_CATIONS[0]
  const an = VALENCE_ANIONS.find((a) => a.key === anionKey) ?? VALENCE_ANIONS[0]
  const g = gcd(cat.charge, an.charge)
  const mc = an.charge / g
  const ma = cat.charge / g
  const catText = ionPart(cat, mc)
  const anText = ionPart(an, ma)
  const formula = `${catText}${anText}`
  const molar = cat.mass * mc + an.mass * ma
  const positive = cat.charge * mc
  const negative = an.charge * ma

  const { wrapRef, canvasRef } = useCanvas(440, ({ ctx, w, h, t }) => {
    background(ctx, w, h)
    const d = data.current
    const c = VALENCE_CATIONS.find((x) => x.key === d.cationKey) ?? VALENCE_CATIONS[0]
    const a = VALENCE_ANIONS.find((x) => x.key === d.anionKey) ?? VALENCE_ANIONS[0]
    const gg = gcd(c.charge, a.charge)
    const cc = a.charge / gg
    const ac = c.charge / gg
    const cText = ionPart(c, cc)
    const aText = ionPart(a, ac)
    const cx = w / 2

    const cardW = clamp(w * 0.3, 108, 158)
    const cardH = 86
    const cardY = 46
    const gap = 36
    const leftX = cx - cardW - gap / 2
    const rightX = cx + gap / 2

    const drawCard = (x, ion, color, title) => {
      ctx.fillStyle = 'rgba(15, 23, 42, 0.78)'
      ctx.strokeStyle = color
      ctx.lineWidth = 2
      ctx.beginPath()
      ctx.roundRect(x, cardY, cardW, cardH, 12)
      ctx.fill()
      ctx.stroke()
      label(ctx, title, x + cardW / 2, cardY + 17, { align: 'center', size: 9, color: 'rgba(148, 163, 184, 0.85)' })
      label(ctx, ion.formula, x + cardW / 2, cardY + 52, { align: 'center', size: 24, color, weight: 700 })
      const sign = ion.charge > 0 ? `+${ion.charge}` : `−${Math.abs(ion.charge)}`
      label(ctx, `${ion.name} · ${sign} 价`, x + cardW / 2, cardY + 74, {
        align: 'center',
        size: 10,
        color: 'rgba(226, 232, 240, 0.8)',
      })
    }
    drawCard(leftX, c, '#7dd3fc', '阳离子')
    drawCard(rightX, a, '#fbbf24', '阴离子')

    ctx.font = '700 42px "Segoe UI", sans-serif'
    const wCat = ctx.measureText(cText).width
    const wAn = ctx.measureText(aText).width
    const startX = cx - (wCat + wAn) / 2
    const fontY = 220

    ctx.save()
    ctx.shadowColor = 'rgba(74, 222, 128, 0.35)'
    ctx.shadowBlur = 10 + Math.sin(t * 2) * 4
    label(ctx, cText, startX, fontY, { size: 42, weight: 700, color: '#7dd3fc' })
    label(ctx, aText, startX + wCat, fontY, { size: 42, weight: 700, color: '#fbbf24' })
    ctx.restore()

    label(ctx, `+${c.charge} × ${cc}`, startX + wCat / 2, 186, { align: 'center', size: 11, color: '#7dd3fc' })
    label(ctx, `−${a.charge} × ${ac}`, startX + wCat + wAn / 2, 186, { align: 'center', size: 11, color: '#fbbf24' })

    label(ctx, `(+${c.charge * cc}) + (−${a.charge * ac}) = 0`, cx, 264, {
      align: 'center',
      size: 15,
      color: '#4ade80',
    })

    const barMax = Math.min(140, w * 0.26)
    const barY = 296
    ctx.fillStyle = 'rgba(56, 189, 248, 0.72)'
    ctx.fillRect(cx - 24 - barMax, barY, barMax, 14)
    ctx.fillStyle = 'rgba(251, 191, 36, 0.72)'
    ctx.fillRect(cx + 24, barY, barMax, 14)
    label(ctx, `正价总数 +${c.charge * cc}`, cx - 24 - barMax, barY + 32, { size: 10, color: '#7dd3fc' })
    label(ctx, `负价总数 −${a.charge * ac}`, cx + 24 + barMax, barY + 32, {
      align: 'right',
      size: 10,
      color: '#fbbf24',
    })
    label(ctx, '正负化合价代数和为零', cx, barY + 58, { align: 'center', size: 12, color: 'rgba(226, 232, 240, 0.85)' })

    label(ctx, '化学式', 18, 28, { size: 12, color: 'rgba(148, 163, 184, 0.85)' })
    label(ctx, `相对分子质量 ${num(c.mass * cc + a.mass * ac)}`, w - 18, 28, {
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
          <Choice
            label="阳离子"
            value={cationKey}
            onChange={setCationKey}
            options={VALENCE_CATIONS.map((c) => ({ value: c.key, label: c.formula }))}
          />
          <Choice
            label="阴离子 / 原子团"
            value={anionKey}
            onChange={setAnionKey}
            options={VALENCE_ANIONS.map((a) => ({ value: a.key, label: a.formula }))}
          />
        </>
      }
      readouts={[
        { label: '化学式', value: formula, color: '#f8fafc' },
        { label: '相对分子质量', value: num(molar) },
        { label: '正化合价总数', value: `+${positive}`, color: '#7dd3fc' },
        { label: '负化合价总数', value: `−${negative}`, color: '#fbbf24' },
        { label: '化合价代数和', value: '0', color: '#4ade80' },
      ]}
      note="化合物中各元素正负化合价的代数和一定为零。根据阳离子和阴离子的电荷数，用十字交叉法确定原子个数比，就能写出化学式；原子团个数大于一时要加括号。"
    />
  )
}

/* 3. 摩尔质量 */
const MOLAR_SUBSTANCES = [
  { key: 'H2O', name: '水', formula: 'H₂O', M: 18, color: 'rgba(56, 189, 248, 0.8)' },
  { key: 'CO2', name: '二氧化碳', formula: 'CO₂', M: 44, color: 'rgba(148, 163, 184, 0.85)' },
  { key: 'NaCl', name: '氯化钠', formula: 'NaCl', M: 58.5, color: 'rgba(196, 181, 253, 0.85)' },
  { key: 'CaCO3', name: '碳酸钙', formula: 'CaCO₃', M: 100, color: 'rgba(251, 191, 36, 0.8)' },
]

export function MolarMassDemo() {
  const [subKey, setSubKey] = useState('H2O')
  const [amount, setAmount] = useState(1)
  const data = useRef({ subKey, amount })
  useEffect(() => {
    data.current = { subKey, amount }
  }, [subKey, amount])

  const item = MOLAR_SUBSTANCES.find((s) => s.key === subKey) ?? MOLAR_SUBSTANCES[0]
  const mass = item.M * amount
  const particleText = `${(amount * 6.02).toFixed(2)} × 10²³`

  const { wrapRef, canvasRef } = useCanvas(440, ({ ctx, w, h, t }) => {
    background(ctx, w, h)
    const d = data.current
    const s = MOLAR_SUBSTANCES.find((x) => x.key === d.subKey) ?? MOLAR_SUBSTANCES[0]
    const bx = w * 0.1
    const bw = Math.min(150, w * 0.28)
    const by = 128
    const bh = 200
    const fillH = clamp(d.amount / 5, 0.1, 1) * (bh - 24)
    const nDots = Math.min(80, Math.round(d.amount * 14))

    // 烧杯
    ctx.strokeStyle = 'rgba(203, 213, 225, 0.7)'
    ctx.lineWidth = 2.5
    ctx.beginPath()
    ctx.moveTo(bx, by)
    ctx.lineTo(bx, by + bh)
    ctx.lineTo(bx + bw, by + bh)
    ctx.lineTo(bx + bw, by)
    ctx.stroke()
    ctx.fillStyle = 'rgba(56, 189, 248, 0.07)'
    ctx.fillRect(bx + 3, by + bh - fillH, bw - 6, fillH - 3)

    for (let i = 0; i < nDots; i++) {
      const col = i % 5
      const row = Math.floor(i / 5)
      const px = bx + 16 + ((bw - 32) * (col + 0.5)) / 5
      const py = clamp(by + bh - 16 - (row % 10) * 15 + Math.sin(t * 1.5 + i) * 1.6, by + 12, by + bh - 12)
      ctx.fillStyle = s.color
      ctx.beginPath()
      ctx.arc(px, py, 2.6, 0, Math.PI * 2)
      ctx.fill()
    }

    label(ctx, s.formula, 18, 36, { size: 24, weight: 700, color: '#7dd3fc' })
    label(ctx, s.name, 18, 58, { size: 11, color: 'rgba(148, 163, 184, 0.85)' })
    label(ctx, `m = ${num(d.amount * s.M)} g`, bx + bw / 2, by + bh + 26, { align: 'center', size: 13, color: '#fbbf24' })
    label(ctx, `n = ${num(d.amount)} mol`, bx + bw / 2, by + bh + 46, {
      align: 'center',
      size: 11,
      color: 'rgba(148, 163, 184, 0.85)',
    })

    // 粒子示意网格
    const gridW = Math.min(164, w * 0.4)
    const cell = gridW / 8
    const gridX = w - 24 - gridW
    const gridY = 166
    const filled = Math.min(40, Math.round(d.amount * 8))
    for (let i = 0; i < 40; i++) {
      const col = i % 8
      const row = Math.floor(i / 8)
      const px = gridX + cell * (col + 0.5)
      const py = gridY + cell * (row + 0.5)
      const on = i < filled
      ctx.fillStyle = on ? s.color : 'rgba(148, 163, 184, 0.16)'
      ctx.beginPath()
      ctx.arc(px, py, on ? cell * 0.28 + Math.sin(t * 2 + i) * 0.5 : cell * 0.2, 0, Math.PI * 2)
      ctx.fill()
    }
    label(ctx, '1 mol ≈ 6.02 × 10²³ 个微粒', gridX, 146, { size: 10, color: 'rgba(226, 232, 240, 0.85)' })
    label(ctx, '每个小点约 0.125 mol', gridX, gridY + cell * 5 + 22, {
      size: 9,
      color: 'rgba(148, 163, 184, 0.8)',
    })
    label(ctx, `M = ${num(s.M)} g/mol`, gridX, gridY + cell * 5 + 44, { size: 12, color: '#7dd3fc' })

    label(ctx, '宏观质量与微观粒子', w - 18, 28, { align: 'right', size: 11, color: 'rgba(148, 163, 184, 0.8)' })
  })

  return (
    <DemoShell
      wrapRef={wrapRef}
      canvasRef={canvasRef}
      controls={
        <>
          <Choice
            label="物质"
            value={subKey}
            onChange={setSubKey}
            options={MOLAR_SUBSTANCES.map((s) => ({ value: s.key, label: s.formula }))}
          />
          <Range label="物质的量" value={amount} display={`${amount.toFixed(1)} mol`} min={0.5} max={5} step={0.5} onChange={setAmount} />
        </>
      }
      readouts={[
        { label: '摩尔质量 M', value: `${num(item.M)} g/mol` },
        { label: '物质的量 n', value: `${num(amount)} mol` },
        { label: '质量 m', value: `${num(mass)} g`, color: '#fbbf24' },
        { label: '粒子数 N', value: particleText, color: '#38bdf8' },
      ]}
      note="摩尔质量在数值上等于相对分子质量，单位是克每摩尔。质量、摩尔质量和物质的量满足 m = nM，粒子数满足 N = nNₐ，因此物质的量把可称量的质量与肉眼看不见的微粒联系起来。"
    />
  )
}

/* 4. 配制溶液 */
const PREP_SOLUTES = [
  { key: 'NaCl', name: '氯化钠', formula: 'NaCl', M: 58.5, density: 2.16, color: 'rgba(125, 211, 252, 0.5)' },
  { key: 'Na2CO3', name: '碳酸钠', formula: 'Na₂CO₃', M: 106, density: 2.54, color: 'rgba(196, 181, 253, 0.45)' },
  { key: 'CuSO4', name: '硫酸铜', formula: 'CuSO₄', M: 160, density: 3.6, color: 'rgba(56, 189, 248, 0.5)' },
  { key: 'KNO3', name: '硝酸钾', formula: 'KNO₃', M: 101, density: 2.11, color: 'rgba(251, 191, 36, 0.4)' },
]

export function SolutionPrepDemo() {
  const [soluteKey, setSoluteKey] = useState('NaCl')
  const [conc, setConc] = useState(0.5)
  const [volume, setVolume] = useState(500)
  const data = useRef({ soluteKey, conc, volume })
  useEffect(() => {
    data.current = { soluteKey, conc, volume }
  }, [soluteKey, conc, volume])

  const solute = PREP_SOLUTES.find((s) => s.key === soluteKey) ?? PREP_SOLUTES[0]
  const moles = (conc * volume) / 1000
  const mass = moles * solute.M
  const water = Math.max(0, volume - mass / solute.density)

  const { wrapRef, canvasRef } = useCanvas(440, ({ ctx, w, h, t }) => {
    background(ctx, w, h)
    const d = data.current
    const s = PREP_SOLUTES.find((x) => x.key === d.soluteKey) ?? PREP_SOLUTES[0]
    const n = (d.conc * d.volume) / 1000
    const m = n * s.M
    const waterNow = Math.max(0, d.volume - m / s.density)

    const bx = Math.max(26, w * 0.06)
    const bw = Math.min(110, w * 0.2)
    const by = 200
    const bh = 120

    // 烧杯与溶质
    ctx.strokeStyle = 'rgba(203, 213, 225, 0.7)'
    ctx.lineWidth = 2.5
    ctx.beginPath()
    ctx.moveTo(bx, by)
    ctx.lineTo(bx, by + bh)
    ctx.lineTo(bx + bw, by + bh)
    ctx.lineTo(bx + bw, by)
    ctx.stroke()
    const nPowder = clamp(Math.round(m / 2), 1, 46)
    for (let i = 0; i < nPowder; i++) {
      const px = bx + 10 + ((i * 37) % Math.max(12, bw - 20))
      const py = by + bh - 8 - ((i * 13) % 18)
      ctx.fillStyle = i % 3 === 0 ? 'rgba(226, 232, 240, 0.9)' : 'rgba(148, 163, 184, 0.75)'
      ctx.fillRect(px, py, 4, 4)
    }
    label(ctx, '称量溶质', bx + bw / 2, by - 12, { align: 'center', size: 10, color: 'rgba(148, 163, 184, 0.85)' })
    label(ctx, `${num(m)} g`, bx + bw / 2, by + bh + 20, { align: 'center', size: 11, color: '#fbbf24' })

    // 容量瓶
    const fx = w * 0.62
    const bodyR = Math.min(72, w * 0.17)
    const bodyTop = 188
    const bodyBottom = h - 84
    const flaskPath = () => {
      ctx.beginPath()
      ctx.moveTo(fx - 16, 76)
      ctx.lineTo(fx - 16, bodyTop)
      ctx.bezierCurveTo(fx - 56, bodyTop + 18, fx - bodyR, bodyTop + 62, fx - bodyR, bodyBottom - 40)
      ctx.quadraticCurveTo(fx - bodyR, bodyBottom, fx - bodyR + 18, bodyBottom)
      ctx.lineTo(fx + bodyR - 18, bodyBottom)
      ctx.quadraticCurveTo(fx + bodyR, bodyBottom, fx + bodyR, bodyBottom - 40)
      ctx.bezierCurveTo(fx + bodyR, bodyTop + 62, fx + 56, bodyTop + 18, fx + 16, bodyTop)
      ctx.lineTo(fx + 16, 76)
    }
    flaskPath()
    ctx.strokeStyle = 'rgba(203, 213, 225, 0.75)'
    ctx.lineWidth = 2.5
    ctx.stroke()

    const levelY = bodyBottom - 8 - clamp(d.volume / 1000, 0.08, 1) * (bodyBottom - bodyTop - 30)
    ctx.save()
    flaskPath()
    ctx.clip()
    ctx.fillStyle = s.color
    ctx.fillRect(fx - bodyR - 4, levelY, bodyR * 2 + 8, bodyBottom - levelY + 8)
    for (let i = 0; i < 26; i++) {
      const px = fx - bodyR * 0.6 + ((i * 53) % Math.max(20, bodyR * 1.2))
      const py = levelY + 12 + ((i * 31) % Math.max(12, bodyBottom - levelY - 20))
      ctx.fillStyle = 'rgba(226, 232, 240, 0.45)'
      ctx.beginPath()
      ctx.arc(px + Math.sin(t * 1.4 + i) * 2, py, 1.8, 0, Math.PI * 2)
      ctx.fill()
    }
    ctx.restore()

    // 刻度线
    ctx.strokeStyle = 'rgba(251, 191, 36, 0.9)'
    ctx.lineWidth = 2
    ctx.beginPath()
    ctx.moveTo(fx - 24, levelY)
    ctx.lineTo(fx + 24, levelY)
    ctx.stroke()
    label(ctx, `${d.volume} mL`, fx + bodyR + 8, levelY + 4, { size: 10, color: '#fbbf24' })
    for (let i = 1; i <= 3; i++) {
      const yy = 96 + i * 22
      ctx.strokeStyle = 'rgba(148, 163, 184, 0.5)'
      ctx.lineWidth = 1
      ctx.beginPath()
      ctx.moveTo(fx + 16, yy)
      ctx.lineTo(fx + 24, yy)
      ctx.stroke()
    }

    const arStart = bx + bw + 12
    const arEnd = fx - bodyR - 12
    if (arEnd > arStart) {
      arrow(ctx, arStart, by + 36, arEnd, by + 36, 'rgba(148, 163, 184, 0.55)', 1.5)
      label(ctx, '溶解后转移', (arStart + arEnd) / 2, by + 26, {
        align: 'center',
        size: 9,
        color: 'rgba(148, 163, 184, 0.8)',
      })
    }
    label(ctx, '定容至刻度线', fx, bodyBottom + 22, { align: 'center', size: 11, color: 'rgba(226, 232, 240, 0.85)' })

    label(ctx, `配制 ${d.volume} mL ${num(d.conc)} mol/L ${s.name}溶液`, 18, 28, { size: 12 })
    label(ctx, `n = cV = ${n.toFixed(3)} mol`, w - 18, 28, { align: 'right', size: 11, color: 'rgba(148, 163, 184, 0.85)' })
    label(ctx, `需水约 ${num(waterNow)} mL`, w - 18, h - 22, { align: 'right', size: 11, color: '#7dd3fc' })
  })

  return (
    <DemoShell
      wrapRef={wrapRef}
      canvasRef={canvasRef}
      controls={
        <>
          <Choice
            label="溶质"
            value={soluteKey}
            onChange={setSoluteKey}
            options={PREP_SOLUTES.map((s) => ({ value: s.key, label: s.formula }))}
          />
          <Range label="目标浓度" value={conc} display={`${conc.toFixed(1)} mol/L`} min={0.1} max={2} step={0.1} onChange={setConc} />
          <Range label="溶液体积" value={volume} unit=" mL" min={100} max={1000} step={50} onChange={setVolume} />
        </>
      }
      readouts={[
        { label: '溶质质量', value: `${num(mass)} g`, color: '#fbbf24' },
        { label: '溶质物质的量', value: `${moles.toFixed(3)} mol` },
        { label: '需水体积', value: `约 ${num(water)} mL`, color: '#7dd3fc' },
        { label: '目标浓度', value: `${num(conc)} mol/L` },
        { label: '定容体积', value: `${volume} mL` },
      ]}
      note="配制一定物质的量浓度的溶液，先由 n = cV 求出溶质物质的量，再换算成称量质量。溶解后转移到容量瓶，洗涤烧杯和玻璃棒，最后加水定容到刻度线。水的体积约等于溶液体积减去溶质自身占去的体积。"
    />
  )
}

/* 5. 过滤与蒸发 */
export function FiltrationDemo() {
  const [totalMass, setTotalMass] = useState(60)
  const [solublePct, setSolublePct] = useState(50)
  const data = useRef({ totalMass, solublePct })
  useEffect(() => {
    data.current = { totalMass, solublePct }
  }, [totalMass, solublePct])

  const soluble = (totalMass * solublePct) / 100
  const insoluble = totalMass - soluble
  const waterAdded = 200
  const filtrate = soluble + waterAdded

  const { wrapRef, canvasRef } = useCanvas(440, ({ ctx, w, h, t }) => {
    background(ctx, w, h)
    const d = data.current
    const sol = (d.totalMass * d.solublePct) / 100
    const ins = d.totalMass - sol
    const filtrateNow = sol + waterAdded
    const cx = w / 2
    const rimY = 92
    const rimR = Math.min(96, w * 0.22)
    const coneBottom = 246
    const stemBottom = 292

    // 漏斗外壁
    ctx.fillStyle = 'rgba(148, 163, 184, 0.08)'
    ctx.strokeStyle = 'rgba(203, 213, 225, 0.75)'
    ctx.lineWidth = 2.5
    ctx.beginPath()
    ctx.moveTo(cx - rimR, rimY)
    ctx.lineTo(cx - 12, coneBottom)
    ctx.lineTo(cx - 12, stemBottom)
    ctx.moveTo(cx + rimR, rimY)
    ctx.lineTo(cx + 12, coneBottom)
    ctx.lineTo(cx + 12, stemBottom)
    ctx.stroke()
    ctx.beginPath()
    ctx.ellipse(cx, rimY, rimR, 12, 0, 0, Math.PI * 2)
    ctx.stroke()

    // 滤纸
    ctx.fillStyle = 'rgba(226, 232, 240, 0.12)'
    ctx.strokeStyle = 'rgba(226, 232, 240, 0.4)'
    ctx.lineWidth = 1.5
    ctx.beginPath()
    ctx.moveTo(cx - rimR + 14, rimY + 8)
    ctx.lineTo(cx - 7, coneBottom - 8)
    ctx.lineTo(cx + 7, coneBottom - 8)
    ctx.lineTo(cx + rimR - 14, rimY + 8)
    ctx.closePath()
    ctx.fill()
    ctx.stroke()

    // 滤渣
    const resW = 24 + (ins / 80) * 100
    ctx.fillStyle = 'rgba(180, 83, 9, 0.85)'
    ctx.beginPath()
    ctx.moveTo(cx - resW / 2, coneBottom - 10)
    ctx.quadraticCurveTo(cx, coneBottom - 42, cx + resW / 2, coneBottom - 10)
    ctx.closePath()
    ctx.fill()
    for (let i = 0; i < 12; i++) {
      const px = cx - resW / 2 + 6 + ((i * 29) % Math.max(8, resW - 12))
      const py = coneBottom - 8 - ((i * 7) % 16)
      ctx.fillStyle = 'rgba(120, 53, 15, 0.9)'
      ctx.beginPath()
      ctx.arc(px, py, 1.8, 0, Math.PI * 2)
      ctx.fill()
    }

    // 承接烧杯
    const bx = cx - 96
    const bw = 192
    const by = 318
    const bh = 64
    ctx.strokeStyle = 'rgba(203, 213, 225, 0.7)'
    ctx.lineWidth = 2.5
    ctx.beginPath()
    ctx.moveTo(bx, by)
    ctx.lineTo(bx, by + bh)
    ctx.lineTo(bx + bw, by + bh)
    ctx.lineTo(bx + bw, by)
    ctx.stroke()
    const liquidH = clamp(filtrateNow / 320, 0.08, 1) * (bh - 10)
    ctx.fillStyle = 'rgba(56, 189, 248, 0.28)'
    ctx.beginPath()
    ctx.moveTo(bx + 3, by + bh - 3)
    ctx.lineTo(bx + 3, by + bh - liquidH)
    for (let x = 0; x <= bw - 6; x += 6) {
      ctx.lineTo(bx + 3 + x, by + bh - liquidH + Math.sin(x * 0.06 + t * 1.4) * 1.6)
    }
    ctx.lineTo(bx + bw - 3, by + bh - 3)
    ctx.closePath()
    ctx.fill()

    // 液滴
    for (let i = 0; i < 3; i++) {
      const s = (t * 0.7 + i / 3) % 1
      const y = stemBottom + s * (by - stemBottom - 4)
      ctx.fillStyle = `rgba(56, 189, 248, ${0.85 - s * 0.6})`
      ctx.beginPath()
      ctx.arc(cx, y, 2.4, 0, Math.PI * 2)
      ctx.fill()
    }

    label(ctx, '混合物 + 水', cx, 66, { align: 'center', size: 11, color: 'rgba(226, 232, 240, 0.9)' })
    label(ctx, '滤纸', cx + rimR - 34, rimY + 30, { size: 10, color: 'rgba(226, 232, 240, 0.75)' })
    label(ctx, `滤渣 ${num(ins)} g`, cx, coneBottom + 18, { align: 'center', size: 11, color: '#fbbf24' })
    label(ctx, `滤液 ${num(filtrateNow)} g`, bx + bw / 2, by + bh + 20, { align: 'center', size: 11, color: '#7dd3fc' })
    label(ctx, `可溶物 ${num(sol)} g`, w - 18, h - 22, { align: 'right', size: 11, color: 'rgba(226, 232, 240, 0.85)' })
    label(ctx, '过滤', 18, 28, { size: 13 })
    label(ctx, '一贴二低三靠', w - 18, 28, { align: 'right', size: 10, color: 'rgba(148, 163, 184, 0.8)' })
  })

  return (
    <DemoShell
      wrapRef={wrapRef}
      canvasRef={canvasRef}
      controls={
        <>
          <Range label="混合物总质量" value={totalMass} unit=" g" min={20} max={100} step={5} onChange={setTotalMass} />
          <Range label="可溶物比例" value={solublePct} unit="%" min={20} max={80} step={5} onChange={setSolublePct} />
        </>
      }
      readouts={[
        { label: '可溶物质量', value: `${num(soluble)} g` },
        { label: '滤渣质量', value: `${num(insoluble)} g`, color: '#fbbf24' },
        { label: '滤液质量', value: `${num(filtrate)} g`, color: '#7dd3fc' },
        { label: '不溶物占比', value: `${num(100 - solublePct)}%` },
        { label: '加入水', value: `${waterAdded} mL` },
      ]}
      note="过滤把不溶性固体和液体分开：可溶物随水透过滤纸进入滤液，不溶物被截留成滤渣。过滤后蒸发滤液，水分不断汽化，可溶性固体就会结晶析出，从而完成分离和回收。"
    />
  )
}

/* 6. 蒸馏 */
function distillData(temp, ethanolPct) {
  const feed = ethanolPct / 100
  const e = clamp((temp - 78) / 4, 0, 1)
  const w = 0.12 + clamp((temp - 94) / 8, 0, 1) * 0.6
  const active = temp >= 78
  const vaporEth = e * feed
  const vaporWater = w * (1 - feed)
  const frac = active && vaporEth + vaporWater > 0 ? vaporEth / (vaporEth + vaporWater) : 0
  const enrich = feed > 0 ? frac / feed : 0
  return { feed, e, frac, enrich, active }
}

export function DistillationDemo() {
  const [temp, setTemp] = useState(85)
  const [ethanolPct, setEthanolPct] = useState(40)
  const data = useRef({ temp, ethanolPct })
  useEffect(() => {
    data.current = { temp, ethanolPct }
  }, [temp, ethanolPct])

  const dd = distillData(temp, ethanolPct)
  const quality = !dd.active ? '未沸腾' : dd.frac - dd.feed > 0.15 ? '富集明显' : dd.frac - dd.feed > 0.03 ? '略有富集' : '分离较差'

  const { wrapRef, canvasRef } = useCanvas(440, ({ ctx, w, h, t }) => {
    background(ctx, w, h)
    const d = data.current
    const ddNow = distillData(d.temp, d.ethanolPct)
    const fx = clamp(w * 0.24, 86, 190)
    const cy = 284
    const r = 46

    // 火焰
    const flameScale = 0.55 + d.temp / 130
    const baseY = 348
    const fh = 26 * flameScale
    const grd = ctx.createLinearGradient(fx, baseY, fx, baseY - fh)
    grd.addColorStop(0, 'rgba(251, 146, 60, 0.95)')
    grd.addColorStop(1, 'rgba(251, 191, 36, 0.12)')
    ctx.fillStyle = grd
    ctx.beginPath()
    ctx.moveTo(fx, baseY)
    ctx.quadraticCurveTo(fx - 11 - Math.sin(t * 4) * 1.5, baseY - fh * 0.5, fx, baseY - fh)
    ctx.quadraticCurveTo(fx + 11 + Math.sin(t * 4) * 1.5, baseY - fh * 0.5, fx, baseY)
    ctx.fill()

    // 蒸馏烧瓶
    ctx.fillStyle = 'rgba(251, 191, 36, 0.16)'
    ctx.strokeStyle = 'rgba(203, 213, 225, 0.8)'
    ctx.lineWidth = 2.5
    ctx.beginPath()
    ctx.arc(fx, cy, r, 0, Math.PI * 2)
    ctx.fill()
    ctx.stroke()
    ctx.save()
    ctx.beginPath()
    ctx.arc(fx, cy, r - 2, 0, Math.PI * 2)
    ctx.clip()
    ctx.fillStyle = 'rgba(251, 191, 36, 0.32)'
    ctx.fillRect(fx - r, cy + 6, r * 2, r)
    ctx.restore()
    ctx.beginPath()
    ctx.roundRect(fx - 11, 188, 22, 64, 4)
    ctx.stroke()

    // 温度计
    ctx.strokeStyle = 'rgba(226, 232, 240, 0.7)'
    ctx.lineWidth = 2
    ctx.beginPath()
    ctx.roundRect(fx - 5, 140, 10, 96, 5)
    ctx.stroke()
    const fillH = clamp((d.temp - 40) / 80, 0, 1) * 74
    ctx.fillStyle = 'rgba(248, 113, 113, 0.9)'
    ctx.fillRect(fx - 2.5, 232 - fillH, 5, fillH)
    ctx.beginPath()
    ctx.arc(fx, 236, 6, 0, Math.PI * 2)
    ctx.fill()

    // 支管与冷凝管
    ctx.strokeStyle = 'rgba(203, 213, 225, 0.8)'
    ctx.lineWidth = 8
    ctx.beginPath()
    ctx.moveTo(fx + 8, 202)
    ctx.lineTo(w * 0.5, 202)
    ctx.stroke()
    const c1 = { x: w * 0.5, y: 202 }
    const c2 = { x: w - 66, y: 312 }
    ctx.strokeStyle = 'rgba(148, 163, 184, 0.45)'
    ctx.lineWidth = 17
    ctx.beginPath()
    ctx.moveTo(c1.x, c1.y)
    ctx.lineTo(c2.x, c2.y)
    ctx.stroke()
    ctx.strokeStyle = 'rgba(56, 189, 248, 0.4)'
    ctx.lineWidth = 8
    ctx.beginPath()
    ctx.moveTo(c1.x, c1.y)
    ctx.lineTo(c2.x, c2.y)
    ctx.stroke()
    ctx.strokeStyle = 'rgba(226, 232, 240, 0.45)'
    ctx.lineWidth = 1.2
    for (let i = 0; i <= 12; i++) {
      const f = i / 12
      const x = c1.x + (c2.x - c1.x) * f
      const y = c1.y + (c2.y - c1.y) * f
      const nx = (c2.y - c1.y) / Math.hypot(c2.x - c1.x, c2.y - c1.y)
      const ny = -(c2.x - c1.x) / Math.hypot(c2.x - c1.x, c2.y - c1.y)
      const off = Math.sin(i * 1.5) * 5
      ctx.beginPath()
      ctx.moveTo(x + nx * off, y + ny * off)
      ctx.lineTo(x - nx * off, y - ny * off)
      ctx.stroke()
    }

    // 接收瓶
    const rx = w - 66
    const ry = 372
    ctx.strokeStyle = 'rgba(203, 213, 225, 0.8)'
    ctx.lineWidth = 2.5
    ctx.beginPath()
    ctx.arc(rx, ry, 30, 0, Math.PI * 2)
    ctx.stroke()
    ctx.beginPath()
    ctx.roundRect(rx - 8, 330, 16, 22, 3)
    ctx.stroke()
    const level = ddNow.active ? clamp(ddNow.e * 0.8, 0.12, 1) : 0
    ctx.save()
    ctx.beginPath()
    ctx.arc(rx, ry, 28, 0, Math.PI * 2)
    ctx.clip()
    ctx.fillStyle = 'rgba(251, 191, 36, 0.5)'
    ctx.fillRect(rx - 30, ry + 30 - 56 * level, 60, 56 * level)
    ctx.restore()

    // 蒸气与液滴
    if (ddNow.active) {
      const p0 = { x: fx + 18, y: 206 }
      const p1 = { x: w * 0.5, y: 206 }
      const p2 = { x: w - 74, y: 316 }
      for (let i = 0; i < 12; i++) {
        const s = (t * 0.35 + i / 12) % 1
        let px
        let py
        if (s < 0.45) {
          const f = s / 0.45
          px = p0.x + (p1.x - p0.x) * f
          py = p0.y
        } else {
          const f = (s - 0.45) / 0.55
          px = p1.x + (p2.x - p1.x) * f
          py = p1.y + (p2.y - p1.y) * f
        }
        ctx.fillStyle = 'rgba(251, 191, 36, 0.7)'
        ctx.beginPath()
        ctx.arc(px + Math.sin(t * 3 + i) * 2, py, 2, 0, Math.PI * 2)
        ctx.fill()
      }
      for (let i = 0; i < 2; i++) {
        const s = (t * 0.9 + i / 2) % 1
        ctx.fillStyle = `rgba(251, 191, 36, ${0.8 - s * 0.6})`
        ctx.beginPath()
        ctx.arc(rx, 320 + s * 8, 2, 0, Math.PI * 2)
        ctx.fill()
      }
    }

    label(ctx, `加热温度 ${d.temp} ℃`, 18, 28, { size: 13 })
    label(ctx, `原料乙醇 ${d.ethanolPct}%`, 18, 50, { size: 11, color: 'rgba(148, 163, 184, 0.85)' })
    label(ctx, ddNow.active ? `馏出物乙醇 ${(ddNow.frac * 100).toFixed(0)}%` : '尚未沸腾，无馏出物', w - 18, 28, {
      align: 'right',
      size: 12,
      color: ddNow.active ? '#fbbf24' : 'rgba(148, 163, 184, 0.8)',
    })
    label(ctx, '乙醇沸点 78 ℃ · 水 100 ℃', w - 18, 50, {
      align: 'right',
      size: 10,
      color: 'rgba(148, 163, 184, 0.75)',
    })
    label(ctx, '蒸馏烧瓶', fx, 168, { align: 'center', size: 10, color: 'rgba(148, 163, 184, 0.8)' })
    label(ctx, '冷凝管', (c1.x + c2.x) / 2 + 20, (c1.y + c2.y) / 2 - 18, {
      align: 'center',
      size: 10,
      color: 'rgba(148, 163, 184, 0.8)',
    })
    label(ctx, '接收瓶', rx, ry + 48, { align: 'center', size: 10, color: 'rgba(148, 163, 184, 0.8)' })
  })

  return (
    <DemoShell
      wrapRef={wrapRef}
      canvasRef={canvasRef}
      controls={
        <>
          <Range label="加热温度" value={temp} unit=" ℃" min={60} max={105} step={1} onChange={setTemp} />
          <Range label="原料乙醇体积分数" value={ethanolPct} unit="%" min={10} max={90} step={5} onChange={setEthanolPct} />
        </>
      }
      readouts={[
        { label: '馏出物乙醇比例', value: `${(dd.frac * 100).toFixed(0)}%`, color: '#fbbf24' },
        { label: '原料乙醇比例', value: `${ethanolPct}%` },
        { label: '富集倍数', value: dd.active ? dd.enrich.toFixed(2) : '—' },
        { label: '分离效果', value: quality, color: quality === '富集明显' ? '#4ade80' : undefined },
        { label: '蒸馏状态', value: dd.active ? '蒸馏中' : '未沸腾' },
      ]}
      note="蒸馏利用各组分沸点不同进行分离。温度达到乙醇沸点后，乙醇优先汽化，经冷凝管液化后进入接收瓶，因此馏出物中乙醇比例高于原料。温度过高时水也会大量汽化，分离效果反而下降。"
    />
  )
}

/* 7. 萃取 */
export function ExtractionDemo() {
  const [partition, setPartition] = useState(8)
  const [ratio, setRatio] = useState(1)
  const data = useRef({ partition, ratio })
  useEffect(() => {
    data.current = { partition, ratio }
  }, [partition, ratio])

  const initial = 10
  const extraction = (partition * ratio) / (partition * ratio + 1)
  const inOrganic = initial * extraction
  const remaining = initial - inOrganic

  const { wrapRef, canvasRef } = useCanvas(440, ({ ctx, w, h, t }) => {
    background(ctx, w, h)
    const d = data.current
    const E = (d.partition * d.ratio) / (d.partition * d.ratio + 1)
    const cx = w / 2
    const topY = 78
    const stemY = 344
    const halfTop = Math.min(92, w * 0.2)
    const liquidTop = topY + 48
    const liquidBottom = stemY - 30
    const aqFrac = 1 / (1 + d.ratio)
    const interfaceY = liquidBottom - (liquidBottom - liquidTop) * aqFrac

    const funnelPath = () => {
      ctx.beginPath()
      ctx.moveTo(cx - halfTop, topY)
      ctx.bezierCurveTo(cx - halfTop - 4, topY + 84, cx - 36, topY + 120, cx - 14, stemY - 46)
      ctx.lineTo(cx - 14, stemY - 12)
      ctx.quadraticCurveTo(cx - 14, stemY, cx, stemY)
      ctx.quadraticCurveTo(cx + 14, stemY, cx + 14, stemY - 12)
      ctx.lineTo(cx + 14, stemY - 46)
      ctx.bezierCurveTo(cx + 36, topY + 120, cx + halfTop + 4, topY + 84, cx + halfTop, topY)
      ctx.closePath()
    }

    funnelPath()
    ctx.fillStyle = 'rgba(148, 163, 184, 0.06)'
    ctx.fill()
    ctx.strokeStyle = 'rgba(203, 213, 225, 0.8)'
    ctx.lineWidth = 2.5
    ctx.stroke()

    ctx.save()
    funnelPath()
    ctx.clip()
    ctx.fillStyle = 'rgba(251, 191, 36, 0.3)'
    ctx.fillRect(cx - halfTop - 10, liquidTop, halfTop * 2 + 20, interfaceY - liquidTop)
    ctx.fillStyle = 'rgba(56, 189, 248, 0.3)'
    ctx.fillRect(cx - halfTop - 10, interfaceY, halfTop * 2 + 20, liquidBottom - interfaceY + 10)

    const totalDots = 44
    const orgDots = Math.round(totalDots * E)
    for (let i = 0; i < totalDots; i++) {
      const inOrg = i < orgDots
      const regionTop = (inOrg ? liquidTop : interfaceY) + 8
      const regionBottom = (inOrg ? interfaceY : liquidBottom) - 8
      const hgt = Math.max(6, regionBottom - regionTop)
      const px = cx + Math.sin(i * 2.1 + t * 0.5) * halfTop * 0.45
      const py = regionTop + (((i * 37) % 100) / 100) * hgt
      ctx.fillStyle = inOrg ? 'rgba(251, 146, 60, 0.95)' : 'rgba(125, 211, 252, 0.9)'
      ctx.beginPath()
      ctx.arc(px, py, 2.5, 0, Math.PI * 2)
      ctx.fill()
    }
    ctx.restore()

    // 上口与活塞
    ctx.strokeStyle = 'rgba(203, 213, 225, 0.8)'
    ctx.lineWidth = 2.5
    ctx.beginPath()
    ctx.ellipse(cx, topY, halfTop, 13, 0, 0, Math.PI * 2)
    ctx.stroke()
    ctx.fillStyle = 'rgba(226, 232, 240, 0.85)'
    ctx.beginPath()
    ctx.arc(cx, stemY - 22, 6, 0, Math.PI * 2)
    ctx.fill()
    ctx.strokeStyle = 'rgba(226, 232, 240, 0.7)'
    ctx.lineWidth = 3
    ctx.beginPath()
    ctx.moveTo(cx - 14, stemY - 22)
    ctx.lineTo(cx + 14, stemY - 22)
    ctx.stroke()

    // 铁架台
    const rodX = Math.min(w - 20, cx + halfTop + 46)
    ctx.strokeStyle = 'rgba(148, 163, 184, 0.4)'
    ctx.lineWidth = 4
    ctx.beginPath()
    ctx.moveTo(rodX, 58)
    ctx.lineTo(rodX, h - 36)
    ctx.moveTo(rodX - 30, h - 36)
    ctx.lineTo(rodX + 30, h - 36)
    ctx.stroke()
    ctx.lineWidth = 2
    ctx.beginPath()
    ctx.moveTo(rodX, 176)
    ctx.lineTo(cx + halfTop + 2, 176)
    ctx.stroke()

    label(ctx, `分配系数 K = ${d.partition.toFixed(1)}`, 18, 28, { size: 12 })
    label(ctx, `体积比 V有机/V水 = ${d.ratio.toFixed(1)}`, 18, 50, {
      size: 11,
      color: 'rgba(148, 163, 184, 0.85)',
    })
    label(ctx, `上层 有机相 ${num(d.ratio)} 份`, cx, liquidTop + 20, {
      align: 'center',
      size: 11,
      color: '#fbbf24',
    })
    label(ctx, `下层 水相 1 份`, cx, liquidBottom - 12, { align: 'center', size: 11, color: '#7dd3fc' })
    label(ctx, `萃取率 ${(E * 100).toFixed(1)}%`, w - 18, 28, {
      align: 'right',
      size: 12,
      color: '#4ade80',
    })
    label(ctx, `水相残留 ${num(initial * (1 - E))} g`, w - 18, h - 22, {
      align: 'right',
      size: 11,
      color: 'rgba(226, 232, 240, 0.85)',
    })
  })

  return (
    <DemoShell
      wrapRef={wrapRef}
      canvasRef={canvasRef}
      controls={
        <>
          <Range label="分配系数 K" value={partition} display={partition.toFixed(1)} min={1} max={20} step={0.5} onChange={setPartition} />
          <Range label="两相体积比" value={ratio} display={`${ratio.toFixed(1)} : 1`} min={0.2} max={2} step={0.1} onChange={setRatio} />
        </>
      }
      readouts={[
        { label: '萃取率', value: `${(extraction * 100).toFixed(1)}%`, color: '#4ade80' },
        { label: '有机相中溶质', value: `${num(inOrganic)} g` },
        { label: '水相剩余', value: `${num(remaining)} g`, color: '#7dd3fc' },
        { label: '分配系数', value: partition.toFixed(1) },
        { label: '体积比', value: `${ratio.toFixed(1)} : 1` },
      ]}
      note="萃取达到平衡时，溶质在有机相和水相中的浓度之比等于分配系数。分配系数越大、有机相体积越大，进入有机相的溶质越多，萃取率越高。用相同总量的萃取剂分多次萃取，比一次全部加入效果更好。"
    />
  )
}

/* 8. 胶体 */
export function ColloidDemo() {
  const [size, setSize] = useState(50)
  const [electrolyte, setElectrolyte] = useState('no')
  const data = useRef({ size, electrolyte })
  useEffect(() => {
    data.current = { size, electrolyte }
  }, [size, electrolyte])

  const kind = size < 1 ? '溶液' : size <= 100 ? '胶体' : '浊液'
  const logS = Math.log10(Math.max(0.5, size))
  const tyndall =
    kind === '溶液'
      ? 0.06
      : kind === '胶体'
        ? clamp(0.5 + 0.45 * Math.exp(-((logS - Math.log10(35)) ** 2) / 0.5), 0.3, 1)
        : 0.28
  const hasElectrolyte = electrolyte === 'yes'
  const coagulated = hasElectrolyte && kind !== '溶液'
  const strength = tyndall > 0.7 ? '强' : tyndall > 0.35 ? '中' : '弱'
  const settleText = kind === '溶液' ? '不聚沉' : coagulated ? (kind === '胶体' ? '发生聚沉' : '沉降') : '稳定分散'

  const { wrapRef, canvasRef } = useCanvas(440, ({ ctx, w, h, t }) => {
    background(ctx, w, h)
    const d = data.current
    const k = d.size < 1 ? '溶液' : d.size <= 100 ? '胶体' : '浊液'
    const ls = Math.log10(Math.max(0.5, d.size))
    const ty = k === '溶液' ? 0.06 : k === '胶体' ? clamp(0.5 + 0.45 * Math.exp(-((ls - Math.log10(35)) ** 2) / 0.5), 0.3, 1) : 0.28
    const elec = d.electrolyte === 'yes'
    const coagu = elec && k !== '溶液'

    const boxX = w * 0.28
    const boxW = w - boxX - 32
    const boxY = 88
    const boxH = h - 176
    const laserY = boxY + boxH * 0.45

    // 激光器
    ctx.fillStyle = 'rgba(148, 163, 184, 0.2)'
    ctx.strokeStyle = 'rgba(203, 213, 225, 0.7)'
    ctx.lineWidth = 2
    ctx.beginPath()
    ctx.roundRect(26, laserY - 13, Math.max(34, boxX - 52), 26, 6)
    ctx.fill()
    ctx.stroke()
    label(ctx, '激光', 26 + Math.max(34, boxX - 52) / 2, laserY - 20, { align: 'center', size: 10, color: 'rgba(226, 232, 240, 0.85)' })

    // 容器
    ctx.fillStyle = 'rgba(56, 189, 248, 0.04)'
    ctx.strokeStyle = 'rgba(203, 213, 225, 0.65)'
    ctx.lineWidth = 2
    ctx.beginPath()
    ctx.roundRect(boxX, boxY, boxW, boxH, 10)
    ctx.fill()
    ctx.stroke()

    // 粒子
    const n = 58
    const radius = k === '溶液' ? 1.3 : k === '胶体' ? 2.6 : 4.2
    for (let i = 0; i < n; i++) {
      let px = boxX + 14 + ((i * 53) % Math.max(20, boxW - 28))
      let py = boxY + 16 + ((i * 37) % Math.max(20, boxH - 32))
      if (coagu) {
        py = boxY + boxH - 12 - (i % 6) * 3 - Math.abs(Math.sin(t * 1.3 + i)) * 2
        px = boxX + boxW * 0.18 + ((i * 41) % Math.max(20, boxW * 0.64))
      } else if (k === '浊液') {
        py = boxY + boxH * 0.62 + ((i * 29) % Math.max(20, boxH * 0.32))
      } else {
        px += Math.sin(t * 0.8 + i) * 3
        py += Math.cos(t * 0.6 + i * 1.3) * 3
      }
      ctx.fillStyle =
        k === '溶液'
          ? 'rgba(125, 211, 252, 0.35)'
          : coagu
            ? 'rgba(251, 146, 60, 0.85)'
            : k === '胶体'
              ? 'rgba(125, 211, 252, 0.8)'
              : 'rgba(148, 163, 184, 0.85)'
      ctx.beginPath()
      ctx.arc(px, py, coagu && k === '胶体' ? radius + 1 : radius, 0, Math.PI * 2)
      ctx.fill()
    }

    // 激光束
    ctx.save()
    ctx.shadowColor = 'rgba(248, 113, 113, 0.9)'
    ctx.shadowBlur = 8 + ty * 22
    ctx.strokeStyle = `rgba(248, 113, 113, ${0.18 + ty * 0.72})`
    ctx.lineWidth = 2.5 + ty * 4
    ctx.beginPath()
    ctx.moveTo(26 + Math.max(34, boxX - 52), laserY)
    ctx.lineTo(boxX + boxW - 6, laserY)
    ctx.stroke()
    ctx.restore()

    if (ty > 0.2) {
      for (let i = 0; i < 18; i++) {
        const px = boxX + 10 + ((boxW - 20) * i) / 17
        const py = laserY + Math.sin(i * 1.7 + t * 0.7) * 6
        ctx.fillStyle = `rgba(254, 202, 202, ${0.1 + ty * 0.65})`
        ctx.beginPath()
        ctx.arc(px, py, 1.4 + ty * 1.6, 0, Math.PI * 2)
        ctx.fill()
      }
    }

    label(ctx, k, boxX + boxW / 2, 68, { align: 'center', size: 15, color: k === '胶体' ? '#4ade80' : '#fbbf24' })
    label(ctx, `粒子直径 ${d.size.toFixed(1)} nm`, 18, 28, { size: 12 })
    label(ctx, `丁达尔效应：${ty > 0.7 ? '强' : ty > 0.35 ? '中' : '弱'}`, w - 18, 28, {
      align: 'right',
      size: 12,
      color: ty > 0.7 ? '#4ade80' : undefined,
    })
    label(ctx, coagu ? (k === '胶体' ? '加入电解质后发生聚沉' : '粒子沉降') : '分散系保持稳定', w - 18, h - 22, {
      align: 'right',
      size: 11,
      color: coagu ? '#fbbf24' : 'rgba(148, 163, 184, 0.85)',
    })
  })

  return (
    <DemoShell
      wrapRef={wrapRef}
      canvasRef={canvasRef}
      controls={
        <>
          <Range label="胶体粒子直径" value={size} display={`${size.toFixed(1)} nm`} min={0.5} max={200} step={0.5} onChange={setSize} />
          <Choice
            label="加入电解质"
            value={electrolyte}
            onChange={setElectrolyte}
            options={[
              { value: 'no', label: '不加' },
              { value: 'yes', label: '加入' },
            ]}
          />
        </>
      }
      readouts={[
        { label: '分散系类型', value: kind, color: kind === '胶体' ? '#4ade80' : undefined },
        { label: '粒子直径', value: `${size.toFixed(1)} nm` },
        { label: '丁达尔效应', value: strength, color: strength === '强' ? '#fbbf24' : undefined },
        { label: '是否聚沉', value: settleText },
        { label: '稳定性', value: kind === '溶液' ? '稳定' : coagulated ? '已破坏' : '较稳定' },
      ]}
      note="分散质粒子直径在 1～100 nm 之间的分散系是胶体。胶体粒子对光散射明显，所以激光通过时能看到明亮光路；加入电解质会削弱粒子间的排斥，使胶体粒子聚集沉降，发生聚沉。"
    />
  )
}

/* 9. 离子反应 */
const ION_CATIONS = [
  { key: 'H', label: 'H⁺', name: '氢离子', solution: 'rgba(148, 163, 184, 0.12)' },
  { key: 'Ag', label: 'Ag⁺', name: '银离子', solution: 'rgba(226, 232, 240, 0.08)' },
  { key: 'Ba', label: 'Ba²⁺', name: '钡离子', solution: 'rgba(226, 232, 240, 0.08)' },
  { key: 'Cu', label: 'Cu²⁺', name: '铜离子', solution: 'rgba(56, 189, 248, 0.3)' },
  { key: 'Fe', label: 'Fe³⁺', name: '铁离子', solution: 'rgba(251, 191, 36, 0.26)' },
]
const ION_ANIONS = [
  { key: 'OH', label: 'OH⁻', name: '氢氧根' },
  { key: 'Cl', label: 'Cl⁻', name: '氯离子' },
  { key: 'SO4', label: 'SO₄²⁻', name: '硫酸根' },
  { key: 'CO3', label: 'CO₃²⁻', name: '碳酸根' },
  { key: 'NO3', label: 'NO₃⁻', name: '硝酸根' },
]

function ionReaction(cat, an) {
  const map = {
    'H|OH': { kind: 'water', product: 'H₂O', short: '放热，无明显现象', typeLabel: '中和反应', eq: 'H⁺ + OH⁻ → H₂O' },
    'H|CO3': { kind: 'gas', product: 'CO₂ + H₂O', short: '产生大量气泡', typeLabel: '气体反应', eq: '2H⁺ + CO₃²⁻ → CO₂↑ + H₂O' },
    'Ag|Cl': { kind: 'precipitate', precip: true, product: 'AgCl', short: '白色沉淀', typeLabel: '沉淀反应', eq: 'Ag⁺ + Cl⁻ → AgCl↓', color: 'rgba(241, 245, 249, 0.95)' },
    'Ba|SO4': { kind: 'precipitate', precip: true, product: 'BaSO₄', short: '白色沉淀', typeLabel: '沉淀反应', eq: 'Ba²⁺ + SO₄²⁻ → BaSO₄↓', color: 'rgba(241, 245, 249, 0.95)' },
    'Cu|OH': { kind: 'precipitate', precip: true, product: 'Cu(OH)₂', short: '蓝色沉淀', typeLabel: '沉淀反应', eq: 'Cu²⁺ + 2OH⁻ → Cu(OH)₂↓', color: 'rgba(59, 130, 246, 0.92)' },
    'Fe|OH': { kind: 'precipitate', precip: true, product: 'Fe(OH)₃', short: '红褐色沉淀', typeLabel: '沉淀反应', eq: 'Fe³⁺ + 3OH⁻ → Fe(OH)₃↓', color: 'rgba(180, 83, 9, 0.95)' },
    'Ag|OH': { kind: 'precipitate', precip: true, product: 'AgOH', short: '白色沉淀迅速变褐', typeLabel: '沉淀反应', eq: 'Ag⁺ + OH⁻ → AgOH↓', color: 'rgba(217, 119, 6, 0.88)' },
    'Ba|CO3': { kind: 'precipitate', precip: true, product: 'BaCO₃', short: '白色沉淀', typeLabel: '沉淀反应', eq: 'Ba²⁺ + CO₃²⁻ → BaCO₃↓', color: 'rgba(241, 245, 249, 0.95)' },
    'Ag|CO3': { kind: 'precipitate', precip: true, product: 'Ag₂CO₃', short: '淡黄色沉淀', typeLabel: '沉淀反应', eq: '2Ag⁺ + CO₃²⁻ → Ag₂CO₃↓', color: 'rgba(253, 230, 138, 0.95)' },
    'Cu|CO3': { kind: 'precipitate', precip: true, product: 'CuCO₃', short: '蓝绿色沉淀', typeLabel: '沉淀反应', eq: 'Cu²⁺ + CO₃²⁻ → CuCO₃↓', color: 'rgba(45, 212, 191, 0.88)' },
    'Fe|CO3': { kind: 'gas', precip: true, product: 'Fe(OH)₃ + CO₂', short: '红褐色沉淀并冒泡', typeLabel: '双水解', eq: '2Fe³⁺ + 3CO₃²⁻ + 3H₂O → 2Fe(OH)₃↓ + 3CO₂↑', color: 'rgba(180, 83, 9, 0.9)' },
    'Ag|SO4': { kind: 'precipitate', precip: true, product: 'Ag₂SO₄', short: '少量白色沉淀', typeLabel: '沉淀反应', eq: '2Ag⁺ + SO₄²⁻ → Ag₂SO₄↓', color: 'rgba(241, 245, 249, 0.9)' },
  }
  return map[`${cat}|${an}`] ?? {
    kind: 'none',
    product: '—',
    short: '无明显现象',
    typeLabel: '不反应',
    eq: '离子间不发生反应',
    color: 'rgba(148, 163, 184, 0.5)',
  }
}

export function IonReactionDemo() {
  const [cationKey, setCationKey] = useState('Ag')
  const [anionKey, setAnionKey] = useState('Cl')
  const data = useRef({ cationKey, anionKey })
  useEffect(() => {
    data.current = { cationKey, anionKey }
  }, [cationKey, anionKey])

  const r = ionReaction(cationKey, anionKey)
  const cat = ION_CATIONS.find((c) => c.key === cationKey) ?? ION_CATIONS[0]
  const an = ION_ANIONS.find((a) => a.key === anionKey) ?? ION_ANIONS[0]
  const reacts = r.kind !== 'none'

  const { wrapRef, canvasRef } = useCanvas(440, ({ ctx, w, h, t }) => {
    background(ctx, w, h)
    const d = data.current
    const rxn = ionReaction(d.cationKey, d.anionKey)
    const c = ION_CATIONS.find((x) => x.key === d.cationKey) ?? ION_CATIONS[0]
    const cx = w / 2
    const topY = 104
    const botY = h - 104
    const halfW = 38
    const solutionTop = topY + 50

    const tubePath = () => {
      ctx.beginPath()
      ctx.moveTo(cx - halfW, topY)
      ctx.lineTo(cx - halfW, botY - 34)
      ctx.quadraticCurveTo(cx - halfW, botY, cx, botY)
      ctx.quadraticCurveTo(cx + halfW, botY, cx + halfW, botY - 34)
      ctx.lineTo(cx + halfW, topY)
    }

    ctx.save()
    tubePath()
    ctx.clip()
    ctx.fillStyle = c.solution
    ctx.fillRect(cx - halfW, solutionTop, halfW * 2, botY - solutionTop + 4)
    if (rxn.kind === 'water') {
      ctx.fillStyle = 'rgba(251, 146, 60, 0.16)'
      ctx.fillRect(cx - halfW, solutionTop, halfW * 2, botY - solutionTop + 4)
    }
    if (rxn.precip) {
      ctx.fillStyle = rxn.color
      ctx.beginPath()
      ctx.moveTo(cx - halfW, botY)
      ctx.lineTo(cx - halfW, botY - 18)
      ctx.quadraticCurveTo(cx, botY - 46, cx + halfW, botY - 18)
      ctx.lineTo(cx + halfW, botY)
      ctx.closePath()
      ctx.fill()
    }
    if (rxn.kind === 'gas') {
      for (let i = 0; i < 14; i++) {
        const s = (t * 0.75 + i / 14) % 1
        const px = cx - 20 + ((i * 17) % 40)
        const py = botY - 18 - s * (botY - solutionTop - 30)
        ctx.fillStyle = `rgba(226, 232, 240, ${0.75 - s * 0.55})`
        ctx.beginPath()
        ctx.arc(px + Math.sin(t * 3 + i) * 3, py, 1.8 + (i % 3) * 0.7, 0, Math.PI * 2)
        ctx.fill()
      }
    }
    ctx.restore()

    tubePath()
    ctx.strokeStyle = 'rgba(203, 213, 225, 0.8)'
    ctx.lineWidth = 3
    ctx.stroke()
    ctx.beginPath()
    ctx.ellipse(cx, topY, halfW, 7, 0, 0, Math.PI * 2)
    ctx.stroke()

    const chip = (x, text, color) => {
      ctx.fillStyle = 'rgba(15, 23, 42, 0.8)'
      ctx.strokeStyle = color
      ctx.lineWidth = 1.5
      ctx.beginPath()
      ctx.roundRect(x, 66, 92, 26, 13)
      ctx.fill()
      ctx.stroke()
      label(ctx, text, x + 46, 84, { align: 'center', size: 12, color })
    }
    chip(cx - 108, c.label, '#7dd3fc')
    chip(cx + 16, (ION_ANIONS.find((x) => x.key === d.anionKey) ?? ION_ANIONS[0]).label, '#fbbf24')

    label(ctx, rxn.eq, cx, 30, { align: 'center', size: 12, color: '#e2e8f0' })
    label(ctx, `${c.name} + ${(ION_ANIONS.find((x) => x.key === d.anionKey) ?? ION_ANIONS[0]).name}`, cx, 52, {
      align: 'center',
      size: 10,
      color: 'rgba(148, 163, 184, 0.85)',
    })
    label(ctx, rxn.short, cx, h - 28, {
      align: 'center',
      size: 13,
      color: rxn.kind === 'none' ? 'rgba(148, 163, 184, 0.85)' : rxn.kind === 'gas' ? '#4ade80' : rxn.kind === 'water' ? '#fbbf24' : '#f8fafc',
    })
    label(ctx, rxn.typeLabel, w - 18, 28, { align: 'right', size: 11, color: rxn.kind === 'none' ? 'rgba(148, 163, 184, 0.8)' : '#4ade80' })
  })

  return (
    <DemoShell
      wrapRef={wrapRef}
      canvasRef={canvasRef}
      controls={
        <>
          <Choice
            label="阳离子"
            value={cationKey}
            onChange={setCationKey}
            options={ION_CATIONS.map((c) => ({ value: c.key, label: c.label }))}
          />
          <Choice
            label="阴离子"
            value={anionKey}
            onChange={setAnionKey}
            options={ION_ANIONS.map((a) => ({ value: a.key, label: a.label }))}
          />
        </>
      }
      readouts={[
        { label: '反应现象', value: r.short, color: reacts ? '#fbbf24' : undefined },
        { label: '生成物', value: r.product },
        { label: '反应类型', value: r.typeLabel },
        { label: '离子方程式', value: r.eq },
        { label: '是否反应', value: reacts ? '是' : '否', color: reacts ? '#4ade80' : undefined },
      ]}
      note="溶液中离子结合生成沉淀、气体或水时，相关离子浓度显著减小，反应就能发生。离子方程式只保留实际参加反应的离子，难溶物、气体和水仍写化学式，并要同时满足原子守恒和电荷守恒。"
    />
  )
}

/* 10. 氧化还原 */
const REDOX_REACTIONS = [
  {
    key: 'fe-cu',
    label: 'Fe/Cu²⁺',
    equation: 'Fe + CuSO₄ → FeSO₄ + Cu',
    oxidant: 'CuSO₄',
    reductant: 'Fe',
    lose: { element: 'Fe', from: '0', to: '+2', atoms: 1, each: 2 },
    gain: { element: 'Cu', from: '+2', to: '0', atoms: 1, each: 2 },
  },
  {
    key: 'na-cl',
    label: 'Na/Cl₂',
    equation: '2Na + Cl₂ → 2NaCl',
    oxidant: 'Cl₂',
    reductant: 'Na',
    lose: { element: 'Na', from: '0', to: '+1', atoms: 2, each: 1 },
    gain: { element: 'Cl', from: '0', to: '−1', atoms: 2, each: 1 },
  },
  {
    key: 'fe2o3-co',
    label: 'Fe₂O₃/CO',
    equation: 'Fe₂O₃ + 3CO → 2Fe + 3CO₂',
    oxidant: 'Fe₂O₃',
    reductant: 'CO',
    lose: { element: 'C', from: '+2', to: '+4', atoms: 3, each: 2 },
    gain: { element: 'Fe', from: '+3', to: '0', atoms: 2, each: 3 },
  },
  {
    key: 'cu-ag',
    label: 'Cu/Ag⁺',
    equation: 'Cu + 2AgNO₃ → Cu(NO₃)₂ + 2Ag',
    oxidant: 'AgNO₃',
    reductant: 'Cu',
    lose: { element: 'Cu', from: '0', to: '+2', atoms: 1, each: 2 },
    gain: { element: 'Ag', from: '+1', to: '0', atoms: 2, each: 1 },
  },
]

export function RedoxDemo() {
  const [reactionKey, setReactionKey] = useState('fe-cu')
  const [progress, setProgress] = useState(100)
  const data = useRef({ reactionKey, progress })
  useEffect(() => {
    data.current = { reactionKey, progress }
  }, [reactionKey, progress])

  const rxn = REDOX_REACTIONS.find((r) => r.key === reactionKey) ?? REDOX_REACTIONS[0]
  const lost = rxn.lose.atoms * rxn.lose.each
  const gained = rxn.gain.atoms * rxn.gain.each

  const { wrapRef, canvasRef } = useCanvas(440, ({ ctx, w, h, t }) => {
    background(ctx, w, h)
    const d = data.current
    const r = REDOX_REACTIONS.find((x) => x.key === d.reactionKey) ?? REDOX_REACTIONS[0]
    const loseTotal = r.lose.atoms * r.lose.each
    const gainTotal = r.gain.atoms * r.gain.each
    const cx = w / 2

    const cardW = Math.min(190, (w - 90) / 2)
    const cardH = 128
    const cardY = 96
    const gap = 32
    const leftX = cx - cardW - gap / 2
    const rightX = cx + gap / 2

    const drawCard = (x, title, ion, from, to, verb, total, color) => {
      ctx.fillStyle = 'rgba(15, 23, 42, 0.8)'
      ctx.strokeStyle = color
      ctx.lineWidth = 2
      ctx.beginPath()
      ctx.roundRect(x, cardY, cardW, cardH, 12)
      ctx.fill()
      ctx.stroke()
      label(ctx, title, x + 12, cardY + 20, { size: 9, color: 'rgba(148, 163, 184, 0.9)' })
      label(ctx, ion, x + cardW / 2, cardY + 58, { align: 'center', size: 26, color, weight: 700 })
      label(ctx, `${from} → ${to}`, x + cardW / 2, cardY + 86, { align: 'center', size: 16, color: '#f8fafc' })
      label(ctx, `${verb} ${total}e⁻`, x + cardW / 2, cardY + 110, { align: 'center', size: 11, color })
    }

    drawCard(leftX, '还原剂 · 被氧化', r.lose.element, r.lose.from, r.lose.to, '共失去', loseTotal, '#4ade80')
    drawCard(rightX, '氧化剂 · 被还原', r.gain.element, r.gain.from, r.gain.to, '共得到', gainTotal, '#f87171')

    const arrowY = cardY + cardH + 46
    const a1 = leftX + cardW / 2
    const a2 = rightX + cardW / 2
    arrow(ctx, a1, arrowY, a2, arrowY, 'rgba(56, 189, 248, 0.85)', 2.5)
    label(ctx, `转移 ${loseTotal} e⁻`, cx, arrowY - 12, { align: 'center', size: 12, color: '#38bdf8' })

    const nDots = Math.round((d.progress / 100) * 6)
    for (let i = 0; i < nDots; i++) {
      const f = (t * 0.35 + i / Math.max(1, nDots)) % 1
      const px = a1 + (a2 - a1) * f
      ctx.fillStyle = 'rgba(125, 211, 252, 0.95)'
      ctx.beginPath()
      ctx.arc(px, arrowY + Math.sin(t * 4 + i) * 2, 2.6, 0, Math.PI * 2)
      ctx.fill()
    }

    const barW = Math.min(300, w - 100)
    const barX = cx - barW / 2
    const barY = arrowY + 34
    ctx.fillStyle = 'rgba(15, 23, 42, 0.75)'
    ctx.fillRect(barX, barY, barW, 12)
    ctx.fillStyle = 'rgba(74, 222, 128, 0.8)'
    ctx.fillRect(barX, barY, (barW * d.progress) / 100, 12)
    label(ctx, `反应进程 ${d.progress}%`, cx, barY + 30, { align: 'center', size: 11, color: 'rgba(226, 232, 240, 0.85)' })
    label(ctx, `电子转移进度 ${d.progress}%`, cx, barY + 50, {
      align: 'center',
      size: 10,
      color: 'rgba(148, 163, 184, 0.85)',
    })

    label(ctx, r.equation, cx, 30, { align: 'center', size: 13, color: '#f8fafc' })
    label(ctx, `氧化剂 ${r.oxidant} · 还原剂 ${r.reductant}`, cx, 60, {
      align: 'center',
      size: 10,
      color: 'rgba(148, 163, 184, 0.85)',
    })
    label(ctx, '失去电子总数 = 得到电子总数', cx, h - 22, {
      align: 'center',
      size: 12,
      color: loseTotal === gainTotal ? '#4ade80' : '#f87171',
    })
  })

  return (
    <DemoShell
      wrapRef={wrapRef}
      canvasRef={canvasRef}
      controls={
        <>
          <Choice
            label="反应"
            value={reactionKey}
            onChange={setReactionKey}
            options={REDOX_REACTIONS.map((r) => ({ value: r.key, label: r.label }))}
          />
          <Range label="反应进程" value={progress} unit="%" min={0} max={100} step={1} onChange={setProgress} />
        </>
      }
      readouts={[
        { label: '氧化剂', value: rxn.oxidant },
        { label: '还原剂', value: rxn.reductant, color: '#4ade80' },
        { label: '失去电子', value: `${lost} e⁻` },
        { label: '得到电子', value: `${gained} e⁻` },
        { label: '已转移电子', value: `${progress}%`, color: '#38bdf8' },
      ]}
      note="氧化还原反应的实质是电子转移。还原剂失去电子、化合价升高，被氧化；氧化剂得到电子、化合价降低，被还原。一个反应中失去的电子总数一定等于得到的电子总数，这也是配平氧化还原方程式的依据。"
    />
  )
}
