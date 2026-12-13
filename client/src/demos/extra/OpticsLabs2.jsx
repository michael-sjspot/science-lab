import { useEffect, useRef, useState } from 'react'
import { background, label, arrow, DemoShell, Range, Choice, clamp, useCanvas } from './shared.jsx'

function refractRay(dx, dy, nx, ny, eta) {
  const cosi = -(dx * nx + dy * ny)
  const k = 1 - eta * eta * (1 - cosi * cosi)
  if (k < 0) return null
  const f = eta * cosi - Math.sqrt(k)
  const ox = eta * dx + f * nx
  const oy = eta * dy + f * ny
  const len = Math.hypot(ox, oy) || 1
  return { x: ox / len, y: oy / len }
}

function fmt(v, digits = 1) {
  if (!Number.isFinite(v)) return '∞'
  return v.toFixed(digits)
}

/* 1. 影子与日食月食 */
export function EclipseDemo() {
  const [mode, setMode] = useState('solar')
  const [moonScale, setMoonScale] = useState(1)
  const [moonDist, setMoonDist] = useState(3.75)
  const [offset, setOffset] = useState(0)
  const data = useRef({ mode, moonScale, moonDist, offset })
  useEffect(() => {
    data.current = { mode, moonScale, moonDist, offset }
  }, [mode, moonScale, moonDist, offset])

  const rm = 1738 * moonScale
  const dem = moonDist * 1e5
  const k = rm / dem / (6.96e5 / 1.496e8)
  const solarType = k >= 1.01 ? '日全食' : k >= 0.985 ? '全环食' : '日环食'
  const umbraLen = (rm * (1.496e8 - dem)) / (6.96e5 - rm)
  const earthUmbraLen = (6371 * 1.496e8) / (6.96e5 - 6371)
  const umbraAtMoon = 6371 - ((6.96e5 - 6371) * dem) / 1.496e8
  const lunarType = offset + rm < umbraAtMoon ? '月全食' : offset - rm < umbraAtMoon ? '月偏食' : '无月食'

  const { wrapRef, canvasRef } = useCanvas(440, ({ ctx, w, h, t }) => {
    background(ctx, w, h)
    const d = data.current
    const rMoon = 1738 * d.moonScale
    const dEarthMoon = d.moonDist * 1e5
    const axisY = h * 0.5

    if (d.mode === 'solar') {
      const Sx = 62
      const Ex = w - 88
      const gap = 122
      const Mx = Ex - gap
      const sunR = 27
      const earthR = 27
      const moonR = 9 + d.moonScale * 1.6
      const uLen = (rMoon * (1.496e8 - dEarthMoon)) / (6.96e5 - rMoon)
      const ratio = uLen / dEarthMoon
      const apexX = Mx + ratio * gap

      // 太阳光晕
      const glow = ctx.createRadialGradient(Sx, axisY, 8, Sx, axisY, 90)
      glow.addColorStop(0, 'rgba(251, 191, 36, 0.42)')
      glow.addColorStop(1, 'rgba(251, 191, 36, 0)')
      ctx.fillStyle = glow
      ctx.beginPath()
      ctx.arc(Sx, axisY, 90, 0, Math.PI * 2)
      ctx.fill()
      for (let i = 0; i < 16; i++) {
        const a = (i / 16) * Math.PI * 2 + t * 0.08
        arrow(ctx, Sx + Math.cos(a) * (sunR + 6), axisY + Math.sin(a) * (sunR + 6), Sx + Math.cos(a) * (sunR + 24), axisY + Math.sin(a) * (sunR + 24), 'rgba(253, 224, 71, 0.35)', 1.2)
      }
      ctx.fillStyle = '#fbbf24'
      ctx.strokeStyle = '#fde68a'
      ctx.lineWidth = 2
      ctx.beginPath()
      ctx.arc(Sx, axisY, sunR, 0, Math.PI * 2)
      ctx.fill()
      ctx.stroke()

      // 半影与光线
      ctx.fillStyle = 'rgba(30, 41, 59, 0.45)'
      ctx.beginPath()
      ctx.moveTo(Mx, axisY - moonR)
      ctx.lineTo(Ex, axisY - moonR * 2.8)
      ctx.lineTo(Ex, axisY + moonR * 2.8)
      ctx.lineTo(Mx, axisY + moonR)
      ctx.closePath()
      ctx.fill()

      ctx.strokeStyle = 'rgba(253, 224, 71, 0.22)'
      ctx.lineWidth = 1
      ctx.beginPath()
      ctx.moveTo(Sx, axisY - sunR)
      ctx.lineTo(Mx, axisY - moonR)
      ctx.lineTo(Ex + 20, axisY - moonR * 2.4)
      ctx.moveTo(Sx, axisY + sunR)
      ctx.lineTo(Mx, axisY + moonR)
      ctx.lineTo(Ex + 20, axisY + moonR * 2.4)
      ctx.stroke()

      // 本影锥
      ctx.fillStyle = 'rgba(2, 6, 23, 0.82)'
      ctx.beginPath()
      ctx.moveTo(Mx, axisY - moonR)
      ctx.lineTo(apexX, axisY)
      ctx.lineTo(Mx, axisY + moonR)
      ctx.closePath()
      ctx.fill()

      // 地球
      const eg = ctx.createRadialGradient(Ex - 10, axisY - 10, 4, Ex, axisY, earthR)
      eg.addColorStop(0, '#60a5fa')
      eg.addColorStop(1, '#1e3a8a')
      ctx.fillStyle = eg
      ctx.beginPath()
      ctx.arc(Ex, axisY, earthR, 0, Math.PI * 2)
      ctx.fill()
      ctx.strokeStyle = 'rgba(147, 197, 253, 0.7)'
      ctx.lineWidth = 1.5
      ctx.stroke()
      if (uLen >= dEarthMoon) {
        ctx.save()
        ctx.beginPath()
        ctx.arc(Ex, axisY, earthR - 1, 0, Math.PI * 2)
        ctx.clip()
        ctx.fillStyle = 'rgba(2, 6, 23, 0.7)'
        ctx.beginPath()
        ctx.arc(Ex - earthR * 0.55, axisY, earthR * 1.05, 0, Math.PI * 2)
        ctx.fill()
        ctx.restore()
      }

      // 月球
      ctx.fillStyle = '#cbd5e1'
      ctx.strokeStyle = '#f1f5f9'
      ctx.lineWidth = 1.5
      ctx.beginPath()
      ctx.arc(Mx, axisY, moonR, 0, Math.PI * 2)
      ctx.fill()
      ctx.stroke()
      ctx.fillStyle = 'rgba(100, 116, 139, 0.45)'
      for (let i = 0; i < 3; i++) {
        ctx.beginPath()
        ctx.arc(Mx - 3 + i * 4, axisY - 2 + (i % 2) * 4, 2, 0, Math.PI * 2)
        ctx.fill()
      }

      label(ctx, '太阳', Sx, axisY + sunR + 20, { align: 'center', size: 11, color: '#fbbf24' })
      label(ctx, '月球', Mx, axisY - moonR - 12, { align: 'center', size: 11, color: '#e2e8f0' })
      label(ctx, '地球', Ex, axisY + earthR + 20, { align: 'center', size: 11, color: '#93c5fd' })
      label(ctx, '本影', Ex - 34, axisY - earthR - 10, { size: 10, color: 'rgba(148, 163, 184, 0.9)' })
      label(ctx, '半影', Ex - 16, axisY + earthR + 36, { size: 10, color: 'rgba(148, 163, 184, 0.7)' })

      label(ctx, `本影锥长 ${(uLen / 1e4).toFixed(1)} ×10⁴ km`, 18, 28, { size: 12 })
      label(ctx, uLen >= dEarthMoon ? '本影到达地面' : '本影未到达地面', 18, 50, {
        size: 11,
        color: uLen >= dEarthMoon ? '#4ade80' : '#fbbf24',
      })
      label(ctx, solarType, w - 18, 30, { align: 'right', size: 16, color: '#fbbf24' })
      label(ctx, `月球角直径/太阳角直径 = ${k.toFixed(2)}`, w - 18, 52, {
        align: 'right',
        size: 10,
        color: 'rgba(148, 163, 184, 0.8)',
      })
    } else {
      const Sx = 58
      const Ex = w * 0.42
      const gap = 132
      const Mx = Ex + gap
      const sunR = 27
      const earthR = 30
      const moonR = 10 + d.moonScale * 1.4
      const ratio = earthUmbraLen / dEarthMoon
      const apexX = Ex + ratio * gap
      const offsetPx = (d.offset / 8000) * 86
      const My = axisY + offsetPx

      const glow = ctx.createRadialGradient(Sx, axisY, 8, Sx, axisY, 90)
      glow.addColorStop(0, 'rgba(251, 191, 36, 0.42)')
      glow.addColorStop(1, 'rgba(251, 191, 36, 0)')
      ctx.fillStyle = glow
      ctx.beginPath()
      ctx.arc(Sx, axisY, 90, 0, Math.PI * 2)
      ctx.fill()
      ctx.fillStyle = '#fbbf24'
      ctx.strokeStyle = '#fde68a'
      ctx.lineWidth = 2
      ctx.beginPath()
      ctx.arc(Sx, axisY, sunR, 0, Math.PI * 2)
      ctx.fill()
      ctx.stroke()

      // 半影
      ctx.fillStyle = 'rgba(30, 41, 59, 0.35)'
      ctx.beginPath()
      ctx.moveTo(Ex, axisY - earthR)
      ctx.lineTo(w, axisY - earthR - 90)
      ctx.lineTo(w, axisY + earthR + 90)
      ctx.lineTo(Ex, axisY + earthR)
      ctx.closePath()
      ctx.fill()

      // 本影
      ctx.fillStyle = 'rgba(2, 6, 23, 0.78)'
      ctx.beginPath()
      ctx.moveTo(Ex, axisY - earthR)
      ctx.lineTo(apexX, axisY)
      ctx.lineTo(Ex, axisY + earthR)
      ctx.closePath()
      ctx.fill()

      ctx.strokeStyle = 'rgba(148, 163, 184, 0.35)'
      ctx.setLineDash([5, 6])
      ctx.lineWidth = 1
      ctx.beginPath()
      ctx.moveTo(Sx + sunR + 6, axisY)
      ctx.lineTo(w - 10, axisY)
      ctx.stroke()
      ctx.setLineDash([])

      const eg = ctx.createRadialGradient(Ex - 10, axisY - 10, 4, Ex, axisY, earthR)
      eg.addColorStop(0, '#60a5fa')
      eg.addColorStop(1, '#1e3a8a')
      ctx.fillStyle = eg
      ctx.beginPath()
      ctx.arc(Ex, axisY, earthR, 0, Math.PI * 2)
      ctx.fill()
      ctx.strokeStyle = 'rgba(147, 197, 253, 0.7)'
      ctx.lineWidth = 1.5
      ctx.stroke()

      const inUmbra = d.offset + 1738 * d.moonScale < umbraAtMoon
      ctx.fillStyle = inUmbra ? '#b45309' : '#cbd5e1'
      ctx.strokeStyle = inUmbra ? '#fbbf24' : '#f1f5f9'
      ctx.lineWidth = 1.5
      ctx.beginPath()
      ctx.arc(Mx, My, moonR, 0, Math.PI * 2)
      ctx.fill()
      ctx.stroke()
      if (!inUmbra) {
        ctx.fillStyle = 'rgba(100, 116, 139, 0.45)'
        for (let i = 0; i < 3; i++) {
          ctx.beginPath()
          ctx.arc(Mx - 4 + i * 4, My - 3 + (i % 2) * 5, 2, 0, Math.PI * 2)
          ctx.fill()
        }
      }

      label(ctx, '太阳', Sx, axisY + sunR + 20, { align: 'center', size: 11, color: '#fbbf24' })
      label(ctx, '地球', Ex, axisY + earthR + 22, { align: 'center', size: 11, color: '#93c5fd' })
      label(ctx, '月球', Mx, My - moonR - 12, { align: 'center', size: 11, color: '#e2e8f0' })
      label(ctx, '月球轨道偏移', Mx, My + moonR + 20, { align: 'center', size: 9, color: 'rgba(148, 163, 184, 0.7)' })

      label(ctx, `地球本影长 ${(earthUmbraLen / 1e4).toFixed(1)} ×10⁴ km`, 18, 28, { size: 12 })
      label(ctx, `月球处本影半径 ${umbraAtMoon.toFixed(0)} km`, 18, 50, { size: 11, color: 'rgba(148, 163, 184, 0.85)' })
      label(ctx, lunarType, w - 18, 30, { align: 'right', size: 16, color: '#fbbf24' })
      label(ctx, `偏移 ${d.offset} km`, w - 18, 52, { align: 'right', size: 10, color: 'rgba(148, 163, 184, 0.8)' })
    }

    label(ctx, d.mode === 'solar' ? '日食：太阳 — 月球 — 地球' : '月食：太阳 — 地球 — 月球', 18, h - 18, {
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
          <Choice
            label="天象类型"
            value={mode}
            onChange={setMode}
            options={[
              { value: 'solar', label: '日食' },
              { value: 'lunar', label: '月食' },
            ]}
          />
          <Range label="月球大小" value={moonScale} display={`${moonScale.toFixed(2)} ×`} min={0.9} max={1.1} step={0.01} onChange={setMoonScale} />
          <Range label="月地距离" value={moonDist} display={`${moonDist.toFixed(2)} ×10⁵ km`} min={3.4} max={4.1} step={0.05} onChange={setMoonDist} />
          {mode === 'lunar' && (
            <Range label="月球轨道偏移" value={offset} unit=" km" min={0} max={8000} step={100} onChange={setOffset} />
          )}
        </>
      }
      readouts={
        mode === 'solar'
          ? [
              { label: '月球本影长度', value: `${(umbraLen / 1e4).toFixed(1)} ×10⁴ km` },
              { label: '本影能否到地面', value: umbraLen >= dem ? '能到达' : '差一点' },
              { label: '月球/太阳角径比', value: k.toFixed(2) },
              { label: '日食类型', value: solarType, color: '#fbbf24' },
            ]
          : [
              { label: '地球本影长度', value: `${(earthUmbraLen / 1e4).toFixed(1)} ×10⁴ km` },
              { label: '月面处本影半径', value: `${umbraAtMoon.toFixed(0)} km` },
              { label: '月球轨道偏移', value: `${offset} km` },
              { label: '月食类型', value: lunarType, color: '#fbbf24' },
            ]
      }
      note="日食时月球挡在太阳与地球之间：本影扫过的地区看到日全食，半影区看到日偏食；本影够不到地面时，月球视角偏小，就出现日环食。月食时月球进入地球的影子，本影中的月球被染成暗红色。"
    />
  )
}

/* 2. 彩虹形成 */
export function RainbowDemo() {
  const [incidence, setIncidence] = useState(55)
  const [n, setN] = useState(1.33)
  const [order, setOrder] = useState('primary')
  const data = useRef({ incidence, n, order })
  useEffect(() => {
    data.current = { incidence, n, order }
  }, [incidence, n, order])

  const iRad = (incidence * Math.PI) / 180
  const rDeg = (Math.asin(clamp(Math.sin(iRad) / n, -1, 1)) * 180) / Math.PI
  const reflectCount = order === 'primary' ? 1 : 2
  const dev = 180 * reflectCount + 2 * incidence - 2 * (reflectCount + 1) * rDeg
  const nRed = n - 0.014
  const nViolet = n + 0.014
  const devRed = 180 * reflectCount + 2 * incidence - 2 * (reflectCount + 1) * ((Math.asin(clamp(Math.sin(iRad) / nRed, -1, 1)) * 180) / Math.PI)
  const devViolet = 180 * reflectCount + 2 * incidence - 2 * (reflectCount + 1) * ((Math.asin(clamp(Math.sin(iRad) / nViolet, -1, 1)) * 180) / Math.PI)
  const spread = Math.abs(devViolet - devRed)
  const bowRadius = Math.abs(Math.abs(dev % 360) - 180)

  const { wrapRef, canvasRef } = useCanvas(440, ({ ctx, w, h, t }) => {
    background(ctx, w, h)
    const d = data.current
    const R = Math.min(92, h * 0.33)
    const Cx = w * 0.48
    const Cy = h * 0.54
    const inc = (d.incidence * Math.PI) / 180
    const y0 = Cy - R * Math.sin(inc)
    const entryX = Cx - Math.sqrt(Math.max(0, R * R - (y0 - Cy) ** 2))
    const k = d.order === 'primary' ? 1 : 2

    const dropGrad = ctx.createRadialGradient(Cx - R * 0.4, Cy - R * 0.4, 4, Cx, Cy, R)
    dropGrad.addColorStop(0, 'rgba(186, 230, 253, 0.22)')
    dropGrad.addColorStop(1, 'rgba(56, 189, 248, 0.06)')
    ctx.fillStyle = dropGrad
    ctx.strokeStyle = 'rgba(125, 211, 252, 0.65)'
    ctx.lineWidth = 2
    ctx.beginPath()
    ctx.arc(Cx, Cy, R, 0, Math.PI * 2)
    ctx.fill()
    ctx.stroke()

    // 入射阳光
    arrow(ctx, entryX - 150, y0, entryX - 4, y0, 'rgba(253, 224, 71, 0.85)', 2)
    label(ctx, '阳光', entryX - 150, y0 - 10, { size: 11, color: '#fde68a' })
    ctx.strokeStyle = 'rgba(148, 163, 184, 0.5)'
    ctx.setLineDash([4, 5])
    ctx.beginPath()
    ctx.moveTo(Cx - Math.cos(inc) * R * 1.25, Cy + Math.sin(inc) * R * 1.25)
    ctx.lineTo(Cx + Math.cos(inc) * R * 1.25, Cy - Math.sin(inc) * R * 1.25)
    ctx.stroke()
    ctx.setLineDash([])
    label(ctx, '法线', Cx + Math.cos(inc) * R * 1.3, Cy - Math.sin(inc) * R * 1.3, {
      size: 9,
      color: 'rgba(148, 163, 184, 0.7)',
    })

    const drawColor = (nn, color) => {
      let px = entryX
      let py = y0
      let nx = (px - Cx) / R
      let ny = (py - Cy) / R
      const dEnter = refractRay(1, 0, nx, ny, 1 / nn)
      if (!dEnter) return
      let dir = dEnter
      const pts = [[px, py]]
      for (let m = 0; m < k; m++) {
        const tt = -2 * ((px - Cx) * dir.x + (py - Cy) * dir.y)
        px += dir.x * tt
        py += dir.y * tt
        nx = (px - Cx) / R
        ny = (py - Cy) / R
        const dot = dir.x * nx + dir.y * ny
        dir = { x: dir.x - 2 * dot * nx, y: dir.y - 2 * dot * ny }
        pts.push([px, py])
      }
      nx = (px - Cx) / R
      ny = (py - Cy) / R
      const dOut = refractRay(dir.x, dir.y, nx, ny, nn) || dir
      ctx.strokeStyle = color
      ctx.lineWidth = 1.8
      ctx.beginPath()
      pts.forEach(([x, y], idx) => {
        if (idx === 0) ctx.moveTo(x, y)
        else ctx.lineTo(x, y)
      })
      ctx.lineTo(px + dOut.x * 135, py + dOut.y * 135)
      ctx.stroke()
      ctx.fillStyle = color
      ctx.beginPath()
      ctx.arc(px + dOut.x * 135, py + dOut.y * 135, 2.4, 0, Math.PI * 2)
      ctx.fill()
    }

    drawColor(d.n - 0.014, '#f87171')
    drawColor(d.n, '#4ade80')
    drawColor(d.n + 0.014, '#a78bfa')

    label(ctx, '水滴', Cx, Cy + 4, { align: 'center', size: 13, color: 'rgba(226, 232, 240, 0.9)' })
    label(ctx, '折射 → 反射 → 折射', Cx, Cy + 24, { align: 'center', size: 10, color: 'rgba(148, 163, 184, 0.75)' })

    const tip = Math.sin(t * 1.4) * 2
    label(ctx, `入射角 i = ${d.incidence}°`, 18, 28, { size: 13 })
    label(ctx, `内部反射 ${k} 次 · 偏向角 ${dev.toFixed(1)}°`, 18, 50, {
      size: 11,
      color: 'rgba(148, 163, 184, 0.85)',
    })
    label(ctx, d.order === 'primary' ? '主虹：外红内紫' : '副虹：外紫内红', w - 18, 28, {
      align: 'right',
      size: 12,
      color: d.order === 'primary' ? '#fbbf24' : '#a78bfa',
    })
    label(ctx, `色散角 ${spread.toFixed(2)}°`, w - 18, 50 + tip, {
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
          <Range label="入射角" value={incidence} unit="°" min={30} max={70} step={1} onChange={setIncidence} />
          <Range label="水的折射率 n" value={n} display={n.toFixed(3)} min={1.3} max={1.42} step={0.005} onChange={setN} />
          <Choice
            label="彩虹级次"
            value={order}
            onChange={setOrder}
            options={[
              { value: 'primary', label: '主虹（1 次）' },
              { value: 'secondary', label: '副虹（2 次）' },
            ]}
          />
        </>
      }
      readouts={[
        { label: '折射角 r', value: `${rDeg.toFixed(1)}°` },
        { label: '偏向角 D', value: `${dev.toFixed(1)}°` },
        { label: '色散角 ΔD', value: `${spread.toFixed(2)}°` },
        { label: '彩虹角半径', value: `${bowRadius.toFixed(1)}°` },
        { label: '颜色顺序', value: order === 'primary' ? '外红内紫' : '外紫内红' },
      ]}
      note="阳光进入水滴时先折射，在水滴内壁反射一次，再折射出来。不同颜色的光折射率不同，出射方向略有差异，于是被分开。主虹出现在背对太阳的方向，角半径约 42°；副虹多一次反射，角半径约 51°，颜色顺序正好相反。"
    />
  )
}

/* 3. 海市蜃楼 */
export function MirageDemo() {
  const [gradient, setGradient] = useState(1.6)
  const [distance, setDistance] = useState(120)
  const [kind, setKind] = useState('inferior')
  const data = useRef({ gradient, distance, kind })
  useEffect(() => {
    data.current = { gradient, distance, kind }
  }, [gradient, distance, kind])

  const nGround = 1.00029 - 0.000045 * gradient
  const radius = 180000 / gradient
  const imageDist = distance * gradient * 0.35
  const typeName = kind === 'inferior' ? '下现蜃景' : '上现蜃景'

  const { wrapRef, canvasRef } = useCanvas(440, ({ ctx, w, h, t }) => {
    background(ctx, w, h)
    const d = data.current
    const ground = h - 66
    const sky = ctx.createLinearGradient(0, 0, 0, ground)
    sky.addColorStop(0, 'rgba(15, 23, 42, 0.85)')
    sky.addColorStop(1, d.kind === 'inferior' ? 'rgba(120, 53, 15, 0.35)' : 'rgba(30, 58, 138, 0.35)')
    ctx.fillStyle = sky
    ctx.fillRect(0, 0, w, ground)

    // 分层空气
    const layers = 7
    for (let i = 0; i < layers; i++) {
      const y1 = 54 + ((ground - 54) * i) / layers
      const y2 = 54 + ((ground - 54) * (i + 1)) / layers
      const warm = d.kind === 'inferior' ? i / (layers - 1) : 1 - i / (layers - 1)
      ctx.fillStyle = `rgba(${Math.round(59 + warm * 192)}, ${Math.round(130 - warm * 60)}, ${Math.round(246 - warm * 180)}, ${0.05 + warm * 0.07})`
      ctx.fillRect(0, y1, w, y2 - y1)
    }

    // 地面
    ctx.fillStyle = d.kind === 'inferior' ? '#3f2a18' : '#1e293b'
    ctx.fillRect(0, ground, w, h - ground)
    ctx.strokeStyle = d.kind === 'inferior' ? 'rgba(251, 146, 60, 0.55)' : 'rgba(148, 197, 253, 0.45)'
    ctx.lineWidth = 2
    ctx.beginPath()
    ctx.moveTo(0, ground)
    ctx.lineTo(w, ground)
    ctx.stroke()
    for (let i = 0; i < 9; i++) {
      const x = 20 + i * (w - 40) / 8
      ctx.strokeStyle = `rgba(251, 146, 60, ${0.18 + 0.1 * Math.sin(t * 2 + i)})`
      ctx.beginPath()
      ctx.moveTo(x - 14, ground + 12)
      ctx.lineTo(x + 14, ground + 12)
      ctx.stroke()
    }

    // 物体（树）
    const ox = 92
    const oy = ground - 128
    ctx.strokeStyle = '#a16207'
    ctx.lineWidth = 5
    ctx.beginPath()
    ctx.moveTo(ox, ground)
    ctx.lineTo(ox, oy + 40)
    ctx.stroke()
    ctx.fillStyle = 'rgba(74, 222, 128, 0.75)'
    ctx.strokeStyle = 'rgba(134, 239, 172, 0.8)'
    ctx.lineWidth = 1.5
    const crown = [
      [ox, oy + 8, 26],
      [ox - 16, oy + 30, 20],
      [ox + 16, oy + 30, 20],
    ]
    crown.forEach(([x, y, rr]) => {
      ctx.beginPath()
      ctx.arc(x, y, rr, 0, Math.PI * 2)
      ctx.fill()
      ctx.stroke()
    })
    label(ctx, `物体 ${d.distance} m`, ox, ground + 30, { align: 'center', size: 10, color: 'rgba(226, 232, 240, 0.8)' })

    // 观察者
    const ex = w - 74
    const ey = ground - 168
    ctx.strokeStyle = 'rgba(226, 232, 240, 0.9)'
    ctx.lineWidth = 2
    ctx.beginPath()
    ctx.ellipse(ex, ey, 13, 8, 0, 0, Math.PI * 2)
    ctx.stroke()
    ctx.fillStyle = '#38bdf8'
    ctx.beginPath()
    ctx.arc(ex, ey, 4, 0, Math.PI * 2)
    ctx.fill()
    label(ctx, '观察者', ex, ey - 16, { align: 'center', size: 10, color: 'rgba(226, 232, 240, 0.8)' })

    // 弯曲光线
    const sx = ox
    const sy = oy + 16
    for (let i = 0; i < 3; i++) {
      const lift = i * 12
      const ctrlY = d.kind === 'inferior' ? ground - 2 - lift : 40 + lift
      ctx.strokeStyle = `rgba(251, 191, 36, ${0.55 - i * 0.1})`
      ctx.lineWidth = 1.8
      ctx.beginPath()
      ctx.moveTo(sx, sy + lift * 0.4)
      ctx.quadraticCurveTo((sx + ex) / 2, ctrlY + Math.sin(t * 1.8 + i) * 1.5, ex, ey + 2)
      ctx.stroke()
    }
    arrow(ctx, ex - 34, ey + 8, ex - 6, ey + 2, 'rgba(251, 191, 36, 0.9)', 1.8)

    // 虚像
    const imgPx = clamp(d.distance * d.gradient * 0.28, 24, 78)
    ctx.setLineDash([5, 5])
    ctx.lineWidth = 1.6
    if (d.kind === 'inferior') {
      ctx.strokeStyle = 'rgba(125, 211, 252, 0.8)'
      const iy = ground + imgPx
      ctx.beginPath()
      ctx.moveTo(ox, ground)
      ctx.lineTo(ox, iy + 34)
      ctx.stroke()
      ctx.beginPath()
      ctx.arc(ox, iy + 20, 20, 0, Math.PI * 2)
      ctx.stroke()
      ctx.strokeStyle = 'rgba(226, 232, 240, 0.35)'
      ctx.beginPath()
      ctx.moveTo(0, iy + 44)
      ctx.lineTo(w, iy + 44)
      ctx.stroke()
      label(ctx, '虚像：像路面反光的水面', ox + 30, iy + 26, { size: 10, color: '#7dd3fc' })
    } else {
      ctx.strokeStyle = 'rgba(167, 139, 250, 0.8)'
      const iy = oy - 62
      ctx.beginPath()
      ctx.moveTo(ox, iy - 30)
      ctx.lineTo(ox, iy + 44)
      ctx.stroke()
      ctx.beginPath()
      ctx.arc(ox - 12, iy, 18, 0, Math.PI * 2)
      ctx.arc(ox + 14, iy + 6, 15, 0, Math.PI * 2)
      ctx.stroke()
      label(ctx, '虚像：悬在物体上方', ox + 34, iy, { size: 10, color: '#a78bfa' })
    }
    ctx.setLineDash([])

    label(ctx, `近地空气温度梯度 ${d.gradient.toFixed(1)} ℃/m`, 18, 28, { size: 12 })
    label(ctx, `光线曲率半径约 ${(180000 / d.gradient / 1000).toFixed(0)} km`, 18, 50, {
      size: 11,
      color: 'rgba(148, 163, 184, 0.85)',
    })
    label(ctx, typeName, w - 18, 30, { align: 'right', size: 14, color: d.kind === 'inferior' ? '#fbbf24' : '#a78bfa' })
    label(ctx, d.kind === 'inferior' ? '热空气在下，光线向上弯' : '冷空气在下，光线向下弯', w - 18, 52, {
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
          <Range label="近地温度梯度" value={gradient} display={`${gradient.toFixed(1)} ℃/m`} min={0.5} max={3.5} step={0.1} onChange={setGradient} />
          <Range label="观察距离" value={distance} unit=" m" min={60} max={200} step={5} onChange={setDistance} />
          <Choice
            label="空气分层"
            value={kind}
            onChange={setKind}
            options={[
              { value: 'inferior', label: '下热上冷' },
              { value: 'superior', label: '下冷上热' },
            ]}
          />
        </>
      }
      readouts={[
        { label: '近地折射率', value: nGround.toFixed(5) },
        { label: '曲率半径', value: `${(radius / 1000).toFixed(0)} km` },
        { label: '虚像距离', value: `${imageDist.toFixed(0)} m` },
        { label: '蜃景类型', value: typeName, color: kind === 'inferior' ? '#fbbf24' : '#a78bfa' },
      ]}
      note="热空气密度小、折射率小，冷空气密度大、折射率大。光在折射率连续变化的空气中不再走直线，而是沿着曲线传播，甚至发生全反射。沙漠公路上的下现蜃景让远处景物像倒映在水中，海面上的上现蜃景则把远处船只抬到空中。"
    />
  )
}

/* 4. 视深与视高 */
export function ApparentDepthDemo() {
  const [n, setN] = useState(1.33)
  const [depth, setDepth] = useState(4)
  const [view, setView] = useState('down')
  const data = useRef({ n, depth, view })
  useEffect(() => {
    data.current = { n, depth, view }
  }, [n, depth, view])

  const lookingDown = view === 'down'
  const apparent = lookingDown ? depth / n : depth * n
  const critical = (Math.asin(clamp(1 / n, -1, 1)) * 180) / Math.PI

  const { wrapRef, canvasRef } = useCanvas(440, ({ ctx, w, h, t }) => {
    background(ctx, w, h)
    const d = data.current
    const surface = 178
    const bottom = h - 58
    const depthPx = clamp(d.depth * 14, 44, 150)
    const down = d.view === 'down'
    const xo = w * 0.38
    const objY = down ? Math.min(bottom - 26, surface + depthPx) : Math.max(66, surface - depthPx)
    const n1 = down ? d.n : 1
    const n2 = down ? 1 : d.n
    const travel = down ? -1 : 1
    const eyeX = w - 84
    const eyeY = down ? surface - 96 : Math.min(bottom - 34, surface + 108)

    // 水槽
    ctx.fillStyle = 'rgba(14, 116, 144, 0.2)'
    ctx.fillRect(58, surface, w - 116, bottom - surface)
    ctx.strokeStyle = 'rgba(125, 211, 252, 0.65)'
    ctx.lineWidth = 2
    ctx.beginPath()
    ctx.moveTo(58, surface)
    ctx.lineTo(58, bottom)
    ctx.lineTo(w - 58, bottom)
    ctx.lineTo(w - 58, surface)
    ctx.stroke()
    ctx.strokeStyle = 'rgba(125, 211, 252, 0.85)'
    ctx.lineWidth = 1.5
    ctx.beginPath()
    ctx.moveTo(58, surface)
    ctx.lineTo(w - 58, surface)
    ctx.stroke()
    label(ctx, down ? '空气' : '空气', 68, surface - 12, { size: 10, color: 'rgba(226, 232, 240, 0.7)' })
    label(ctx, '水', 68, surface + 20, { size: 10, color: 'rgba(125, 211, 252, 0.8)' })

    // 物体
    ctx.fillStyle = '#f97316'
    ctx.strokeStyle = '#fed7aa'
    ctx.lineWidth = 1.5
    ctx.beginPath()
    ctx.arc(xo, objY, 11, 0, Math.PI * 2)
    ctx.fill()
    ctx.stroke()
    label(ctx, '物体', xo, objY + (down ? 26 : -18), { align: 'center', size: 10, color: '#fdba74' })

    // 眼睛
    ctx.strokeStyle = 'rgba(226, 232, 240, 0.9)'
    ctx.lineWidth = 2
    ctx.beginPath()
    ctx.ellipse(eyeX, eyeY, 13, 8, 0, 0, Math.PI * 2)
    ctx.stroke()
    ctx.fillStyle = '#60a5fa'
    ctx.beginPath()
    ctx.arc(eyeX, eyeY, 4, 0, Math.PI * 2)
    ctx.fill()
    label(ctx, '眼睛', eyeX, eyeY - 15, { align: 'center', size: 10, color: 'rgba(226, 232, 240, 0.75)' })

    let virtualY = objY
    for (let s = 0; s < 2; s++) {
      const side = s === 0 ? -1 : 1
      const px = xo + side * 62
      const dx = px - xo
      const dy = surface - objY
      const hyp = Math.max(1, Math.hypot(dx, dy))
      const sin1 = Math.min(0.98, Math.abs(dx) / hyp)
      const sin2 = clamp((n1 / n2) * sin1, 0, 0.995)
      const cos2 = Math.sqrt(1 - sin2 * sin2)
      const dirX = Math.sign(dx || 1) * sin2
      const dirY = travel * cos2

      ctx.strokeStyle = 'rgba(251, 191, 36, 0.75)'
      ctx.lineWidth = 1.6
      ctx.beginPath()
      ctx.moveTo(xo, objY)
      ctx.lineTo(px, surface)
      ctx.stroke()

      ctx.strokeStyle = 'rgba(74, 222, 128, 0.85)'
      ctx.beginPath()
      ctx.moveTo(px, surface)
      ctx.lineTo(px + dirX * 128, surface + dirY * 128)
      ctx.stroke()

      const tt = (xo - px) / (-dirX || 0.0001)
      virtualY = surface - dirY * tt

      ctx.setLineDash([4, 5])
      ctx.strokeStyle = 'rgba(167, 139, 250, 0.75)'
      ctx.beginPath()
      ctx.moveTo(px, surface)
      ctx.lineTo(xo, virtualY)
      ctx.stroke()
      ctx.setLineDash([])

      ctx.fillStyle = 'rgba(226, 232, 240, 0.75)'
      ctx.beginPath()
      ctx.arc(px, surface, 3, 0, Math.PI * 2)
      ctx.fill()
    }

    ctx.setLineDash([5, 5])
    ctx.strokeStyle = 'rgba(167, 139, 250, 0.85)'
    ctx.lineWidth = 1.5
    ctx.beginPath()
    ctx.arc(xo, clamp(virtualY, 40, bottom + 40), 9, 0, Math.PI * 2)
    ctx.stroke()
    ctx.setLineDash([])
    label(ctx, '虚像', xo - 16, clamp(virtualY, 40, bottom + 40) - 14, { size: 10, color: '#a78bfa' })

    // 深度标注
    ctx.strokeStyle = 'rgba(148, 163, 184, 0.6)'
    ctx.lineWidth = 1
    ctx.setLineDash([3, 4])
    ctx.beginPath()
    ctx.moveTo(xo - 40, surface)
    ctx.lineTo(xo - 40, objY)
    ctx.moveTo(xo - 46, objY)
    ctx.lineTo(xo - 34, objY)
    ctx.stroke()
    ctx.setLineDash([])
    label(ctx, `实际 ${d.depth.toFixed(1)} m`, xo - 48, (surface + objY) / 2, { align: 'right', size: 9, color: 'rgba(148, 163, 184, 0.85)' })

    const bob = Math.sin(t * 1.6) * 1.5
    label(ctx, down ? '从空气看水中的物体' : '从水中看空气中的物体', 18, 28, { size: 13 })
    label(ctx, `折射率 n = ${d.n.toFixed(2)}`, 18, 50, { size: 11, color: 'rgba(148, 163, 184, 0.85)' })
    label(ctx, down ? `视深 ${(d.depth / d.n).toFixed(2)} m` : `视高 ${(d.depth * d.n).toFixed(2)} m`, w - 18, 28 + bob, {
      align: 'right',
      size: 13,
      color: '#a78bfa',
    })
    label(ctx, `临界角 ${((Math.asin(clamp(1 / d.n, -1, 1)) * 180) / Math.PI).toFixed(1)}°`, w - 18, 50, {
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
          <Range label="水的折射率 n" value={n} display={n.toFixed(2)} min={1.05} max={2} step={0.01} onChange={setN} />
          <Range label="实际深度" value={depth} display={`${depth.toFixed(1)} m`} min={1} max={10} step={0.5} onChange={setDepth} />
          <Choice
            label="观察方向"
            value={view}
            onChange={setView}
            options={[
              { value: 'down', label: '空气→水' },
              { value: 'up', label: '水→空气' },
            ]}
          />
        </>
      }
      readouts={[
        { label: '实际深度', value: `${depth.toFixed(1)} m` },
        { label: lookingDown ? '视深' : '视高', value: `${apparent.toFixed(2)} m`, color: '#a78bfa' },
        { label: '视深/实际', value: `${(apparent / depth).toFixed(2)}` },
        { label: '全反射临界角', value: `${critical.toFixed(1)}°` },
      ]}
      note="光从水中射向空气时偏离法线，人眼沿着折射光线的反向延长线看过去，会觉得物体比实际位置浅。视深约为实际深度除以折射率，n 越大水显得越浅；反过来，鱼从水中看空气中的物体，会觉得物体比实际更高。"
    />
  )
}

/* 5. 全反射棱镜 */
export function TotalPrismDemo() {
  const [incidence, setIncidence] = useState(12)
  const [n, setN] = useState(1.5)
  const data = useRef({ incidence, n })
  useEffect(() => {
    data.current = { incidence, n }
  }, [incidence, n])

  const aRad = (incidence * Math.PI) / 180
  const rDeg = (Math.asin(clamp(Math.sin(aRad) / n, -1, 1)) * 180) / Math.PI
  const critical = (Math.asin(clamp(1 / n, -1, 1)) * 180) / Math.PI
  const insideAngle = 45 + rDeg
  const isTIR = insideAngle > critical
  const exitAngle = isTIR ? 90 : 90 - insideAngle

  const { wrapRef, canvasRef } = useCanvas(440, ({ ctx, w, h }) => {
    background(ctx, w, h)
    const d = data.current
    const px = Math.max(112, w * 0.33)
    const py = 62
    const L = 158
    const A = { x: px, y: py }
    const B = { x: px, y: py + L }
    const C = { x: px + L, y: py }
    const P1 = { x: px, y: py + L * 0.6 }
    const a = (d.incidence * Math.PI) / 180
    const d0 = { x: Math.cos(a), y: Math.sin(a) }
    const inside = refractRay(d0.x, d0.y, -1, 0, 1 / d.n) || { x: 1, y: 0 }
    const t2 = (px + py + L - P1.x - P1.y) / (inside.x + inside.y || 0.0001)
    const P2 = { x: P1.x + inside.x * Math.max(0, t2), y: P1.y + inside.y * Math.max(0, t2) }

    // 棱镜
    const grd = ctx.createLinearGradient(px, py, px + L, py + L)
    grd.addColorStop(0, 'rgba(56, 189, 248, 0.22)')
    grd.addColorStop(1, 'rgba(29, 78, 216, 0.12)')
    ctx.fillStyle = grd
    ctx.strokeStyle = 'rgba(125, 211, 252, 0.9)'
    ctx.lineWidth = 2.5
    ctx.beginPath()
    ctx.moveTo(A.x, A.y)
    ctx.lineTo(B.x, B.y)
    ctx.lineTo(C.x, C.y)
    ctx.closePath()
    ctx.fill()
    ctx.stroke()
    label(ctx, '全反射棱镜', px + L / 2, py + L + 22, { align: 'center', size: 11, color: 'rgba(148, 163, 184, 0.85)' })

    // 法线与临界角提示
    ctx.setLineDash([4, 5])
    ctx.strokeStyle = 'rgba(148, 163, 184, 0.5)'
    ctx.lineWidth = 1
    ctx.beginPath()
    ctx.moveTo(P1.x - 26, P1.y)
    ctx.lineTo(P1.x + 26, P1.y)
    ctx.stroke()
    ctx.beginPath()
    ctx.moveTo(P2.x, P2.y)
    ctx.lineTo(P2.x + 34 * Math.SQRT1_2, P2.y + 34 * Math.SQRT1_2)
    ctx.stroke()
    ctx.setLineDash([])

    // 入射光
    arrow(ctx, P1.x - d0.x * 132, P1.y - d0.y * 132, P1.x - 2, P1.y - d0.y * 2, 'rgba(253, 224, 71, 0.9)', 2)
    ctx.strokeStyle = 'rgba(251, 191, 36, 0.9)'
    ctx.lineWidth = 1.8
    ctx.beginPath()
    ctx.moveTo(P1.x, P1.y)
    ctx.lineTo(P2.x, P2.y)
    ctx.stroke()

    const dot = (inside.x * Math.SQRT1_2 + inside.y * Math.SQRT1_2)
    const dRef = { x: inside.x - 2 * dot * Math.SQRT1_2, y: inside.y - 2 * dot * Math.SQRT1_2 }

    if (isTIR) {
      ctx.strokeStyle = 'rgba(74, 222, 128, 0.95)'
      ctx.lineWidth = 2
      ctx.beginPath()
      ctx.moveTo(P2.x, P2.y)
      const t3 = (py - P2.y) / (dRef.y || -0.0001)
      const ex = P2.x + dRef.x * t3
      const ey = py
      ctx.lineTo(ex, ey)
      ctx.stroke()
      const out = refractRay(dRef.x, dRef.y, 0, 1, d.n) || dRef
      arrow(ctx, ex, ey, clamp(ex + out.x * 62, 16, w - 16), clamp(ey + out.y * 62, 14, h - 40), 'rgba(74, 222, 128, 0.95)', 2)
      label(ctx, '全反射后竖直出射', clamp(ex + 8, 16, w - 120), clamp(ey - 12, 20, h - 40), {
        size: 10,
        color: '#4ade80',
      })
    } else {
      const out = refractRay(inside.x, inside.y, -Math.SQRT1_2, -Math.SQRT1_2, d.n) || inside
      arrow(ctx, P2.x, P2.y, clamp(P2.x + out.x * 128, 16, w - 16), clamp(P2.y + out.y * 128, 14, h - 40), 'rgba(248, 113, 113, 0.95)', 2)
      label(ctx, '折射出射', clamp(P2.x + out.x * 132, 16, w - 90), clamp(P2.y + out.y * 132, 20, h - 44), {
        size: 10,
        color: '#f87171',
      })
    }

    label(ctx, `入射角 ${d.incidence}° · 折射率 ${d.n.toFixed(2)}`, 18, 28, { size: 13 })
    label(ctx, `临界角 C = ${((Math.asin(clamp(1 / d.n, -1, 1)) * 180) / Math.PI).toFixed(1)}°`, 18, 50, {
      size: 11,
      color: 'rgba(148, 163, 184, 0.85)',
    })
    label(ctx, isTIR ? '发生全反射' : '未发生全反射', w - 18, 30, {
      align: 'right',
      size: 15,
      color: isTIR ? '#4ade80' : '#f87171',
    })
    label(ctx, `内面入射角 ${(45 + ((Math.asin(clamp(Math.sin((d.incidence * Math.PI) / 180) / d.n, -1, 1)) * 180) / Math.PI)).toFixed(1)}°`, w - 18, 52, {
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
          <Range label="入射角" value={incidence} unit="°" min={0} max={30} step={1} onChange={setIncidence} />
          <Range label="棱镜折射率 n" value={n} display={n.toFixed(2)} min={1.2} max={1.6} step={0.01} onChange={setN} />
        </>
      }
      readouts={[
        { label: '临界角', value: `${critical.toFixed(1)}°`, color: '#fbbf24' },
        { label: '内面入射角', value: `${insideAngle.toFixed(1)}°` },
        { label: '是否全反射', value: isTIR ? '是' : '否', color: isTIR ? '#4ade80' : '#f87171' },
        { label: '偏折角', value: `${exitAngle.toFixed(1)}°` },
      ]}
      note="光从玻璃射向空气时，若入射角大于临界角 C（sinC = 1/n），折射光完全消失，全部光被反射回玻璃，这就是全反射。45° 直角棱镜让光在斜面上以约 45° 入射，玻璃的临界角约 42°，因此光束被干净地转折 90°，常用于潜望镜和双筒望远镜。"
    />
  )
}

/* 6. 透镜组合 */
export function LensComboDemo() {
  const [f1, setF1] = useState(10)
  const [f2, setF2] = useState(12)
  const [sep, setSep] = useState(24)
  const data = useRef({ f1, f2, sep })
  useEffect(() => {
    data.current = { f1, f2, sep }
  }, [f1, f2, sep])

  const u1 = 30
  const v1 = Math.abs(u1 - f1) < 0.001 ? Infinity : (f1 * u1) / (u1 - f1)
  const u2 = sep - v1
  const v2 = !Number.isFinite(u2) || Math.abs(u2 - f2) < 0.001 ? Infinity : (f2 * u2) / (u2 - f2)
  const m1 = Number.isFinite(v1) ? -v1 / u1 : Infinity
  const m2 = Number.isFinite(v2) && Math.abs(u2) > 0.001 ? -v2 / u2 : Infinity
  const totalM = m1 * m2
  const eqDen = 1 / f1 + 1 / f2 - sep / (f1 * f2)
  const eqF = Math.abs(eqDen) < 0.0001 ? Infinity : 1 / eqDen
  const kind = !Number.isFinite(v2) ? '不成像' : `${totalM > 0 ? '正立' : '倒立'}${v2 > 0 ? '实像' : '虚像'}`

  const { wrapRef, canvasRef } = useCanvas(430, ({ ctx, w, h }) => {
    background(ctx, w, h)
    const d = data.current
    const S = clamp((w - 200) / (u1 + d.sep + 25), 2.6, 4.4)
    const axis = h * 0.55
    const x1 = 86 + u1 * S
    const x2 = x1 + d.sep * S
    const objH = 30
    const xo = x1 - u1 * S
    const vv1 = Math.abs(u1 - d.f1) < 0.001 ? Infinity : (d.f1 * u1) / (u1 - d.f1)
    const uu2 = d.sep - vv1
    const vv2 = !Number.isFinite(uu2) || Math.abs(uu2 - d.f2) < 0.001 ? Infinity : (d.f2 * uu2) / (uu2 - d.f2)
    const mm1 = Number.isFinite(vv1) ? -vv1 / u1 : Infinity
    const mm2 = Number.isFinite(vv2) && Math.abs(uu2) > 0.001 ? -vv2 / uu2 : Infinity
    const mm = mm1 * mm2

    // 光轴
    ctx.setLineDash([5, 6])
    ctx.strokeStyle = 'rgba(148, 163, 184, 0.4)'
    ctx.lineWidth = 1
    ctx.beginPath()
    ctx.moveTo(20, axis)
    ctx.lineTo(w - 18, axis)
    ctx.stroke()
    ctx.setLineDash([])

    // 透镜
    const drawLens = (x, color, name, f) => {
      ctx.strokeStyle = color
      ctx.lineWidth = 4
      ctx.beginPath()
      ctx.moveTo(x, axis - 78)
      ctx.lineTo(x, axis + 78)
      ctx.stroke()
      ctx.fillStyle = color
      ctx.beginPath()
      ctx.moveTo(x, axis - 86)
      ctx.lineTo(x - 4, axis - 76)
      ctx.lineTo(x + 4, axis - 76)
      ctx.closePath()
      ctx.moveTo(x, axis + 86)
      ctx.lineTo(x - 4, axis + 76)
      ctx.lineTo(x + 4, axis + 76)
      ctx.closePath()
      ctx.fill()
      label(ctx, `${name} f=${f}cm`, x, axis - 90, { align: 'center', size: 10, color })
      ctx.fillStyle = 'rgba(226, 232, 240, 0.6)'
      ;[-f, f].forEach((off) => {
        const fx = x + off * S
        ctx.beginPath()
        ctx.arc(fx, axis, 2.4, 0, Math.PI * 2)
        ctx.fill()
      })
    }
    drawLens(x1, '#7dd3fc', 'L₁', d.f1)
    drawLens(x2, '#fbbf24', 'L₂', d.f2)

    // 物体
    arrow(ctx, xo, axis, xo, axis - objH, 'rgba(248, 113, 113, 0.95)', 2)
    label(ctx, '物体', xo, axis + 18, { align: 'center', size: 10, color: '#f87171' })
    label(ctx, `u₁=${u1}cm`, xo, axis + 34, { align: 'center', size: 9, color: 'rgba(148, 163, 184, 0.75)' })

    // 第一像
    if (Number.isFinite(vv1)) {
      const xi1 = vv1 > 0 ? x1 + vv1 * S : x1 + vv1 * S
      const h1 = clamp(mm1 * objH, -150, 150)
      ctx.setLineDash(vv1 > 0 ? [] : [5, 5])
      ctx.strokeStyle = 'rgba(56, 189, 248, 0.9)'
      ctx.lineWidth = 2
      ctx.beginPath()
      ctx.moveTo(xi1, axis)
      ctx.lineTo(xi1, axis - h1)
      ctx.stroke()
      ctx.setLineDash([])
      label(ctx, `像₁ ${vik(vv1)}`, xi1, axis + 20, { align: 'center', size: 9, color: '#38bdf8' })
    }

    // 光线（经过两透镜中心）
    const rayColor = 'rgba(251, 191, 36, 0.75)'
    const xi2 = Number.isFinite(vv2) ? x2 + vv2 * S : w - 30
    const h2 = clamp(mm * objH, -170, 170)
    const i1x = Number.isFinite(vv1) ? x1 + vv1 * S : x1
    const i1y = Number.isFinite(vv1) ? axis - clamp(mm1 * objH, -150, 150) : axis

    ctx.strokeStyle = rayColor
    ctx.lineWidth = 1.5
    ctx.beginPath()
    ctx.moveTo(xo, axis - objH)
    ctx.lineTo(x1, axis)
    ctx.lineTo(x2, axis)
    ctx.stroke()
    ctx.setLineDash([4, 5])
    ctx.beginPath()
    ctx.moveTo(x1, axis)
    ctx.lineTo(i1x, i1y)
    ctx.stroke()
    ctx.setLineDash([])

    if (Number.isFinite(vv2)) {
      const cx2 = clamp(xi2, 18, w - 18)
      ctx.setLineDash(vv2 > 0 ? [] : [5, 5])
      ctx.strokeStyle = vv2 > 0 ? 'rgba(74, 222, 128, 0.95)' : 'rgba(167, 139, 250, 0.9)'
      ctx.lineWidth = 2
      ctx.beginPath()
      ctx.moveTo(cx2, axis)
      ctx.lineTo(cx2, axis - h2)
      ctx.stroke()
      ctx.setLineDash([])
      label(ctx, `最终像 ${vik(vv2)}`, cx2, axis + 34, {
        align: 'center',
        size: 10,
        color: vv2 > 0 ? '#4ade80' : '#a78bfa',
      })
    }

    label(ctx, `f₁=${d.f1}cm · f₂=${d.f2}cm · 间距 d=${d.sep}cm`, 18, 28, { size: 12 })
    label(ctx, `等效焦距 ${vik(Number.isFinite(eqF) && eqF > 0 ? eqF : eqF)} cm`, 18, 50, {
      size: 11,
      color: 'rgba(148, 163, 184, 0.85)',
    })
    label(ctx, kind, w - 18, 30, { align: 'right', size: 14, color: totalM > 0 ? '#4ade80' : '#f87171' })
    label(ctx, `总放大率 ${vik(totalM)}×`, w - 18, 52, { align: 'right', size: 10, color: 'rgba(148, 163, 184, 0.8)' })
  })

  return (
    <DemoShell
      wrapRef={wrapRef}
      canvasRef={canvasRef}
      controls={
        <>
          <Range label="第一透镜焦距 f₁" value={f1} unit=" cm" min={6} max={20} step={1} onChange={setF1} />
          <Range label="第二透镜焦距 f₂" value={f2} unit=" cm" min={6} max={20} step={1} onChange={setF2} />
          <Range label="两透镜间距 d" value={sep} unit=" cm" min={5} max={40} step={1} onChange={setSep} />
        </>
      }
      readouts={[
        { label: '等效焦距', value: `${vik(eqF)} cm` },
        { label: '第一像距 v₁', value: `${vik(v1)} cm` },
        { label: '第二像距 v₂', value: `${vik(v2)} cm` },
        { label: '总放大率', value: `${vik(totalM)}×` },
        { label: '最终像', value: kind, color: '#4ade80' },
      ]}
      note="两个透镜依次成像：第一个透镜所成的像就是第二个透镜的物，物距按两透镜间距换算。组合的等效焦距满足 1/f = 1/f₁ + 1/f₂ − d/(f₁f₂)，总放大率等于各透镜放大率的乘积。改变间距会明显改变像距和像的虚实。"
    />
  )
}

function vik(v) {
  if (!Number.isFinite(v)) return '∞'
  if (Math.abs(v) > 999) return v.toExponential(1)
  return v.toFixed(1)
}

/* 7. 放大镜 */
export function MagnifierDemo() {
  const [f, setF] = useState(15)
  const [u, setU] = useState(6)
  const data = useRef({ f, u })
  useEffect(() => {
    data.current = { f, u }
  }, [f, u])

  const v = (f * u) / (f - u)
  const M = f / (f - u)
  const angular = 25 / f

  const { wrapRef, canvasRef } = useCanvas(430, ({ ctx, w, h }) => {
    background(ctx, w, h)
    const d = data.current
    const lensX = w * 0.56
    const axis = h * 0.56
    const S = 6.5
    const objH = 26
    const xo = lensX - d.u * S
    const vv = (d.f * d.u) / (d.f - d.u)
    const mm = d.f / (d.f - d.u)
    const imgH = clamp(objH * mm, 30, 132)
    const xi = lensX - clamp(Math.abs(vv) * S, 60, 205)

    ctx.setLineDash([5, 6])
    ctx.strokeStyle = 'rgba(148, 163, 184, 0.4)'
    ctx.lineWidth = 1
    ctx.beginPath()
    ctx.moveTo(24, axis)
    ctx.lineTo(w - 22, axis)
    ctx.stroke()
    ctx.setLineDash([])

    // 透镜
    ctx.fillStyle = 'rgba(125, 211, 252, 0.22)'
    ctx.strokeStyle = 'rgba(125, 211, 252, 0.95)'
    ctx.lineWidth = 2
    ctx.beginPath()
    ctx.ellipse(lensX, axis, 12, 82, 0, 0, Math.PI * 2)
    ctx.fill()
    ctx.stroke()
    label(ctx, `凸透镜 f=${d.f}cm`, lensX, axis - 94, { align: 'center', size: 11, color: '#7dd3fc' })

    // 焦点
    ;[-d.f, d.f].forEach((off) => {
      const fx = lensX + off * S
      ctx.fillStyle = 'rgba(251, 191, 36, 0.9)'
      ctx.beginPath()
      ctx.arc(fx, axis, 3, 0, Math.PI * 2)
      ctx.fill()
      label(ctx, off < 0 ? 'F' : "F'", fx, axis + 18, { align: 'center', size: 9, color: 'rgba(251, 191, 36, 0.85)' })
    })

    // 物体
    arrow(ctx, xo, axis, xo, axis - objH, 'rgba(248, 113, 113, 0.95)', 2)
    label(ctx, '物体', xo, axis + 20, { align: 'center', size: 10, color: '#f87171' })
    label(ctx, `u=${d.u}cm`, xo, axis + 36, { align: 'center', size: 9, color: 'rgba(148, 163, 184, 0.75)' })

    // 虚像
    ctx.setLineDash([5, 5])
    ctx.strokeStyle = 'rgba(167, 139, 250, 0.9)'
    ctx.lineWidth = 2
    ctx.beginPath()
    ctx.moveTo(xi, axis)
    ctx.lineTo(xi, axis - imgH)
    ctx.stroke()
    ctx.setLineDash([])
    ctx.fillStyle = 'rgba(167, 139, 250, 0.9)'
    ctx.beginPath()
    ctx.moveTo(xi, axis - imgH - 5)
    ctx.lineTo(xi - 5, axis - imgH + 4)
    ctx.lineTo(xi + 5, axis - imgH + 4)
    ctx.closePath()
    ctx.fill()
    label(ctx, `虚像 ${mm.toFixed(1)}×`, xi, axis + 20, { align: 'center', size: 10, color: '#a78bfa' })

    // 光线
    const tipY = axis - objH
    ctx.strokeStyle = 'rgba(251, 191, 36, 0.75)'
    ctx.lineWidth = 1.5
    ctx.beginPath()
    ctx.moveTo(xo, tipY)
    ctx.lineTo(lensX, axis)
    ctx.lineTo(w - 30, axis + ((w - 30 - lensX) / (lensX - xo)) * objH)
    ctx.stroke()
    ctx.beginPath()
    ctx.moveTo(xo, tipY)
    ctx.lineTo(lensX, tipY)
    const fx2 = Math.min(w - 34, lensX + d.f * S)
    const slope = (axis - tipY) / (fx2 - lensX)
    ctx.lineTo(w - 30, tipY + slope * (w - 30 - lensX))
    ctx.stroke()

    ctx.setLineDash([4, 5])
    ctx.strokeStyle = 'rgba(167, 139, 250, 0.55)'
    ctx.beginPath()
    ctx.moveTo(lensX, tipY)
    ctx.lineTo(xi, axis - imgH)
    ctx.moveTo(lensX, axis)
    ctx.lineTo(xi, axis - imgH)
    ctx.stroke()
    ctx.setLineDash([])

    label(ctx, `物距 ${d.u} cm · 焦距 ${d.f} cm`, 18, 28, { size: 12 })
    label(ctx, `像距 ${Math.abs(vv).toFixed(1)} cm（虚像）`, 18, 50, { size: 11, color: 'rgba(148, 163, 184, 0.85)' })
    label(ctx, '正立、放大的虚像', w - 18, 30, { align: 'right', size: 13, color: '#a78bfa' })
    label(ctx, `视角放大 ${(25 / d.f).toFixed(1)}×`, w - 18, 52, { align: 'right', size: 10, color: 'rgba(148, 163, 184, 0.8)' })
  })

  return (
    <DemoShell
      wrapRef={wrapRef}
      canvasRef={canvasRef}
      controls={
        <>
          <Range label="放大镜焦距 f" value={f} unit=" cm" min={10} max={25} step={1} onChange={setF} />
          <Range label="物距 u" value={u} unit=" cm" min={1} max={9} step={0.5} onChange={setU} />
        </>
      }
      readouts={[
        { label: '放大率 M', value: `${M.toFixed(2)}×`, color: '#a78bfa' },
        { label: '像距 |v|', value: `${Math.abs(v).toFixed(1)} cm` },
        { label: '像的性质', value: '正立放大虚像' },
        { label: '视角放大', value: `${angular.toFixed(2)}×` },
      ]}
      note="放大镜是焦距较短的凸透镜。把物体放在焦点以内，光线经透镜后仍然发散，反向延长才能相交，于是形成正立、放大的虚像。物体越靠近焦点，像距越大、放大率越高；放大倍数过大时视野会变小，边缘还会出现畸变。"
    />
  )
}

/* 8. 投影仪 */
export function ProjectorDemo() {
  const [f, setF] = useState(10)
  const [ratio, setRatio] = useState(1.3)
  const [screen, setScreen] = useState(60)
  const data = useRef({ f, ratio, screen })
  useEffect(() => {
    data.current = { f, ratio, screen }
  }, [f, ratio, screen])

  const u = ratio * f
  const v = (f * u) / (u - f)
  const m = v / u
  const clarity = clamp(100 - Math.abs(v - screen) * 5, 0, 100)
  const status = clarity >= 88 ? '清晰' : clarity >= 55 ? '略模糊' : '模糊'

  const { wrapRef, canvasRef } = useCanvas(430, ({ ctx, w, h }) => {
    background(ctx, w, h)
    const d = data.current
    const lensX = 136
    const axis = h * 0.56
    const S = 3.1
    const uu = d.ratio * d.f
    const vv = (d.f * uu) / (uu - d.f)
    const mm = vv / uu
    const objH = 22
    const xo = lensX - uu * S
    const imageX = lensX + vv * S
    const imageH = clamp(objH * mm, 22, 158)
    const screenX = clamp(lensX + d.screen * S, lensX + 70, w - 42)
    const clear = clamp(100 - Math.abs(vv - d.screen) * 5, 0, 100)

    // 光轴
    ctx.setLineDash([5, 6])
    ctx.strokeStyle = 'rgba(148, 163, 184, 0.35)'
    ctx.lineWidth = 1
    ctx.beginPath()
    ctx.moveTo(18, axis)
    ctx.lineTo(w - 18, axis)
    ctx.stroke()
    ctx.setLineDash([])

    // 光源与幻灯片
    ctx.fillStyle = 'rgba(251, 191, 36, 0.22)'
    ctx.strokeStyle = 'rgba(251, 191, 36, 0.85)'
    ctx.lineWidth = 1.5
    ctx.beginPath()
    ctx.roundRect(xo - 34, axis - objH - 12, 26, objH * 2 + 24, 5)
    ctx.fill()
    ctx.stroke()
    label(ctx, '光源', xo - 21, axis + objH + 30, { align: 'center', size: 9, color: '#fbbf24' })

    ctx.fillStyle = 'rgba(226, 232, 240, 0.9)'
    ctx.fillRect(xo - 2, axis - objH, 4, objH * 2)
    arrow(ctx, xo, axis, xo, axis - objH, 'rgba(248, 113, 113, 0.95)', 2)
    label(ctx, '幻灯片', xo, axis - objH - 10, { align: 'center', size: 9, color: '#f87171' })

    // 镜头
    ctx.fillStyle = 'rgba(125, 211, 252, 0.2)'
    ctx.strokeStyle = 'rgba(125, 211, 252, 0.95)'
    ctx.lineWidth = 2
    ctx.beginPath()
    ctx.ellipse(lensX, axis, 13, 76, 0, 0, Math.PI * 2)
    ctx.fill()
    ctx.stroke()
    label(ctx, `凸透镜 f=${d.f}cm`, lensX, axis - 88, { align: 'center', size: 10, color: '#7dd3fc' })
    ;[-d.f, d.f].forEach((off) => {
      ctx.fillStyle = 'rgba(251, 191, 36, 0.85)'
      ctx.beginPath()
      ctx.arc(lensX + off * S, axis, 2.5, 0, Math.PI * 2)
      ctx.fill()
    })

    // 屏幕
    ctx.fillStyle = 'rgba(241, 245, 249, 0.1)'
    ctx.strokeStyle = 'rgba(226, 232, 240, 0.65)'
    ctx.lineWidth = 2
    ctx.beginPath()
    ctx.roundRect(screenX, axis - 100, 12, 200, 3)
    ctx.fill()
    ctx.stroke()
    label(ctx, `屏幕 ${d.screen}cm`, screenX + 6, axis + 116, { align: 'center', size: 9, color: 'rgba(226, 232, 240, 0.8)' })

    // 光锥
    const topY = axis - imageH
    const blurb = (1 - clear / 100) * 26 + 2
    ctx.fillStyle = `rgba(251, 191, 36, ${0.08 + (clear / 100) * 0.22})`
    ctx.beginPath()
    ctx.moveTo(xo, axis - objH)
    ctx.lineTo(imageX, topY - blurb)
    ctx.lineTo(imageX, topY + blurb)
    ctx.lineTo(xo, axis + objH)
    ctx.closePath()
    ctx.fill()

    // 光线
    ctx.strokeStyle = 'rgba(251, 191, 36, 0.85)'
    ctx.lineWidth = 1.5
    ctx.beginPath()
    ctx.moveTo(xo, axis - objH)
    ctx.lineTo(lensX, axis)
    ctx.lineTo(imageX, axis + imageH)
    ctx.moveTo(xo, axis + objH)
    ctx.lineTo(lensX, axis)
    ctx.lineTo(imageX, axis - imageH)
    ctx.stroke()

    // 屏幕上的像
    const onScreen = clear > 55
    ctx.fillStyle = onScreen ? 'rgba(248, 250, 252, 0.85)' : 'rgba(248, 250, 252, 0.22)'
    const patchH = Math.min(170, imageH * (onScreen ? 1 : 0.75))
    ctx.fillRect(screenX - 4, axis - imageH + 8, 20, patchH)
    label(ctx, onScreen ? '明亮清晰的像' : '模糊的光斑', screenX + 6, axis - imageH - 12, {
      align: 'center',
      size: 9,
      color: onScreen ? '#4ade80' : '#f87171',
    })

    label(ctx, `物距 u=${(d.ratio * d.f).toFixed(1)}cm = ${d.ratio.toFixed(1)}f`, 18, 28, { size: 12 })
    label(ctx, `像距 v=${vv.toFixed(1)}cm · 放大 ${mm.toFixed(1)}×`, 18, 50, {
      size: 11,
      color: 'rgba(148, 163, 184, 0.85)',
    })
    label(ctx, `屏幕清晰度 ${clear.toFixed(0)}%`, w - 18, 30, {
      align: 'right',
      size: 13,
      color: clear >= 88 ? '#4ade80' : clear >= 55 ? '#fbbf24' : '#f87171',
    })
    label(ctx, '物在 f 与 2f 之间 → 倒立放大实像', w - 18, 52, {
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
          <Range label="镜头焦距 f" value={f} unit=" cm" min={8} max={16} step={1} onChange={setF} />
          <Range label="物距 (×f)" value={ratio} display={`${ratio.toFixed(2)} f = ${(ratio * f).toFixed(1)} cm`} min={1.1} max={1.9} step={0.01} onChange={setRatio} />
          <Range label="屏幕距离" value={screen} unit=" cm" min={30} max={110} step={1} onChange={setScreen} />
        </>
      }
      readouts={[
        { label: '物距 u', value: `${u.toFixed(1)} cm` },
        { label: '像距 v', value: `${v.toFixed(1)} cm` },
        { label: '放大倍数', value: `${m.toFixed(1)}×` },
        { label: '清晰度', value: `${clarity.toFixed(0)}%`, color: clarity >= 88 ? '#4ade80' : '#fbbf24' },
        { label: '成像状态', value: status },
      ]}
      note="投影仪把幻灯片放在凸透镜焦点与二倍焦距之间，屏幕上得到倒立、放大的实像，所以幻灯片要倒着插。像距由 1/u + 1/v = 1/f 决定，移动镜头改变物距就能调焦；屏幕离镜头越远，像越大，但亮度会变暗。"
    />
  )
}

/* 9. 潜望镜 */
export function PeriscopeDemo() {
  const [tube, setTube] = useState(80)
  const [tilt, setTilt] = useState(0)
  const [mirrorW, setMirrorW] = useState(24)
  const data = useRef({ tube, tilt, mirrorW })
  useEffect(() => {
    data.current = { tube, tilt, mirrorW }
  }, [tube, tilt, mirrorW])

  const fov = (2 * Math.atan(mirrorW / 2 / tube) * 180) / Math.PI
  const exitAngle = 2 * tilt

  const { wrapRef, canvasRef } = useCanvas(440, ({ ctx, w, h }) => {
    background(ctx, w, h)
    const d = data.current
    const cx = w * 0.45
    const half = 25
    const top = 62
    const tubePx = 120 + d.tube * 1.8
    const bottom = Math.min(h - 50, top + tubePx)
    const phi = (d.tilt * Math.PI) / 180

    // 镜筒
    ctx.fillStyle = 'rgba(56, 189, 248, 0.08)'
    ctx.strokeStyle = 'rgba(148, 163, 184, 0.7)'
    ctx.lineWidth = 2.5
    ctx.beginPath()
    ctx.moveTo(cx - half, top)
    ctx.lineTo(cx - half, bottom)
    ctx.lineTo(cx + half, bottom)
    ctx.lineTo(cx + half, top)
    ctx.stroke()
    ctx.fillRect(cx - half, top, half * 2, bottom - top)

    // 上下开口
    ctx.fillStyle = 'rgba(11, 18, 32, 0.95)'
    ctx.fillRect(cx - half - 2, top - 2, 18, 4)
    ctx.fillRect(cx + half - 16, bottom - 2, 18, 4)

    const TM = { x: cx, y: top + 27 }
    const BM = { x: cx, y: bottom - 27 }
    const drawMirror = (mx, my, ang, color) => {
      ctx.strokeStyle = color
      ctx.lineWidth = 5
      ctx.beginPath()
      ctx.moveTo(mx - Math.cos(ang) * half * 1.2, my - Math.sin(ang) * half * 1.2)
      ctx.lineTo(mx + Math.cos(ang) * half * 1.2, my + Math.sin(ang) * half * 1.2)
      ctx.stroke()
    }
    drawMirror(TM.x, TM.y, Math.PI / 4, 'rgba(226, 232, 240, 0.95)')
    const bottomAng = Math.PI / 4 + phi
    drawMirror(BM.x, BM.y, bottomAng, 'rgba(251, 191, 36, 0.95)')

    // 入射光
    arrow(ctx, 16, TM.y, TM.x - 4, TM.y, 'rgba(253, 224, 71, 0.9)', 2)
    label(ctx, '来自物体的光', 18, TM.y - 10, { size: 9, color: '#fde68a' })
    ctx.strokeStyle = 'rgba(253, 224, 71, 0.9)'
    ctx.lineWidth = 2
    ctx.beginPath()
    ctx.moveTo(TM.x, TM.y)
    ctx.lineTo(BM.x, BM.y)
    ctx.stroke()

    // 出射光
    const dirX = Math.sin(2 * bottomAng)
    const dirY = -Math.cos(2 * bottomAng)
    const ex = Math.min(w - 30, BM.x + 170)
    const ey = clamp(BM.y + (dirY / (dirX || 0.0001)) * (ex - BM.x), 20, h - 30)
    arrow(ctx, BM.x, BM.y, ex, ey, 'rgba(74, 222, 128, 0.95)', 2)
    label(ctx, `出射偏角 ${(2 * d.tilt).toFixed(0)}°`, clamp(ex - 20, 20, w - 100), clamp(ey - 12, 18, h - 30), {
      size: 10,
      color: '#4ade80',
    })

    // 观察者
    const eyeX = Math.min(w - 34, ex + 22)
    const eyeY = clamp(BM.y + (dirY / (dirX || 0.0001)) * (eyeX - BM.x), 20, h - 30)
    ctx.strokeStyle = 'rgba(226, 232, 240, 0.9)'
    ctx.lineWidth = 2
    ctx.beginPath()
    ctx.ellipse(eyeX, eyeY, 11, 7, 0, 0, Math.PI * 2)
    ctx.stroke()
    ctx.fillStyle = '#60a5fa'
    ctx.beginPath()
    ctx.arc(eyeX, eyeY, 3.5, 0, Math.PI * 2)
    ctx.fill()

    // 物体
    ctx.fillStyle = 'rgba(74, 222, 128, 0.8)'
    ctx.beginPath()
    ctx.arc(14, TM.y - 34, 9, 0, Math.PI * 2)
    ctx.fill()
    ctx.strokeStyle = '#a16207'
    ctx.lineWidth = 3
    ctx.beginPath()
    ctx.moveTo(14, TM.y - 25)
    ctx.lineTo(14, TM.y - 4)
    ctx.stroke()

    // 视场示意
    const halfFov = (fov * Math.PI) / 360
    ctx.setLineDash([4, 5])
    ctx.strokeStyle = 'rgba(56, 189, 248, 0.5)'
    ctx.lineWidth = 1
    ctx.beginPath()
    ctx.moveTo(TM.x, TM.y)
    ctx.lineTo(TM.x - Math.cos(halfFov) * 110, TM.y - Math.sin(halfFov) * 110)
    ctx.moveTo(TM.x, TM.y)
    ctx.lineTo(TM.x - Math.cos(halfFov) * 110, TM.y + Math.sin(halfFov) * 110)
    ctx.stroke()
    ctx.setLineDash([])
    label(ctx, `视场 ${fov.toFixed(0)}°`, TM.x - 54, TM.y - 64, { size: 9, color: '#38bdf8' })

    label(ctx, `镜筒长度 ${d.tube} cm`, 18, 28, { size: 12 })
    label(ctx, `镜面夹角变化 ${d.tilt}° · 出射偏移 ${exitAngle}°`, 18, 50, {
      size: 11,
      color: 'rgba(148, 163, 184, 0.85)',
    })
    label(ctx, '正立虚像', w - 18, 30, { align: 'right', size: 13, color: '#4ade80' })
    label(ctx, `光程约 ${(2 * d.tube).toFixed(0)} cm`, w - 18, 52, { align: 'right', size: 10, color: 'rgba(148, 163, 184, 0.8)' })
  })

  return (
    <DemoShell
      wrapRef={wrapRef}
      canvasRef={canvasRef}
      controls={
        <>
          <Range label="镜筒长度" value={tube} unit=" cm" min={40} max={120} step={5} onChange={setTube} />
          <Range label="两镜夹角偏差" value={tilt} unit="°" min={0} max={20} step={1} onChange={setTilt} />
          <Range label="镜面宽度" value={mirrorW} unit=" cm" min={10} max={40} step={2} onChange={setMirrorW} />
        </>
      }
      readouts={[
        { label: '潜望深度', value: `${tube} cm` },
        { label: '出射偏角', value: `${exitAngle}°`, color: '#4ade80' },
        { label: '视场角', value: `${fov.toFixed(1)}°` },
        { label: '光程', value: `${2 * tube} cm` },
        { label: '成像性质', value: '正立等大虚像' },
      ]}
      note="潜望镜用两块互相平行的平面镜，让光两次反射：水平入射的光被上镜折向下方，再被下镜折回水平方向，眼睛就能看到被遮挡的物体。平面镜成的是正立、等大的虚像。镜筒越长、镜面越窄，视场角越小；两块镜面不平行时，出射光会偏转。"
    />
  )
}

/* 10. 万花筒 */
export function KaleidoscopeDemo() {
  const [angle, setAngle] = useState(45)
  const [pieces, setPieces] = useState(7)
  const data = useRef({ angle, pieces })
  useEffect(() => {
    data.current = { angle, pieces }
  }, [angle, pieces])

  const raw = 360 / angle
  const imageCount = Math.abs(raw - Math.round(raw)) < 0.001 ? Math.round(raw) - 1 : Math.floor(raw)
  const sectors = Math.max(2, Math.floor(raw))

  const { wrapRef, canvasRef } = useCanvas(440, ({ ctx, w, h, t }) => {
    background(ctx, w, h)
    const d = data.current
    const cx = w * 0.5
    const cy = h * 0.53
    const R = Math.min(158, h * 0.38)
    const theta = (d.angle * Math.PI) / 180
    const count = Math.max(2, Math.floor(360 / d.angle))
    const palette = ['#f87171', '#fbbf24', '#4ade80', '#38bdf8', '#a78bfa', '#f472b6']

    const base = ctx.createRadialGradient(cx, cy, 12, cx, cy, R)
    base.addColorStop(0, 'rgba(15, 23, 42, 0.98)')
    base.addColorStop(1, 'rgba(2, 6, 23, 1)')
    ctx.fillStyle = base
    ctx.beginPath()
    ctx.arc(cx, cy, R, 0, Math.PI * 2)
    ctx.fill()
    ctx.strokeStyle = 'rgba(148, 163, 184, 0.5)'
    ctx.lineWidth = 2
    ctx.stroke()

    ctx.save()
    ctx.beginPath()
    ctx.arc(cx, cy, R - 4, 0, Math.PI * 2)
    ctx.clip()

    const spin = t * 0.12
    for (let s = 0; s < count; s++) {
      ctx.save()
      ctx.translate(cx, cy)
      ctx.rotate(spin + s * theta)
      ctx.beginPath()
      ctx.moveTo(0, 0)
      ctx.arc(0, 0, R, 0, theta)
      ctx.closePath()
      ctx.clip()

      const n = Math.max(2, Math.ceil(d.pieces / 2))
      for (let j = 0; j < n; j++) {
        const frac = (j * 0.6180339887) % 1
        const a = 0.09 + frac * (theta - 0.18)
        const rr = 22 + (((j * 37 + 13) % 100) / 100) * (R - 54)
        const size = 4 + (j % 4) * 2.1

        ctx.save()
        ctx.rotate(a)
        ctx.translate(rr, 0)
        ctx.rotate(t * 0.5 + a)
        ctx.fillStyle = palette[(j + s) % palette.length]
        ctx.globalAlpha = 0.88
        ctx.beginPath()
        ctx.moveTo(0, -size)
        ctx.lineTo(size, 0)
        ctx.lineTo(0, size)
        ctx.lineTo(-size * 0.72, 0)
        ctx.closePath()
        ctx.fill()
        ctx.restore()

        ctx.save()
        ctx.rotate(theta - a)
        ctx.translate(rr, 0)
        ctx.rotate(-t * 0.4 - (theta - a))
        ctx.fillStyle = palette[(j + s + 2) % palette.length]
        ctx.globalAlpha = 0.7
        ctx.beginPath()
        ctx.arc(0, 0, size * 0.72, 0, Math.PI * 2)
        ctx.fill()
        ctx.restore()
      }
      ctx.restore()
    }
    ctx.restore()

    // 两面镜子
    const mirror = (ang, color) => {
      ctx.strokeStyle = color
      ctx.lineWidth = 2.5
      ctx.beginPath()
      ctx.moveTo(cx, cy)
      ctx.lineTo(cx + Math.cos(ang) * (R - 6), cy + Math.sin(ang) * (R - 6))
      ctx.stroke()
    }
    mirror(spin, 'rgba(251, 191, 36, 0.95)')
    mirror(spin + theta, 'rgba(251, 191, 36, 0.95)')

    // 夹角弧
    ctx.strokeStyle = 'rgba(251, 191, 36, 0.65)'
    ctx.lineWidth = 1.5
    ctx.beginPath()
    ctx.arc(cx, cy, 34, spin, spin + theta)
    ctx.stroke()
    label(ctx, `${d.angle}°`, cx + Math.cos(spin + theta / 2) * 48, cy + Math.sin(spin + theta / 2) * 48 + 4, {
      align: 'center',
      size: 10,
      color: '#fbbf24',
    })
    ctx.fillStyle = 'rgba(226, 232, 240, 0.9)'
    ctx.beginPath()
    ctx.arc(cx, cy, 3.5, 0, Math.PI * 2)
    ctx.fill()

    label(ctx, `两镜夹角 ${d.angle}° · 碎片 ${d.pieces} 片`, 18, 28, { size: 12 })
    label(ctx, `像的个数 ${Math.abs(360 / d.angle - Math.round(360 / d.angle)) < 0.001 ? Math.round(360 / d.angle) - 1 : Math.floor(360 / d.angle)}`, 18, 50, {
      size: 11,
      color: 'rgba(148, 163, 184, 0.85)',
    })
    label(ctx, `对称楔形 ${count} 个`, w - 18, 30, { align: 'right', size: 12, color: '#fbbf24' })
    label(ctx, '多重反射形成对称图案', w - 18, 52, { align: 'right', size: 10, color: 'rgba(148, 163, 184, 0.8)' })
  })

  return (
    <DemoShell
      wrapRef={wrapRef}
      canvasRef={canvasRef}
      controls={
        <>
          <Range label="两镜面夹角" value={angle} unit="°" min={20} max={90} step={1} onChange={setAngle} />
          <Range label="彩色碎片数量" value={pieces} unit=" 片" min={3} max={14} step={1} onChange={setPieces} />
        </>
      }
      readouts={[
        { label: '镜面夹角', value: `${angle}°` },
        { label: '像的个数', value: `${imageCount} 个`, color: '#fbbf24' },
        { label: '对称楔形数', value: `${sectors} 个` },
        { label: '碎片数量', value: `${pieces} 片` },
        { label: '图案周期', value: `${(360 / angle).toFixed(1)}°` },
      ]}
      note="两块平面镜成一定夹角时，物体会在镜中被多次反射，形成一圈对称的像。若 360° 能被夹角整除，像的个数约为 360°/θ − 1；夹角越小，像越多、图案越密。万花筒把彩色碎片放在两块（或三块）镜片之间，转动时碎片位置改变，图案也不断变化。"
    />
  )
}