import { useEffect, useRef, useState } from 'react'

const H = 500

export default function CircuitDemo() {
  const wrapRef = useRef(null)
  const canvasRef = useRef(null)

  const [voltage, setVoltage] = useState(6)
  const [resistance, setResistance] = useState(10)
  const [closed, setClosed] = useState(true)

  const ui = useRef({ voltage: 6, resistance: 10, closed: true })
  useEffect(() => {
    ui.current = { voltage, resistance, closed }
  }, [voltage, resistance, closed])

  const current = closed ? voltage / resistance : 0
  const power = closed ? (voltage * voltage) / resistance : 0
  const brightness = Math.min(1, power / 25)

  useEffect(() => {
    const canvas = canvasRef.current
    const wrap = wrapRef.current
    if (!canvas || !wrap) return

    let raf = 0
    let last = performance.now()
    let dotsT = 0

    const loop = (now) => {
      const dt = Math.min(0.05, (now - last) / 1000)
      last = now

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

      const { voltage: U, resistance: R, closed: on } = ui.current
      const I = on ? U / R : 0
      const P = on ? (U * U) / R : 0
      const glow = Math.min(1, P / 22)

      // 背景
      ctx.fillStyle = '#0b1220'
      ctx.fillRect(0, 0, w, H)
      ctx.strokeStyle = 'rgba(148, 163, 184, 0.05)'
      ctx.lineWidth = 1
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

      const L = Math.max(86, w * 0.16)
      const Rr = w - L
      const T = 122
      const B = 388
      const cx = w / 2

      // 导线
      ctx.strokeStyle = '#94a3b8'
      ctx.lineWidth = 3
      ctx.lineCap = 'round'
      ctx.beginPath()
      ctx.moveTo(L, B)
      ctx.lineTo(L, 268)
      ctx.moveTo(L, 232)
      ctx.lineTo(L, T)
      ctx.lineTo(cx - 44, T)
      ctx.moveTo(cx + 44, T)
      ctx.lineTo(Rr, T)
      ctx.lineTo(Rr, 232)
      ctx.moveTo(Rr, 268)
      ctx.lineTo(Rr, B)
      ctx.lineTo(cx + 26, B)
      ctx.moveTo(cx - 26, B)
      ctx.lineTo(L, B)
      ctx.stroke()

      // 电池（左侧）
      ctx.strokeStyle = '#e2e8f0'
      ctx.lineWidth = 4
      ctx.beginPath()
      ctx.moveTo(L - 20, 240)
      ctx.lineTo(L + 20, 240)
      ctx.stroke()
      ctx.lineWidth = 2.5
      ctx.beginPath()
      ctx.moveTo(L - 11, 260)
      ctx.lineTo(L + 11, 260)
      ctx.stroke()
      ctx.fillStyle = 'rgba(148, 163, 184, 0.9)'
      ctx.font = '600 13px "Segoe UI", sans-serif'
      ctx.fillText('+', L + 26, 238)
      ctx.fillText('−', L + 26, 266)
      ctx.fillText(`U = ${U.toFixed(1)} V`, L - 44, 296)

      // 电阻（底边）
      ctx.fillStyle = '#0f172a'
      ctx.strokeStyle = '#fbbf24'
      ctx.lineWidth = 2
      ctx.beginPath()
      ctx.rect(cx - 34, B - 15, 68, 30)
      ctx.fill()
      ctx.stroke()
      ctx.strokeStyle = '#fbbf24'
      ctx.beginPath()
      const zx = cx - 24
      ctx.moveTo(zx, B)
      for (let i = 0; i < 6; i++) {
        ctx.lineTo(zx + 8 + i * 8, B + (i % 2 === 0 ? -9 : 9))
      }
      ctx.stroke()
      ctx.fillStyle = 'rgba(251, 191, 36, 0.95)'
      ctx.font = '600 13px "Segoe UI", sans-serif'
      ctx.fillText(`R = ${R} Ω`, cx - 34, B + 42)

      // 开关（右侧）
      const swOpenY = 240
      ctx.strokeStyle = on ? '#34d399' : '#f87171'
      ctx.lineWidth = 3
      ctx.beginPath()
      ctx.arc(Rr, swOpenY, 4, 0, Math.PI * 2)
      ctx.fillStyle = on ? '#34d399' : '#f87171'
      ctx.fill()
      ctx.beginPath()
      ctx.arc(Rr, swOpenY + 30, 4, 0, Math.PI * 2)
      ctx.fill()
      ctx.beginPath()
      ctx.moveTo(Rr, swOpenY + 4)
      if (on) ctx.lineTo(Rr, swOpenY + 26)
      else ctx.lineTo(Rr + 26, swOpenY + 16)
      ctx.stroke()
      ctx.fillStyle = 'rgba(148, 163, 184, 0.85)'
      ctx.font = '600 12px "Segoe UI", sans-serif'
      ctx.fillText(on ? '开关闭合' : '开关断开', Rr - 72, swOpenY + 52)

      // 灯泡（顶边）
      const by = T
      if (glow > 0.01) {
        const g = ctx.createRadialGradient(cx, by, 4, cx, by, 66 + glow * 60)
        g.addColorStop(0, `rgba(253, 224, 71, ${0.55 * glow})`)
        g.addColorStop(0.45, `rgba(251, 146, 60, ${0.22 * glow})`)
        g.addColorStop(1, 'rgba(251, 146, 60, 0)')
        ctx.fillStyle = g
        ctx.beginPath()
        ctx.arc(cx, by, 66 + glow * 60, 0, Math.PI * 2)
        ctx.fill()
      }
      ctx.beginPath()
      ctx.arc(cx, by, 27, 0, Math.PI * 2)
      ctx.fillStyle = on ? `rgba(254, 240, 138, ${0.16 + glow * 0.55})` : 'rgba(148, 163, 184, 0.12)'
      ctx.fill()
      ctx.strokeStyle = on ? 'rgba(253, 230, 138, 0.95)' : 'rgba(148, 163, 184, 0.75)'
      ctx.lineWidth = 2.5
      ctx.stroke()

      // 灯丝
      ctx.strokeStyle = on ? '#fde047' : 'rgba(148, 163, 184, 0.6)'
      ctx.lineWidth = 2
      ctx.beginPath()
      ctx.moveTo(cx - 10, by + 10)
      ctx.lineTo(cx - 5, by - 8)
      ctx.lineTo(cx + 5, by + 8)
      ctx.lineTo(cx + 10, by - 10)
      ctx.stroke()

      // 电流小球
      if (on && I > 0) {
        const points = [
          { x: L, y: B },
          { x: L, y: T },
          { x: cx - 44, y: T },
          { x: cx + 44, y: T },
          { x: Rr, y: T },
          { x: Rr, y: B },
          { x: cx + 26, y: B },
          { x: cx - 26, y: B },
          { x: L, y: B },
        ]
        const segs = []
        let total = 0
        for (let i = 0; i < points.length - 1; i++) {
          const a = points[i]
          const b = points[i + 1]
          const len = Math.hypot(b.x - a.x, b.y - a.y)
          segs.push({ a, b, len, start: total })
          total += len
        }

        const speed = 24 + I * 46
        dotsT = (dotsT + (speed * dt) / total) % 1

        const count = 14
        for (let i = 0; i < count; i++) {
          const t = (dotsT + i / count) % 1
          const dist = t * total
          const seg = segs.find((s) => dist >= s.start && dist <= s.start + s.len) || segs[0]
          const k = (dist - seg.start) / seg.len
          const x = seg.a.x + (seg.b.x - seg.a.x) * k
          const y = seg.a.y + (seg.b.y - seg.a.y) * k
          ctx.beginPath()
          ctx.arc(x, y, 3.2, 0, Math.PI * 2)
          ctx.fillStyle = 'rgba(56, 189, 248, 0.85)'
          ctx.fill()
        }
      }

      // 电流读数
      ctx.fillStyle = 'rgba(226, 232, 240, 0.92)'
      ctx.font = '600 15px "Segoe UI", sans-serif'
      ctx.fillText(`I = ${I.toFixed(2)} A`, w - 200, 78)
      ctx.fillStyle = 'rgba(148, 163, 184, 0.8)'
      ctx.font = '12px "Segoe UI", sans-serif'
      ctx.fillText(`P = ${P.toFixed(1)} W`, w - 200, 98)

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
        <div className="control">
          <label>
            <span>电源电压</span>
            <strong>{voltage.toFixed(1)} V</strong>
          </label>
          <input
            type="range"
            min={1}
            max={12}
            step={0.5}
            value={voltage}
            onChange={(e) => setVoltage(Number(e.target.value))}
          />
        </div>
        <div className="control">
          <label>
            <span>定值电阻</span>
            <strong>{resistance} Ω</strong>
          </label>
          <input
            type="range"
            min={1}
            max={20}
            step={1}
            value={resistance}
            onChange={(e) => setResistance(Number(e.target.value))}
          />
        </div>
        <div className="control control-actions">
          <button className="btn ghost small" onClick={() => setClosed((c) => !c)}>
            {closed ? '断开开关' : '闭合开关'}
          </button>
          <button
            className="btn ghost small"
            onClick={() => {
              setVoltage(6)
              setResistance(10)
              setClosed(true)
            }}
          >
            重置
          </button>
        </div>
      </div>

      <div className="readouts">
        <div className="readout">
          <span>电流 I</span>
          <strong>{current.toFixed(2)} A</strong>
        </div>
        <div className="readout">
          <span>电功率 P</span>
          <strong>{power.toFixed(1)} W</strong>
        </div>
        <div className="readout">
          <span>灯泡亮度</span>
          <strong>{closed ? (brightness > 0.75 ? '很亮' : brightness > 0.35 ? '较亮' : brightness > 0.05 ? '微亮' : '不亮') : '不亮'}</strong>
        </div>
        <div className="readout">
          <span>电路状态</span>
          <strong>{closed ? '通路' : '断路'}</strong>
        </div>
      </div>

      <p className="demo-footnote">
        I = U / R = {voltage.toFixed(1)} V ÷ {resistance} Ω = {(voltage / resistance).toFixed(2)} A，P = UI ={' '}
        {power.toFixed(1)} W。保持电压不变时，电阻越大，电流越小，灯泡越暗。
      </p>
    </div>
  )
}
