import { useEffect, useRef, useState } from 'react'

const H = 500
const MAX_DROPS = 400
const C = 0.1
const V0 = 0.02

function phAt(v) {
  const nOH0 = V0 * C
  const nH = (v / 1000) * C
  const vol = V0 + v / 1000
  const diff = nOH0 - nH
  if (Math.abs(diff) < 1e-10) return 7
  if (diff > 0) return 14 + Math.log10(diff / vol)
  return -Math.log10(-diff / vol)
}

function liquidColor(ph, indicator) {
  if (indicator === 'phenolphthalein') {
    if (ph >= 10) return 'rgba(236, 72, 153, 0.6)'
    if (ph >= 8.2) {
      const t = (ph - 8.2) / 1.8
      return `rgba(236, 72, 153, ${0.12 + t * 0.45})`
    }
    return 'rgba(125, 211, 252, 0.16)'
  }
  if (ph < 3.1) return 'rgba(239, 68, 68, 0.55)'
  if (ph < 4.4) {
    const t = (ph - 3.1) / 1.3
    return `rgba(${Math.round(239 - t * 12)}, ${Math.round(68 + t * 136)}, ${Math.round(68 + t * 40)}, 0.52)`
  }
  return 'rgba(250, 204, 21, 0.45)'
}

export default function TitrationDemo() {
  const wrapRef = useRef(null)
  const canvasRef = useRef(null)

  const [drops, setDrops] = useState(0)
  const [indicator, setIndicator] = useState('phenolphthalein')
  const [auto, setAuto] = useState(false)

  const ui = useRef({ drops: 0, indicator: 'phenolphthalein' })
  useEffect(() => {
    ui.current = { drops, indicator }
  }, [drops, indicator])

  const dropRef = useRef({ active: false, y: 0 })

  useEffect(() => {
    if (!auto) return
    const id = setInterval(() => {
      setDrops((d) => {
        if (d >= MAX_DROPS) return d
        dropRef.current = { active: true, y: 236 }
        return d + 1
      })
    }, 80)
    return () => clearInterval(id)
  }, [auto])

  useEffect(() => {
    if (drops >= MAX_DROPS && auto) setAuto(false)
  }, [drops, auto])

  const addDrop = () => {
    if (drops >= MAX_DROPS) return
    dropRef.current = { active: true, y: 236 }
    setDrops((d) => Math.min(MAX_DROPS, d + 1))
  }

  const volume = drops / 10
  const ph = phAt(volume)
  const status = volume < 19.95 ? '碱性' : volume > 20.05 ? '酸性' : '等当点附近'

  useEffect(() => {
    const canvas = canvasRef.current
    const wrap = wrapRef.current
    if (!canvas || !wrap) return
    let raf = 0

    const loop = () => {
      const rect = wrap.getBoundingClientRect()
      const w = Math.max(320, rect.width)
      const dpr = window.devicePixelRatio || 1
      if (canvas.width !== Math.round(w * dpr) || canvas.height !== Math.round(H * dpr)) {
        canvas.width = Math.round(w * dpr)
        canvas.height = Math.round(H * dpr)
        canvas.style.height = `${H}px`
      }
      const ctx = canvas.getContext('2d')
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
      ctx.clearRect(0, 0, w, H)

      const { drops: d, indicator: ind } = ui.current
      const v = d / 10
      const phNow = phAt(v)
      const cx = Math.max(96, w * 0.2)
      const color = liquidColor(phNow, ind)

      ctx.fillStyle = '#0b1220'
      ctx.fillRect(0, 0, w, H)

      // 网格
      ctx.strokeStyle = 'rgba(148, 163, 184, 0.06)'
      ctx.lineWidth = 1
      for (let x = 0; x < w; x += 40) {
        ctx.beginPath()
        ctx.moveTo(x, 0)
        ctx.lineTo(x, H)
        ctx.stroke()
      }
      for (let y = 0; y < H; y += 40) {
        ctx.beginPath()
        ctx.moveTo(0, y)
        ctx.lineTo(w, y)
        ctx.stroke()
      }

      // ---- 左侧装置 ----
      // 支架
      ctx.strokeStyle = 'rgba(100, 116, 139, 0.75)'
      ctx.lineWidth = 3
      ctx.beginPath()
      ctx.moveTo(cx - 96, 60)
      ctx.lineTo(cx - 96, 430)
      ctx.stroke()
      ctx.beginPath()
      ctx.moveTo(cx - 96, 112)
      ctx.lineTo(cx - 14, 112)
      ctx.stroke()
      ctx.fillStyle = 'rgba(100, 116, 139, 0.75)'
      ctx.fillRect(cx - 106, 426, 130, 8)

      // 滴定管
      const tubeTop = 44
      const tubeH = 162
      ctx.strokeStyle = 'rgba(203, 213, 225, 0.85)'
      ctx.lineWidth = 2
      ctx.beginPath()
      ctx.roundRect(cx - 13, tubeTop, 26, tubeH, 7)
      ctx.stroke()

      const levelY = tubeTop + 6 + (v / 40) * (tubeH - 26)
      ctx.save()
      ctx.beginPath()
      ctx.roundRect(cx - 11, tubeTop + 2, 22, tubeH - 4, 6)
      ctx.clip()
      ctx.fillStyle = 'rgba(125, 211, 252, 0.3)'
      ctx.fillRect(cx - 11, levelY, 22, tubeTop + tubeH - levelY)
      ctx.restore()

      // 滴定管刻度
      ctx.strokeStyle = 'rgba(148, 163, 184, 0.55)'
      ctx.lineWidth = 1
      for (let i = 0; i < 10; i++) {
        const y = tubeTop + 12 + i * 14
        ctx.beginPath()
        ctx.moveTo(cx + 13, y)
        ctx.lineTo(cx + (i % 5 === 0 ? 22 : 18), y)
        ctx.stroke()
      }

      // 尖嘴
      ctx.strokeStyle = 'rgba(203, 213, 225, 0.85)'
      ctx.lineWidth = 2
      ctx.beginPath()
      ctx.moveTo(cx - 7, tubeTop + tubeH)
      ctx.lineTo(cx, tubeTop + tubeH + 26)
      ctx.lineTo(cx + 7, tubeTop + tubeH)
      ctx.stroke()

      // 滴落动画
      const dr = dropRef.current
      if (dr.active) {
        dr.y += 7
        if (dr.y > 372) dr.active = false
        ctx.fillStyle = ind === 'phenolphthalein' ? 'rgba(125, 211, 252, 0.9)' : 'rgba(250, 204, 21, 0.9)'
        ctx.beginPath()
        ctx.ellipse(cx, dr.y, 3.5, 5.5, 0, 0, Math.PI * 2)
        ctx.fill()
      }

      // 烧杯
      const beakerTop = 300
      const beakerBottom = 418
      ctx.strokeStyle = 'rgba(203, 213, 225, 0.85)'
      ctx.lineWidth = 2.5
      ctx.beginPath()
      ctx.moveTo(cx - 62, beakerTop)
      ctx.lineTo(cx - 56, beakerBottom)
      ctx.lineTo(cx + 56, beakerBottom)
      ctx.lineTo(cx + 62, beakerTop)
      ctx.stroke()
      ctx.beginPath()
      ctx.ellipse(cx, beakerTop, 62, 8, 0, 0, Math.PI * 2)
      ctx.stroke()

      // 液体
      const liquidTop = 372 - (v / 40) * 12
      ctx.save()
      ctx.beginPath()
      ctx.moveTo(cx - 60, liquidTop)
      ctx.lineTo(cx - 55, beakerBottom - 2)
      ctx.lineTo(cx + 55, beakerBottom - 2)
      ctx.lineTo(cx + 60, liquidTop)
      ctx.closePath()
      ctx.fillStyle = color
      ctx.fill()
      ctx.restore()
      ctx.strokeStyle = 'rgba(226, 232, 240, 0.25)'
      ctx.lineWidth = 1
      ctx.beginPath()
      ctx.ellipse(cx, liquidTop, 60, 6, 0, 0, Math.PI * 2)
      ctx.stroke()

      // 标签
      ctx.fillStyle = 'rgba(148, 163, 184, 0.75)'
      ctx.font = '11px "Segoe UI", sans-serif'
      ctx.fillText('HCl 0.100 mol/L', cx - 46, 30)
      ctx.fillText('NaOH 20.0 mL', cx - 44, 452)

      // ---- 右侧曲线 ----
      const x0 = Math.max(250, w * 0.52)
      const x1 = w - 26
      const yTop = 46
      const yBot = H - 52
      const X = (ml) => x0 + (ml / 40) * (x1 - x0)
      const Y = (p) => yBot - (p / 14) * (yBot - yTop)

      // 坐标轴
      ctx.strokeStyle = 'rgba(148, 163, 184, 0.55)'
      ctx.lineWidth = 1
      ctx.beginPath()
      ctx.moveTo(x0, yTop)
      ctx.lineTo(x0, yBot)
      ctx.lineTo(x1, yBot)
      ctx.stroke()

      // 网格与刻度
      ctx.font = '10.5px "Segoe UI", sans-serif'
      for (let p = 0; p <= 14; p += 2) {
        const y = Y(p)
        ctx.strokeStyle = 'rgba(148, 163, 184, 0.12)'
        ctx.beginPath()
        ctx.moveTo(x0, y)
        ctx.lineTo(x1, y)
        ctx.stroke()
        ctx.fillStyle = 'rgba(148, 163, 184, 0.65)'
        ctx.fillText(String(p), x0 - 20, y + 4)
      }
      for (let ml = 0; ml <= 40; ml += 10) {
        const x = X(ml)
        ctx.strokeStyle = 'rgba(148, 163, 184, 0.12)'
        ctx.beginPath()
        ctx.moveTo(x, yTop)
        ctx.lineTo(x, yBot)
        ctx.stroke()
        ctx.fillStyle = 'rgba(148, 163, 184, 0.65)'
        ctx.fillText(String(ml), x - 6, yBot + 16)
      }
      ctx.fillStyle = 'rgba(148, 163, 184, 0.75)'
      ctx.fillText('pH', x0 - 24, yTop - 12)
      ctx.fillText('V(HCl) / mL', x1 - 66, yBot + 32)

      // 理论曲线
      ctx.strokeStyle = 'rgba(56, 189, 248, 0.9)'
      ctx.lineWidth = 2
      ctx.beginPath()
      for (let ml = 0; ml <= 40; ml += 0.05) {
        const x = X(ml)
        const y = Y(phAt(ml))
        if (ml === 0) ctx.moveTo(x, y)
        else ctx.lineTo(x, y)
      }
      ctx.stroke()

      // 等当点
      ctx.strokeStyle = 'rgba(250, 204, 21, 0.55)'
      ctx.setLineDash([4, 5])
      ctx.beginPath()
      ctx.moveTo(X(20), yTop)
      ctx.lineTo(X(20), yBot)
      ctx.stroke()
      ctx.setLineDash([])
      ctx.fillStyle = 'rgba(250, 204, 21, 0.8)'
      ctx.font = '10.5px "Segoe UI", sans-serif'
      ctx.fillText('等当点 20 mL', X(20) + 5, yTop + 14)

      // 当前点
      const cpx = X(v)
      const cpy = Y(phNow)
      ctx.save()
      ctx.shadowColor = 'rgba(244, 114, 182, 0.9)'
      ctx.shadowBlur = 10
      ctx.fillStyle = '#f472b6'
      ctx.beginPath()
      ctx.arc(cpx, cpy, 5, 0, Math.PI * 2)
      ctx.fill()
      ctx.restore()
      ctx.strokeStyle = 'rgba(252, 231, 243, 0.9)'
      ctx.lineWidth = 1.5
      ctx.beginPath()
      ctx.arc(cpx, cpy, 5, 0, Math.PI * 2)
      ctx.stroke()

      // 当前读数
      ctx.fillStyle = 'rgba(226, 232, 240, 0.9)'
      ctx.font = '600 14px "Segoe UI", sans-serif'
      ctx.fillText(`pH = ${phNow.toFixed(2)}`, x1 - 108, yTop - 12)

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
        <div className="control control-actions">
          <button className="btn primary small" onClick={addDrop} disabled={drops >= MAX_DROPS}>
            滴加一滴
          </button>
          <button className="btn ghost small" onClick={() => setAuto((a) => !a)}>
            {auto ? '停止滴加' : '连续滴加'}
          </button>
          <button
            className="btn ghost small"
            onClick={() => {
              setAuto(false)
              setDrops(0)
            }}
          >
            重置
          </button>
        </div>
        <div className="control">
          <label>
            <span>指示剂</span>
            <strong>{indicator === 'phenolphthalein' ? '酚酞' : '甲基橙'}</strong>
          </label>
          <div className="segmented">
            <button
              className={indicator === 'phenolphthalein' ? 'active' : ''}
              onClick={() => setIndicator('phenolphthalein')}
            >
              酚酞
            </button>
            <button
              className={indicator === 'methylorange' ? 'active' : ''}
              onClick={() => setIndicator('methylorange')}
            >
              甲基橙
            </button>
          </div>
        </div>
      </div>

      <div className="readouts">
        <div className="readout">
          <span>已加入盐酸</span>
          <strong>{volume.toFixed(1)} mL</strong>
        </div>
        <div className="readout">
          <span>当前 pH</span>
          <strong>{ph.toFixed(2)}</strong>
        </div>
        <div className="readout">
          <span>溶液性质</span>
          <strong>{status}</strong>
        </div>
        <div className="readout">
          <span>指示剂颜色</span>
          <strong>
            {indicator === 'phenolphthalein'
              ? ph >= 8.2
                ? '粉红'
                : '无色'
              : ph < 3.1
                ? '红色'
                : ph > 4.4
                  ? '黄色'
                  : '橙色'}
          </strong>
        </div>
      </div>

      <p className="demo-footnote">
        等当点在 20.0 mL：此时 H⁺ 与 OH⁻ 恰好完全中和。注意第 20 mL 前后各一滴（0.1 mL）就能让 pH 从约 10 跌到约 4，这就是滴定突跃。
      </p>
    </div>
  )
}
