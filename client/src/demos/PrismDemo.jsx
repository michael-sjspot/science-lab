import { useEffect, useRef, useState } from 'react'

const H = 500
const SPECTRUM = [
  { nm: 650, rgb: '255, 70, 70' },
  { nm: 610, rgb: '255, 130, 60' },
  { nm: 570, rgb: '255, 220, 70' },
  { nm: 530, rgb: '90, 220, 100' },
  { nm: 490, rgb: '70, 200, 255' },
  { nm: 450, rgb: '80, 120, 255' },
  { nm: 410, rgb: '160, 90, 255' },
]

const D2R = Math.PI / 180
const R2D = 180 / Math.PI

function refract(d, normal, eta) {
  const cosi = -(d.x * normal.x + d.y * normal.y)
  const sin2 = eta * eta * (1 - cosi * cosi)
  if (cosi <= 0 || sin2 > 1) return null
  const cost = Math.sqrt(1 - sin2)
  return {
    x: eta * d.x + (eta * cosi - cost) * normal.x,
    y: eta * d.y + (eta * cosi - cost) * normal.y,
  }
}

function raySeg(p, d, a, b) {
  const den = d.x * (b.y - a.y) - d.y * (b.x - a.x)
  if (Math.abs(den) < 1e-9) return null
  const t = ((a.x - p.x) * (b.y - a.y) - (a.y - p.y) * (b.x - a.x)) / den
  const u = ((a.x - p.x) * d.y - (a.y - p.y) * d.x) / den
  if (t <= 0 || u < 0 || u > 1) return null
  return { x: p.x + d.x * t, y: p.y + d.y * t, u }
}

export default function PrismDemo() {
  const wrapRef = useRef(null)
  const canvasRef = useRef(null)
  const [angle, setAngle] = useState(52)

  const ui = useRef({ angle: 52 })
  useEffect(() => {
    ui.current = { angle }
  }, [angle])

  useEffect(() => {
    const canvas = canvasRef.current
    const wrap = wrapRef.current
    if (!canvas || !wrap) return

    let raf = 0
    const loop = () => {
      const rect = wrap.getBoundingClientRect()
      const w = Math.max(340, rect.width)
      const dpr = window.devicePixelRatio || 1
      if (canvas.width !== Math.round(w * dpr) || canvas.height !== Math.round(H * dpr)) {
        canvas.width = Math.round(w * dpr)
        canvas.height = Math.round(H * dpr)
        canvas.style.height = `${H}px`
      }
      const ctx = canvas.getContext('2d')
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
      ctx.clearRect(0, 0, w, H)

      const { angle: i1 } = ui.current

      ctx.fillStyle = '#0b1220'
      ctx.fillRect(0, 0, w, H)
      ctx.strokeStyle = 'rgba(148, 163, 184, 0.05)'
      for (let x = 0; x < w; x += 38) {
        ctx.beginPath()
        ctx.moveTo(x, 0)
        ctx.lineTo(x, H)
        ctx.stroke()
      }
      for (let y = 0; y < H; y += 38) {
        ctx.beginPath()
        ctx.moveTo(0, y)
        ctx.lineTo(w, y)
        ctx.stroke()
      }

      // 棱镜几何
      const cx = Math.max(250, w * 0.42)
      const cy = H * 0.54
      const S = Math.min(240, Math.max(170, w * 0.3))
      const h = (S * Math.sqrt(3)) / 2
      const apex = { x: cx, y: cy - (h * 2) / 3 }
      const baseL = { x: cx - S / 2, y: cy + h / 3 }
      const baseR = { x: cx + S / 2, y: cy + h / 3 }
      const P = { x: (apex.x + baseL.x) / 2, y: (apex.y + baseL.y) / 2 }

      // 入射方向：与左表面法线夹角 i1
      const dAng = (30 - i1) * D2R
      const d = { x: Math.cos(dAng), y: Math.sin(dAng) }
      const inStart = { x: P.x - d.x * 300, y: P.y - d.y * 300 }

      // 左表面的外法线（指向空气）
      const nLeftOut = { x: Math.cos(210 * D2R), y: Math.sin(210 * D2R) }
      // 右表面的内法线（指向玻璃）
      const nRightIn = { x: Math.cos(150 * D2R), y: Math.sin(150 * D2R) }

      // 棱镜玻璃
      const glass = ctx.createLinearGradient(apex.x, apex.y, baseR.x, baseR.y)
      glass.addColorStop(0, 'rgba(165, 180, 252, 0.2)')
      glass.addColorStop(1, 'rgba(56, 189, 248, 0.1)')
      ctx.beginPath()
      ctx.moveTo(apex.x, apex.y)
      ctx.lineTo(baseL.x, baseL.y)
      ctx.lineTo(baseR.x, baseR.y)
      ctx.closePath()
      ctx.fillStyle = glass
      ctx.fill()
      ctx.strokeStyle = 'rgba(199, 210, 254, 0.75)'
      ctx.lineWidth = 2
      ctx.stroke()

      // 白光入射
      ctx.save()
      ctx.strokeStyle = 'rgba(248, 250, 252, 0.95)'
      ctx.lineWidth = 3
      ctx.shadowColor = 'rgba(226, 232, 240, 0.8)'
      ctx.shadowBlur = 12
      ctx.beginPath()
      ctx.moveTo(inStart.x, inStart.y)
      ctx.lineTo(P.x, P.y)
      ctx.stroke()
      ctx.restore()

      ctx.fillStyle = 'rgba(226, 232, 240, 0.9)'
      ctx.font = '600 12.5px "Segoe UI", sans-serif'
      const labelX = Math.max(20, inStart.x + 8)
      const labelT = (labelX - inStart.x) / (P.x - inStart.x)
      ctx.fillText('白光', labelX, inStart.y + (P.y - inStart.y) * labelT - 10)

      // 各色光追迹
      const rays = []
      for (const color of SPECTRUM) {
        const n = 1.5 + 12000 / (color.nm * color.nm)
        const inside = refract(d, nLeftOut, 1 / n)
        if (!inside) continue
        const hit = raySeg(P, inside, apex, baseR) || raySeg(P, inside, baseL, baseR)
        if (!hit) continue
        const out = refract(inside, nRightIn, n)
        if (!out) {
          rays.push({ ...color, q: hit, dir: null, n })
        } else {
          rays.push({ ...color, q: hit, dir: out, n })
        }
      }

      // 内部光束
      const valid = rays.filter((r) => r.dir)
      if (valid.length) {
        const qAvg = valid.reduce(
          (acc, r) => ({ x: acc.x + r.q.x / valid.length, y: acc.y + r.q.y / valid.length }),
          { x: 0, y: 0 },
        )
        const base = valid[Math.floor(valid.length / 2)]
        const baseAng = Math.atan2(base.dir.y, base.dir.x) * R2D

        ctx.save()
        ctx.globalCompositeOperation = 'lighter'
        ctx.lineCap = 'round'
        for (const r of rays) {
          if (!r.dir) continue
          const ang = Math.atan2(r.dir.y, r.dir.x) * R2D
          const shown = (baseAng + (ang - baseAng) * 1.9) * D2R
          const len = Math.hypot(w - qAvg.x, H * 0.5 - qAvg.y) + 90
          const ex = qAvg.x + Math.cos(shown) * len
          const ey = qAvg.y + Math.sin(shown) * len
          const grad = ctx.createLinearGradient(qAvg.x, qAvg.y, ex, ey)
          grad.addColorStop(0, `rgba(${r.rgb}, 0.95)`)
          grad.addColorStop(0.55, `rgba(${r.rgb}, 0.75)`)
          grad.addColorStop(1, `rgba(${r.rgb}, 0.05)`)
          ctx.strokeStyle = grad
          ctx.lineWidth = 3.2
          ctx.shadowColor = `rgba(${r.rgb}, 0.8)`
          ctx.shadowBlur = 14
          ctx.beginPath()
          ctx.moveTo(qAvg.x, qAvg.y)
          ctx.lineTo(ex, ey)
          ctx.stroke()
        }
        ctx.restore()

        // 玻璃内光线
        ctx.save()
        ctx.strokeStyle = 'rgba(226, 232, 240, 0.35)'
        ctx.lineWidth = 2
        ctx.beginPath()
        ctx.moveTo(P.x, P.y)
        ctx.lineTo(qAvg.x, qAvg.y)
        ctx.stroke()
        ctx.restore()

        // 出射点光斑
        ctx.fillStyle = 'rgba(248, 250, 252, 0.95)'
        ctx.beginPath()
        ctx.arc(qAvg.x, qAvg.y, 3, 0, Math.PI * 2)
        ctx.fill()
      }

      // 入射角标注
      ctx.strokeStyle = 'rgba(148, 163, 184, 0.55)'
      ctx.setLineDash([4, 5])
      ctx.beginPath()
      ctx.moveTo(P.x, P.y)
      ctx.lineTo(P.x + nLeftOut.x * 90, P.y + nLeftOut.y * 90)
      ctx.stroke()
      ctx.setLineDash([])
      ctx.fillStyle = 'rgba(148, 163, 184, 0.8)'
      ctx.font = '11px "Segoe UI", sans-serif'
      ctx.fillText(`i = ${i1}°`, P.x - 30, P.y - 58)

      // 顶部说明
      ctx.fillStyle = 'rgba(226, 232, 240, 0.9)'
      ctx.font = '600 13px "Segoe UI", sans-serif'
      ctx.fillText('白光', 24, 32)
      ctx.fillStyle = 'rgba(148, 163, 184, 0.8)'
      ctx.font = '12px "Segoe UI", sans-serif'
      ctx.fillText('→ 三棱镜 → 七色光谱', 58, 32)

      if (rays.some((r) => !r.dir)) {
        ctx.fillStyle = 'rgba(251, 191, 36, 0.9)'
        ctx.font = '600 12px "Segoe UI", sans-serif'
        ctx.fillText('部分颜色发生全反射', 24, H - 20)
      } else {
        ctx.fillStyle = 'rgba(148, 163, 184, 0.8)'
        ctx.font = '12px "Segoe UI", sans-serif'
        ctx.fillText('紫光偏折最大，红光偏折最小（色散角度已放大显示）', 24, H - 20)
      }

      raf = requestAnimationFrame(loop)
    }

    raf = requestAnimationFrame(loop)
    return () => cancelAnimationFrame(raf)
  }, [])

  return (
    <div className="demo-stage">
      <div className="canvas-wrap" ref={wrapRef}>
        <canvas ref={canvasRef} className="demo-canvas" />
      </div>

      <div className="controls">
        <div className="control" style={{ flexBasis: '100%' }}>
          <label>
            <span>入射角（相对左表面法线）</span>
            <strong>{angle}°</strong>
          </label>
          <input
            type="range"
            min={40}
            max={70}
            step={1}
            value={angle}
            onChange={(e) => setAngle(Number(e.target.value))}
          />
        </div>
      </div>

      <div className="readouts">
        <div className="readout">
          <span>入射角</span>
          <strong>{angle}°</strong>
        </div>
        <div className="readout">
          <span>棱镜顶角</span>
          <strong>60°</strong>
        </div>
        <div className="readout">
          <span>玻璃折射率</span>
          <strong>1.50–1.58</strong>
        </div>
        <div className="readout">
          <span>色散</span>
          <strong>紫光偏折更大</strong>
        </div>
      </div>

      <p className="demo-footnote">
        同一束白光进入玻璃后，紫光折射率更大，偏折得更厉害，于是从另一面射出时被展开成光谱。
        图中的色散角度做了放大处理，方便观察；真实棱镜的色散要窄得多。
      </p>
    </div>
  )
}
