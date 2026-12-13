import { useEffect, useRef, useState } from 'react'

const H = 500

function factors(light, co2, temp) {
  const lightF = light / (light + 22)
  const co2F = co2 / (co2 + 18)
  const tempF = Math.exp(-((temp - 25) ** 2) / (2 * 7 ** 2))
  const limiting = Math.min(lightF, co2F, tempF)
  const rate = Math.min(lightF, co2F) * tempF
  return { lightF, co2F, tempF, rate, limiting }
}

function limitingLabel(light, co2, temp) {
  const f = factors(light, co2, temp)
  if (f.tempF <= Math.min(f.lightF, f.co2F) && f.tempF < 1) return '温度'
  if (f.lightF < f.co2F) return '光照'
  return 'CO₂'
}

export default function PhotosynthesisDemo() {
  const wrapRef = useRef(null)
  const canvasRef = useRef(null)

  const [light, setLight] = useState(60)
  const [co2, setCo2] = useState(50)
  const [temp, setTemp] = useState(25)

  const ui = useRef({ light: 60, co2: 50, temp: 25 })
  useEffect(() => {
    ui.current = { light, co2, temp }
  }, [light, co2, temp])

  const f = factors(light, co2, temp)

  useEffect(() => {
    const canvas = canvasRef.current
    const wrap = wrapRef.current
    if (!canvas || !wrap) return

    let raf = 0
    let last = performance.now()
    let spawnAcc = 0
    const bubbles = []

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

      const { light: L, co2: C, temp: T } = ui.current
      const fac = factors(L, C, T)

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

      // ---- 场景 ----
      const sceneW = w * 0.56
      const cx = sceneW * 0.58

      // 灯
      const lampX = 52
      const lampY = 176
      const glow = 0.2 + (L / 100) * 0.8
      const g = ctx.createRadialGradient(lampX, lampY, 4, lampX, lampY, 110)
      g.addColorStop(0, `rgba(253, 224, 71, ${0.65 * glow})`)
      g.addColorStop(0.4, `rgba(251, 191, 36, ${0.18 * glow})`)
      g.addColorStop(1, 'rgba(251, 191, 36, 0)')
      ctx.fillStyle = g
      ctx.beginPath()
      ctx.arc(lampX, lampY, 110, 0, Math.PI * 2)
      ctx.fill()

      ctx.strokeStyle = 'rgba(148, 163, 184, 0.8)'
      ctx.lineWidth = 2
      ctx.beginPath()
      ctx.moveTo(lampX, lampY + 20)
      ctx.lineTo(lampX, 330)
      ctx.stroke()
      ctx.fillStyle = 'rgba(148, 163, 184, 0.8)'
      ctx.fillRect(lampX - 24, 328, 48, 7)

      ctx.fillStyle = `rgba(254, 240, 138, ${0.25 + glow * 0.65})`
      ctx.beginPath()
      ctx.arc(lampX, lampY, 20, 0, Math.PI * 2)
      ctx.fill()
      ctx.strokeStyle = 'rgba(253, 230, 138, 0.9)'
      ctx.lineWidth = 2
      ctx.stroke()
      ctx.fillStyle = 'rgba(148, 163, 184, 0.85)'
      ctx.font = '11px "Segoe UI", sans-serif'
      ctx.fillText(`光照 ${L}%`, lampX - 26, lampY + 52)

      // 光照方向
      ctx.strokeStyle = `rgba(253, 224, 71, ${0.05 + glow * 0.12})`
      ctx.lineWidth = 2
      for (let i = 0; i < 5; i++) {
        ctx.beginPath()
        ctx.moveTo(lampX + 24, lampY - 12 + i * 9)
        ctx.lineTo(cx - 120, 236 + i * 6)
        ctx.stroke()
      }

      // 烧杯
      const beakerTop = 214
      const beakerBottom = 420
      const half = 112
      ctx.strokeStyle = 'rgba(203, 213, 225, 0.85)'
      ctx.lineWidth = 3
      ctx.beginPath()
      ctx.moveTo(cx - half, beakerTop)
      ctx.lineTo(cx - half + 10, beakerBottom)
      ctx.lineTo(cx + half - 10, beakerBottom)
      ctx.lineTo(cx + half, beakerTop)
      ctx.stroke()
      ctx.beginPath()
      ctx.ellipse(cx, beakerTop, half, 9, 0, 0, Math.PI * 2)
      ctx.stroke()

      // 水
      const water = ctx.createLinearGradient(0, 244, 0, beakerBottom)
      water.addColorStop(0, 'rgba(56, 189, 248, 0.28)')
      water.addColorStop(1, 'rgba(14, 116, 144, 0.42)')
      ctx.fillStyle = water
      ctx.beginPath()
      ctx.moveTo(cx - half + 2, 244)
      ctx.lineTo(cx - half + 11, beakerBottom - 3)
      ctx.lineTo(cx + half - 11, beakerBottom - 3)
      ctx.lineTo(cx + half - 2, 244)
      ctx.closePath()
      ctx.fill()

      // 水草
      ctx.strokeStyle = 'rgba(74, 222, 128, 0.9)'
      ctx.fillStyle = 'rgba(34, 197, 94, 0.85)'
      for (let s = -1; s <= 1; s++) {
        const baseX = cx + s * 34
        ctx.lineWidth = 3
        ctx.beginPath()
        ctx.moveTo(baseX, beakerBottom - 8)
        ctx.bezierCurveTo(baseX - 16, 350, baseX + 16, 310, baseX + s * 8, 274)
        ctx.stroke()
        for (let l = 0; l < 3; l++) {
          const ly = 300 + l * 28
          const dir = l % 2 === 0 ? 1 : -1
          ctx.beginPath()
          ctx.ellipse(baseX + dir * 18, ly, 19, 7, dir * 0.5, 0, Math.PI * 2)
          ctx.fill()
        }
      }
      ctx.fillStyle = 'rgba(250, 204, 21, 0.35)'
      ctx.beginPath()
      ctx.ellipse(cx, beakerBottom - 4, half - 16, 14, 0, 0, Math.PI * 2)
      ctx.fill()

      // 气泡
      spawnAcc += dt * (2 + fac.rate * 62)
      while (spawnAcc >= 1) {
        spawnAcc -= 1
        bubbles.push({
          x: cx + (Math.random() - 0.5) * 150,
          y: beakerBottom - 16 - Math.random() * 40,
          r: 2 + Math.random() * 3.5,
          v: 26 + Math.random() * 34,
          drift: (Math.random() - 0.5) * 10,
        })
      }
      for (let i = bubbles.length - 1; i >= 0; i--) {
        const b = bubbles[i]
        b.y -= b.v * dt
        b.x += Math.sin(b.y / 22) * dt * b.drift
        if (b.y < 248) bubbles.splice(i, 1)
      }
      ctx.strokeStyle = 'rgba(186, 230, 253, 0.7)'
      ctx.lineWidth = 1.4
      for (const b of bubbles) {
        ctx.beginPath()
        ctx.arc(b.x, b.y, b.r, 0, Math.PI * 2)
        ctx.stroke()
      }

      // 温度
      ctx.fillStyle = 'rgba(148, 163, 184, 0.85)'
      ctx.font = '12px "Segoe UI", sans-serif'
      ctx.fillText(`温度 ${T} ℃`, cx - 32, beakerBottom + 32)
      ctx.fillText(`CO₂ ${C}%`, cx - 32, beakerBottom + 52)

      // ---- 右侧因子柱 ----
      const bx = Math.max(w * 0.62, 260)
      const by = 118
      const bh = 250
      const bw = 34
      const gap = 52
      const items = [
        { label: '光照', v: fac.lightF, color: '#fbbf24' },
        { label: 'CO₂', v: fac.co2F, color: '#38bdf8' },
        { label: '温度', v: fac.tempF, color: '#fb7185' },
      ]

      items.forEach((it, i) => {
        const x = bx + i * (bw + gap)
        ctx.fillStyle = 'rgba(148, 163, 184, 0.12)'
        ctx.beginPath()
        ctx.roundRect(x, by, bw, bh, 8)
        ctx.fill()

        const h = Math.max(3, it.v * bh)
        const grad = ctx.createLinearGradient(0, by + bh - h, 0, by + bh)
        grad.addColorStop(0, it.color)
        grad.addColorStop(1, `${it.color}66`)
        ctx.fillStyle = grad
        ctx.beginPath()
        ctx.roundRect(x, by + bh - h, bw, h, 8)
        ctx.fill()

        ctx.fillStyle = 'rgba(226, 232, 240, 0.9)'
        ctx.font = '600 12px "Segoe UI", sans-serif'
        ctx.textAlign = 'center'
        ctx.fillText(`${Math.round(it.v * 100)}%`, x + bw / 2, by + bh + 20)
        ctx.fillStyle = 'rgba(148, 163, 184, 0.85)'
        ctx.fillText(it.label, x + bw / 2, by + bh + 40)
        ctx.textAlign = 'left'
      })

      // 速率
      const rateText = `${Math.round(fac.rate * 100)}%`
      ctx.fillStyle = '#34d399'
      ctx.font = '800 40px "Segoe UI", sans-serif'
      ctx.fillText(rateText, bx - 4, 62)
      ctx.fillStyle = 'rgba(148, 163, 184, 0.85)'
      ctx.font = '12.5px "Segoe UI", sans-serif'
      ctx.fillText('相对光合速率', bx + 4, 82)

      // 限制因素提示
      const minV = Math.min(fac.lightF, fac.co2F, fac.tempF)
      const lim = minV === fac.lightF ? '光照' : minV === fac.co2F ? 'CO₂' : '温度'
      ctx.fillStyle = 'rgba(251, 191, 36, 0.9)'
      ctx.font = '600 12.5px "Segoe UI", sans-serif'
      ctx.fillText(`当前限制因素：${lim}`, bx - 4, by + bh + 78)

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
            <span>光照强度</span>
            <strong>{light}%</strong>
          </label>
          <input type="range" min={0} max={100} value={light} onChange={(e) => setLight(Number(e.target.value))} />
        </div>
        <div className="control">
          <label>
            <span>CO₂ 浓度</span>
            <strong>{co2}%</strong>
          </label>
          <input type="range" min={0} max={100} value={co2} onChange={(e) => setCo2(Number(e.target.value))} />
        </div>
        <div className="control">
          <label>
            <span>温度</span>
            <strong>{temp} ℃</strong>
          </label>
          <input type="range" min={5} max={45} value={temp} onChange={(e) => setTemp(Number(e.target.value))} />
        </div>
      </div>

      <div className="readouts">
        <div className="readout">
          <span>相对速率</span>
          <strong>{Math.round(f.rate * 100)}%</strong>
        </div>
        <div className="readout">
          <span>限制因素</span>
          <strong>{limitingLabel(light, co2, temp)}</strong>
        </div>
        <div className="readout">
          <span>温度因子</span>
          <strong>{Math.round(f.tempF * 100)}%</strong>
        </div>
        <div className="readout">
          <span>是否饱和</span>
          <strong>{Math.min(f.lightF, f.co2F) > 0.82 ? '接近饱和' : '未饱和'}</strong>
        </div>
      </div>

      <p className="demo-footnote">
        光合速率由最不足的那个条件决定，这就是「限制因素」。温度通过影响酶活性起作用，25 ℃ 左右最适宜；
        超过 35 ℃ 后酶逐渐变性，速率会明显下降。
      </p>
    </div>
  )
}
