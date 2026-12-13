import { useEffect, useRef, useState } from 'react'
import { background, label, arrow, DemoShell, Range, Choice, clamp } from './shared.jsx'
import { useCanvas } from './shared.jsx'

/* 1. 光的反射 */
export function ReflectionDemo() {
  const [angle, setAngle] = useState(40)
  const [rough, setRough] = useState(false)

  const rad = (angle * Math.PI) / 180

  const { wrapRef, canvasRef } = useCanvas(430, ({ ctx, w, h, t }) => {
    background(ctx, w, h)
    const mx = w / 2
    const my = h * 0.62
    const len = 170

    // 镜面
    ctx.strokeStyle = rough ? 'rgba(148, 163, 184, 0.7)' : 'rgba(125, 211, 252, 0.9)'
    ctx.lineWidth = rough ? 6 : 4
    ctx.beginPath()
    if (rough) {
      for (let x = mx - len; x <= mx + len; x += 8) {
        ctx.moveTo(x, my)
        ctx.lineTo(x + 4, my + (Math.random() - 0.5) * 4)
      }
    } else {
      ctx.moveTo(mx - len, my)
      ctx.lineTo(mx + len, my)
    }
    ctx.stroke()
    ctx.fillStyle = 'rgba(51, 65, 85, 0.7)'
    ctx.fillRect(mx - len, my + 3, len * 2, 9)

    // 法线
    ctx.setLineDash([5, 6])
    ctx.strokeStyle = 'rgba(148, 163, 184, 0.55)'
    ctx.lineWidth = 1.5
    ctx.beginPath()
    ctx.moveTo(mx, my - 190)
    ctx.lineTo(mx, my + 40)
    ctx.stroke()
    ctx.setLineDash([])
    label(ctx, '法线', mx + 8, my - 178, { size: 11, color: 'rgba(148, 163, 184, 0.8)' })

    const inLen = 190
    const ix = mx - Math.sin(rad) * inLen
    const iy = my - Math.cos(rad) * inLen
    arrow(ctx, ix, iy, mx, my, 'rgba(251, 191, 36, 0.95)', 2.5)
    label(ctx, '入射光线', ix - 4, iy - 8, { size: 11, color: '#fbbf24', align: 'right' })

    if (rough) {
      for (let i = 0; i < 11; i++) {
        const a = (-70 + i * 14) * (Math.PI / 180)
        const ex = mx + Math.sin(a) * inLen * 0.78
        const ey = my - Math.cos(a) * inLen * 0.78
        ctx.strokeStyle = `rgba(56, 189, 248, ${0.18 + (i % 3) * 0.14})`
        ctx.lineWidth = 1.6
        ctx.beginPath()
        ctx.moveTo(mx, my)
        ctx.lineTo(ex, ey)
        ctx.stroke()
      }
      label(ctx, '漫反射：光线射向各个方向', mx, my + 52, {
        align: 'center',
        size: 12,
        color: 'rgba(125, 211, 252, 0.9)',
      })
    } else {
      const rx = mx + Math.sin(rad) * inLen
      const ry = my - Math.cos(rad) * inLen
      arrow(ctx, mx, my, rx, ry, 'rgba(56, 189, 248, 0.95)', 2.5)
      label(ctx, '反射光线', rx + 4, ry - 8, { size: 11, color: '#38bdf8' })
      // 角度弧
      ctx.strokeStyle = 'rgba(251, 191, 36, 0.55)'
      ctx.lineWidth = 1.5
      ctx.beginPath()
      ctx.arc(mx, my, 58, -Math.PI / 2 - rad, -Math.PI / 2)
      ctx.stroke()
      ctx.strokeStyle = 'rgba(56, 189, 248, 0.55)'
      ctx.beginPath()
      ctx.arc(mx, my, 58, -Math.PI / 2, -Math.PI / 2 + rad)
      ctx.stroke()
      label(ctx, `${angle}°`, mx - 34, my - 68, { size: 11, color: '#fbbf24' })
      label(ctx, `${angle}°`, mx + 34, my - 68, { size: 11, color: '#38bdf8', align: 'right' })
    }

    // 动态光点
    if (!rough) {
      const k = (t * 0.35) % 1
      const px = mx - Math.sin(rad) * inLen * (1 - k)
      const py = my - Math.cos(rad) * inLen * (1 - k)
      ctx.beginPath()
      ctx.arc(px, py, 3, 0, Math.PI * 2)
      ctx.fillStyle = 'rgba(253, 224, 71, 0.9)'
      ctx.fill()
    }

    label(ctx, rough ? '粗糙表面' : '平面镜', 20, 30, { size: 13 })
    label(ctx, `入射角 ${angle}° · 反射角 ${angle}°`, w - 18, 30, {
      align: 'right',
      size: 12,
      color: '#38bdf8',
    })
  })

  return (
    <DemoShell
      wrapRef={wrapRef}
      canvasRef={canvasRef}
      controls={
        <>
          <Range label="入射角" value={angle} unit="°" min={0} max={80} step={1} onChange={setAngle} />
          <Choice
            label="表面类型"
            value={rough ? 'rough' : 'mirror'}
            options={[
              { value: 'mirror', label: '平面镜' },
              { value: 'rough', label: '粗糙表面' },
            ]}
            onChange={(v) => setRough(v === 'rough')}
          />
          <div className="control control-actions">
            <button className="btn ghost small" onClick={() => { setAngle(40); setRough(false) }}>
              重置
            </button>
          </div>
        </>
      }
      readouts={[
        { label: '入射角', value: `${angle}°` },
        { label: '反射角', value: `${angle}°`, color: '#38bdf8' },
        { label: '反射定律', value: '反射角 = 入射角' },
        { label: '表面', value: rough ? '漫反射' : '镜面反射' },
      ]}
      note="反射光线、入射光线和法线在同一平面内，反射光线与入射光线分居法线两侧，反射角等于入射角。粗糙表面发生漫反射，所以我们能从各个方向看到物体。"
    />
  )
}

/* 2. 光的折射 */
const MEDIA = {
  air: { label: '空气', n: 1.0, color: 'rgba(226, 232, 240, 0.95)' },
  water: { label: '水', n: 1.33, color: 'rgba(56, 189, 248, 0.95)' },
  glass: { label: '玻璃', n: 1.5, color: 'rgba(125, 211, 252, 0.95)' },
  diamond: { label: '钻石', n: 2.42, color: 'rgba(192, 132, 252, 0.95)' },
}

export function RefractionDemo() {
  const [incident, setIncident] = useState(40)
  const [from, setFrom] = useState('air')
  const [to, setTo] = useState('water')

  const n1 = MEDIA[from].n
  const n2 = MEDIA[to].n
  const sin2 = (n1 / n2) * Math.sin((incident * Math.PI) / 180)
  const tir = sin2 > 1
  const refracted = tir ? null : (Math.asin(sin2) * 180) / Math.PI

  const { wrapRef, canvasRef } = useCanvas(450, ({ ctx, w, h, t }) => {
    background(ctx, w, h)
    const boundary = h / 2
    const cx = w / 2

    // 两种介质
    ctx.fillStyle = 'rgba(148, 163, 184, 0.05)'
    ctx.fillRect(0, 0, w, boundary)
    ctx.fillStyle = from === 'water' || from === 'glass' ? 'rgba(56, 189, 248, 0.1)' : 'rgba(148, 163, 184, 0.04)'
    ctx.fillRect(0, 0, w, boundary)
    ctx.fillStyle = to === 'water' || to === 'glass' ? 'rgba(56, 189, 248, 0.14)' : 'rgba(148, 163, 184, 0.06)'
    ctx.fillRect(0, boundary, w, h - boundary)

    ctx.strokeStyle = 'rgba(203, 213, 225, 0.6)'
    ctx.lineWidth = 2
    ctx.beginPath()
    ctx.moveTo(30, boundary)
    ctx.lineTo(w - 30, boundary)
    ctx.stroke()

    // 法线
    ctx.setLineDash([5, 6])
    ctx.strokeStyle = 'rgba(148, 163, 184, 0.55)'
    ctx.lineWidth = 1.5
    ctx.beginPath()
    ctx.moveTo(cx, 40)
    ctx.lineTo(cx, h - 40)
    ctx.stroke()
    ctx.setLineDash([])

    const pi = (incident * Math.PI) / 180
    const len = 170
    const ix = cx - Math.sin(pi) * len
    const iy = boundary - Math.cos(pi) * len
    arrow(ctx, ix, iy, cx, boundary, 'rgba(251, 191, 36, 0.95)', 2.5)

    ctx.strokeStyle = 'rgba(251, 191, 36, 0.4)'
    ctx.lineWidth = 1.2
    ctx.beginPath()
    ctx.arc(cx, boundary, 54, -Math.PI / 2 - pi, -Math.PI / 2)
    ctx.stroke()
    label(ctx, `${incident}°`, cx - 40, boundary - 60, { size: 10, color: '#fbbf24' })

    const s2 = (n1 / n2) * Math.sin(pi)
    const isTir = s2 > 1
    if (!isTir) {
      const pr = Math.asin(s2)
      const rx = cx + Math.sin(pr) * len
      const ry = boundary + Math.cos(pr) * len
      arrow(ctx, cx, boundary, rx, ry, 'rgba(56, 189, 248, 0.95)', 2.5)
      ctx.strokeStyle = 'rgba(56, 189, 248, 0.4)'
      ctx.beginPath()
      ctx.arc(cx, boundary, 54, Math.PI / 2, Math.PI / 2 - pr, true)
      ctx.stroke()
      label(ctx, `${((pr * 180) / Math.PI).toFixed(1)}°`, cx + 40, boundary + 64, {
        size: 10,
        color: '#38bdf8',
      })
    } else {
      const rx = cx + Math.sin(pi) * len
      const ry = boundary - Math.cos(pi) * len
      arrow(ctx, cx, boundary, rx, ry, 'rgba(192, 132, 252, 0.95)', 2.5)
      label(ctx, '发生全反射', cx + 70, boundary - 70, {
        size: 12,
        color: '#c084fc',
      })
    }

    // 反射光（部分反射）
    if (!isTir) {
      const rr = Math.asin(Math.sin(pi))
      const rx2 = cx + Math.sin(rr) * len * 0.8
      const ry2 = boundary - Math.cos(rr) * len * 0.8
      ctx.strokeStyle = 'rgba(148, 163, 184, 0.35)'
      ctx.lineWidth = 1.5
      ctx.setLineDash([4, 5])
      ctx.beginPath()
      ctx.moveTo(cx, boundary)
      ctx.lineTo(rx2, ry2)
      ctx.stroke()
      ctx.setLineDash([])
    }

    if (t > 0) {
      const k = (t * 0.4) % 1
      const px = ix + (cx - ix) * k
      const py = iy + (boundary - iy) * k
      ctx.beginPath()
      ctx.arc(px, py, 3, 0, Math.PI * 2)
      ctx.fillStyle = 'rgba(253, 224, 71, 0.9)'
      ctx.fill()
    }

    label(ctx, `${MEDIA[from].label}  n₁ = ${n1}`, 20, 30, { size: 12, color: MEDIA[from].color })
    label(ctx, `${MEDIA[to].label}  n₂ = ${n2}`, 20, h - 22, { size: 12, color: MEDIA[to].color })
    label(ctx, isTir ? '全反射' : `折射角 ${refracted.toFixed(1)}°`, w - 18, 30, {
      align: 'right',
      size: 13,
      color: isTir ? '#c084fc' : '#38bdf8',
    })
  })

  return (
    <DemoShell
      wrapRef={wrapRef}
      canvasRef={canvasRef}
      controls={
        <>
          <Choice
            label="入射介质"
            value={from}
            options={Object.entries(MEDIA).map(([id, v]) => ({ value: id, label: v.label }))}
            onChange={setFrom}
          />
          <Choice
            label="折射介质"
            value={to}
            options={Object.entries(MEDIA).map(([id, v]) => ({ value: id, label: v.label }))}
            onChange={setTo}
          />
          <Range label="入射角" value={incident} unit="°" min={0} max={85} step={1} onChange={setIncident} />
          <div className="control control-actions">
            <button className="btn ghost small" onClick={() => { setFrom('air'); setTo('water'); setIncident(40) }}>
              重置
            </button>
          </div>
        </>
      }
      readouts={[
        { label: '入射角', value: `${incident}°` },
        { label: '折射角', value: tir ? '不存在' : `${refracted.toFixed(1)}°`, color: '#38bdf8' },
        { label: '折射率比 n₂/n₁', value: (n2 / n1).toFixed(2) },
        { label: '现象', value: tir ? '全反射' : n2 > n1 ? '靠近法线' : n2 < n1 ? '远离法线' : '不偏折' },
      ]}
      note="光从光疏介质射入光密介质时，折射角小于入射角，光线向法线偏折；反之远离法线。当入射角大于临界角时，光不再折射，全部反射回原介质，这就是全反射。"
    />
  )
}

/* 3. 平面镜成像 */
export function PlaneMirrorDemo() {
  const [distance, setDistance] = useState(4)
  const [height, setHeight] = useState(3)
  const [showImage, setShowImage] = useState(true)

  const { wrapRef, canvasRef } = useCanvas(430, ({ ctx, w, h }) => {
    background(ctx, w, h)
    const mirrorX = w * 0.58
    const groundY = h - 64
    const scale = Math.min(30, w / 20)
    const ox = mirrorX - distance * scale
    const topY = groundY - height * scale

    // 镜面
    ctx.fillStyle = 'rgba(203, 213, 225, 0.9)'
    ctx.fillRect(mirrorX, 50, 5, groundY - 50)
    ctx.fillStyle = 'rgba(51, 65, 85, 0.9)'
    ctx.fillRect(mirrorX - 6, groundY, 18, 10)
    ctx.strokeStyle = 'rgba(125, 211, 252, 0.25)'
    for (let i = 0; i < 8; i++) {
      ctx.beginPath()
      ctx.moveTo(mirrorX + 5, 60 + i * 34)
      ctx.lineTo(mirrorX + 22, 78 + i * 34)
      ctx.stroke()
    }

    const drawPerson = (x, baseTop, color, flip = false) => {
      ctx.save()
      ctx.translate(x, 0)
      if (flip) ctx.scale(-1, 1)
      ctx.strokeStyle = color
      ctx.fillStyle = color
      ctx.lineWidth = 3
      ctx.beginPath()
      ctx.arc(0, baseTop, 11, 0, Math.PI * 2)
      ctx.fill()
      ctx.beginPath()
      ctx.moveTo(0, baseTop + 11)
      ctx.lineTo(0, baseTop + 44)
      ctx.moveTo(0, baseTop + 20)
      ctx.lineTo(-14, baseTop + 34)
      ctx.moveTo(0, baseTop + 20)
      ctx.lineTo(14, baseTop + 34)
      ctx.moveTo(0, baseTop + 44)
      ctx.lineTo(-12, groundY)
      ctx.moveTo(0, baseTop + 44)
      ctx.lineTo(12, groundY)
      ctx.stroke()
      ctx.restore()
    }

    drawPerson(ox, topY, 'rgba(251, 191, 36, 0.95)')

    if (showImage) {
      const ix = mirrorX + distance * scale
      ctx.save()
      ctx.globalAlpha = 0.55
      drawPerson(ix, topY, 'rgba(56, 189, 248, 0.9)', true)
      ctx.restore()

      ctx.setLineDash([4, 5])
      ctx.strokeStyle = 'rgba(148, 163, 184, 0.55)'
      ctx.beginPath()
      ctx.moveTo(ox, groundY + 22)
      ctx.lineTo(mirrorX, groundY + 22)
      ctx.lineTo(ix, groundY + 22)
      ctx.stroke()
      ctx.setLineDash([])
      label(ctx, `${distance} m`, (ox + mirrorX) / 2, groundY + 38, { align: 'center', size: 10, color: '#fbbf24' })
      label(ctx, `${distance} m`, (mirrorX + ix) / 2, groundY + 38, { align: 'center', size: 10, color: '#38bdf8' })

      // 光线示意
      const eyeY = topY + 8
      const p1 = { x: ox, y: topY + 4 }
      const p2 = { x: mirrorX, y: topY + 4 }
      ctx.strokeStyle = 'rgba(251, 191, 36, 0.4)'
      ctx.lineWidth = 1.2
      ctx.beginPath()
      ctx.moveTo(ox, eyeY)
      ctx.lineTo(mirrorX, eyeY)
      ctx.lineTo(ix, eyeY)
      ctx.stroke()
      ctx.strokeStyle = 'rgba(56, 189, 248, 0.3)'
      ctx.beginPath()
      ctx.moveTo(mirrorX, eyeY)
      ctx.lineTo(p2.x, groundY)
      ctx.stroke()
      ctx.beginPath()
      ctx.moveTo(ix, eyeY)
      ctx.lineTo(p2.x, groundY)
      ctx.stroke()
      void p1

      label(ctx, '虚像', ix, topY - 20, { align: 'center', size: 12, color: '#38bdf8' })
    }

    label(ctx, '物体', ox, topY - 20, { align: 'center', size: 12, color: '#fbbf24' })
    label(ctx, '平面镜', mirrorX + 12, 44, { size: 11, color: 'rgba(148, 163, 184, 0.85)' })
    label(ctx, '像与物关于镜面对称', w - 18, 30, { align: 'right', size: 12, color: 'rgba(148, 163, 184, 0.85)' })
  })

  return (
    <DemoShell
      wrapRef={wrapRef}
      canvasRef={canvasRef}
      controls={
        <>
          <Range label="物体到镜面距离" value={distance} unit=" m" min={1} max={8} step={0.5} onChange={setDistance} />
          <Range label="物体高度" value={height} display={`${height.toFixed(1)} m`} min={1} max={5} step={0.5} onChange={setHeight} />
          <Choice
            label="显示虚像"
            value={showImage ? 'on' : 'off'}
            options={[
              { value: 'on', label: '显示' },
              { value: 'off', label: '隐藏' },
            ]}
            onChange={(v) => setShowImage(v === 'on')}
          />
        </>
      }
      readouts={[
        { label: '物距', value: `${distance} m` },
        { label: '像距', value: `${distance} m` },
        { label: '像高', value: `${height.toFixed(1)} m` },
        { label: '像的性质', value: '正立、等大、虚像' },
      ]}
      note="平面镜成像遵循光的反射定律，成的是正立、等大的虚像。像与物到镜面的距离相等，像与物关于镜面对称，所以镜子里的字看起来左右相反。"
    />
  )
}

/* 4. 小孔成像 */
export function PinholeDemo() {
  const [objectDistance, setObjectDistance] = useState(30)
  const [screenDistance, setScreenDistance] = useState(40)
  const [holeSize, setHoleSize] = useState(1.5)

  const imageHeight = (3 * screenDistance) / objectDistance
  const blur = (holeSize * screenDistance) / objectDistance

  const { wrapRef, canvasRef } = useCanvas(440, ({ ctx, w, h }) => {
    background(ctx, w, h)
    const cx = w / 2
    const top = 90
    const bottom = h - 90
    const oX = cx - Math.min(210, w * 0.28)
    const sX = cx + Math.min(180, w * 0.24)
    const holeX = cx
    const axisY = h / 2
    const scale = 8

    // 光屏与挡板
    ctx.fillStyle = 'rgba(51, 65, 85, 0.9)'
    ctx.fillRect(holeX - 3, top, 6, axisY - top - 8)
    ctx.fillRect(holeX - 3, axisY + 8, 6, bottom - axisY - 8)
    label(ctx, '带小孔的挡板', holeX, top - 12, { align: 'center', size: 11, color: 'rgba(148, 163, 184, 0.85)' })

    ctx.fillStyle = 'rgba(226, 232, 240, 0.94)'
    ctx.fillRect(sX, top, 6, bottom - top)
    ctx.fillStyle = 'rgba(51, 65, 85, 0.9)'
    ctx.fillRect(sX - 8, bottom, 22, 8)
    label(ctx, '光屏', sX + 10, top - 12, { size: 11, color: 'rgba(148, 163, 184, 0.85)' })

    // 蜡烛
    const objH = 3 * scale * 3
    ctx.fillStyle = 'rgba(253, 230, 138, 0.95)'
    ctx.fillRect(oX - 7, axisY - objH, 14, objH)
    const flameH = 22
    ctx.fillStyle = 'rgba(251, 146, 60, 0.95)'
    ctx.beginPath()
    ctx.moveTo(oX, axisY - objH - flameH)
    ctx.quadraticCurveTo(oX + 9, axisY - objH - 8, oX, axisY - objH)
    ctx.quadraticCurveTo(oX - 9, axisY - objH - 8, oX, axisY - objH - flameH)
    ctx.fill()
    label(ctx, '物体', oX, bottom + 22, { align: 'center', size: 11, color: '#fbbf24' })

    // 光线：顶部到孔再到屏下方，底部到孔再到屏上方
    const objTop = axisY - objH - flameH / 2
    const objBottom = axisY
    const imgH = imageHeight * scale * 3
    const blurPx = Math.max(0, blur * scale * 0.8)
    const imgTop = axisY + imgH / 2
    const imgBottom = axisY - imgH / 2

    const rays = [
      { sy: objTop, ey: imgBottom, color: 'rgba(251, 191, 36, 0.75)' },
      { sy: objBottom, ey: imgTop, color: 'rgba(56, 189, 248, 0.75)' },
    ]
    rays.forEach((r) => {
      ctx.strokeStyle = r.color
      ctx.lineWidth = 1.4
      ctx.beginPath()
      ctx.moveTo(oX, r.sy)
      ctx.lineTo(holeX, axisY)
      ctx.lineTo(sX, r.ey)
      ctx.stroke()
    })

    // 倒立的像
    if (screenDistance > 2) {
      ctx.save()
      ctx.globalAlpha = 0.9
      const grad = ctx.createLinearGradient(sX, imgBottom, sX, imgTop)
      grad.addColorStop(0, 'rgba(56, 189, 248, 0.35)')
      grad.addColorStop(0.5, 'rgba(253, 224, 71, 0.65)')
      grad.addColorStop(1, 'rgba(251, 146, 60, 0.35)')
      ctx.fillStyle = grad
      ctx.fillRect(sX + 7, imgBottom - blurPx, 16, Math.max(4, imgTop - imgBottom + blurPx * 2))
      ctx.restore()
      label(ctx, '倒立的像', sX + 20, imgTop + 18, { size: 11, color: '#fbbf24' })
    }

    ctx.setLineDash([4, 5])
    ctx.strokeStyle = 'rgba(148, 163, 184, 0.55)'
    ctx.beginPath()
    ctx.moveTo(oX, bottom + 6)
    ctx.lineTo(holeX, bottom + 6)
    ctx.stroke()
    ctx.beginPath()
    ctx.moveTo(holeX, bottom + 6)
    ctx.lineTo(sX, bottom + 6)
    ctx.stroke()
    ctx.setLineDash([])
    label(ctx, `${objectDistance} cm`, (oX + holeX) / 2, bottom + 20, { align: 'center', size: 10 })
    label(ctx, `${screenDistance} cm`, (holeX + sX) / 2, bottom + 20, { align: 'center', size: 10 })

    label(ctx, `像高 ${imageHeight.toFixed(2)} cm`, 20, 30, { size: 13 })
    label(ctx, `模糊程度 ${blur.toFixed(2)} cm`, w - 18, 30, {
      align: 'right',
      size: 12,
      color: blur > 1 ? '#f87171' : '#4ade80',
    })
  })

  return (
    <DemoShell
      wrapRef={wrapRef}
      canvasRef={canvasRef}
      controls={
        <>
          <Range label="物体到小孔距离" value={objectDistance} unit=" cm" min={10} max={60} step={1} onChange={setObjectDistance} />
          <Range label="小孔到光屏距离" value={screenDistance} unit=" cm" min={5} max={70} step={1} onChange={setScreenDistance} />
          <Range label="小孔直径" value={holeSize} display={`${holeSize.toFixed(1)} mm`} min={0.5} max={6} step={0.5} onChange={setHoleSize} />
        </>
      }
      readouts={[
        { label: '物距 u', value: `${objectDistance} cm` },
        { label: '像距 v', value: `${screenDistance} cm` },
        { label: '像高', value: `${imageHeight.toFixed(2)} cm` },
        { label: '像的清晰度', value: blur < 1 ? '清晰' : blur < 3 ? '略模糊' : '明显模糊' },
      ]}
      note="光沿直线传播，物体上方的光通过小孔射到光屏下方，所以像是倒立的。像高与物高之比等于像距与物距之比。小孔越大，通过的光越多，但像越模糊。"
    />
  )
}

/* 5. 凹透镜成像 */
export function ConcaveLensDemo() {
  const [objectDistance, setObjectDistance] = useState(18)
  const [focal, setFocal] = useState(12)
  const [objectHeight, setObjectHeight] = useState(3)

  const f = -Math.abs(focal)
  const u = objectDistance
  const v = (u * f) / (u - f)
  const m = -v / u
  const imageHeight = objectHeight * Math.abs(m)
  const imageDistance = Math.abs(v)

  const { wrapRef, canvasRef } = useCanvas(440, ({ ctx, w, h }) => {
    background(ctx, w, h)
    const axisY = h / 2 + 20
    const lensX = w / 2 + 30
    const scale = Math.min(10, (w / 2 - 60) / 40)
    const X = (cm) => lensX + cm * scale
    const Y = (cm) => axisY - cm * scale

    ctx.setLineDash([6, 7])
    ctx.strokeStyle = 'rgba(148, 163, 184, 0.4)'
    ctx.beginPath()
    ctx.moveTo(20, axisY)
    ctx.lineTo(w - 20, axisY)
    ctx.stroke()
    ctx.setLineDash([])

    // 凹透镜
    const half = 90
    ctx.fillStyle = 'rgba(192, 132, 252, 0.16)'
    ctx.strokeStyle = 'rgba(192, 132, 252, 0.85)'
    ctx.lineWidth = 2
    ctx.beginPath()
    ctx.moveTo(lensX, axisY - half)
    ctx.quadraticCurveTo(lensX + 22, axisY, lensX, axisY + half)
    ctx.lineTo(lensX + 14, axisY + half)
    ctx.quadraticCurveTo(lensX - 6, axisY, lensX + 14, axisY - half)
    ctx.closePath()
    ctx.fill()
    ctx.stroke()
    label(ctx, '凹透镜', lensX, axisY - half - 12, { align: 'center', size: 11, color: '#c084fc' })

    // 焦点
    for (const dir of [-1, 1]) {
      const fx = X(dir * focal)
      ctx.fillStyle = 'rgba(251, 191, 36, 0.85)'
      ctx.beginPath()
      ctx.arc(fx, axisY, 3, 0, Math.PI * 2)
      ctx.fill()
      label(ctx, `${dir < 0 ? 'F' : "F'"}`, fx, axisY + 18, { align: 'center', size: 10, color: '#fbbf24' })
    }

    // 物体
    const ox = X(-u)
    const oy = Y(objectHeight)
    arrow(ctx, ox, axisY, ox, oy, 'rgba(251, 191, 36, 0.95)', 3)
    label(ctx, '物体', ox, oy - 8, { align: 'center', size: 11, color: '#fbbf24' })

    // 像（虚像，同侧正立缩小）
    const ix = X(v)
    const iy = Y(imageHeight)
    ctx.save()
    ctx.globalAlpha = 0.75
    ctx.setLineDash([5, 4])
    arrow(ctx, ix, axisY, ix, iy, 'rgba(56, 189, 248, 0.9)', 2.5)
    ctx.restore()
    label(ctx, '虚像', ix, iy - 8, { align: 'center', size: 11, color: '#38bdf8' })

    // 三条特殊光线
    const rays = [
      { y1: oy, slope: (axisY - oy) / lensX, color: 'rgba(253, 224, 71, 0.7)' },
      { y1: oy, slope: 0, color: 'rgba(94, 234, 212, 0.7)' },
      { y1: oy, slope: (0 - (oy - axisY)) / (ox - X(focal)), color: 'rgba(251, 146, 60, 0.6)' },
    ]
    rays.forEach((r, idx) => {
      ctx.strokeStyle = r.color
      ctx.lineWidth = 1.3
      const slope = idx === 0 ? (axisY - oy) / (lensX - ox) : idx === 1 ? 0 : (axisY - oy) / (X(-focal) - ox)
      ctx.beginPath()
      ctx.moveTo(ox, oy)
      ctx.lineTo(lensX, oy + slope * (lensX - ox))
      ctx.stroke()
      if (idx < 2) {
        const yAtLens = oy + slope * (lensX - ox)
        ctx.beginPath()
        ctx.moveTo(lensX, yAtLens)
        ctx.lineTo(w - 30, yAtLens + slope * (w - 30 - lensX))
        ctx.stroke()
      } else {
        const yAtLens = oy + slope * (lensX - ox)
        ctx.beginPath()
        ctx.moveTo(lensX, yAtLens)
        ctx.lineTo(w - 30, yAtLens - ((yAtLens - axisY) / focal) * (w - 30 - lensX))
        ctx.stroke()
      }
    })

    label(ctx, `f = ${focal} cm`, 20, 30, { size: 13 })
    label(ctx, `u = ${u} cm`, 20, 50, { size: 11, color: 'rgba(148, 163, 184, 0.8)' })
    label(ctx, '正立、缩小的虚像', w - 18, 30, { align: 'right', size: 12, color: '#38bdf8' })
  })

  return (
    <DemoShell
      wrapRef={wrapRef}
      canvasRef={canvasRef}
      controls={
        <>
          <Range label="物距 u" value={objectDistance} unit=" cm" min={4} max={50} step={1} onChange={setObjectDistance} />
          <Range label="焦距 f" value={focal} unit=" cm" min={4} max={25} step={1} onChange={setFocal} />
          <Range label="物高" value={objectHeight} display={`${objectHeight.toFixed(1)} cm`} min={1} max={6} step={0.5} onChange={setObjectHeight} />
        </>
      }
      readouts={[
        { label: '像距 |v|', value: `${imageDistance.toFixed(2)} cm` },
        { label: '放大率 |m|', value: `${Math.abs(m).toFixed(2)}×` },
        { label: '像高', value: `${imageHeight.toFixed(2)} cm` },
        { label: '像的性质', value: '正立、缩小、虚像' },
      ]}
      note="凹透镜对光有发散作用，无论物体放在哪里，都成正立、缩小的虚像，像与物在透镜同侧。近视眼镜就是凹透镜，它把提前会聚的光线发散，使像后移到视网膜上。"
    />
  )
}

/* 6. 光纤全反射 */
export function FiberDemo() {
  const [angle, setAngle] = useState(48)
  const [coreN, setCoreN] = useState(1.62)
  const [claddingN, setCladdingN] = useState(1.52)
  const [bends, setBends] = useState(2)

  const critical = (Math.asin(clamp(claddingN / coreN, 0, 1)) * 180) / Math.PI
  const totalReflection = angle > critical
  const acceptance = (Math.asin(clamp(Math.sqrt(coreN ** 2 - claddingN ** 2) / coreN, 0, 1)) * 180) / Math.PI

  const { wrapRef, canvasRef } = useCanvas(450, ({ ctx, w, h, t }) => {
    background(ctx, w, h)
    const y = h / 2
    const amp = 40 + bends * 22
    const startX = 60
    const endX = w - 60
    const core = 34

    // 包层与纤芯
    ctx.strokeStyle = 'rgba(100, 116, 139, 0.55)'
    ctx.lineWidth = core + 22
    ctx.beginPath()
    for (let x = startX; x <= endX; x += 4) {
      const yy = y + Math.sin(((x - startX) / (endX - startX)) * Math.PI * 2 * bends) * amp * 0.5
      if (x === startX) ctx.moveTo(x, yy)
      else ctx.lineTo(x, yy)
    }
    ctx.stroke()
    ctx.strokeStyle = 'rgba(56, 189, 248, 0.2)'
    ctx.lineWidth = core
    ctx.stroke()

    // 光线
    const path = []
    let x = startX
    let yy = y + Math.sin(0) * amp * 0.5
    let dir = angle > 0 ? 1 : -1
    const slope = Math.tan((angle * Math.PI) / 180) * 0.7
    const cellH = core / 2 - 1
    let up = true
    for (let guard = 0; guard < 60 && x < endX; guard++) {
      const center = y + Math.sin(((x - startX) / (endX - startX)) * Math.PI * 2 * bends) * amp * 0.5
      path.push({ x, y: yy })
      const target = up ? center - cellH : center + cellH
      const dy = target - yy
      const dx = Math.abs(dy / (slope || 0.001))
      const nx = Math.min(endX, x + dx)
      yy = target
      x = nx
      path.push({ x, y: yy })
      up = !up
      if (dx < 0.5) break
    }
    if (totalReflection) {
      ctx.strokeStyle = 'rgba(253, 224, 71, 0.9)'
      ctx.lineWidth = 2
      ctx.beginPath()
      path.forEach((p, i) => {
        if (i === 0) ctx.moveTo(p.x, p.y)
        else ctx.lineTo(p.x, p.y)
      })
      ctx.stroke()
      // 光点
      const k = (t * 0.25) % 1
      const idx = Math.min(path.length - 2, Math.floor(k * (path.length - 1)))
      const a = path[idx]
      const b = path[idx + 1]
      const fk = k * (path.length - 1) - idx
      ctx.beginPath()
      ctx.arc(a.x + (b.x - a.x) * fk, a.y + (b.y - a.y) * fk, 5, 0, Math.PI * 2)
      ctx.fillStyle = 'rgba(253, 230, 138, 0.95)'
      ctx.fill()
    } else {
      const exitX = (startX + endX) / 2
      const center = y
      ctx.strokeStyle = 'rgba(248, 113, 113, 0.9)'
      ctx.lineWidth = 2
      ctx.beginPath()
      ctx.moveTo(startX, center)
      ctx.lineTo(exitX, center + Math.tan((angle * Math.PI) / 180) * (exitX - startX) * 0.4)
      ctx.stroke()
      ctx.beginPath()
      ctx.moveTo(exitX, center + Math.tan((angle * Math.PI) / 180) * (exitX - startX) * 0.4)
      ctx.lineTo(endX, center + Math.tan((angle * Math.PI) / 180) * (exitX - startX) * 0.4 + 80)
      ctx.stroke()
    }

    label(ctx, '包层', 34, y - 56, { size: 11, color: 'rgba(148, 163, 184, 0.75)' })
    label(ctx, '纤芯', 34, y - 34, { size: 11, color: '#38bdf8' })
    label(ctx, `入射角 ${angle}°`, 20, 30, { size: 13 })
    label(ctx, `临界角 ${critical.toFixed(1)}°`, 20, 50, { size: 11, color: 'rgba(148, 163, 184, 0.8)' })
    label(ctx, totalReflection ? '发生全反射，光被束缚在纤芯中' : '入射角小于临界角，光漏出纤芯', w - 18, 30, {
      align: 'right',
      size: 12,
      color: totalReflection ? '#4ade80' : '#f87171',
    })
  })

  return (
    <DemoShell
      wrapRef={wrapRef}
      canvasRef={canvasRef}
      controls={
        <>
          <Range label="光在纤芯界面的入射角" value={angle} unit="°" min={20} max={85} step={1} onChange={setAngle} />
          <Range label="纤芯折射率 n₁" value={coreN} display={coreN.toFixed(2)} min={1.4} max={1.9} step={0.01} onChange={setCoreN} />
          <Range label="包层折射率 n₂" value={claddingN} display={claddingN.toFixed(2)} min={1.2} max={1.7} step={0.01} onChange={setCladdingN} />
          <Choice
            label="光纤弯曲程度"
            value={bends}
            options={[1, 2, 3].map((n) => ({ value: n, label: `${n} 个弯` }))}
            onChange={setBends}
          />
        </>
      }
      readouts={[
        { label: '临界角', value: `${critical.toFixed(1)}°`, color: '#fbbf24' },
        { label: '入射角', value: `${angle}°` },
        { label: '是否全反射', value: totalReflection ? '是' : '否', color: totalReflection ? '#4ade80' : '#f87171' },
        { label: '最大接收角', value: `${acceptance.toFixed(1)}°` },
      ]}
      note="光从光密介质射向光疏介质时，若入射角大于临界角，就会发生全反射。光纤的纤芯折射率大于包层，光在界面处不断全反射，因而能沿着弯曲的玻璃丝传播很远。"
    />
  )
}

/* 7. 色光混合 */
export function ColorMixDemo() {
  const [r, setR] = useState(220)
  const [g, setG] = useState(120)
  const [b, setB] = useState(40)
  const [showMix, setShowMix] = useState(true)

  const hex = `#${[r, g, b].map((v) => Math.round(v).toString(16).padStart(2, '0')).join('')}`
  const brightest = Math.max(r, g, b)
  const level = brightest > 200 ? '很亮' : brightest > 100 ? '中等' : '较暗'

  const { wrapRef, canvasRef } = useCanvas(440, ({ ctx, w, h }) => {
    background(ctx, w, h)
    const cx = w / 2
    const cy = h / 2 - 8
    const R = Math.min(105, w / 5.2)

    ctx.save()
    ctx.globalCompositeOperation = 'lighter'
    const circles = [
      { x: cx + Math.cos(-Math.PI / 2) * R * 0.62, y: cy + Math.sin(-Math.PI / 2) * R * 0.62, color: `rgba(255, 60, 60, ${0.42 + (r / 255) * 0.5})` },
      { x: cx + Math.cos(Math.PI / 6) * R * 0.62, y: cy + Math.sin(Math.PI / 6) * R * 0.62, color: `rgba(60, 255, 90, ${0.42 + (g / 255) * 0.5})` },
      { x: cx + Math.cos((5 * Math.PI) / 6) * R * 0.62, y: cy + Math.sin((5 * Math.PI) / 6) * R * 0.62, color: `rgba(70, 120, 255, ${0.42 + (b / 255) * 0.5})` },
    ]
    circles.forEach((c) => {
      ctx.beginPath()
      ctx.arc(c.x, c.y, R, 0, Math.PI * 2)
      ctx.fillStyle = c.color
      ctx.fill()
    })
    ctx.restore()

    // 三原色标签
    label(ctx, `R ${Math.round(r)}`, cx, cy - R * 1.38, { align: 'center', size: 11, color: '#f87171' })
    label(ctx, `G ${Math.round(g)}`, cx + R * 1.3, cy + R * 0.9, { align: 'center', size: 11, color: '#4ade80' })
    label(ctx, `B ${Math.round(b)}`, cx - R * 1.3, cy + R * 0.9, { align: 'center', size: 11, color: '#60a5fa' })

    // 混合色块
    if (showMix) {
      const sw = 74
      const sx = w - 120
      const sy = h - 96
      ctx.fillStyle = hex
      ctx.strokeStyle = 'rgba(226, 232, 240, 0.6)'
      ctx.lineWidth = 1.5
      ctx.beginPath()
      ctx.roundRect(sx, sy, sw, 56, 10)
      ctx.fill()
      ctx.stroke()
      label(ctx, hex.toUpperCase(), sx + sw / 2, sy + 74, {
        align: 'center',
        size: 11,
        color: 'rgba(226, 232, 240, 0.85)',
      })
      label(ctx, '混合结果', sx + sw / 2, sy - 10, { align: 'center', size: 10, color: 'rgba(148, 163, 184, 0.75)' })
    }

    // 白色参考
    if (r > 240 && g > 240 && b > 240) {
      label(ctx, '三色全亮 → 白光', cx, h - 30, { align: 'center', size: 13, color: '#f8fafc' })
    }

    label(ctx, '色光混合（加色法）', 20, 30, { size: 13 })
    label(ctx, `亮度 ${level}`, w - 18, 30, { align: 'right', size: 12, color: 'rgba(148, 163, 184, 0.85)' })
  })

  return (
    <DemoShell
      wrapRef={wrapRef}
      canvasRef={canvasRef}
      controls={
        <>
          <Range label="红光 R" value={r} min={0} max={255} step={1} onChange={setR} />
          <Range label="绿光 G" value={g} min={0} max={255} step={1} onChange={setG} />
          <Range label="蓝光 B" value={b} min={0} max={255} step={1} onChange={setB} />
          <div className="segmented">
            <button onClick={() => { setR(255); setG(0); setB(0) }}>红</button>
            <button onClick={() => { setR(0); setG(255); setB(0) }}>绿</button>
            <button onClick={() => { setR(0); setG(0); setB(255) }}>蓝</button>
            <button onClick={() => { setR(255); setG(255); setB(0) }}>黄</button>
            <button onClick={() => { setR(255); setG(255); setB(255) }}>白</button>
          </div>
          <div className="control control-actions">
            <button className="btn ghost small" onClick={() => setShowMix((v) => !v)}>
              {showMix ? '隐藏混合色块' : '显示混合色块'}
            </button>
          </div>
        </>
      }
      readouts={[
        { label: '红色分量', value: `${Math.round(r)}` },
        { label: '绿色分量', value: `${Math.round(g)}` },
        { label: '蓝色分量', value: `${Math.round(b)}` },
        { label: '混合色', value: hex.toUpperCase(), color: hex },
      ]}
      note="红、绿、蓝是光的三原色。红 + 绿 = 黄，红 + 蓝 = 品红，绿 + 蓝 = 青，三色全亮为白光。色光混合是加色法，与颜料混合的减色法不同。"
    />
  )
}
