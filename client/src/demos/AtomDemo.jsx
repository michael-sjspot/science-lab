import { useEffect, useRef, useState } from 'react'

const H = 480
const SHELL_NAMES = ['K', 'L', 'M', 'N']

const ELEMENTS = [
  { symbol: 'H', name: '氢', Z: 1, N: 0, shells: [1], accent: '#60a5fa' },
  { symbol: 'He', name: '氦', Z: 2, N: 2, shells: [2], accent: '#34d399' },
  { symbol: 'Li', name: '锂', Z: 3, N: 4, shells: [2, 1], accent: '#fbbf24' },
  { symbol: 'C', name: '碳', Z: 6, N: 6, shells: [2, 4], accent: '#94a3b8' },
  { symbol: 'O', name: '氧', Z: 8, N: 8, shells: [2, 6], accent: '#f87171' },
  { symbol: 'Na', name: '钠', Z: 11, N: 12, shells: [2, 8, 1], accent: '#a78bfa' },
]

function makeParticles(el) {
  const total = el.Z + el.N
  const list = []
  const maxR = 20 + Math.min(16, total * 0.9)
  for (let i = 0; i < total; i++) {
    const r = maxR * Math.sqrt(i / Math.max(1, total))
    const a = i * 2.399963
    list.push({
      x: Math.cos(a) * r,
      y: Math.sin(a) * r,
      proton: i < el.Z,
      size: 3.4 + ((i * 7) % 5) * 0.25,
    })
  }
  return list
}

export default function AtomDemo() {
  const wrapRef = useRef(null)
  const canvasRef = useRef(null)
  const [index, setIndex] = useState(2)
  const el = ELEMENTS[index]

  const elRef = useRef(el)
  const particlesRef = useRef(makeParticles(el))

  useEffect(() => {
    elRef.current = el
    particlesRef.current = makeParticles(el)
  }, [el])

  useEffect(() => {
    const canvas = canvasRef.current
    const wrap = wrapRef.current
    if (!canvas || !wrap) return
    let raf = 0
    const start = performance.now()

    const loop = (now) => {
      const t = (now - start) / 1000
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

      const cx = w / 2
      const cy = H / 2 + 4
      const element = elRef.current
      const shells = element.shells
      const maxR = Math.min(w * 0.4, 178)

      ctx.fillStyle = '#0b1220'
      ctx.fillRect(0, 0, w, H)

      ctx.strokeStyle = 'rgba(148, 163, 184, 0.07)'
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

      // 电子层轨道 + 电子
      shells.forEach((count, i) => {
        const r = maxR * (0.45 + (0.55 * (i + 1)) / shells.length)
        ctx.strokeStyle = 'rgba(125, 211, 252, 0.22)'
        ctx.lineWidth = 1
        ctx.setLineDash([5, 7])
        ctx.beginPath()
        ctx.arc(cx, cy, r, 0, Math.PI * 2)
        ctx.stroke()
        ctx.setLineDash([])

        ctx.fillStyle = 'rgba(148, 163, 184, 0.45)'
        ctx.font = '11px "Segoe UI", sans-serif'
        ctx.fillText(`${SHELL_NAMES[i]} 层 · ${count} e⁻`, cx + r - 34, cy - r - 8)

        const speed = 0.9 / (i + 1)
        for (let k = 0; k < count; k++) {
          const a = t * speed + (k * Math.PI * 2) / count + i * 1.7
          const ex = cx + Math.cos(a) * r
          const ey = cy + Math.sin(a) * r
          ctx.save()
          ctx.shadowColor = 'rgba(125, 211, 252, 0.9)'
          ctx.shadowBlur = 10
          ctx.fillStyle = '#7dd3fc'
          ctx.beginPath()
          ctx.arc(ex, ey, 5, 0, Math.PI * 2)
          ctx.fill()
          ctx.restore()
          ctx.strokeStyle = 'rgba(224, 242, 254, 0.8)'
          ctx.lineWidth = 1
          ctx.beginPath()
          ctx.arc(ex, ey, 5, 0, Math.PI * 2)
          ctx.stroke()
        }
      })

      // 原子核
      const particles = particlesRef.current
      for (const p of particles) {
        const px = cx + p.x
        const py = cy + p.y
        ctx.fillStyle = p.proton ? '#f87171' : 'rgba(148, 163, 184, 0.85)'
        ctx.beginPath()
        ctx.arc(px, py, p.size, 0, Math.PI * 2)
        ctx.fill()
      }

      // 中心辉光
      const glow = ctx.createRadialGradient(cx, cy, 2, cx, cy, 44)
      glow.addColorStop(0, 'rgba(248, 113, 113, 0.28)')
      glow.addColorStop(1, 'rgba(248, 113, 113, 0)')
      ctx.fillStyle = glow
      ctx.beginPath()
      ctx.arc(cx, cy, 44, 0, Math.PI * 2)
      ctx.fill()

      // 元素符号
      ctx.textAlign = 'center'
      ctx.font = '700 20px "Segoe UI", sans-serif'
      ctx.fillStyle = '#f8fafc'
      ctx.shadowColor = 'rgba(15, 23, 42, 0.9)'
      ctx.shadowBlur = 6
      ctx.fillText(element.symbol, cx, cy + 7)
      ctx.shadowBlur = 0
      ctx.textAlign = 'left'

      // 图例
      ctx.fillStyle = 'rgba(248, 113, 113, 0.9)'
      ctx.beginPath()
      ctx.arc(22, 24, 4, 0, Math.PI * 2)
      ctx.fill()
      ctx.fillStyle = 'rgba(226, 232, 240, 0.7)'
      ctx.font = '11px "Segoe UI", sans-serif'
      ctx.fillText('质子', 32, 28)

      ctx.fillStyle = 'rgba(148, 163, 184, 0.85)'
      ctx.beginPath()
      ctx.arc(78, 24, 4, 0, Math.PI * 2)
      ctx.fill()
      ctx.fillStyle = 'rgba(226, 232, 240, 0.7)'
      ctx.fillText('中子', 88, 28)

      ctx.fillStyle = '#7dd3fc'
      ctx.beginPath()
      ctx.arc(134, 24, 4, 0, Math.PI * 2)
      ctx.fill()
      ctx.fillStyle = 'rgba(226, 232, 240, 0.7)'
      ctx.fillText('电子', 144, 28)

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

      <div className="element-tabs">
        {ELEMENTS.map((e, i) => (
          <button
            key={e.symbol}
            className={i === index ? 'element-tab active' : 'element-tab'}
            style={{ '--el-color': e.accent }}
            onClick={() => setIndex(i)}
          >
            <span className="el-symbol">{e.symbol}</span>
            <span className="el-name">{e.name}</span>
          </button>
        ))}
      </div>

      <div className="readouts">
        <div className="readout">
          <span>质子数 Z</span>
          <strong>{el.Z}</strong>
        </div>
        <div className="readout">
          <span>中子数 N</span>
          <strong>{el.N}</strong>
        </div>
        <div className="readout">
          <span>核外电子</span>
          <strong>{el.shells.reduce((a, b) => a + b, 0)}</strong>
        </div>
        <div className="readout">
          <span>电子排布</span>
          <strong>{el.shells.join(', ')}</strong>
        </div>
        <div className="readout">
          <span>最外层电子</span>
          <strong style={{ color: el.shells[el.shells.length - 1] === 8 || (el.Z === 2) ? '#34d399' : '#fbbf24' }}>
            {el.shells[el.shells.length - 1]}
          </strong>
        </div>
      </div>

      <p className="demo-footnote">
        稀有气体（He 的 2 个、Ne 的 8 个）最外层达到稳定结构，因此化学性质很不活泼。真实世界中电子并没有固定轨道，这里用玻尔模型帮助你建立直观印象。
      </p>
    </div>
  )
}
