import { useEffect, useRef, useState } from 'react'
import { background, label, arrow, DemoShell, Range, Choice, clamp, useCanvas, useTicker } from './shared.jsx'

/* 1. 反应速率 */
export function ReactionRateDemo() {
  const [temp, setTemp] = useState(40)
  const [conc, setConc] = useState(1)
  const [catalyst, setCatalyst] = useState('no')
  const data = useRef({ temp, conc, catalyst })

  useEffect(() => {
    data.current = { temp, conc, catalyst }
  }, [temp, conc, catalyst])

  const catFactor = catalyst === 'yes' ? 3.2 : 1
  const tempFactor = 2 ** ((temp - 20) / 25)
  const rate = 0.0012 * conc * tempFactor * catFactor
  const effective = Math.exp(-15000 / (8.314 * (temp + 273.15))) * 100

  const { wrapRef, canvasRef } = useCanvas(440, ({ ctx, w, h, t }) => {
    background(ctx, w, h)
    const d = data.current
    const cf = d.catalyst === 'yes' ? 3.2 : 1
    const tf = 2 ** ((d.temp - 20) / 25)
    const rateNow = 0.0012 * d.conc * tf * cf

    const boxX = 24
    const boxY = 72
    const boxW = Math.min(300, w * 0.5)
    const boxH = h - 152

    // 反应容器
    ctx.fillStyle = 'rgba(56, 189, 248, 0.05)'
    ctx.strokeStyle = 'rgba(148, 163, 184, 0.45)'
    ctx.lineWidth = 1.5
    ctx.beginPath()
    ctx.roundRect(boxX, boxY, boxW, boxH, 10)
    ctx.fill()
    ctx.stroke()

    // 正在碰撞的分子对：靠近、接触、闪光
    for (let i = 0; i < 7; i++) {
      const phase = (t * (0.16 + rateNow * 18) + i / 7) % 1
      const mx = boxX + 26 + ((i * 53) % Math.max(40, boxW - 52))
      const my = boxY + 28 + ((i * 37) % Math.max(40, boxH - 56))
      const ang = i * 1.7
      const sep = 27 * (1 - phase)
      const x1 = mx + Math.cos(ang) * sep
      const y1 = my + Math.sin(ang) * sep
      const x2 = mx - Math.cos(ang) * sep
      const y2 = my - Math.sin(ang) * sep

      ctx.fillStyle = 'rgba(56, 189, 248, 0.9)'
      ctx.beginPath()
      ctx.arc(x1, y1, 5, 0, Math.PI * 2)
      ctx.fill()
      ctx.fillStyle = 'rgba(251, 146, 60, 0.9)'
      ctx.beginPath()
      ctx.arc(x2, y2, 4, 0, Math.PI * 2)
      ctx.fill()

      if (phase > 0.8) {
        const a = (phase - 0.8) / 0.2
        ctx.fillStyle = `rgba(253, 224, 71, ${0.55 * (1 - a)})`
        ctx.beginPath()
        ctx.arc(mx, my, 7 + a * 14, 0, Math.PI * 2)
        ctx.fill()
      }
    }

    label(ctx, 'A + B → AB', boxX + 12, boxY + 22, { size: 13, color: '#7dd3fc' })
    label(ctx, '只有有效碰撞才会反应', boxX + 12, boxY + boxH - 12, {
      size: 10,
      color: 'rgba(148, 163, 184, 0.8)',
    })
    label(ctx, `浓度 ${d.conc.toFixed(1)} mol/L`, boxX + 12, boxY + 44, {
      size: 10,
      color: 'rgba(148, 163, 184, 0.8)',
    })

    // 速率–温度曲线
    const gx = boxX + boxW + 26
    const gy = 72
    const gw = Math.max(70, w - gx - 22)
    const gh = Math.min(150, h - 230)
    const maxRate = 0.0012 * 2 * 2 ** 3.2 * 3.2

    ctx.strokeStyle = 'rgba(148, 163, 184, 0.3)'
    ctx.lineWidth = 1
    ctx.strokeRect(gx, gy, gw, gh)
    ctx.setLineDash([4, 5])
    for (let i = 1; i < 4; i++) {
      const yy = gy + (gh * i) / 4
      ctx.beginPath()
      ctx.moveTo(gx, yy)
      ctx.lineTo(gx + gw, yy)
      ctx.stroke()
    }
    ctx.setLineDash([])

    const plot = (cat, bright) => {
      ctx.strokeStyle = bright ? 'rgba(251, 191, 36, 0.95)' : 'rgba(148, 163, 184, 0.4)'
      ctx.lineWidth = bright ? 2.5 : 1.5
      ctx.beginPath()
      for (let T = 0; T <= 100; T += 2) {
        const f = 2 ** ((T - 20) / 25)
        const r = 0.0012 * d.conc * f * cat
        const x = gx + (T / 100) * gw
        const y = gy + gh - clamp(r / maxRate, 0, 1) * gh
        if (T === 0) ctx.moveTo(x, y)
        else ctx.lineTo(x, y)
      }
      ctx.stroke()
    }
    plot(1, d.catalyst === 'no')
    plot(3.2, d.catalyst === 'yes')

    const px = gx + (d.temp / 100) * gw
    const py = gy + gh - clamp(rateNow / maxRate, 0, 1) * gh
    ctx.beginPath()
    ctx.arc(px, py, 4.5, 0, Math.PI * 2)
    ctx.fillStyle = '#f8fafc'
    ctx.fill()
    ctx.strokeStyle = '#fbbf24'
    ctx.lineWidth = 2
    ctx.stroke()

    label(ctx, '速率–温度曲线', gx, gy - 10, { size: 11, color: 'rgba(148, 163, 184, 0.85)' })
    label(ctx, '温度 / ℃', gx + gw, gy + gh + 16, { align: 'right', size: 10, color: 'rgba(148, 163, 184, 0.8)' })
    label(ctx, 'v', gx - 8, gy + 10, { align: 'right', size: 10, color: 'rgba(148, 163, 184, 0.8)' })
    label(ctx, '升温使曲线整体上升', gx, gy + gh + 40, { size: 10, color: 'rgba(251, 191, 36, 0.85)' })
    label(ctx, d.catalyst === 'yes' ? '催化剂使曲线再上移' : '加入催化剂可再提速率', gx, gy + gh + 58, {
      size: 10,
      color: d.catalyst === 'yes' ? '#4ade80' : 'rgba(148, 163, 184, 0.75)',
    })

    label(ctx, `温度 ${d.temp} ℃`, boxX, 30, { size: 13 })
    label(ctx, d.catalyst === 'yes' ? '已加入催化剂' : '未加催化剂', w - 18, 30, {
      align: 'right',
      size: 12,
      color: d.catalyst === 'yes' ? '#4ade80' : 'rgba(148, 163, 184, 0.85)',
    })
  })

  return (
    <DemoShell
      wrapRef={wrapRef}
      canvasRef={canvasRef}
      controls={
        <>
          <Range label="温度" value={temp} unit=" ℃" min={0} max={100} step={5} onChange={setTemp} />
          <Range label="反应物浓度" value={conc} display={`${conc.toFixed(1)} mol/L`} min={0.1} max={2} step={0.1} onChange={setConc} />
          <Choice
            label="催化剂"
            value={catalyst}
            onChange={setCatalyst}
            options={[
              { value: 'no', label: '不加' },
              { value: 'yes', label: '加入' },
            ]}
          />
        </>
      }
      readouts={[
        { label: '反应速率', value: `${(rate * 1000).toFixed(2)} ×10⁻³ mol/(L·s)`, color: '#38bdf8' },
        { label: '有效碰撞比例', value: `${effective.toFixed(2)}%` },
        { label: '温度', value: `${temp} ℃` },
        { label: '反应物浓度', value: `${conc.toFixed(1)} mol/L` },
        { label: '催化剂', value: catalyst === 'yes' ? '已加入' : '未加入' },
      ]}
      note="升高温度使分子运动加快、活化分子比例增大，有效碰撞增多；增大反应物浓度也能增加单位体积内的碰撞次数。催化剂降低活化能，显著加快反应速率，但不改变平衡转化率。"
    />
  )
}
/* 2. 气体摩尔体积 */
export function MolarVolumeDemo() {
  const [temp, setTemp] = useState(0)
  const [pressure, setPressure] = useState(1)
  const [moles, setMoles] = useState(1)
  const data = useRef({ temp, pressure, moles })

  useEffect(() => {
    data.current = { temp, pressure, moles }
  }, [temp, pressure, moles])

  const volume = (moles * 0.08206 * (temp + 273.15)) / pressure
  const standard = moles * 22.4
  const vm = volume / moles
  const ratio = volume / standard

  const { wrapRef, canvasRef } = useCanvas(440, ({ ctx, w, h, t }) => {
    background(ctx, w, h)
    const d = data.current
    const vol = (d.moles * 0.08206 * (d.temp + 273.15)) / d.pressure
    const std = d.moles * 22.4
    const cx = w * 0.36
    const top = 80
    const bottom = h - 78
    const half = Math.min(68, w * 0.17)
    const volNorm = clamp(vol / 130, 0.06, 1)
    const pistonY = bottom - 26 - volNorm * (bottom - top - 56)

    // 气缸
    ctx.strokeStyle = 'rgba(203, 213, 225, 0.75)'
    ctx.lineWidth = 2.5
    ctx.beginPath()
    ctx.moveTo(cx - half, top)
    ctx.lineTo(cx - half, bottom)
    ctx.lineTo(cx + half, bottom)
    ctx.lineTo(cx + half, top)
    ctx.stroke()
    ctx.beginPath()
    ctx.ellipse(cx, bottom, half, 7, 0, 0, Math.PI * 2)
    ctx.stroke()

    // 气体
    const gasTop = pistonY + 8
    ctx.fillStyle = 'rgba(56, 189, 248, 0.12)'
    ctx.fillRect(cx - half + 3, gasTop, half * 2 - 6, bottom - gasTop)
    ctx.beginPath()
    ctx.ellipse(cx, bottom, half - 4, 5, 0, 0, Math.PI * 2)
    ctx.fill()

    const speed = 0.35 + Math.sqrt((d.temp + 273.15) / 373) * 0.9
    const count = Math.round(8 + d.moles * 7)
    for (let i = 0; i < count; i++) {
      const px = cx - half + 12 + Math.abs(Math.sin(t * speed * (0.5 + (i % 4) * 0.11) + i * 1.7)) * (half * 2 - 24)
      const py = gasTop + 10 + Math.abs(Math.cos(t * speed * (0.4 + (i % 3) * 0.13) + i * 2.3)) * (bottom - gasTop - 22)
      ctx.beginPath()
      ctx.arc(px, py, 2.6, 0, Math.PI * 2)
      ctx.fillStyle = i % 3 === 0 ? 'rgba(125, 211, 252, 0.9)' : 'rgba(74, 222, 128, 0.8)'
      ctx.fill()
    }

    // 活塞与连杆
    ctx.fillStyle = 'rgba(203, 213, 225, 0.85)'
    ctx.beginPath()
    ctx.roundRect(cx - half - 6, pistonY, half * 2 + 12, 10, 3)
    ctx.fill()
    ctx.fillStyle = 'rgba(148, 163, 184, 0.75)'
    ctx.fillRect(cx - 5, top, 10, Math.max(0, pistonY - top))
    label(ctx, '活塞', cx, pistonY - 8, { align: 'center', size: 10, color: 'rgba(226, 232, 240, 0.8)' })

    for (let i = 0; i < 3; i++) {
      const ax = cx - 34 + i * 34
      arrow(ctx, ax, top + 12, ax, Math.min(top + 42, pistonY - 14), 'rgba(248, 113, 113, 0.8)', 1.5)
    }
    label(ctx, `p = ${d.pressure.toFixed(1)} atm`, cx, top - 22, { align: 'center', size: 11, color: '#f87171' })
    label(ctx, `T = ${(d.temp + 273).toFixed(0)} K`, cx, bottom + 26, { align: 'center', size: 11 })
    label(ctx, `V = ${vol.toFixed(1)} L`, cx, bottom + 46, { align: 'center', size: 13, color: '#38bdf8' })

    // 体积对比
    const rx = Math.min(w * 0.64, cx + half + 36)
    const rw = Math.max(56, w - rx - 22)
    const maxV = Math.max(vol, std, 1)
    const bar = (y, value, color, text) => {
      ctx.fillStyle = 'rgba(15, 23, 42, 0.8)'
      ctx.fillRect(rx, y, rw, 16)
      ctx.fillStyle = color
      ctx.fillRect(rx, y, (rw * value) / maxV, 16)
      label(ctx, text, rx, y - 8, { size: 10, color: 'rgba(226, 232, 240, 0.85)' })
      label(ctx, `${value.toFixed(1)} L`, rx + rw, y - 8, {
        align: 'right',
        size: 10,
        color: 'rgba(148, 163, 184, 0.85)',
      })
    }
    label(ctx, '体积对比', rx, 92, { size: 12, color: '#fbbf24' })
    bar(116, vol, 'rgba(56, 189, 248, 0.85)', '当前状况')
    bar(166, std, 'rgba(148, 163, 184, 0.6)', '标准状况')
    label(ctx, `当前/标准 = ${ratio.toFixed(2)} : 1`, rx, 210, {
      size: 10,
      color: ratio > 1 ? '#fb923c' : '#4ade80',
    })
    label(ctx, '同温同压下，相同体积的气体分子数相同', rx, 240, {
      size: 9,
      color: 'rgba(148, 163, 184, 0.75)',
    })

    label(ctx, '气体摩尔体积', 20, 30, { size: 14, color: '#7dd3fc' })
    label(ctx, `${d.moles.toFixed(1)} mol 气体`, w - 18, 30, {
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
          <Range label="温度" value={temp} unit=" ℃" min={0} max={100} step={5} onChange={setTemp} />
          <Range label="压强" value={pressure} display={`${pressure.toFixed(1)} atm`} min={0.5} max={2} step={0.1} onChange={setPressure} />
          <Range label="气体物质的量" value={moles} display={`${moles.toFixed(1)} mol`} min={0.5} max={2} step={0.1} onChange={setMoles} />
        </>
      }
      readouts={[
        { label: '气体体积', value: `${volume.toFixed(1)} L`, color: '#38bdf8' },
        { label: '摩尔体积', value: `${vm.toFixed(1)} L/mol` },
        { label: '标准状况体积', value: `${standard.toFixed(1)} L` },
        { label: '当前/标准', value: `${ratio.toFixed(2)} : 1` },
        { label: '气体分子数', value: `${(moles * 6.02).toFixed(2)} ×10²³` },
      ]}
      note="理想气体状态方程 pV = nRT 表明：气体体积与物质的量、温度成正比，与压强成反比。标准状况（0 ℃、101 kPa）下，1 mol 理想气体的体积约为 22.4 L。"
    />
  )
}
/* 3. 溶液稀释 */
const DYES = {
  cuso4: { label: 'CuSO₄', rgb: '56, 189, 248', colorName: '蓝色' },
  kmno4: { label: 'KMnO₄', rgb: '192, 132, 252', colorName: '紫红色' },
  fecl3: { label: 'FeCl₃', rgb: '251, 191, 36', colorName: '黄色' },
}

export function DilutionDemo() {
  const [dye, setDye] = useState('cuso4')
  const [c0, setC0] = useState(1)
  const [v0, setV0] = useState(50)
  const [water, setWater] = useState(50)
  const data = useRef({ dye, c0, v0, water })

  useEffect(() => {
    data.current = { dye, c0, v0, water }
  }, [dye, c0, v0, water])

  const total = v0 + water
  const concentration = (c0 * v0) / total
  const factor = total / v0
  const amount = c0 * v0

  const { wrapRef, canvasRef } = useCanvas(440, ({ ctx, w, h, t }) => {
    background(ctx, w, h)
    const d = data.current
    const dyeInfo = DYES[d.dye]
    const tot = d.v0 + d.water
    const c = (d.c0 * d.v0) / tot
    const cx = w * 0.34
    const top = 88
    const bottom = h - 82
    const bulbTop = top + 136
    const alpha = 0.1 + clamp(c / 2, 0, 1) * 0.55
    const fillH = clamp(tot / 250, 0, 1) * (bottom - top - 18)
    const waterY = bottom - 4 - fillH

    // 容量瓶轮廓
    const flaskPath = () => {
      ctx.beginPath()
      ctx.moveTo(cx - 14, top)
      ctx.lineTo(cx - 14, bulbTop)
      ctx.quadraticCurveTo(cx - 78, bulbTop + 8, cx - 78, bulbTop + 68)
      ctx.quadraticCurveTo(cx - 78, bottom - 4, cx - 38, bottom - 4)
      ctx.lineTo(cx + 38, bottom - 4)
      ctx.quadraticCurveTo(cx + 78, bottom - 4, cx + 78, bulbTop + 68)
      ctx.quadraticCurveTo(cx + 78, bulbTop + 8, cx + 14, bulbTop)
      ctx.lineTo(cx + 14, top)
    }

    ctx.save()
    flaskPath()
    ctx.clip()
    ctx.fillStyle = 'rgba(148, 163, 184, 0.06)'
    ctx.fillRect(cx - 82, top, 164, bottom - top)
    ctx.fillStyle = `rgba(${dyeInfo.rgb}, ${alpha})`
    ctx.fillRect(cx - 82, waterY, 164, bottom - waterY)
    // 液面波纹
    ctx.strokeStyle = `rgba(${dyeInfo.rgb}, ${alpha + 0.2})`
    ctx.lineWidth = 2
    ctx.beginPath()
    for (let x = cx - 78; x <= cx + 78; x += 4) {
      const y = waterY + Math.sin(x * 0.12 + t * 1.6) * 1.5
      if (x === cx - 78) ctx.moveTo(x, y)
      else ctx.lineTo(x, y)
    }
    ctx.stroke()
    // 溶解的粒子
    for (let i = 0; i < Math.round(10 + c * 16); i++) {
      const px = cx - 50 + ((i * 37) % 100)
      const py = waterY + 12 + ((i * 29) % Math.max(20, bottom - waterY - 28))
      ctx.beginPath()
      ctx.arc(px, py + Math.sin(t * 1.2 + i) * 1.5, 1.8, 0, Math.PI * 2)
      ctx.fillStyle = `rgba(${dyeInfo.rgb}, 0.65)`
      ctx.fill()
    }
    ctx.restore()

    ctx.strokeStyle = 'rgba(203, 213, 225, 0.85)'
    ctx.lineWidth = 2.5
    flaskPath()
    ctx.stroke()

    // 瓶口与刻度
    ctx.strokeStyle = 'rgba(148, 163, 184, 0.7)'
    ctx.lineWidth = 2
    ctx.beginPath()
    ctx.moveTo(cx - 20, top)
    ctx.lineTo(cx + 20, top)
    ctx.stroke()
    ctx.strokeStyle = 'rgba(226, 232, 240, 0.7)'
    ctx.lineWidth = 1.2
    ctx.beginPath()
    ctx.moveTo(cx + 14, top + 18)
    ctx.lineTo(cx + 34, top + 18)
    ctx.stroke()
    label(ctx, '250 mL', cx + 38, top + 22, { size: 9, color: 'rgba(226, 232, 240, 0.75)' })
    label(ctx, '容量瓶', cx, top - 12, { align: 'center', size: 12 })

    // 右侧颜色对比
    const rx = Math.min(w * 0.62, cx + 96)
    const rw = Math.max(56, w - rx - 22)
    const swatch = (y, labelText, value, colorAlpha, color) => {
      ctx.fillStyle = 'rgba(15, 23, 42, 0.7)'
      ctx.beginPath()
      ctx.roundRect(rx, y, rw, 26, 5)
      ctx.fill()
      ctx.fillStyle = `rgba(${color}, ${colorAlpha})`
      ctx.beginPath()
      ctx.roundRect(rx, y, rw, 26, 5)
      ctx.fill()
      label(ctx, labelText, rx + 8, y + 17, { size: 10, color: '#0b1220', weight: 700 })
      label(ctx, value, rx + rw, y + 44, { align: 'right', size: 10, color: 'rgba(148, 163, 184, 0.85)' })
    }
    label(ctx, '颜色深浅', rx, 92, { size: 12, color: '#fbbf24' })
    swatch(108, '原溶液', `c₀ = ${d.c0.toFixed(1)} mol/L`, 0.1 + clamp(d.c0 / 2, 0, 1) * 0.55, dyeInfo.rgb)
    swatch(178, '稀释后', `c = ${c.toFixed(2)} mol/L`, alpha, dyeInfo.rgb)

    arrow(ctx, rx + rw / 2, 146, rx + rw / 2, 168, 'rgba(251, 191, 36, 0.8)', 2)
    label(ctx, `稀释 ${(tot / d.v0).toFixed(1)} 倍`, rx, 236, { size: 12, color: '#4ade80' })
    label(ctx, `溶质 n = ${(d.c0 * d.v0).toFixed(1)} mmol 不变`, rx, 260, {
      size: 10,
      color: 'rgba(148, 163, 184, 0.85)',
    })
    label(ctx, `溶液呈${dyeInfo.colorName}`, w - 18, 30, {
      align: 'right',
      size: 11,
      color: `rgba(${dyeInfo.rgb}, 0.95)`,
    })
    label(ctx, '溶液稀释', 20, 30, { size: 14, color: '#7dd3fc' })
  })

  return (
    <DemoShell
      wrapRef={wrapRef}
      canvasRef={canvasRef}
      controls={
        <>
          <Choice
            label="溶质"
            value={dye}
            options={Object.entries(DYES).map(([id, v]) => ({ value: id, label: v.label }))}
            onChange={setDye}
          />
          <Range label="原溶液浓度" value={c0} display={`${c0.toFixed(1)} mol/L`} min={0.1} max={2} step={0.1} onChange={setC0} />
          <Range label="原溶液体积" value={v0} unit=" mL" min={10} max={100} step={5} onChange={setV0} />
          <Range label="加水体积" value={water} unit=" mL" min={0} max={150} step={5} onChange={setWater} />
        </>
      }
      readouts={[
        { label: '稀释后浓度', value: `${concentration.toFixed(2)} mol/L`, color: '#38bdf8' },
        { label: '稀释倍数', value: `${factor.toFixed(1)} 倍` },
        { label: '溶质物质的量', value: `${amount.toFixed(1)} mmol` },
        { label: '溶液总体积', value: `${total.toFixed(0)} mL` },
        { label: '颜色深浅', value: concentration > 0.8 ? '较深' : concentration > 0.3 ? '中等' : '较浅' },
      ]}
      note="稀释前后溶质的物质的量守恒：c₁V₁ = c₂V₂。加水使溶液体积增大、浓度降低，颜色随之变浅，但溶质的质量和物质的量都没有改变。"
    />
  )
}
/* 4. 中和热 */
export function NeutralizationDemo() {
  const [vAcid, setVAcid] = useState(50)
  const [vBase, setVBase] = useState(50)
  const [t0, setT0] = useState(20)
  const data = useRef({ vAcid, vBase, t0 })

  useEffect(() => {
    data.current = { vAcid, vBase, t0 }
  }, [vAcid, vBase, t0])

  const nAcid = vAcid / 1000
  const nBase = vBase / 1000
  const waterMol = Math.min(nAcid, nBase)
  const heat = waterMol * 57.3
  const mass = vAcid + vBase
  const deltaT = (heat * 1000) / (mass * 4.18)
  const finalTemp = t0 + deltaT
  const diff = nAcid - nBase

  const { wrapRef, canvasRef } = useCanvas(440, ({ ctx, w, h, t }) => {
    background(ctx, w, h)
    const d = data.current
    const na = d.vAcid / 1000
    const nb = d.vBase / 1000
    const nw = Math.min(na, nb)
    const q = nw * 57.3
    const dtt = (q * 1000) / ((d.vAcid + d.vBase) * 4.18)
    const final = d.t0 + dtt
    const cx = w * 0.28
    const top = 96
    const bottom = h - 74
    const half = Math.min(70, w * 0.17)
    const liquidH = clamp((d.vAcid + d.vBase) / 200, 0.15, 0.85) * (bottom - top - 24)
    const level = bottom - 12 - liquidH

    // 量热计外杯
    ctx.fillStyle = 'rgba(148, 163, 184, 0.08)'
    ctx.strokeStyle = 'rgba(203, 213, 225, 0.6)'
    ctx.lineWidth = 2
    ctx.beginPath()
    ctx.roundRect(cx - half - 10, top, (half + 10) * 2, bottom - top, 8)
    ctx.fill()
    ctx.stroke()

    // 内杯与溶液
    ctx.strokeStyle = 'rgba(148, 163, 184, 0.8)'
    ctx.lineWidth = 1.5
    ctx.beginPath()
    ctx.roundRect(cx - half, top + 8, half * 2, bottom - top - 8, 6)
    ctx.stroke()
    ctx.fillStyle = 'rgba(56, 189, 248, 0.16)'
    ctx.fillRect(cx - half + 3, level, half * 2 - 6, bottom - level - 3)

    // 液面
    ctx.strokeStyle = 'rgba(125, 211, 252, 0.65)'
    ctx.lineWidth = 1.5
    ctx.beginPath()
    for (let x = cx - half + 3; x <= cx + half - 3; x += 4) {
      const y = level + Math.sin(x * 0.1 + t * 2) * 1.2
      if (x === cx - half + 3) ctx.moveTo(x, y)
      else ctx.lineTo(x, y)
    }
    ctx.stroke()

    // 保温盖
    ctx.fillStyle = 'rgba(100, 116, 139, 0.85)'
    ctx.fillRect(cx - half - 14, top - 8, (half + 14) * 2, 8)
    label(ctx, '量热计', cx, top - 20, { align: 'center', size: 12 })

    // 温度计
    const thX = cx + half - 18
    const thTop = top + 18
    const thBottom = bottom - 18
    ctx.strokeStyle = 'rgba(226, 232, 240, 0.7)'
    ctx.lineWidth = 2
    ctx.beginPath()
    ctx.roundRect(thX - 4, thTop, 8, thBottom - thTop, 4)
    ctx.stroke()
    const frac = clamp((final - 15) / 25, 0, 1)
    ctx.fillStyle = 'rgba(248, 113, 113, 0.9)'
    ctx.fillRect(thX - 2, thBottom - 6 - frac * (thBottom - thTop - 12), 4, frac * (thBottom - thTop - 12))
    ctx.beginPath()
    ctx.arc(thX, thBottom, 5, 0, Math.PI * 2)
    ctx.fill()

    // 搅拌器
    ctx.strokeStyle = 'rgba(203, 213, 225, 0.65)'
    ctx.lineWidth = 2
    ctx.beginPath()
    ctx.moveTo(cx - 34, top - 18)
    ctx.lineTo(cx - 34, level + 20)
    ctx.stroke()
    ctx.strokeStyle = 'rgba(203, 213, 225, 0.45)'
    ctx.beginPath()
    ctx.ellipse(cx - 34, level + 26, 12, 5, 0, 0, Math.PI * 2)
    ctx.stroke()

    // 放热光晕
    const glow = clamp(q / 4, 0.05, 1)
    for (let i = 0; i < 4; i++) {
      const rr = 16 + ((t * 22 + i * 18) % 46)
      ctx.strokeStyle = `rgba(251, 146, 60, ${0.4 * glow * (1 - rr / 70)})`
      ctx.lineWidth = 2
      ctx.beginPath()
      ctx.arc(cx, level + 18, rr, Math.PI * 0.15, Math.PI * 0.85)
      ctx.stroke()
    }

    // 温度–时间曲线
    const gx = Math.min(w * 0.56, cx + half + 50)
    const gy = 116
    const gw = Math.max(66, w - gx - 24)
    const gh = Math.min(170, h - 260)
    const yMax = d.t0 + dtt + 2
    const yMin = d.t0 - 1

    ctx.strokeStyle = 'rgba(148, 163, 184, 0.3)'
    ctx.lineWidth = 1
    ctx.beginPath()
    ctx.moveTo(gx, gy)
    ctx.lineTo(gx, gy + gh)
    ctx.lineTo(gx + gw, gy + gh)
    ctx.stroke()

    ctx.strokeStyle = 'rgba(251, 191, 36, 0.95)'
    ctx.lineWidth = 2.5
    ctx.beginPath()
    for (let s = 0; s <= 60; s += 1) {
      const temp = d.t0 + dtt * (1 - Math.exp(-s / 12))
      const x = gx + (s / 60) * gw
      const y = gy + gh - ((temp - yMin) / Math.max(0.5, yMax - yMin)) * gh
      if (s === 0) ctx.moveTo(x, y)
      else ctx.lineTo(x, y)
    }
    ctx.stroke()

    ctx.setLineDash([4, 5])
    ctx.strokeStyle = 'rgba(74, 222, 128, 0.6)'
    ctx.beginPath()
    const plateauY = gy + gh - ((final - yMin) / Math.max(0.5, yMax - yMin)) * gh
    ctx.moveTo(gx, plateauY)
    ctx.lineTo(gx + gw, plateauY)
    ctx.stroke()
    ctx.setLineDash([])

    const phase = t % 60
    const dotTemp = d.t0 + dtt * (1 - Math.exp(-phase / 12))
    const dotX = gx + (phase / 60) * gw
    const dotY = gy + gh - ((dotTemp - yMin) / Math.max(0.5, yMax - yMin)) * gh
    ctx.beginPath()
    ctx.arc(dotX, dotY, 4, 0, Math.PI * 2)
    ctx.fillStyle = '#f8fafc'
    ctx.fill()

    label(ctx, '温度–时间曲线', gx, gy - 12, { size: 11, color: 'rgba(148, 163, 184, 0.85)' })
    label(ctx, '最高温', gx + gw, plateauY - 6, { align: 'right', size: 9, color: '#4ade80' })
    label(ctx, '0', gx, gy + gh + 15, { size: 9, color: 'rgba(148, 163, 184, 0.7)' })
    label(ctx, '60 s', gx + gw, gy + gh + 15, { align: 'right', size: 9, color: 'rgba(148, 163, 184, 0.7)' })
    label(ctx, `ΔT = ${dtt.toFixed(1)} ℃`, gx, gy + gh + 40, { size: 11, color: '#fbbf24' })
    label(ctx, `Q = ${q.toFixed(2)} kJ`, gx, gy + gh + 58, { size: 11, color: '#fb923c' })

    label(ctx, `酸 ${d.vAcid} mL · 碱 ${d.vBase} mL · 均 1.0 mol/L`, 18, 30, {
      size: 11,
      color: 'rgba(226, 232, 240, 0.9)',
    })
    const ex = na - nb
    label(ctx, ex > 0.0005 ? '酸过量' : ex < -0.0005 ? '碱过量' : '恰好中和', w - 18, 30, {
      align: 'right',
      size: 12,
      color: Math.abs(ex) < 0.0005 ? '#4ade80' : '#fb923c',
    })
  })

  return (
    <DemoShell
      wrapRef={wrapRef}
      canvasRef={canvasRef}
      controls={
        <>
          <Range label="稀盐酸体积" value={vAcid} unit=" mL" min={10} max={100} step={5} onChange={setVAcid} />
          <Range label="氢氧化钠体积" value={vBase} unit=" mL" min={10} max={100} step={5} onChange={setVBase} />
          <Range label="初始温度" value={t0} unit=" ℃" min={15} max={30} step={1} onChange={setT0} />
        </>
      }
      readouts={[
        { label: '放热量', value: `${heat.toFixed(2)} kJ`, color: '#fb923c' },
        { label: '终温', value: `${finalTemp.toFixed(1)} ℃`, color: '#f87171' },
        { label: '温升 ΔT', value: `${deltaT.toFixed(1)} ℃` },
        { label: '生成水', value: `${waterMol.toFixed(3)} mol` },
        { label: '过量情况', value: diff > 0.0005 ? '酸过量' : diff < -0.0005 ? '碱过量' : '恰好中和' },
      ]}
      note="中和反应的实质是 H⁺ + OH⁻ → H₂O，生成 1 mol 水约放出 57.3 kJ 热量。放热量由不足的反应物决定，过量的一方不会继续提高温升；实验时应尽量减少热量散失。"
    />
  )
}
/* 5. 铁生锈 */
function rustRateOf(oxygen, humidity, salt) {
  const o = clamp((oxygen - 2) / 19, 0, 5)
  const hum = clamp((humidity - 10) / 50, 0, 1.8)
  const s = 1 + salt * 0.5
  return o * hum * s
}

const RUST_SPOTS = Array.from({ length: 48 }, (_, i) => ({
  x: 0.06 + (((i * 37) % 89) / 100) * 0.88,
  y: 0.08 + (((i * 53) % 87) / 100) * 0.84,
  r: 2.4 + (i % 5) * 1.5,
}))

export function RustDemo() {
  const [oxygen, setOxygen] = useState(21)
  const [humidity, setHumidity] = useState(60)
  const [salt, setSalt] = useState(0)
  const data = useRef({ oxygen, humidity, salt })
  const anim = useRef({ days: 0 })

  useEffect(() => {
    data.current = { oxygen, humidity, salt }
    anim.current.days = 0
  }, [oxygen, humidity, salt])

  useTicker(true, 200)

  const rateRel = rustRateOf(oxygen, humidity, salt)
  const days = anim.current.days
  const coverage = 100 * (1 - Math.exp((-rateRel * days) / 80))
  const years = rateRel > 0.02 ? 20 / rateRel : Infinity

  const { wrapRef, canvasRef } = useCanvas(440, ({ ctx, w, h, t, dt }) => {
    background(ctx, w, h)
    const d = data.current
    const rate = rustRateOf(d.oxygen, d.humidity, d.salt)
    anim.current.days += dt * (2 + rate * 1.2)
    const dd = anim.current.days
    const cov = 100 * (1 - Math.exp((-rate * dd) / 80))

    const sx = w * 0.16
    const sy = 96
    const sw = w * 0.68
    const sh = h - 190

    // 铁片
    const metal = ctx.createLinearGradient(sx, sy, sx, sy + sh)
    metal.addColorStop(0, 'rgba(203, 213, 225, 0.95)')
    metal.addColorStop(0.5, 'rgba(148, 163, 184, 0.95)')
    metal.addColorStop(1, 'rgba(100, 116, 139, 0.95)')
    ctx.fillStyle = metal
    ctx.beginPath()
    ctx.roundRect(sx, sy, sw, sh, 10)
    ctx.fill()
    ctx.strokeStyle = 'rgba(226, 232, 240, 0.7)'
    ctx.lineWidth = 2
    ctx.stroke()

    ctx.save()
    ctx.beginPath()
    ctx.roundRect(sx, sy, sw, sh, 10)
    ctx.clip()

    // 水膜
    const film = 0.03 + clamp(d.humidity / 100, 0, 1) * 0.24
    ctx.fillStyle = `rgba(56, 189, 248, ${film})`
    ctx.fillRect(sx, sy, sw, sh)
    ctx.strokeStyle = `rgba(125, 211, 252, ${0.25 + film})`
    ctx.lineWidth = 1.5
    ctx.beginPath()
    for (let x = sx; x <= sx + sw; x += 5) {
      const y = sy + sh * 0.12 + Math.sin(x * 0.08 + t * 1.1) * 2
      if (x === sx) ctx.moveTo(x, y)
      else ctx.lineTo(x, y)
    }
    ctx.stroke()

    // 水珠
    for (let i = 0; i < 9; i++) {
      const px = sx + 14 + ((i * 43) % Math.max(30, sw - 28))
      const py = sy + 16 + ((i * 31 + t * 12) % Math.max(30, sh - 32))
      ctx.beginPath()
      ctx.ellipse(px, py, 2.5, 4, 0, 0, Math.PI * 2)
      ctx.fillStyle = `rgba(186, 230, 253, ${0.2 + film})`
      ctx.fill()
    }

    // 锈斑
    for (let i = 0; i < RUST_SPOTS.length; i++) {
      const spot = RUST_SPOTS[i]
      if (cov < ((i + 1) / RUST_SPOTS.length) * 100) continue
      const px = sx + spot.x * sw
      const py = sy + spot.y * sh
      const rr = spot.r * (0.55 + (cov / 100) * 1.3)
      ctx.beginPath()
      ctx.arc(px, py, rr, 0, Math.PI * 2)
      ctx.fillStyle = 'rgba(194, 65, 12, 0.8)'
      ctx.fill()
      ctx.beginPath()
      ctx.arc(px + rr * 0.25, py - rr * 0.2, rr * 0.45, 0, Math.PI * 2)
      ctx.fillStyle = 'rgba(120, 53, 15, 0.65)'
      ctx.fill()
    }

    // 盐离子
    if (d.salt > 0.1) {
      ctx.font = '600 9px "Segoe UI", sans-serif'
      ctx.textAlign = 'center'
      for (let i = 0; i < 5; i++) {
        const px = sx + 22 + ((i * 61) % Math.max(30, sw - 44))
        const py = sy + 28 + ((i * 37) % Math.max(30, sh - 56))
        ctx.fillStyle = i % 2 === 0 ? 'rgba(251, 191, 36, 0.85)' : 'rgba(74, 222, 128, 0.85)'
        ctx.fillText(i % 2 === 0 ? 'Na⁺' : 'Cl⁻', px, py)
      }
      ctx.textAlign = 'left'
    }
    ctx.restore()

    // 空气中的氧气分子
    const oCount = Math.round(clamp(d.oxygen / 12, 0, 12))
    for (let i = 0; i < oCount; i++) {
      const px = 24 + ((i * 47) % Math.max(30, w - 48))
      const py = 58 + ((i * 29) % 26)
      ctx.beginPath()
      ctx.arc(px, py, 2.2, 0, Math.PI * 2)
      ctx.fillStyle = 'rgba(125, 211, 252, 0.8)'
      ctx.fill()
    }

    label(ctx, '铁片', sx - 8, sy + 6, { align: 'right', size: 11, color: 'rgba(226, 232, 240, 0.9)' })
    label(ctx, '水膜', sx + 10, sy + sh * 0.12 - 8, { size: 10, color: 'rgba(125, 211, 252, 0.9)' })
    if (cov > 4) {
      label(ctx, '锈斑', sx + sw - 10, sy + sh - 10, {
        align: 'right',
        size: 10,
        color: 'rgba(254, 215, 170, 0.95)',
      })
    }

    label(ctx, `锈蚀速率 ${rate.toFixed(2)} 相对值`, 18, 30, { size: 13, color: rate > 0.05 ? '#fb923c' : '#4ade80' })
    label(ctx, `模拟时间 ${dd.toFixed(0)} 天 · 覆盖 ${cov.toFixed(0)}%`, 18, 50, {
      size: 10,
      color: 'rgba(148, 163, 184, 0.85)',
    })
    label(ctx, `O₂ ${d.oxygen}% · 湿度 ${d.humidity}% · 盐 ${d.salt.toFixed(1)}%`, w - 18, 30, {
      align: 'right',
      size: 10,
      color: 'rgba(148, 163, 184, 0.85)',
    })
    label(ctx, rate < 0.03 ? '缺少氧气或水膜，几乎不生锈' : '氧气与水共同作用，锈斑逐渐扩大', w - 18, 50, {
      align: 'right',
      size: 10,
      color: rate < 0.03 ? '#4ade80' : '#fb923c',
    })
  })

  return (
    <DemoShell
      wrapRef={wrapRef}
      canvasRef={canvasRef}
      controls={
        <>
          <Range label="氧气浓度" value={oxygen} unit="%" min={0} max={100} step={5} onChange={setOxygen} />
          <Range label="空气湿度" value={humidity} unit="%" min={0} max={100} step={5} onChange={setHumidity} />
          <Range label="盐分" value={salt} display={`${salt.toFixed(1)}%`} min={0} max={5} step={0.5} onChange={setSalt} />
          <div className="control control-actions">
            <button className="btn ghost small" onClick={() => { anim.current.days = 0 }}>
              重新计时
            </button>
          </div>
        </>
      }
      readouts={[
        { label: '锈蚀速率', value: `${rateRel.toFixed(2)} 相对值`, color: '#fb923c' },
        { label: '模拟时间', value: `${days.toFixed(0)} 天` },
        { label: '锈斑覆盖', value: `${coverage.toFixed(0)}%` },
        { label: '预计锈穿', value: Number.isFinite(years) ? `${years.toFixed(0)} 年` : '—' },
        { label: '盐分', value: `${salt.toFixed(1)}%` },
      ]}
      note="铁生锈是铁与氧气、水共同作用发生的电化学腐蚀。水膜使铁与杂质构成微小原电池，氯化钠等电解质会提高导电性、加快腐蚀；隔绝氧气和水是防锈的关键。"
    />
  )
}
/* 6. 元素周期律 */
const TREND_ELEMENTS = {
  h: { sym: 'H', z: 1, name: '氢', period: 1, group: 1, radius: 37, en: 2.2 },
  he: { sym: 'He', z: 2, name: '氦', period: 1, group: 18, radius: 31, en: 0 },
  li: { sym: 'Li', z: 3, name: '锂', period: 2, group: 1, radius: 152, en: 0.98 },
  be: { sym: 'Be', z: 4, name: '铍', period: 2, group: 2, radius: 112, en: 1.57 },
  b: { sym: 'B', z: 5, name: '硼', period: 2, group: 13, radius: 85, en: 2.04 },
  c: { sym: 'C', z: 6, name: '碳', period: 2, group: 14, radius: 77, en: 2.55 },
  n: { sym: 'N', z: 7, name: '氮', period: 2, group: 15, radius: 75, en: 3.04 },
  o: { sym: 'O', z: 8, name: '氧', period: 2, group: 16, radius: 73, en: 3.44 },
  f: { sym: 'F', z: 9, name: '氟', period: 2, group: 17, radius: 71, en: 3.98 },
  ne: { sym: 'Ne', z: 10, name: '氖', period: 2, group: 18, radius: 38, en: 0 },
  na: { sym: 'Na', z: 11, name: '钠', period: 3, group: 1, radius: 186, en: 0.93 },
  mg: { sym: 'Mg', z: 12, name: '镁', period: 3, group: 2, radius: 160, en: 1.31 },
  al: { sym: 'Al', z: 13, name: '铝', period: 3, group: 13, radius: 143, en: 1.61 },
  si: { sym: 'Si', z: 14, name: '硅', period: 3, group: 14, radius: 117, en: 1.9 },
  p: { sym: 'P', z: 15, name: '磷', period: 3, group: 15, radius: 110, en: 2.19 },
  s: { sym: 'S', z: 16, name: '硫', period: 3, group: 16, radius: 104, en: 2.58 },
  cl: { sym: 'Cl', z: 17, name: '氯', period: 3, group: 17, radius: 99, en: 3.16 },
  ar: { sym: 'Ar', z: 18, name: '氩', period: 3, group: 18, radius: 71, en: 0 },
  k: { sym: 'K', z: 19, name: '钾', period: 4, group: 1, radius: 227, en: 0.82 },
  ca: { sym: 'Ca', z: 20, name: '钙', period: 4, group: 2, radius: 197, en: 1 },
}

const PERIOD_KEYS = ['na', 'mg', 'al', 'si', 'p', 's', 'cl']
const GROUP_KEYS = ['li', 'na', 'k']
const GROUP_COLS = [1, 2, 13, 14, 15, 16, 17, 18]
const GROUP_NAMES = ['ⅠA', 'ⅡA', 'ⅢA', 'ⅣA', 'ⅤA', 'ⅥA', 'ⅦA', '0']

function metalText(en) {
  if (en <= 0) return '—'
  if (en < 1) return '很强'
  if (en < 1.4) return '强'
  if (en < 1.8) return '中等'
  if (en < 2.2) return '较弱'
  return '弱（非金属）'
}

export function PeriodicTrendDemo() {
  const [mode, setMode] = useState('period')
  const [element, setElement] = useState('na')
  const data = useRef({ mode, element })

  useEffect(() => {
    data.current = { mode, element }
  }, [mode, element])

  const el = TREND_ELEMENTS[element]

  const { wrapRef, canvasRef } = useCanvas(440, ({ ctx, w, h }) => {
    background(ctx, w, h)
    const d = data.current
    const active = TREND_ELEMENTS[d.element]
    const cellW = Math.min(43, (w - 96) / 8)
    const cellH = 32
    const x0 = Math.max(46, (w - cellW * 8) / 2)
    const y0 = 84

    // 族标题
    for (let i = 0; i < 8; i++) {
      label(ctx, GROUP_NAMES[i], x0 + cellW * (i + 0.5), y0 - 10, {
        align: 'center',
        size: 9,
        color: 'rgba(148, 163, 184, 0.8)',
      })
    }

    // 周期表小格
    for (let row = 1; row <= 4; row++) {
      label(ctx, `${row}`, x0 - 18, y0 + cellH * (row - 0.5) + 4, {
        align: 'center',
        size: 9,
        color: 'rgba(148, 163, 184, 0.75)',
      })
      for (let col = 0; col < 8; col++) {
        const e = Object.values(TREND_ELEMENTS).find((item) => item.period === row && item.group === GROUP_COLS[col])
        if (!e) continue
        const x = x0 + col * cellW
        const y = y0 + (row - 1) * cellH
        const isSel = e.sym === active.sym
        const baseColor =
          e.group === 1 || e.group === 2
            ? '251, 146, 60'
            : e.group === 17
              ? '74, 222, 128'
              : e.group === 18
                ? '192, 132, 252'
                : '148, 163, 184'
        ctx.fillStyle = isSel ? 'rgba(251, 191, 36, 0.28)' : `rgba(${baseColor}, 0.12)`
        ctx.strokeStyle = isSel ? 'rgba(251, 191, 36, 0.95)' : `rgba(${baseColor}, 0.35)`
        ctx.lineWidth = isSel ? 2 : 1
        ctx.beginPath()
        ctx.roundRect(x + 2, y + 2, cellW - 4, cellH - 4, 5)
        ctx.fill()
        ctx.stroke()
        ctx.textAlign = 'center'
        ctx.textBaseline = 'middle'
        ctx.fillStyle = `rgba(${baseColor}, 0.95)`
        ctx.font = '600 8px "Segoe UI", sans-serif'
        ctx.fillText(`${e.z}`, x + 8, y + 8)
        ctx.fillStyle = isSel ? '#fef3c7' : 'rgba(226, 232, 240, 0.92)'
        ctx.font = `${isSel ? 700 : 600} 13px "Segoe UI", sans-serif`
        ctx.fillText(e.sym, x + cellW / 2, y + cellH / 2 + 3)
        ctx.textAlign = 'left'
        ctx.textBaseline = 'alphabetic'
      }
    }

    // 趋势箭头
    if (d.mode === 'period') {
      const ay = y0 + cellH * 4 + 16
      arrow(ctx, x0 + cellW * 0.5, ay, x0 + cellW * 7.5, ay, 'rgba(251, 191, 36, 0.85)', 2)
      label(ctx, '同周期：原子半径减小，电负性增大', x0, ay + 18, {
        size: 10,
        color: '#fbbf24',
      })
    } else {
      const ax = x0 - 14
      arrow(ctx, ax, y0 + cellH * 1.4, ax, y0 + cellH * 3.7, 'rgba(74, 222, 128, 0.85)', 2)
      label(ctx, '同主族：原子半径增大，金属性增强', x0, y0 + cellH * 4 + 34, {
        size: 10,
        color: '#4ade80',
      })
    }

    // 选中元素信息
    const infoY = y0 + cellH * 4 + 58
    label(ctx, `${active.name} ${active.sym}`, 24, infoY, { size: 14, color: '#f8fafc' })
    label(ctx, `第 ${active.period} 周期 · 第 ${GROUP_NAMES[GROUP_COLS.indexOf(active.group)]} 族`, 24, infoY + 18, {
      size: 10,
      color: 'rgba(148, 163, 184, 0.85)',
    })
    label(ctx, `金属性：${metalText(active.en)}`, 24, infoY + 38, {
      size: 10,
      color: active.en < 1.6 ? '#fb923c' : '#7dd3fc',
    })

    const barX = Math.min(150, w * 0.34)
    const barW = Math.max(60, w - barX - 78)
    const drawBar = (y, value, max, color, name, text) => {
      label(ctx, name, 24, y + 8, { size: 10, color: 'rgba(226, 232, 240, 0.85)' })
      ctx.fillStyle = 'rgba(15, 23, 42, 0.8)'
      ctx.fillRect(barX, y, barW, 9)
      ctx.fillStyle = color
      ctx.fillRect(barX, y, (barW * clamp(value / max, 0, 1)), 9)
      label(ctx, text, barX + barW, y + 8, { align: 'right', size: 10, color })
    }
    drawBar(infoY - 2, active.radius, 230, 'rgba(56, 189, 248, 0.9)', '原子半径', `${active.radius} pm`)
    drawBar(infoY + 24, active.en, 4, 'rgba(192, 132, 252, 0.9)', '电负性', active.en > 0 ? active.en.toFixed(2) : '—')

    label(ctx, d.mode === 'period' ? '第三周期代表元素' : '第ⅠA族代表元素', w - 18, 30, {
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
            label="观察方向"
            value={mode}
            onChange={(v) => {
              setMode(v)
              setElement(v === 'period' ? 'na' : 'li')
            }}
            options={[
              { value: 'period', label: '同周期' },
              { value: 'group', label: '同主族' },
            ]}
          />
          <Choice
            label="选择元素"
            value={element}
            onChange={setElement}
            options={(mode === 'period' ? PERIOD_KEYS : GROUP_KEYS).map((key) => ({
              value: key,
              label: TREND_ELEMENTS[key].sym,
            }))}
          />
        </>
      }
      readouts={[
        { label: '元素', value: `${el.name} ${el.sym}` },
        { label: '原子半径', value: `${el.radius} pm` },
        { label: '电负性', value: el.en > 0 ? el.en.toFixed(2) : '—' },
        { label: '金属性', value: metalText(el.en) },
        { label: '位置', value: `第 ${el.period} 周期 · 第 ${GROUP_NAMES[GROUP_COLS.indexOf(el.group)]} 族` },
      ]}
      note="同周期从左到右，核电荷数增大而电子层数不变，原子半径减小、电负性增大、金属性减弱；同主族从上到下，电子层数增多，原子半径增大、金属性增强。"
    />
  )
}
/* 7. 分子空间结构 */
const ATOM_STYLE = {
  H: { color: '#e2e8f0', dark: '#94a3b8', r: 0.34 },
  C: { color: '#64748b', dark: '#334155', r: 0.56 },
  O: { color: '#f87171', dark: '#b91c1c', r: 0.52 },
  N: { color: '#60a5fa', dark: '#1d4ed8', r: 0.53 },
}

const MOLECULES = {
  h2o: {
    label: '水 H₂O',
    formula: 'H₂O',
    shape: '角形（V 形）',
    angle: '104.5°',
    polar: '极性分子',
    hybrid: 'sp³',
    atoms: [
      { el: 'O', pos: [0, 0, 0] },
      { el: 'H', pos: [-0.79, -0.612, 0] },
      { el: 'H', pos: [0.79, -0.612, 0] },
    ],
    bonds: [
      [0, 1, 1],
      [0, 2, 1],
    ],
  },
  co2: {
    label: '二氧化碳 CO₂',
    formula: 'CO₂',
    shape: '直线形',
    angle: '180°',
    polar: '非极性分子',
    hybrid: 'sp',
    atoms: [
      { el: 'C', pos: [0, 0, 0] },
      { el: 'O', pos: [-1.16, 0, 0] },
      { el: 'O', pos: [1.16, 0, 0] },
    ],
    bonds: [
      [0, 1, 2],
      [0, 2, 2],
    ],
  },
  ch4: {
    label: '甲烷 CH₄',
    formula: 'CH₄',
    shape: '正四面体',
    angle: '109.5°',
    polar: '非极性分子',
    hybrid: 'sp³',
    atoms: [
      { el: 'C', pos: [0, 0, 0] },
      { el: 'H', pos: [0.63, 0.63, 0.63] },
      { el: 'H', pos: [0.63, -0.63, -0.63] },
      { el: 'H', pos: [-0.63, 0.63, -0.63] },
      { el: 'H', pos: [-0.63, -0.63, 0.63] },
    ],
    bonds: [
      [0, 1, 1],
      [0, 2, 1],
      [0, 3, 1],
      [0, 4, 1],
    ],
  },
  nh3: {
    label: '氨 NH₃',
    formula: 'NH₃',
    shape: '三角锥形',
    angle: '107°',
    polar: '极性分子',
    hybrid: 'sp³',
    atoms: [
      { el: 'N', pos: [0, 0, 0] },
      { el: 'H', pos: [0.928, -0.3725, 0] },
      { el: 'H', pos: [-0.464, -0.3725, 0.804] },
      { el: 'H', pos: [-0.464, -0.3725, -0.804] },
    ],
    bonds: [
      [0, 1, 1],
      [0, 2, 1],
      [0, 3, 1],
    ],
  },
}

export function MoleculeDemo() {
  const [molecule, setMolecule] = useState('h2o')
  const [angle, setAngle] = useState(30)
  const [model, setModel] = useState('ball')
  const data = useRef({ molecule, angle, model })

  useEffect(() => {
    data.current = { molecule, angle, model }
  }, [molecule, angle, model])

  const m = MOLECULES[molecule]

  const { wrapRef, canvasRef } = useCanvas(440, ({ ctx, w, h, t }) => {
    background(ctx, w, h)
    const d = data.current
    const mol = MOLECULES[d.molecule]
    const cx = w * 0.5
    const cy = h * 0.46
    const scale = Math.min(w * 0.2, h * 0.22)
    const yaw = (d.angle * Math.PI) / 180 + (d.model === 'ball' ? Math.sin(t * 0.35) * 0.05 : 0)
    const tilt = -0.36
    const cosY = Math.cos(yaw)
    const sinY = Math.sin(yaw)
    const cosX = Math.cos(tilt)
    const sinX = Math.sin(tilt)

    const projected = mol.atoms.map((atom, index) => {
      const [x, y, z] = atom.pos
      const x1 = x * cosY + z * sinY
      const z1 = -x * sinY + z * cosY
      const y1 = y * cosX - z1 * sinX
      const z2 = y * sinX + z1 * cosX
      return { x: cx + x1 * scale, y: cy - y1 * scale, z: z2, el: atom.el, index }
    })

    const space = d.model === 'space'

    // 地面阴影
    ctx.fillStyle = 'rgba(56, 189, 248, 0.07)'
    ctx.beginPath()
    ctx.ellipse(cx, cy + scale * 1.5, scale * 1.5, scale * 0.28, 0, 0, Math.PI * 2)
    ctx.fill()

    // 化学键
    if (!space) {
      for (const [a, b, order] of mol.bonds) {
        const pa = projected[a]
        const pb = projected[b]
        const dx = pb.x - pa.x
        const dy = pb.y - pa.y
        const len = Math.hypot(dx, dy) || 1
        const nx = -dy / len
        const ny = dx / len
        const offsets = order === 2 ? [-3, 3] : [0]
        for (const off of offsets) {
          ctx.strokeStyle = 'rgba(203, 213, 225, 0.55)'
          ctx.lineWidth = order === 2 ? 3 : 7
          ctx.lineCap = 'round'
          ctx.beginPath()
          ctx.moveTo(pa.x + nx * off, pa.y + ny * off)
          ctx.lineTo(pb.x + nx * off, pb.y + ny * off)
          ctx.stroke()
        }
      }
    }

    // 原子球
    const sorted = [...projected].sort((a, b) => a.z - b.z)
    for (const atom of sorted) {
      const style = ATOM_STYLE[atom.el]
      const base = style.r * scale * (space ? 1.85 : 0.62)
      const r = base * (1 + atom.z * 0.08)
      const grad = ctx.createRadialGradient(
        atom.x - r * 0.35,
        atom.y - r * 0.38,
        r * 0.12,
        atom.x,
        atom.y,
        r,
      )
      grad.addColorStop(0, style.color)
      grad.addColorStop(1, style.dark)
      ctx.beginPath()
      ctx.arc(atom.x, atom.y, r, 0, Math.PI * 2)
      ctx.fillStyle = grad
      ctx.fill()
      ctx.strokeStyle = 'rgba(15, 23, 42, 0.35)'
      ctx.lineWidth = 1
      ctx.stroke()
      label(ctx, atom.el, atom.x, atom.y + r * 0.28, {
        align: 'center',
        size: Math.max(8, r * 0.72),
        color: atom.el === 'H' ? '#0f172a' : '#f8fafc',
        weight: 700,
      })
    }

    label(ctx, mol.label, 20, 30, { size: 14, color: '#7dd3fc' })
    label(ctx, `${d.model === 'ball' ? '球棍模型' : '比例模型'} · 旋转 ${d.angle}°`, w - 18, 30, {
      align: 'right',
      size: 11,
      color: 'rgba(148, 163, 184, 0.85)',
    })
    label(ctx, `键角 ${mol.angle} · ${mol.shape}`, cx, h - 54, {
      align: 'center',
      size: 13,
      color: '#fbbf24',
    })
    label(ctx, mol.polar, cx, h - 32, {
      align: 'center',
      size: 11,
      color: mol.polar === '极性分子' ? '#fb923c' : '#4ade80',
    })
  })

  return (
    <DemoShell
      wrapRef={wrapRef}
      canvasRef={canvasRef}
      controls={
        <>
          <Choice
            label="分子"
            value={molecule}
            options={Object.entries(MOLECULES).map(([id, v]) => ({ value: id, label: v.formula }))}
            onChange={setMolecule}
          />
          <Range label="旋转角度" value={angle} display={`${angle}°`} min={0} max={360} step={5} onChange={setAngle} />
          <Choice
            label="模型类型"
            value={model}
            onChange={setModel}
            options={[
              { value: 'ball', label: '球棍' },
              { value: 'space', label: '比例' },
            ]}
          />
        </>
      }
      readouts={[
        { label: '分子', value: m.label },
        { label: '空间构型', value: m.shape },
        { label: '键角', value: m.angle },
        { label: '分子极性', value: m.polar, color: m.polar === '极性分子' ? '#fb923c' : '#4ade80' },
        { label: '中心原子杂化', value: m.hybrid },
        { label: '模型类型', value: model === 'ball' ? '球棍模型' : '比例模型' },
      ]}
      note="价层电子对互斥理论认为，成键电子对和孤对电子会尽量远离。孤对电子排斥作用较强，使水、氨的键角小于甲烷；分子是否具有极性，还要看空间结构是否对称。"
    />
  )
}
/* 8. 焰色反应 */
const FLAME_ELEMENTS = {
  na: { label: '钠 Na', color: '#facc15', rgb: '250, 204, 21', flame: '黄色', wavelength: 589, hint: '钠盐灼烧呈黄色' },
  k: { label: '钾 K', color: '#c084fc', rgb: '192, 132, 252', flame: '紫色', wavelength: 404, hint: '常透过蓝色钴玻璃观察' },
  ca: { label: '钙 Ca', color: '#fb7185', rgb: '251, 113, 133', flame: '砖红色', wavelength: 622, hint: '钙盐灼烧呈砖红色' },
  cu: { label: '铜 Cu', color: '#4ade80', rgb: '74, 222, 128', flame: '绿色', wavelength: 524, hint: '铜盐灼烧呈绿色' },
  ba: { label: '钡 Ba', color: '#bef264', rgb: '190, 242, 100', flame: '黄绿色', wavelength: 553, hint: '钡盐灼烧呈黄绿色' },
}

export function FlameTestDemo() {
  const [element, setElement] = useState('na')
  const [power, setPower] = useState(70)
  const data = useRef({ element, power })

  useEffect(() => {
    data.current = { element, power }
  }, [element, power])

  const el = FLAME_ELEMENTS[element]
  const flameTemp = 450 + power * 2

  const { wrapRef, canvasRef } = useCanvas(440, ({ ctx, w, h, t }) => {
    background(ctx, w, h)
    const d = data.current
    const info = FLAME_ELEMENTS[d.element]
    const cx = w * 0.44
    const baseY = h - 62
    const flameY = baseY - 102
    const flick = 1 + Math.sin(t * 8) * 0.04
    const fh = (58 + d.power * 0.78) * flick
    const fw = 22 + d.power * 0.1

    // 酒精灯灯体
    ctx.fillStyle = 'rgba(148, 163, 184, 0.12)'
    ctx.strokeStyle = 'rgba(203, 213, 225, 0.7)'
    ctx.lineWidth = 2
    ctx.beginPath()
    ctx.roundRect(cx - 44, baseY - 78, 88, 74, 12)
    ctx.fill()
    ctx.stroke()
    ctx.fillStyle = 'rgba(56, 189, 248, 0.16)'
    ctx.beginPath()
    ctx.roundRect(cx - 39, baseY - 42, 78, 33, 8)
    ctx.fill()
    ctx.strokeStyle = 'rgba(148, 163, 184, 0.65)'
    ctx.lineWidth = 1.5
    ctx.beginPath()
    ctx.moveTo(cx - 20, baseY - 80)
    ctx.lineTo(cx + 20, baseY - 80)
    ctx.stroke()

    // 灯芯
    ctx.strokeStyle = 'rgba(120, 53, 15, 0.95)'
    ctx.lineWidth = 6
    ctx.beginPath()
    ctx.moveTo(cx, baseY - 80)
    ctx.lineTo(cx, flameY)
    ctx.stroke()

    // 焰色光晕
    const glow = ctx.createRadialGradient(cx, flameY - fh * 0.35, 4, cx, flameY - fh * 0.35, fh * 0.95)
    glow.addColorStop(0, `rgba(${info.rgb}, 0.55)`)
    glow.addColorStop(0.5, `rgba(${info.rgb}, 0.2)`)
    glow.addColorStop(1, `rgba(${info.rgb}, 0)`)
    ctx.fillStyle = glow
    ctx.beginPath()
    ctx.arc(cx, flameY - fh * 0.35, fh * 0.95, 0, Math.PI * 2)
    ctx.fill()

    // 外层有色火焰
    const flameGrad = ctx.createLinearGradient(cx, flameY - fh, cx, flameY)
    flameGrad.addColorStop(0, `rgba(${info.rgb}, 0.9)`)
    flameGrad.addColorStop(0.55, `rgba(${info.rgb}, 0.65)`)
    flameGrad.addColorStop(1, 'rgba(56, 189, 248, 0.35)')
    ctx.fillStyle = flameGrad
    ctx.beginPath()
    ctx.moveTo(cx, flameY - fh)
    ctx.bezierCurveTo(cx + fw, flameY - fh * 0.55, cx + fw * 0.82, flameY, cx, flameY)
    ctx.bezierCurveTo(cx - fw * 0.82, flameY, cx - fw, flameY - fh * 0.55, cx, flameY - fh)
    ctx.closePath()
    ctx.fill()

    // 内焰
    ctx.fillStyle = 'rgba(125, 211, 252, 0.45)'
    ctx.beginPath()
    ctx.moveTo(cx, flameY - fh * 0.42)
    ctx.bezierCurveTo(cx + fw * 0.32, flameY - fh * 0.18, cx + fw * 0.28, flameY, cx, flameY)
    ctx.bezierCurveTo(cx - fw * 0.28, flameY, cx - fw * 0.32, flameY - fh * 0.18, cx, flameY - fh * 0.42)
    ctx.closePath()
    ctx.fill()

    // 铂丝与试样
    ctx.strokeStyle = 'rgba(226, 232, 240, 0.85)'
    ctx.lineWidth = 2
    ctx.beginPath()
    ctx.moveTo(w - 44, flameY - fh * 0.85)
    ctx.lineTo(cx + fw * 0.45, flameY - fh * 0.55)
    ctx.stroke()
    ctx.beginPath()
    ctx.arc(cx + fw * 0.35, flameY - fh * 0.52, 6, 0, Math.PI * 2)
    ctx.strokeStyle = 'rgba(226, 232, 240, 0.95)'
    ctx.stroke()
    label(ctx, '铂丝蘸取试样', w - 44, flameY - fh * 0.85 - 8, {
      align: 'right',
      size: 10,
      color: 'rgba(226, 232, 240, 0.85)',
    })

    // 光谱条
    const specX = 28
    const specY = h - 24
    const specW = w - 56
    const specH = 8
    const grad = ctx.createLinearGradient(specX, 0, specX + specW, 0)
    grad.addColorStop(0, '#8b5cf6')
    grad.addColorStop(0.28, '#3b82f6')
    grad.addColorStop(0.5, '#22c55e')
    grad.addColorStop(0.68, '#eab308')
    grad.addColorStop(0.84, '#f97316')
    grad.addColorStop(1, '#ef4444')
    ctx.fillStyle = grad
    ctx.beginPath()
    ctx.roundRect(specX, specY, specW, specH, 4)
    ctx.fill()
    const markX = specX + clamp((info.wavelength - 380) / 400, 0, 1) * specW
    ctx.strokeStyle = '#ffffff'
    ctx.lineWidth = 2
    ctx.beginPath()
    ctx.moveTo(markX, specY - 5)
    ctx.lineTo(markX, specY + specH + 5)
    ctx.stroke()
    label(ctx, '380 nm', specX, specY - 8, { size: 8, color: 'rgba(148, 163, 184, 0.75)' })
    label(ctx, '780 nm', specX + specW, specY - 8, { align: 'right', size: 8, color: 'rgba(148, 163, 184, 0.75)' })
    label(ctx, `${info.wavelength} nm`, markX, specY - 8, {
      align: 'center',
      size: 9,
      color: info.color,
      weight: 700,
    })

    label(ctx, `焰色反应：${info.label}`, 20, 30, { size: 14, color: info.color })
    label(ctx, info.hint, w - 18, 30, {
      align: 'right',
      size: 10,
      color: 'rgba(148, 163, 184, 0.85)',
    })
    label(ctx, `火焰温度约 ${flameTemp} ℃`, w - 18, 50, {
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
          <Choice
            label="金属元素"
            value={element}
            options={Object.entries(FLAME_ELEMENTS).map(([id, v]) => ({ value: id, label: v.label }))}
            onChange={setElement}
          />
          <Range label="火焰强度" value={power} unit="%" min={30} max={100} step={5} onChange={setPower} />
        </>
      }
      readouts={[
        { label: '元素', value: el.label },
        { label: '焰色', value: el.flame, color: el.color },
        { label: '特征波长', value: `${el.wavelength} nm` },
        { label: '火焰温度', value: `${flameTemp} ℃` },
        { label: '观察提示', value: el.hint },
      ]}
      note="焰色反应是金属原子受热后电子跃迁发出的特征光，属于物理变化。不同元素的特征波长不同，因此火焰颜色可用于检验金属元素；钾的紫色易被钠的黄色掩盖，常借助蓝色钴玻璃观察。"
    />
  )
}