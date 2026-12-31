import { useEffect, useRef, useState } from 'react'
import { background, label, arrow, DemoShell, Range, Choice, clamp, useCanvas } from './shared.jsx'

/* 通用颜色与绘图小工具 */
const AMBER = 'rgba(251, 191, 36, 0.95)'
const CYAN = 'rgba(56, 189, 248, 0.95)'
const PURPLE = 'rgba(192, 132, 252, 0.95)'
const GREEN = 'rgba(74, 222, 128, 0.95)'
const RED = 'rgba(248, 113, 113, 0.95)'
const MUTED = 'rgba(148, 163, 184, 0.82)'

function waveRgb(nm) {
  if (nm < 380) return { r: 150, g: 90, b: 235 }
  if (nm > 780) return { r: 190, g: 60, b: 45 }
  let r = 0
  let g = 0
  let b = 0
  if (nm < 440) {
    r = -(nm - 440) / 60
    b = 1
  } else if (nm < 490) {
    g = (nm - 440) / 50
    b = 1
  } else if (nm < 510) {
    g = 1
    b = -(nm - 510) / 20
  } else if (nm < 580) {
    r = (nm - 510) / 70
    g = 1
  } else if (nm < 645) {
    r = 1
    g = -(nm - 645) / 65
  } else {
    r = 1
  }
  return { r: Math.round(r * 255), g: Math.round(g * 255), b: Math.round(b * 255) }
}

function waveColor(nm, alpha = 1) {
  const c = waveRgb(nm)
  return `rgba(${c.r}, ${c.g}, ${c.b}, ${alpha})`
}

function colorName(nm) {
  if (nm < 380) return '紫外'
  if (nm > 780) return '红外'
  if (nm < 450) return '紫'
  if (nm < 490) return '蓝'
  if (nm < 510) return '青'
  if (nm < 580) return '绿'
  if (nm < 600) return '黄'
  if (nm < 650) return '橙'
  return '红'
}

function strokeLine(ctx, x1, y1, x2, y2, color, width = 1.4, dash = null) {
  ctx.save()
  if (dash) ctx.setLineDash(dash)
  ctx.strokeStyle = color
  ctx.lineWidth = width
  ctx.beginPath()
  ctx.moveTo(x1, y1)
  ctx.lineTo(x2, y2)
  ctx.stroke()
  ctx.restore()
}

function strokePath(ctx, pts, color, width = 1.6, dash = null) {
  if (!pts || pts.length < 2) return
  ctx.save()
  if (dash) ctx.setLineDash(dash)
  ctx.strokeStyle = color
  ctx.lineWidth = width
  ctx.beginPath()
  pts.forEach((p, i) => {
    if (i === 0) ctx.moveTo(p.x, p.y)
    else ctx.lineTo(p.x, p.y)
  })
  ctx.stroke()
  ctx.restore()
}

function hitPlane(ox, oy, tx, ty, px) {
  const dx = tx - ox
  if (Math.abs(dx) < 0.001) return null
  const k = (px - ox) / dx
  return { x: px, y: oy + (ty - oy) * k, k }
}

function drawLens(ctx, x, y, half, color) {
  ctx.fillStyle = 'rgba(56, 189, 248, 0.12)'
  ctx.strokeStyle = color
  ctx.lineWidth = 2
  ctx.beginPath()
  ctx.ellipse(x, y, 9, half, 0, 0, Math.PI * 2)
  ctx.fill()
  ctx.stroke()
}

/* 1. 显微镜光路 */
export function MicroscopeDemo() {
  const [fo, setFo] = useState(10)
  const [fe, setFe] = useState(25)
  const [u, setU] = useState(14)

  useEffect(() => {
    if (u <= fo + 0.4) setU(Number((fo + 1).toFixed(1)))
  }, [fo, u])

  const valid = u > fo + 0.01
  const v = valid ? (u * fo) / (u - fo) : 0
  const mObj = valid ? v / u : 0
  const mTotal = valid ? mObj * (250 / fe) : 0
  const tube = valid ? v + fe : 0

  const { wrapRef, canvasRef } = useCanvas(440, ({ ctx, w, h, t }) => {
    background(ctx, w, h)
    const axis = h * 0.56
    const objX = Math.max(158, w * 0.36)
    const eyeX = Math.min(w - 74, objX + 232)
    const half1 = 76
    const half2 = 52
    const ox = Math.max(44, objX - 94)
    const objH = 26
    const tipY = axis - objH

    ctx.setLineDash([6, 7])
    ctx.strokeStyle = 'rgba(148, 163, 184, 0.4)'
    ctx.lineWidth = 1
    ctx.beginPath()
    ctx.moveTo(24, axis)
    ctx.lineTo(w - 20, axis)
    ctx.stroke()
    ctx.setLineDash([])

    // 物体
    arrow(ctx, ox, axis, ox, tipY, AMBER, 3)
    label(ctx, '物体', ox, tipY - 10, { size: 11, color: '#fbbf24', align: 'center' })

    // 物镜与目镜
    drawLens(ctx, objX, axis, half1, CYAN)
    drawLens(ctx, eyeX, axis, half2, AMBER)
    label(ctx, `物镜 f₁ = ${fo.toFixed(1)} mm`, objX, axis - half1 - 12, {
      size: 11,
      color: '#7dd3fc',
      align: 'center',
    })
    label(ctx, `目镜 f₂ = ${fe} mm`, eyeX, axis - half2 - 12, { size: 11, color: '#fbbf24', align: 'center' })

    const frac = valid ? clamp(v / (v + fe), 0.28, 0.76) : 0.5
    const ix = objX + (eyeX - objX) * frac
    const ih = valid ? clamp((objH * (ix - objX)) / Math.max(1, objX - ox), 10, 56) : 0
    const iy = axis + ih

    if (valid) {
      // 物镜成像的两条光线
      strokePath(ctx, [{ x: ox, y: tipY }, { x: objX, y: tipY }, { x: ix, y: iy }], 'rgba(251, 191, 36, 0.62)', 1.4)
      strokePath(ctx, [{ x: ox, y: tipY }, { x: objX, y: axis }, { x: ix, y: iy }], 'rgba(56, 189, 248, 0.62)', 1.4)

      // 中间像（倒立放大）
      ctx.save()
      ctx.globalAlpha = 0.9
      arrow(ctx, ix, axis, ix, iy, 'rgba(248, 113, 113, 0.9)', 2.5)
      ctx.restore()
      label(ctx, '中间像（倒立放大）', ix, iy + 16, { size: 10, color: '#f87171', align: 'center' })

      // 目镜把中间像放大成虚像
      strokePath(ctx, [{ x: ix, y: iy }, { x: eyeX, y: iy * 0.35 + axis * 0.65 }, { x: w - 22, y: axis + 22 }], 'rgba(74, 222, 128, 0.7)', 1.3)
      strokePath(ctx, [{ x: ix, y: iy }, { x: eyeX, y: axis }, { x: w - 22, y: axis + 46 }], 'rgba(74, 222, 128, 0.5)', 1.3)

      // 焦点标记
      for (const [x, name] of [
        [objX + 26, 'F₁'],
        [eyeX - 20, 'F₂'],
      ]) {
        ctx.fillStyle = 'rgba(253, 224, 71, 0.9)'
        ctx.beginPath()
        ctx.arc(x, axis, 2.5, 0, Math.PI * 2)
        ctx.fill()
        label(ctx, name, x, axis + 15, { size: 9, color: 'rgba(253, 224, 71, 0.85)', align: 'center' })
      }
    } else {
      label(ctx, '物距小于物镜焦距，不能形成中间实像', w / 2, axis - 96, {
        size: 12,
        color: '#f87171',
        align: 'center',
      })
      strokeLine(ctx, objX, tipY, ix, tipY - 34, 'rgba(251, 191, 36, 0.5)', 1.3)
      strokeLine(ctx, objX, tipY, ix, tipY + 12, 'rgba(56, 189, 248, 0.5)', 1.3)
    }

    // 眼睛
    ctx.strokeStyle = 'rgba(226, 232, 240, 0.85)'
    ctx.lineWidth = 1.6
    ctx.beginPath()
    ctx.arc(w - 38, axis - 4, 9, 0, Math.PI * 2)
    ctx.stroke()
    ctx.beginPath()
    ctx.moveTo(w - 47, axis - 4)
    ctx.quadraticCurveTo(w - 38, axis - 18, w - 29, axis - 4)
    ctx.stroke()
    label(ctx, '眼睛', w - 38, axis - 26, { size: 10, color: 'rgba(226, 232, 240, 0.85)', align: 'center' })

    // 移动光点
    if (valid) {
      const k = (t * 0.3) % 1
      const px = ox + (objX - ox) * k
      const py = tipY
      ctx.beginPath()
      ctx.arc(px, py, 2.6, 0, Math.PI * 2)
      ctx.fillStyle = 'rgba(253, 224, 71, 0.9)'
      ctx.fill()
    }

    label(ctx, `总放大倍数 ${mTotal.toFixed(0)}×`, 20, 30, { size: 13 })
    label(ctx, valid ? `像距 v = ${v.toFixed(0)} mm` : '无法成像', 20, 50, { size: 11, color: MUTED })
    label(ctx, `镜筒长度约 ${tube.toFixed(0)} mm`, w - 18, 30, { align: 'right', size: 11, color: MUTED })
  })

  return (
    <DemoShell
      wrapRef={wrapRef}
      canvasRef={canvasRef}
      controls={
        <>
          <Range label="物镜焦距 f₁" value={fo} display={`${fo.toFixed(1)} mm`} min={4} max={16} step={0.5} onChange={setFo} />
          <Range label="目镜焦距 f₂" value={fe} unit=" mm" min={10} max={40} step={1} onChange={setFe} />
          <Range label="物距 u" value={u} display={`${u.toFixed(1)} mm`} min={4.5} max={40} step={0.5} onChange={setU} />
          <div className="control control-actions">
            <button className="btn ghost small" onClick={() => { setFo(10); setFe(25); setU(14) }}>
              重置
            </button>
          </div>
        </>
      }
      readouts={[
        { label: '总放大倍数', value: valid ? `${mTotal.toFixed(0)}×` : '—', color: '#38bdf8' },
        { label: '物镜放大率', value: valid ? `${mObj.toFixed(1)}×` : '—' },
        { label: '像距 v', value: valid ? `${v.toFixed(1)} mm` : '—' },
        { label: '镜筒长度', value: valid ? `${tube.toFixed(0)} mm` : '—' },
        { label: '物镜焦距', value: `${fo.toFixed(1)} mm` },
      ]}
      note="显微镜先由物镜把近处物体成倒立、放大的实像，这个中间像落在目镜焦点以内，再被目镜放大成正立（相对中间像）的虚像。总放大倍数约等于物镜放大率乘以目镜的角放大率 250/f₂。"
    />
  )
}

/* 2. 球面镜成像 */
export function SphericalMirrorDemo() {
  const [kind, setKind] = useState('concave')
  const [u, setU] = useState(30)
  const [f, setF] = useState(15)

  const concave = kind === 'concave'
  const fSigned = concave ? f : -f
  const denom = u - fSigned
  const v = Math.abs(denom) < 0.4 ? null : (u * fSigned) / denom
  const m = v == null ? null : -v / u
  const real = v != null && v > 0

  const nature =
    v == null
      ? '像在无穷远'
      : `${real ? '实像' : '虚像'}、${m < 0 ? '倒立' : '正立'}、${Math.abs(m) > 1.02 ? '放大' : Math.abs(m) < 0.98 ? '缩小' : '等大'}`

  const { wrapRef, canvasRef } = useCanvas(440, ({ ctx, w, h }) => {
    background(ctx, w, h)
    const axis = h * 0.55
    const mirrorX = concave ? w - 74 : w - 140
    const s = concave ? 2.7 : 1.8
    const half = Math.min(108, h * 0.28)
    const ox = clamp(mirrorX - u * s, 62, mirrorX - 26)
    const tipY = axis - 44
    const fx = mirrorX - fSigned * s
    const cx = mirrorX - 2 * fSigned * s

    // 主光轴
    ctx.setLineDash([6, 7])
    ctx.strokeStyle = 'rgba(148, 163, 184, 0.38)'
    ctx.lineWidth = 1
    ctx.beginPath()
    ctx.moveTo(22, axis)
    ctx.lineTo(w - 18, axis)
    ctx.stroke()
    ctx.setLineDash([])
    label(ctx, '主光轴', w - 20, axis + 16, { size: 10, color: MUTED, align: 'right' })

    // 镜面
    ctx.strokeStyle = concave ? 'rgba(125, 211, 252, 0.95)' : 'rgba(192, 132, 252, 0.95)'
    ctx.lineWidth = 4
    ctx.beginPath()
    ctx.moveTo(mirrorX, axis - half)
    if (concave) ctx.quadraticCurveTo(mirrorX - 26, axis, mirrorX, axis + half)
    else ctx.quadraticCurveTo(mirrorX + 22, axis, mirrorX, axis + half)
    ctx.stroke()

    // 镜背斜线
    ctx.strokeStyle = 'rgba(100, 116, 139, 0.6)'
    ctx.lineWidth = 1.5
    for (let i = 0; i <= 9; i++) {
      const yy = axis - half + (half * 2 * i) / 9
      const dir = concave ? 1 : -1
      ctx.beginPath()
      ctx.moveTo(mirrorX, yy)
      ctx.lineTo(mirrorX + dir * 12, yy + 7)
      ctx.stroke()
    }
    label(ctx, concave ? '凹面镜' : '凸面镜', mirrorX, axis - half - 14, {
      size: 12,
      color: concave ? '#7dd3fc' : '#c084fc',
      align: 'center',
    })

    // 焦点与球心
    const markPoint = (x, name, color) => {
      if (x < 18 || x > w - 14) return
      ctx.fillStyle = color
      ctx.beginPath()
      ctx.arc(x, axis, 3, 0, Math.PI * 2)
      ctx.fill()
      label(ctx, name, x, axis + 18, { size: 10, color, align: 'center' })
    }
    markPoint(fx, 'F', '#fbbf24')
    markPoint(cx, 'C', 'rgba(148, 163, 184, 0.95)')

    // 物体
    arrow(ctx, ox, axis, ox, tipY, AMBER, 3)
    label(ctx, '物体', ox, tipY - 10, { size: 11, color: '#fbbf24', align: 'center' })

    // 三条特殊光线
    // ① 平行主光轴 → 反射后过焦点
    strokeLine(ctx, ox, tipY, mirrorX, tipY, 'rgba(251, 191, 36, 0.65)', 1.4)
    let ax = 0
    let ay = 0
    if (concave) {
      ax = fx - mirrorX
      ay = axis - tipY
    } else {
      ax = mirrorX - fx
      ay = tipY - axis
    }
    const alen = Math.hypot(ax, ay) || 1
    arrow(ctx, mirrorX, tipY, mirrorX + (ax / alen) * 285, tipY + (ay / alen) * 285, AMBER, 1.5)
    const fxBeyond = concave ? fx < mirrorX : fx > mirrorX
    if (fxBeyond) strokeLine(ctx, mirrorX, tipY, fx, axis, 'rgba(251, 191, 36, 0.35)', 1.2, [4, 5])

    // ② 过焦点 → 反射后平行主光轴
    const hitB = hitPlane(ox, tipY, fx, axis, mirrorX)
    if (hitB && Math.abs(hitB.y - axis) <= half) {
      strokeLine(ctx, ox, tipY, hitB.x, hitB.y, 'rgba(56, 189, 248, 0.62)', 1.4)
      arrow(ctx, hitB.x, hitB.y, 44, hitB.y, CYAN, 1.4)
      if (fx < ox) strokeLine(ctx, ox, tipY, fx, axis, 'rgba(56, 189, 248, 0.3)', 1.2, [4, 5])
      if (fx > mirrorX) strokeLine(ctx, hitB.x, hitB.y, fx, axis, 'rgba(56, 189, 248, 0.3)', 1.2, [4, 5])
    }

    // ③ 过球心 → 沿原路返回
    const hitC = hitPlane(ox, tipY, cx, axis, mirrorX)
    if (hitC && Math.abs(hitC.y - axis) <= half) {
      strokeLine(ctx, ox, tipY, hitC.x, hitC.y, 'rgba(192, 132, 252, 0.6)', 1.3)
      const bx = ox + (hitC.x - ox) * 0.62
      const by = tipY + (hitC.y - tipY) * 0.62
      arrow(ctx, hitC.x, hitC.y, bx, by, PURPLE, 1.6)
      if (cx > mirrorX || cx < ox) strokeLine(ctx, ox, tipY, cx, axis, 'rgba(192, 132, 252, 0.25)', 1.1, [4, 5])
    }

    // 像
    if (v != null) {
      const ix = mirrorX - v * s
      const hpx = clamp(44 * Math.abs(m), 8, 96)
      const iy = axis + (m < 0 ? hpx : -hpx)
      ctx.save()
      ctx.globalAlpha = real ? 0.95 : 0.6
      arrow(ctx, ix, axis, ix, iy, real ? 'rgba(74, 222, 128, 0.95)' : 'rgba(56, 189, 248, 0.95)', 2.4)
      ctx.restore()
      label(ctx, real ? '实像' : '虚像', ix, iy + (m < 0 ? 16 : -10), {
        size: 11,
        color: real ? '#4ade80' : '#38bdf8',
        align: 'center',
      })
    } else {
      label(ctx, '反射光平行射出，像在无穷远', w / 2, 60, { size: 12, color: '#fbbf24', align: 'center' })
    }

    // 图例
    const legend = [
      ['平行光 → 过焦点', 'rgba(251, 191, 36, 0.8)'],
      ['过焦点 → 平行光', 'rgba(56, 189, 248, 0.8)'],
      ['过球心 → 原路返回', 'rgba(192, 132, 252, 0.8)'],
    ]
    legend.forEach(([text, color], i) => {
      strokeLine(ctx, 20, h - 54 + i * 16, 38, h - 54 + i * 16, color, 2)
      label(ctx, text, 44, h - 50 + i * 16, { size: 9, color: MUTED })
    })

    label(ctx, `f = ${f} cm · u = ${u} cm`, 20, 30, { size: 13 })
    label(ctx, nature, w - 18, 30, {
      align: 'right',
      size: 12,
      color: real ? '#4ade80' : '#38bdf8',
    })
  })

  return (
    <DemoShell
      wrapRef={wrapRef}
      canvasRef={canvasRef}
      controls={
        <>
          <Choice
            label="镜面类型"
            value={kind}
            options={[
              { value: 'concave', label: '凹面镜' },
              { value: 'convex', label: '凸面镜' },
            ]}
            onChange={setKind}
          />
          <Range label="物距 u" value={u} unit=" cm" min={5} max={60} step={1} onChange={setU} />
          <Range label="焦距 f" value={f} unit=" cm" min={5} max={30} step={1} onChange={setF} />
        </>
      }
      readouts={[
        { label: '像距 |v|', value: v == null ? '无穷远' : `${Math.abs(v).toFixed(1)} cm`, color: '#38bdf8' },
        { label: '放大率 |m|', value: m == null ? '—' : `${Math.abs(m).toFixed(2)}×` },
        { label: '像的性质', value: nature },
        { label: '焦距 f', value: `${f} cm` },
        { label: '物距 u', value: `${u} cm` },
      ]}
      note="球面镜成像可用 1/u + 1/v = 1/f 分析。凹面镜在 u > f 时成倒立的实像，u < f 时成正立放大的虚像；凸面镜始终成正立、缩小的虚像，视野更大，常用作后视镜。"
    />
  )
}

/* 3. 单缝衍射 */
export function DiffractionDemo() {
  const [a, setA] = useState(0.1)
  const [lambda, setLambda] = useState(550)
  const [L, setL] = useState(1.2)

  const dy = (lambda * L) / (a * 1000)
  const central = dy * 2

  const { wrapRef, canvasRef } = useCanvas(450, ({ ctx, w, h }) => {
    background(ctx, w, h)
    const axis = 142
    const plateX = 66
    const screenX = w - 46
    const spread = clamp((80 * lambda) / 550 / (a / 0.1), 22, 104)

    // 光屏
    ctx.fillStyle = 'rgba(226, 232, 240, 0.9)'
    ctx.fillRect(screenX, 70, 5, 152)
    label(ctx, '光屏', screenX + 10, 82, { size: 10, color: MUTED })

    // 单缝挡板
    ctx.fillStyle = 'rgba(51, 65, 85, 0.95)'
    ctx.fillRect(plateX - 3, 70, 6, axis - 12 - 70)
    ctx.fillRect(plateX - 3, axis + 12, 6, 220 - axis - 12)
    label(ctx, a < 0.15 ? '窄缝' : '单缝', plateX, 60, { size: 11, color: '#fbbf24', align: 'center' })

    // 衍射光束
    const targets = [0, -1, 1, -2, 2]
    targets.forEach((k, i) => {
      const ty = axis + k * spread
      ctx.strokeStyle = waveColor(lambda, k === 0 ? 0.55 : 0.22)
      ctx.lineWidth = k === 0 ? 1.8 : 1.2
      ctx.beginPath()
      ctx.moveTo(plateX + 3, axis)
      ctx.lineTo(screenX, ty)
      ctx.stroke()
      if (k !== 0) {
        ctx.fillStyle = waveColor(lambda, 0.65)
        ctx.beginPath()
        ctx.arc(screenX + 2, ty, 2.4, 0, Math.PI * 2)
        ctx.fill()
      }
      void i
    })
    label(ctx, '平行光入射', 24, 86, { size: 10, color: MUTED })

    // 条纹分布
    const bandY = 248
    const bandH = 56
    const x0 = 34
    const x1 = w - 34
    const span = 60
    const pxPerMm = (x1 - x0) / span
    ctx.fillStyle = 'rgba(2, 6, 23, 0.9)'
    ctx.fillRect(x0, bandY, x1 - x0, bandH)
    for (let x = x0; x < x1; x++) {
      const ymm = (x - w / 2) / pxPerMm
      const beta = (Math.PI * ymm) / dy
      const intensity = Math.abs(beta) < 1e-6 ? 1 : (Math.sin(beta) / beta) ** 2
      ctx.fillStyle = waveColor(lambda, 0.04 + 0.92 * intensity)
      ctx.fillRect(x, bandY, 1, bandH)
    }
    ctx.strokeStyle = 'rgba(148, 163, 184, 0.4)'
    ctx.lineWidth = 1
    ctx.strokeRect(x0, bandY, x1 - x0, bandH)
    label(ctx, '衍射条纹', x0, bandY - 8, { size: 10, color: MUTED })
    label(ctx, `中央明纹宽 ${central.toFixed(1)} mm`, w - 34, bandY - 8, {
      size: 10,
      color: '#fbbf24',
      align: 'right',
    })

    // 光强曲线
    const cy0 = 330
    const cy1 = h - 18
    const ch = cy1 - cy0
    strokeLine(ctx, x0, cy1, x1, cy1, 'rgba(148, 163, 184, 0.35)', 1)
    label(ctx, '光强 I', x0 + 4, cy0 + 10, { size: 10, color: MUTED })
    ctx.beginPath()
    for (let x = x0; x <= x1; x += 2) {
      const ymm = (x - w / 2) / pxPerMm
      const beta = (Math.PI * ymm) / dy
      const intensity = Math.abs(beta) < 1e-6 ? 1 : (Math.sin(beta) / beta) ** 2
      const py = cy1 - intensity * (ch - 12)
      if (x === x0) ctx.moveTo(x, py)
      else ctx.lineTo(x, py)
    }
    ctx.strokeStyle = waveColor(lambda, 0.95)
    ctx.lineWidth = 2
    ctx.stroke()
    strokeLine(ctx, w / 2, cy0, w / 2, cy1, 'rgba(251, 191, 36, 0.35)', 1, [4, 5])
    label(ctx, '0', w / 2, cy1 + 14, { size: 9, color: MUTED, align: 'center' })
    label(ctx, '±', w / 2 - 30, cy1 + 14, { size: 9, color: MUTED, align: 'right' })

    label(ctx, `缝宽 a = ${a.toFixed(2)} mm · λ = ${lambda} nm`, 20, 30, { size: 13 })
    label(ctx, `屏距 L = ${L.toFixed(1)} m`, 20, 50, { size: 11, color: MUTED })
    label(ctx, `条纹间距 ${dy.toFixed(1)} mm`, w - 18, 30, { align: 'right', size: 12, color: '#38bdf8' })
  })

  return (
    <DemoShell
      wrapRef={wrapRef}
      canvasRef={canvasRef}
      controls={
        <>
          <Range label="缝宽 a" value={a} display={`${a.toFixed(2)} mm`} min={0.05} max={0.5} step={0.01} onChange={setA} />
          <Range label="光的波长 λ" value={lambda} unit=" nm" min={400} max={700} step={10} onChange={setLambda} />
          <Range label="缝到屏的距离 L" value={L} display={`${L.toFixed(1)} m`} min={0.5} max={3} step={0.1} onChange={setL} />
        </>
      }
      readouts={[
        { label: '条纹间距 Δy', value: `${dy.toFixed(2)} mm`, color: '#38bdf8' },
        { label: '中央明纹宽度', value: `${central.toFixed(2)} mm`, color: '#fbbf24' },
        { label: '缝宽 a', value: `${a.toFixed(2)} mm` },
        { label: '波长 λ', value: `${lambda} nm` },
        { label: '衍射显著程度', value: a < 0.15 ? '很明显' : a < 0.3 ? '较明显' : '不明显' },
      ]}
      note="单缝衍射中，中央明纹最亮也最宽，两侧明纹亮度迅速减弱。条纹间距与中央明纹宽度都满足 Δy = λL/a：缝越窄、波长越长、屏距越大，条纹越宽，衍射现象越明显。"
    />
  )
}

/* 4. 双缝干涉 */
export function InterferenceDemo() {
  const [d, setD] = useState(0.2)
  const [lambda, setLambda] = useState(550)
  const [L, setL] = useState(1.2)

  const dy = (lambda * L) / (d * 1000)
  const count = Math.floor(20 / dy) * 2 + 1

  const { wrapRef, canvasRef } = useCanvas(450, ({ ctx, w, h }) => {
    background(ctx, w, h)
    const axis = 142
    const plateX = 72
    const screenX = w - 46

    // 光屏
    ctx.fillStyle = 'rgba(226, 232, 240, 0.9)'
    ctx.fillRect(screenX, 70, 5, 152)
    label(ctx, '光屏', screenX + 10, 82, { size: 10, color: MUTED })

    // 双缝挡板
    ctx.fillStyle = 'rgba(51, 65, 85, 0.95)'
    ctx.fillRect(plateX - 3, 70, 6, axis - 12 - 70)
    ctx.fillRect(plateX - 3, axis - 4, 6, 8)
    ctx.fillRect(plateX - 3, axis + 12, 6, 220 - axis - 12)
    label(ctx, '双缝', plateX, 60, { size: 11, color: '#fbbf24', align: 'center' })

    // 两束相干光
    const screenYs = [axis - 66, axis - 33, axis, axis + 33, axis + 66]
    for (const sy of [axis - 8, axis + 8]) {
      for (const ty of screenYs) {
        ctx.strokeStyle = sy < axis ? 'rgba(251, 191, 36, 0.18)' : 'rgba(56, 189, 248, 0.18)'
        ctx.lineWidth = 1.1
        ctx.beginPath()
        ctx.moveTo(plateX + 3, sy)
        ctx.lineTo(screenX, ty)
        ctx.stroke()
      }
    }
    for (const sy of [axis - 8, axis + 8]) {
      ctx.fillStyle = 'rgba(253, 224, 71, 0.9)'
      ctx.beginPath()
      ctx.arc(plateX + 2, sy, 3, 0, Math.PI * 2)
      ctx.fill()
    }
    label(ctx, '两缝间距 d', plateX + 12, axis + 34, { size: 10, color: '#fbbf24' })

    // 干涉条纹（固定 40 mm 屏宽）
    const bandY = 250
    const bandH = 54
    const x0 = 34
    const x1 = w - 34
    const pxPerMm = (x1 - x0) / 40
    ctx.fillStyle = 'rgba(2, 6, 23, 0.9)'
    ctx.fillRect(x0, bandY, x1 - x0, bandH)
    for (let x = x0; x < x1; x++) {
      const ymm = (x - w / 2) / pxPerMm
      const phase = (Math.PI * ymm) / dy
      const intensity = Math.cos(phase) ** 2
      ctx.fillStyle = waveColor(lambda, 0.05 + 0.93 * intensity)
      ctx.fillRect(x, bandY, 1, bandH)
    }
    ctx.strokeStyle = 'rgba(148, 163, 184, 0.4)'
    ctx.lineWidth = 1
    ctx.strokeRect(x0, bandY, x1 - x0, bandH)
    label(ctx, '明暗相间的干涉条纹', x0, bandY - 8, { size: 10, color: MUTED })
    label(ctx, `条纹间距 ${dy.toFixed(2)} mm`, w - 34, bandY - 8, {
      size: 10,
      color: '#fbbf24',
      align: 'right',
    })

    // 光强曲线
    const cy0 = 330
    const cy1 = h - 18
    const ch = cy1 - cy0
    strokeLine(ctx, x0, cy1, x1, cy1, 'rgba(148, 163, 184, 0.35)', 1)
    label(ctx, '光强 I', x0 + 4, cy0 + 10, { size: 10, color: MUTED })
    ctx.beginPath()
    for (let x = x0; x <= x1; x += 2) {
      const ymm = (x - w / 2) / pxPerMm
      const phase = (Math.PI * ymm) / dy
      const intensity = Math.cos(phase) ** 2
      const py = cy1 - intensity * (ch - 12)
      if (x === x0) ctx.moveTo(x, py)
      else ctx.lineTo(x, py)
    }
    ctx.strokeStyle = waveColor(lambda, 0.95)
    ctx.lineWidth = 2
    ctx.stroke()

    label(ctx, `d = ${d.toFixed(2)} mm · λ = ${lambda} nm`, 20, 30, { size: 13 })
    label(ctx, `L = ${L.toFixed(1)} m`, 20, 50, { size: 11, color: MUTED })
    label(ctx, `屏内可见明纹约 ${count} 条`, w - 18, 30, { align: 'right', size: 12, color: '#38bdf8' })
  })

  return (
    <DemoShell
      wrapRef={wrapRef}
      canvasRef={canvasRef}
      controls={
        <>
          <Range label="双缝间距 d" value={d} display={`${d.toFixed(2)} mm`} min={0.1} max={0.8} step={0.01} onChange={setD} />
          <Range label="光的波长 λ" value={lambda} unit=" nm" min={400} max={700} step={10} onChange={setLambda} />
          <Range label="缝到屏的距离 L" value={L} display={`${L.toFixed(1)} m`} min={0.5} max={3} step={0.1} onChange={setL} />
        </>
      }
      readouts={[
        { label: '条纹间距 Δy', value: `${dy.toFixed(2)} mm`, color: '#38bdf8' },
        { label: '双缝间距 d', value: `${d.toFixed(2)} mm` },
        { label: '屏距 L', value: `${L.toFixed(1)} m` },
        { label: '屏内明纹数', value: `${count} 条` },
        { label: '条纹颜色', value: `${colorName(lambda)}色` },
      ]}
      note="双缝干涉中，两列相干光到达屏上某点的光程差为波长整数倍时加强变亮，为半波长奇数倍时减弱变暗。条纹间距满足 Δy = λL/d：双缝越近、波长越长、屏距越大，条纹越稀疏。"
    />
  )
}

/* 5. 偏振光 */
function drawPolarizer(ctx, x, y, r, deg, color) {
  const rad = (deg * Math.PI) / 180
  ctx.save()
  ctx.beginPath()
  ctx.arc(x, y, r, 0, Math.PI * 2)
  ctx.fillStyle = 'rgba(30, 41, 59, 0.92)'
  ctx.fill()
  ctx.strokeStyle = 'rgba(148, 163, 184, 0.85)'
  ctx.lineWidth = 2
  ctx.stroke()
  ctx.clip()
  ctx.translate(x, y)
  ctx.rotate(rad)
  ctx.strokeStyle = 'rgba(148, 163, 184, 0.28)'
  ctx.lineWidth = 1
  for (let i = -r; i <= r; i += 7) {
    ctx.beginPath()
    ctx.moveTo(i, -r)
    ctx.lineTo(i, r)
    ctx.stroke()
  }
  ctx.restore()

  const dx = Math.sin(rad) * r * 0.92
  const dy = -Math.cos(rad) * r * 0.92
  arrow(ctx, x - dx, y - dy, x + dx, y + dy, color, 2.6)
}

export function PolarizationDemo() {
  const [angle1, setAngle1] = useState(0)
  const [angle2, setAngle2] = useState(45)
  const [i0, setI0] = useState(100)

  const delta = Math.abs(angle2 - angle1)
  const i1 = i0 * 0.5
  const i2 = i1 * Math.cos((delta * Math.PI) / 180) ** 2
  const ratio = i0 > 0 ? i2 / i0 : 0

  const { wrapRef, canvasRef } = useCanvas(440, ({ ctx, w, h, t }) => {
    background(ctx, w, h)
    const cy = 148
    const r = 44
    const x1 = w * 0.32
    const x2 = w * 0.6
    const rad1 = (angle1 * Math.PI) / 180
    const rad2 = (angle2 * Math.PI) / 180

    // 光源
    ctx.fillStyle = 'rgba(253, 224, 71, 0.18)'
    ctx.beginPath()
    ctx.arc(30, cy, 16, 0, Math.PI * 2)
    ctx.fill()
    ctx.fillStyle = 'rgba(253, 224, 71, 0.95)'
    ctx.beginPath()
    ctx.arc(30, cy, 6, 0, Math.PI * 2)
    ctx.fill()
    label(ctx, '自然光', 30, cy + 30, { size: 10, color: MUTED, align: 'center' })

    // 入射光：各方向振动
    for (let x = 48; x < x1 - r; x += 14) {
      for (let k = 0; k < 4; k++) {
        const a = (k * Math.PI) / 4 + t * 0.4
        strokeLine(ctx, x - Math.cos(a) * 5, cy - Math.sin(a) * 5, x + Math.cos(a) * 5, cy + Math.sin(a) * 5, 'rgba(253, 224, 71, 0.55)', 1.4)
      }
    }

    // 光束
    strokeLine(ctx, 34, cy, x1, cy, 'rgba(253, 224, 71, 0.35)', 2)
    strokeLine(ctx, x1, cy, x2, cy, waveColor(500, 0.35), 2)
    strokeLine(ctx, x2, cy, w - 26, cy, waveColor(500, 0.12 + 0.55 * ratio), 2)

    // 第一片：起偏器
    drawPolarizer(ctx, x1, cy, r, angle1, AMBER)
    // 第二片：检偏器
    drawPolarizer(ctx, x2, cy, r, angle2, PURPLE)
    label(ctx, '起偏器 P₁', x1, cy - r - 12, { size: 11, color: '#fbbf24', align: 'center' })
    label(ctx, '检偏器 P₂', x2, cy - r - 12, { size: 11, color: '#c084fc', align: 'center' })
    label(ctx, `${angle1}°`, x1, cy + r + 18, { size: 10, color: '#fbbf24', align: 'center' })
    label(ctx, `${angle2}°`, x2, cy + r + 18, { size: 10, color: '#c084fc', align: 'center' })

    // 偏振光波形（沿透振方向振动）
    const amp1 = 12 * Math.sqrt(i1 / 100)
    ctx.beginPath()
    for (let x = x1 + r; x <= x2 - r; x += 2) {
      const ph = (x - x1) * 0.14 - t * 6
      const off = Math.sin(ph) * amp1
      const px = x + Math.sin(rad1) * off
      const py = cy - Math.cos(rad1) * off
      if (x === x1 + r) ctx.moveTo(px, py)
      else ctx.lineTo(px, py)
    }
    ctx.strokeStyle = 'rgba(251, 191, 36, 0.9)'
    ctx.lineWidth = 1.8
    ctx.stroke()

    const amp2 = 12 * Math.sqrt(Math.max(0, i2) / 100)
    ctx.beginPath()
    for (let x = x2 + r; x <= w - 26; x += 2) {
      const ph = (x - x2) * 0.14 - t * 6
      const off = Math.sin(ph) * amp2
      const px = x + Math.sin(rad2) * off
      const py = cy - Math.cos(rad2) * off
      if (x === x2 + r) ctx.moveTo(px, py)
      else ctx.lineTo(px, py)
    }
    ctx.strokeStyle = 'rgba(192, 132, 252, 0.9)'
    ctx.lineWidth = 1.8
    ctx.stroke()

    // 马吕斯定律曲线
    const bx = 60
    const by = 300
    const bw = w - 120
    const bh = 96
    strokeLine(ctx, bx, by + bh, bx + bw, by + bh, 'rgba(148, 163, 184, 0.35)', 1)
    strokeLine(ctx, bx, by, bx, by + bh, 'rgba(148, 163, 184, 0.35)', 1)
    ctx.beginPath()
    for (let i = 0; i <= 180; i += 2) {
      const val = Math.cos((i * Math.PI) / 180) ** 2
      const px = bx + (i / 180) * bw
      const py = by + bh - val * (bh - 12)
      if (i === 0) ctx.moveTo(px, py)
      else ctx.lineTo(px, py)
    }
    ctx.strokeStyle = 'rgba(56, 189, 248, 0.75)'
    ctx.lineWidth = 1.8
    ctx.stroke()
    const markerX = bx + (delta / 180) * bw
    const markerY = by + bh - Math.cos((delta * Math.PI) / 180) ** 2 * (bh - 12)
    ctx.fillStyle = '#fbbf24'
    ctx.beginPath()
    ctx.arc(markerX, markerY, 4.5, 0, Math.PI * 2)
    ctx.fill()
    label(ctx, '0°', bx, by + bh + 14, { size: 9, color: MUTED, align: 'center' })
    label(ctx, '90°', bx + bw / 2, by + bh + 14, { size: 9, color: MUTED, align: 'center' })
    label(ctx, '180°', bx + bw, by + bh + 14, { size: 9, color: MUTED, align: 'center' })
    label(ctx, 'I = I₀cos²θ（θ为两片夹角）', bx + bw, by - 6, { size: 10, color: MUTED, align: 'right' })

    label(ctx, `两片夹角 θ = ${delta}°`, 20, 30, { size: 13 })
    label(ctx, i2 < 0.5 ? '接近完全消光' : i2 < i1 * 0.5 ? '明显减弱' : '大部分透过', w - 18, 30, {
      align: 'right',
      size: 12,
      color: i2 < 0.5 ? '#f87171' : '#4ade80',
    })
  })

  return (
    <DemoShell
      wrapRef={wrapRef}
      canvasRef={canvasRef}
      controls={
        <>
          <Range label="起偏器角度" value={angle1} unit="°" min={0} max={180} step={5} onChange={setAngle1} />
          <Range label="检偏器角度" value={angle2} unit="°" min={0} max={180} step={5} onChange={setAngle2} />
          <Range label="入射光强 I₀" value={i0} unit="%" min={20} max={100} step={5} onChange={setI0} />
          <div className="control control-actions">
            <button className="btn ghost small" onClick={() => { setAngle1(0); setAngle2(45); setI0(100) }}>
              重置
            </button>
          </div>
        </>
      }
      readouts={[
        { label: '起偏角', value: `${angle1}°` },
        { label: '检偏角', value: `${angle2}°`, color: '#c084fc' },
        { label: '两片夹角 θ', value: `${delta}°` },
        { label: '透射光强', value: `${i2.toFixed(1)}%`, color: '#38bdf8' },
        { label: '与入射光之比', value: `${(ratio * 100).toFixed(1)}%` },
      ]}
      note="自然光通过起偏器后成为线偏振光，光强减半；再通过检偏器时，透射光强遵循马吕斯定律 I = I₁cos²θ。两片透振方向平行时透过最多，垂直时完全消光。"
    />
  )
}

/* 6. 光电效应 */
export function PhotoelectricDemo() {
  const [freq, setFreq] = useState(9)
  const [intensity, setIntensity] = useState(70)
  const [work, setWork] = useState(2.3)

  const energy = 0.4135667 * freq
  const threshold = work / 0.4135667
  const kinetic = energy - work
  const occurs = kinetic > 0.001
  const stopVolt = occurs ? kinetic : 0
  const photoCurrent = occurs ? (intensity / 100) * 100 : 0

  const { wrapRef, canvasRef } = useCanvas(440, ({ ctx, w, h, t }) => {
    background(ctx, w, h)
    const ketX = 104
    const anodeX = 222
    const topY = 88
    const botY = 212
    const photonNm = 3e6 / freq

    // 极板
    ctx.strokeStyle = 'rgba(148, 163, 184, 0.9)'
    ctx.lineWidth = 6
    ctx.beginPath()
    ctx.moveTo(ketX, topY)
    ctx.lineTo(ketX, botY)
    ctx.moveTo(anodeX, topY)
    ctx.lineTo(anodeX, botY)
    ctx.stroke()
    label(ctx, '阴极 K', ketX, botY + 20, { size: 11, color: MUTED, align: 'center' })
    label(ctx, '阳极 A', anodeX, botY + 20, { size: 11, color: MUTED, align: 'center' })
    label(ctx, '真空管', (ketX + anodeX) / 2, topY - 10, { size: 10, color: MUTED, align: 'center' })

    // 入射光
    for (let i = 0; i < 3; i++) {
      const yy = topY + 26 + i * 34
      arrow(ctx, 34, yy, ketX - 8, yy, waveColor(clamp(photonNm, 300, 900), 0.85), 1.6)
    }
    label(ctx, `入射光 λ ≈ ${photonNm.toFixed(0)} nm`, 30, topY - 10, { size: 10, color: '#fbbf24' })

    // 光电子逸出
    if (occurs) {
      const speed = clamp(0.22 + kinetic * 0.22, 0.25, 1.15)
      for (let i = 0; i < 6; i++) {
        const k = (t * speed + i * 0.19) % 1
        const px = ketX + 10 + k * (anodeX - ketX - 16)
        const py = topY + 24 + (i % 4) * 26 + Math.sin(t * 4 + i) * 5
        ctx.fillStyle = 'rgba(56, 189, 248, 0.14)'
        ctx.beginPath()
        ctx.arc(px, py, 7, 0, Math.PI * 2)
        ctx.fill()
        ctx.fillStyle = '#38bdf8'
        ctx.beginPath()
        ctx.arc(px, py, 2.8, 0, Math.PI * 2)
        ctx.fill()
      }
      label(ctx, `最大初动能 ${kinetic.toFixed(2)} eV`, (ketX + anodeX) / 2, botY + 42, {
        size: 10,
        color: '#4ade80',
        align: 'center',
      })
    } else {
      label(ctx, '频率低于截止频率，没有光电子逸出', (ketX + anodeX) / 2, botY + 42, {
        size: 11,
        color: '#f87171',
        align: 'center',
      })
    }

    // I-U 曲线
    const bx = 64
    const by = 306
    const bw = w - 128
    const bh = 92
    strokeLine(ctx, bx, by + bh, bx + bw, by + bh, 'rgba(148, 163, 184, 0.4)', 1)
    strokeLine(ctx, bx, by, bx, by + bh, 'rgba(148, 163, 184, 0.4)', 1)
    label(ctx, 'U', bx + bw + 6, by + bh + 4, { size: 10, color: MUTED })
    label(ctx, 'I', bx - 4, by - 6, { size: 10, color: MUTED, align: 'right' })

    const uMin = -3
    const uMax = 3
    ctx.beginPath()
    for (let x = bx; x <= bx + bw; x += 2) {
      const U = uMin + ((x - bx) / bw) * (uMax - uMin)
      const I = occurs && U + stopVolt > 0 ? (1 - Math.exp(-(U + stopVolt) / 0.45)) * (intensity / 100) : 0
      const py = by + bh - I * (bh - 14)
      if (x === bx) ctx.moveTo(x, py)
      else ctx.lineTo(x, py)
    }
    ctx.strokeStyle = 'rgba(56, 189, 248, 0.95)'
    ctx.lineWidth = 2
    ctx.stroke()

    if (occurs && stopVolt <= -uMin) {
      const sx = bx + ((uMin - stopVolt) / (uMax - uMin)) * bw
      strokeLine(ctx, sx, by, sx, by + bh, 'rgba(248, 113, 113, 0.6)', 1.2, [4, 5])
      ctx.fillStyle = '#f87171'
      ctx.beginPath()
      ctx.arc(sx, by + bh, 4, 0, Math.PI * 2)
      ctx.fill()
      label(ctx, `遏止电压 ${stopVolt.toFixed(2)} V`, sx, by - 4, {
        size: 9,
        color: '#f87171',
        align: 'center',
      })
    }
    strokeLine(ctx, bx, by + bh - (bh - 14) * (intensity / 100), bx + bw, by + bh - (bh - 14) * (intensity / 100), 'rgba(74, 222, 128, 0.45)', 1, [4, 5])
    label(ctx, '饱和光电流', bx + bw - 4, by + bh - (bh - 14) * (intensity / 100) - 4, {
      size: 9,
      color: '#4ade80',
      align: 'right',
    })
    label(ctx, 'I-U 特性曲线', bx, by - 10, { size: 10, color: MUTED })

    label(ctx, `ν = ${freq.toFixed(1)} × 10¹⁴ Hz`, 20, 30, { size: 13 })
    label(ctx, `逸出功 W₀ = ${work.toFixed(1)} eV`, 20, 50, { size: 11, color: MUTED })
    label(ctx, occurs ? '能发生光电效应' : '不能发生光电效应', w - 18, 30, {
      align: 'right',
      size: 12,
      color: occurs ? '#4ade80' : '#f87171',
    })
    label(ctx, `截止频率 ${threshold.toFixed(1)} × 10¹⁴ Hz`, w - 18, 50, { align: 'right', size: 10, color: MUTED })
  })

  return (
    <DemoShell
      wrapRef={wrapRef}
      canvasRef={canvasRef}
      controls={
        <>
          <Range label="入射光频率 ν" value={freq} display={`${freq.toFixed(1)} × 10¹⁴ Hz`} min={4} max={12} step={0.1} onChange={setFreq} />
          <Range label="入射光强" value={intensity} unit="%" min={10} max={100} step={5} onChange={setIntensity} />
          <Range label="阴极逸出功 W₀" value={work} display={`${work.toFixed(1)} eV`} min={1.8} max={5} step={0.1} onChange={setWork} />
        </>
      }
      readouts={[
        { label: '光子能量 hν', value: `${energy.toFixed(2)} eV` },
        { label: '逸出功 W₀', value: `${work.toFixed(1)} eV` },
        { label: '最大初动能', value: occurs ? `${kinetic.toFixed(2)} eV` : '0（未逸出）', color: '#38bdf8' },
        { label: '遏止电压', value: occurs ? `${stopVolt.toFixed(2)} V` : '—' },
        { label: '光电流', value: `${photoCurrent.toFixed(0)}%`, color: '#4ade80' },
      ]}
      note="光电效应能否发生只取决于入射光频率是否高于截止频率，与光强无关。发生时光电子最大初动能满足 Ek = hν − W₀，光强只影响单位时间逸出的电子数，即饱和光电流的大小。"
    />
  )
}

/* 7. 光谱与红外紫外 */
export function SpectrumDemo() {
  const [wl, setWl] = useState(550)
  const [refWl, setRefWl] = useState(650)
  const [mode, setMode] = useState('full')
  const geomRef = useRef({ x0: 50, x1: 390, lo: 300, hi: 1100, y0: 196 })

  const freq = 3000 / wl
  const photon = 1240 / wl
  const region = wl < 380 ? '紫外线' : wl > 780 ? '红外线' : '可见光'
  const app =
    wl < 380
      ? '杀菌消毒、验钞防伪、促进维生素 D 合成'
      : wl > 780
        ? '遥控器、热成像、红外遥感与加热'
        : '照明、摄影、植物光合作用与视觉'

  const { wrapRef, canvasRef } = useCanvas(440, ({ ctx, w, h, t }) => {
    background(ctx, w, h)
    const full = mode === 'full'
    const lo = full ? 300 : 380
    const hi = full ? 1100 : 780
    const x0 = 50
    const x1 = w - 50
    const barY = 196
    const barH = 52
    geomRef.current = { x0, x1, lo, hi, y0: barY }

    // 当前颜色光斑
    const cx = w / 2
    const cy = 108
    const grd = ctx.createRadialGradient(cx, cy, 4, cx, cy, 58)
    grd.addColorStop(0, waveColor(wl, 0.95))
    grd.addColorStop(0.55, waveColor(wl, 0.45))
    grd.addColorStop(1, waveColor(wl, 0))
    ctx.fillStyle = grd
    ctx.beginPath()
    ctx.arc(cx, cy, 58, 0, Math.PI * 2)
    ctx.fill()
    ctx.fillStyle = 'rgba(11, 18, 32, 0.7)'
    ctx.beginPath()
    ctx.arc(cx, cy, 40, 0, Math.PI * 2)
    ctx.fill()
    ctx.strokeStyle = waveColor(wl, 0.95)
    ctx.lineWidth = 2
    ctx.stroke()
    label(ctx, `${wl} nm`, cx, cy + 4, { size: 13, color: '#f8fafc', align: 'center' })
    label(ctx, colorName(wl), cx, cy + 60, { size: 11, color: waveColor(wl, 0.95), align: 'center' })

    // 连续光谱条
    const grad = ctx.createLinearGradient(x0, 0, x1, 0)
    for (let i = 0; i <= 60; i++) {
      const nm = lo + ((hi - lo) * i) / 60
      grad.addColorStop(i / 60, waveColor(nm, 1))
    }
    ctx.fillStyle = grad
    ctx.fillRect(x0, barY, x1 - x0, barH)
    ctx.strokeStyle = 'rgba(226, 232, 240, 0.45)'
    ctx.lineWidth = 1.5
    ctx.strokeRect(x0, barY, x1 - x0, barH)

    // 区域分界
    const at = (nm) => x0 + ((nm - lo) / (hi - lo)) * (x1 - x0)
    if (full) {
      strokeLine(ctx, at(380), barY - 6, at(380), barY + barH + 6, 'rgba(226, 232, 240, 0.55)', 1, [4, 4])
      strokeLine(ctx, at(780), barY - 6, at(780), barY + barH + 6, 'rgba(226, 232, 240, 0.55)', 1, [4, 4])
      label(ctx, '紫外', at(340), barY + barH + 20, { size: 10, color: '#c084fc', align: 'center' })
      label(ctx, '可见光', at(580), barY + barH + 20, { size: 10, color: '#fbbf24', align: 'center' })
      label(ctx, '红外', at(940), barY + barH + 20, { size: 10, color: '#f87171', align: 'center' })
      ;[300, 500, 700, 900, 1100].forEach((nm) => {
        label(ctx, `${nm}`, at(nm), barY - 10, { size: 9, color: MUTED, align: 'center' })
      })
    } else {
      label(ctx, '紫', at(410), barY + barH + 20, { size: 10, color: '#c084fc', align: 'center' })
      label(ctx, '绿', at(550), barY + barH + 20, { size: 10, color: '#4ade80', align: 'center' })
      label(ctx, '红', at(730), barY + barH + 20, { size: 10, color: '#f87171', align: 'center' })
      ;[400, 500, 600, 700].forEach((nm) => {
        label(ctx, `${nm}`, at(nm), barY - 10, { size: 9, color: MUTED, align: 'center' })
      })
    }

    // 参考波长
    if (refWl >= lo && refWl <= hi) {
      strokeLine(ctx, at(refWl), barY - 14, at(refWl), barY + barH, 'rgba(192, 132, 252, 0.75)', 1.5, [4, 4])
      label(ctx, `参考 ${refWl}`, at(refWl), barY + barH + 36, {
        size: 9,
        color: '#c084fc',
        align: 'center',
      })
    }

    // 当前波长标记
    const mx = at(clamp(wl, lo, hi))
    ctx.fillStyle = '#f8fafc'
    ctx.beginPath()
    ctx.moveTo(mx, barY - 22)
    ctx.lineTo(mx - 6, barY - 34)
    ctx.lineTo(mx + 6, barY - 34)
    ctx.closePath()
    ctx.fill()
    strokeLine(ctx, mx, barY - 34, mx, barY + barH, 'rgba(248, 250, 252, 0.85)', 2)

    // 信息面板
    ctx.fillStyle = 'rgba(15, 23, 42, 0.65)'
    ctx.beginPath()
    ctx.roundRect(50, 306, w - 100, 104, 10)
    ctx.fill()
    ctx.strokeStyle = 'rgba(148, 163, 184, 0.25)'
    ctx.lineWidth = 1
    ctx.stroke()
    label(ctx, `${region} · ${colorName(wl)}色`, 66, 330, { size: 12, color: waveColor(wl, 0.95) })
    label(ctx, `频率 ${freq.toFixed(1)} × 10¹⁴ Hz　光子能量 ${photon.toFixed(2)} eV`, 66, 354, {
      size: 11,
      color: 'rgba(226, 232, 240, 0.9)',
    })
    label(ctx, `典型应用：${app}`, 66, 378, { size: 10, color: MUTED })
    label(ctx, '拖动光谱条或使用滑块改变波长', 66, 398, { size: 9, color: 'rgba(148, 163, 184, 0.6)' })

    label(ctx, '电磁波谱与红外紫外', 20, 30, { size: 13 })
    label(ctx, full ? '全谱 300–1100 nm' : '可见光 380–780 nm', w - 18, 30, {
      align: 'right',
      size: 11,
      color: MUTED,
    })

    // 轻微呼吸光点，提示可交互
    const pulse = 0.7 + 0.3 * Math.sin(t * 2)
    ctx.fillStyle = `rgba(248, 250, 252, ${0.25 * pulse})`
    ctx.beginPath()
    ctx.arc(mx, barY - 34, 5 + pulse * 3, 0, Math.PI * 2)
    ctx.fill()
  })

  useEffect(() => {
    const canvas = canvasRef.current
    if (!canvas) return undefined
    const pick = (e) => {
      const g = geomRef.current
      const rect = canvas.getBoundingClientRect()
      const x = e.clientX - rect.left
      const y = e.clientY - rect.top
      if (y < g.y0 - 42 || y > g.y0 + 72) return
      const k = clamp((x - g.x0) / Math.max(1, g.x1 - g.x0), 0, 1)
      setWl(Math.round(g.lo + k * (g.hi - g.lo)))
    }
    let dragging = false
    const down = (e) => {
      dragging = true
      pick(e)
    }
    const move = (e) => {
      if (dragging) pick(e)
    }
    const up = () => {
      dragging = false
    }
    canvas.addEventListener('pointerdown', down)
    window.addEventListener('pointermove', move)
    window.addEventListener('pointerup', up)
    window.addEventListener('pointercancel', up)
    return () => {
      canvas.removeEventListener('pointerdown', down)
      window.removeEventListener('pointermove', move)
      window.removeEventListener('pointerup', up)
      window.removeEventListener('pointercancel', up)
    }
  }, [canvasRef, mode])

  return (
    <DemoShell
      wrapRef={wrapRef}
      canvasRef={canvasRef}
      controls={
        <>
          <Range label="波长 λ" value={wl} unit=" nm" min={300} max={1100} step={1} onChange={setWl} />
          <Range label="参考波长" value={refWl} unit=" nm" min={300} max={1100} step={1} onChange={setRefWl} />
          <Choice
            label="显示范围"
            value={mode}
            options={[
              { value: 'full', label: '全谱' },
              { value: 'visible', label: '可见光' },
            ]}
            onChange={setMode}
          />
        </>
      }
      readouts={[
        { label: '波长 λ', value: `${wl} nm`, color: waveColor(wl, 0.95) },
        { label: '频率 ν', value: `${freq.toFixed(1)} × 10¹⁴ Hz` },
        { label: '光子能量', value: `${photon.toFixed(2)} eV` },
        { label: '光谱区域', value: region },
        { label: '可见颜色', value: wl < 380 || wl > 780 ? '不可见' : `${colorName(wl)}色` },
      ]}
      note="可见光只是电磁波谱中很窄的一段，波长约 380–780 nm，红光波长长、紫光波长短。红外线热效应显著，常用于遥控和热成像；紫外线能杀菌并使荧光物质发光，但过量照射会伤害皮肤和眼睛。"
    />
  )
}

/* 8. 相机与景深 */
export function CameraDemo() {
  const [aperture, setAperture] = useState(2.8)
  const [focal, setFocal] = useState(50)
  const [u, setU] = useState(1.5)

  const coc = 0.03
  const hyper = (focal * focal) / (aperture * coc) + focal
  const uu = u * 1000
  const near = (hyper * uu) / (hyper + uu)
  const far = uu < hyper ? (hyper * uu) / (hyper - uu) : Infinity
  const dof = far - near
  const apDiameter = focal / aperture
  const exposure = (5.6 / aperture) ** 2

  const fmtM = (mm) => (Number.isFinite(mm) ? `${(mm / 1000).toFixed(2)} m` : '∞')

  const { wrapRef, canvasRef } = useCanvas(440, ({ ctx, w, h, t }) => {
    background(ctx, w, h)
    const axis = 172
    const lx = w - 124
    const sensorX = lx + 46
    const apPx = clamp(apDiameter * 1.4, 5, 66)
    const ox = clamp(lx - 80 - (u / 10) * 160, 44, lx - 66)
    const tipY = axis - 46

    // 地面
    strokeLine(ctx, 24, axis + 48, w - 18, axis + 48, 'rgba(148, 163, 184, 0.28)', 2)

    // 物体（小树）
    ctx.strokeStyle = 'rgba(180, 83, 9, 0.9)'
    ctx.lineWidth = 5
    ctx.beginPath()
    ctx.moveTo(ox, axis + 48)
    ctx.lineTo(ox, axis + 6)
    ctx.stroke()
    ctx.fillStyle = 'rgba(34, 197, 94, 0.75)'
    ctx.strokeStyle = 'rgba(134, 239, 172, 0.85)'
    ctx.lineWidth = 1.5
    ctx.beginPath()
    ctx.arc(ox, axis - 8, 22, 0, Math.PI * 2)
    ctx.arc(ox - 13, axis + 4, 14, 0, Math.PI * 2)
    ctx.arc(ox + 13, axis + 4, 14, 0, Math.PI * 2)
    ctx.fill()
    ctx.stroke()
    label(ctx, '物体', ox, axis - 36, { size: 10, color: '#4ade80', align: 'center' })
    label(ctx, `${u.toFixed(1)} m`, ox, axis + 66, { size: 10, color: '#fbbf24', align: 'center' })

    // 相机机身
    ctx.fillStyle = 'rgba(30, 41, 59, 0.95)'
    ctx.strokeStyle = 'rgba(148, 163, 184, 0.75)'
    ctx.lineWidth = 1.5
    ctx.beginPath()
    ctx.roundRect(lx + 10, axis - 44, w - lx - 40, 88, 8)
    ctx.fill()
    ctx.stroke()
    ctx.fillStyle = 'rgba(15, 23, 42, 0.9)'
    ctx.fillRect(lx + 22, axis - 52, 26, 10)

    // 镜头
    drawLens(ctx, lx, axis, 60, CYAN)
    ctx.strokeStyle = 'rgba(148, 163, 184, 0.8)'
    ctx.lineWidth = 3
    ctx.beginPath()
    ctx.moveTo(lx - 2, axis - apPx / 2)
    ctx.lineTo(lx - 2, axis + apPx / 2)
    ctx.stroke()
    label(ctx, `镜头 ${focal} mm`, lx, axis - 70, { size: 10, color: '#7dd3fc', align: 'center' })
    label(ctx, `f/${aperture}`, lx, axis + 72, { size: 10, color: '#fbbf24', align: 'center' })

    // 传感器
    ctx.strokeStyle = 'rgba(248, 113, 113, 0.9)'
    ctx.lineWidth = 4
    ctx.beginPath()
    ctx.moveTo(sensorX, axis - 32)
    ctx.lineTo(sensorX, axis + 32)
    ctx.stroke()
    label(ctx, '传感器', sensorX + 8, axis - 40, { size: 9, color: '#f87171' })

    // 光锥
    ctx.fillStyle = 'rgba(56, 189, 248, 0.1)'
    ctx.beginPath()
    ctx.moveTo(ox, tipY)
    ctx.lineTo(lx, axis - apPx / 2)
    ctx.lineTo(sensorX, axis + 30)
    ctx.lineTo(lx, axis + apPx / 2)
    ctx.closePath()
    ctx.fill()
    strokeLine(ctx, ox, tipY, lx, axis - apPx / 2, 'rgba(56, 189, 248, 0.55)', 1.3)
    strokeLine(ctx, ox, tipY, lx, axis + apPx / 2, 'rgba(56, 189, 248, 0.55)', 1.3)
    strokeLine(ctx, lx, axis - apPx / 2, sensorX, axis + 30, 'rgba(251, 191, 36, 0.7)', 1.3)
    strokeLine(ctx, lx, axis + apPx / 2, sensorX, axis + 30, 'rgba(251, 191, 36, 0.7)', 1.3)
    label(ctx, '光圈', lx - 8, axis - apPx / 2 - 6, { size: 9, color: '#fbbf24', align: 'right' })

    // 景深标尺
    const rx0 = 46
    const rx1 = w - 46
    const ry = 314
    const dpos = (m) => rx0 + Math.sqrt(clamp((m - 0.3) / 9.7, 0, 1)) * (rx1 - rx0)
    strokeLine(ctx, rx0, ry, rx1, ry, 'rgba(148, 163, 184, 0.45)', 1.5)
    ;[0.5, 1, 2, 5, 10].forEach((d) => {
      strokeLine(ctx, dpos(d), ry - 4, dpos(d), ry + 4, 'rgba(148, 163, 184, 0.5)', 1)
      label(ctx, `${d}`, dpos(d), ry + 16, { size: 9, color: MUTED, align: 'center' })
    })
    label(ctx, '物距 / m', rx1, ry + 16, { size: 9, color: MUTED, align: 'right' })

    const nPos = dpos(clamp(near / 1000, 0.3, 10))
    const fPos = Number.isFinite(far) ? dpos(clamp(far / 1000, 0.3, 10)) : rx1
    ctx.fillStyle = 'rgba(74, 222, 128, 0.35)'
    ctx.fillRect(nPos, ry - 9, Math.max(3, fPos - nPos), 18)
    ctx.strokeStyle = 'rgba(74, 222, 128, 0.9)'
    ctx.lineWidth = 1.5
    ctx.strokeRect(nPos, ry - 9, Math.max(3, fPos - nPos), 18)
    label(ctx, '景深范围', (nPos + fPos) / 2, ry - 16, { size: 9, color: '#4ade80', align: 'center' })

    ctx.fillStyle = '#fbbf24'
    ctx.beginPath()
    ctx.moveTo(dpos(clamp(u, 0.3, 10)), ry - 22)
    ctx.lineTo(dpos(clamp(u, 0.3, 10)) - 5, ry - 32)
    ctx.lineTo(dpos(clamp(u, 0.3, 10)) + 5, ry - 32)
    ctx.closePath()
    ctx.fill()

    // 曝光条
    const exFrac = clamp(1 - Math.log2(aperture / 1.4) / 4, 0.06, 1)
    const ey = 378
    ctx.fillStyle = 'rgba(15, 23, 42, 0.9)'
    ctx.fillRect(rx0, ey, rx1 - rx0, 12)
    ctx.fillStyle = 'rgba(251, 191, 36, 0.8)'
    ctx.fillRect(rx0, ey, (rx1 - rx0) * exFrac, 12)
    ctx.strokeStyle = 'rgba(148, 163, 184, 0.4)'
    ctx.lineWidth = 1
    ctx.strokeRect(rx0, ey, rx1 - rx0, 12)
    label(ctx, '进光量', rx0, ey - 6, { size: 9, color: MUTED })
    label(ctx, `f/${aperture} · 约 ${exposure > 99 ? '>99' : exposure.toFixed(1)}×（相对 f/5.6）`, rx1, ey - 6, {
      size: 9,
      color: '#fbbf24',
      align: 'right',
    })

    // 呼吸光点
    const pulse = 0.5 + 0.5 * Math.sin(t * 2)
    ctx.fillStyle = `rgba(251, 191, 36, ${0.3 + pulse * 0.5})`
    ctx.beginPath()
    ctx.arc(ox, tipY, 3 + pulse * 1.6, 0, Math.PI * 2)
    ctx.fill()

    label(ctx, `景深 ${Number.isFinite(dof) ? `${(dof / 1000).toFixed(2)} m` : '∞'}`, 20, 30, { size: 13 })
    label(ctx, `近界 ${fmtM(near)} · 远界 ${fmtM(far)}`, 20, 50, { size: 10, color: MUTED })
    label(ctx, `有效孔径 ${apDiameter.toFixed(1)} mm`, w - 18, 30, { align: 'right', size: 12, color: '#38bdf8' })
  })

  return (
    <DemoShell
      wrapRef={wrapRef}
      canvasRef={canvasRef}
      controls={
        <>
          <Choice
            label="光圈 F 数"
            value={aperture}
            options={[1.4, 2, 2.8, 4, 5.6, 8, 11].map((n) => ({ value: n, label: `f/${n}` }))}
            onChange={setAperture}
          />
          <Range label="镜头焦距" value={focal} unit=" mm" min={24} max={85} step={1} onChange={setFocal} />
          <Range label="物距" value={u} display={`${u.toFixed(1)} m`} min={0.5} max={10} step={0.1} onChange={setU} />
        </>
      }
      readouts={[
        { label: '景深近界', value: fmtM(near), color: '#4ade80' },
        { label: '景深远界', value: fmtM(far), color: '#4ade80' },
        { label: '景深范围', value: Number.isFinite(dof) ? `${(dof / 1000).toFixed(2)} m` : '∞' },
        { label: '有效孔径', value: `${apDiameter.toFixed(1)} mm` },
        { label: '相对曝光', value: `${exposure.toFixed(1)}×` },
      ]}
      note="光圈 F 数等于焦距除以有效孔径。F 数越大，光圈越小，进光量越少，但景深越大；焦距越长、物距越近，景深越小。拍摄人像常用大光圈虚化背景，拍风景则用小光圈获得更大的清晰范围。"
    />
  )
}
