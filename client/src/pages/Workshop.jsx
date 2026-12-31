import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { Link, useLocation, useNavigate } from 'react-router-dom'
import { useAuth } from '../auth/AuthContext.jsx'
import { api } from '../api.js'
import { label } from '../demos/extra/shared.jsx'
import { notifyNewBadges } from '../utils/badges.js'
import { notifyEconomy } from '../utils/economy.js'

/* ============================================================
   自由实验台：器材栏 → 拖进画布 → 连线 / 摆放 → 观察结果
   ============================================================ */

const WORLD_W = 1000
const WORLD_H = 580
const PX_PER_CM = 10
const ITEM_MIN = 46
const ITEM_MAX_X = WORLD_W - 46
const ITEM_MAX_Y = WORLD_H - 46

const SUBJECTS = [
  { id: 'optics', name: '光学', icon: '🔭', color: '#38bdf8', soft: 'rgba(56, 189, 248, 0.12)', tip: '光会沿路径传播：把蜡烛、透镜和光屏排在同一条光轴上，画布上会实时画出真实的折射光线。' },
  { id: 'electric', name: '电学', icon: '🔋', color: '#fbbf24', soft: 'rgba(251, 191, 36, 0.12)', tip: '用「连线」点选两个器材的接线柱，接成闭合回路；合上开关后导线上会有电流流动。' },
  { id: 'mechanics', name: '力学', icon: '📐', color: '#4ade80', soft: 'rgba(74, 222, 128, 0.12)', tip: '把小车拖到斜面附近会自动贴合；把重物拖到弹簧或滑轮下方会自动组装。' },
  { id: 'chemistry', name: '化学', icon: '🧪', color: '#f472b6', soft: 'rgba(244, 114, 182, 0.12)', tip: '点击器材会显示器材特性；把滴管放到试管上方，再点「滴加 1 滴」，看反应发生。' },
  { id: 'biology', name: '生物', icon: '🔬', color: '#a78bfa', soft: 'rgba(167, 139, 250, 0.12)', tip: '把培养皿放到培养箱旁，点选培养皿并「接种并培养」，再用显微镜观察菌落。' },
  { id: 'math', name: '数学', icon: '📐', color: '#f97316', soft: 'rgba(249, 115, 22, 0.12)', tip: '把坐标系、函数、三角形和圆拖进实验台，改参数看图形与读数怎样变化。' },
]

const SUBJECT_MAP = Object.fromEntries(SUBJECTS.map((s) => [s.id, s]))

const WORKSHOP_CONTACT_PRESETS = [
  { label: '连线怎么接？', subject: '工坊连线问题', body: '我在工坊里想把两个器材连接起来，但不知道应该点到哪个接线柱，或者连上后没有反应。' },
  { label: '想加新器材', subject: '希望增加工坊器材', body: '我希望在工坊里增加这样的器材：……，因为我想做……实验。' },
  { label: '结果好像不对', subject: '工坊实验结果反馈', body: '我在工坊里搭了……，看到的结果是……，我原本预期……。' },
]

const RANGE = (label, min, max, step, value, unit = '') => ({ type: 'range', label, min, max, step, value, unit })
const SELECT = (label, options, value) => ({ type: 'select', label, options, value })
const TOGGLE = (label, value) => ({ type: 'toggle', label, value })

const CATALOG = {
  optics: [
    { type: 'source', name: '蜡烛', icon: '🕯️', color: '#fbbf24', w: 56, h: 92, desc: '点光源。拖到光轴上，它的高度决定物高。', props: { height: RANGE('物高', 2, 8, 0.5, 4, ' cm') } },
    { type: 'convex', name: '凸透镜', icon: '🔍', color: '#38bdf8', w: 42, h: 108, desc: '会聚透镜，f > 0。平行光会聚到焦点，可成实像或虚像。', props: { f: RANGE('焦距 f', 5, 25, 1, 10, ' cm') } },
    { type: 'concave', name: '凹透镜', icon: '🫧', color: '#c084fc', w: 42, h: 108, desc: '发散透镜，f < 0。光线向外偏折，总是成缩小的虚像。', props: { f: RANGE('焦距 |f|', 5, 25, 1, 10, ' cm') } },
    { type: 'mirror', name: '平面镜', icon: '🪞', color: '#7dd3fc', w: 22, h: 118, desc: '反射光线，入射角等于反射角。把光线折回另一侧。', props: { angle: RANGE('倾角', 0, 60, 5, 0, '°') } },
    { type: 'screen', name: '光屏', icon: '⬜', color: '#e2e8f0', w: 20, h: 128, desc: '承接实像。只有光线真正会聚在屏上，才会出现清晰亮斑。', props: {} },
    { type: 'prism', name: '三棱镜', icon: '🔺', color: '#a5b4fc', w: 84, h: 84, desc: '不同颜色的光折射率不同，白光会被分成七色光带。', props: {} },
  ],
  electric: [
    { type: 'battery', name: '电池', icon: '🔋', color: '#fbbf24', w: 86, h: 64, desc: '提供电压。长线是正极、短线是负极，电压越高电流越大。', props: { voltage: RANGE('电压', 1.5, 12, 0.5, 4.5, ' V') } },
    { type: 'switch', name: '开关', icon: '🎚️', color: '#94a3b8', w: 78, h: 58, desc: '控制回路通断。闭合才有电流，断开时整个回路断路。', props: { closed: TOGGLE('闭合开关', true) } },
    { type: 'bulb', name: '灯泡', icon: '💡', color: '#fde047', w: 62, h: 84, desc: '把电能转化为光。功率 P = I²R，电流越大越亮。', props: { resistance: RANGE('电阻', 5, 50, 1, 12, ' Ω') } },
    { type: 'resistor', name: '定值电阻', icon: '🧱', color: '#fb923c', w: 84, h: 52, desc: '限制电流。串联时总电阻相加，电流 I = U / R总。', props: { resistance: RANGE('阻值', 5, 100, 5, 20, ' Ω') } },
    { type: 'ammeter', name: '电流表', icon: '🅐', color: '#4ade80', w: 70, h: 70, desc: '串联在回路中测量电流，读数会随电压和电阻变化。', props: {} },
  ],
  mechanics: [
    { type: 'ramp', name: '斜面', icon: '📐', color: '#4ade80', w: 180, h: 100, desc: '把小车放上去会自动贴合斜面。倾角越大，下滑越快。', props: { angle: RANGE('倾角', 10, 60, 1, 30, '°'), mu: RANGE('摩擦因数 μ', 0, 0.6, 0.02, 0.2, '') } },
    { type: 'cart', name: '小车', icon: '🛒', color: '#fbbf24', w: 82, h: 56, desc: '斜面实验的对象。拖到斜面附近会自动吸附到斜面上。', props: { mass: RANGE('质量', 0.5, 5, 0.5, 2, ' kg') } },
    { type: 'spring', name: '弹簧', icon: '〰️', color: '#38bdf8', w: 58, h: 104, desc: '振子。把重物挂到下端，观察周期 T = 2π√(m/k)。', props: { k: RANGE('劲度系数 k', 10, 100, 5, 40, ' N/m') } },
    { type: 'weight', name: '重物', icon: '⚖️', color: '#c084fc', w: 66, h: 66, desc: '可挂到弹簧下端，或挂在滑轮绳端。拖近会自动连接。', props: { mass: RANGE('质量', 0.5, 10, 0.5, 2, ' kg') } },
    { type: 'pulley', name: '滑轮', icon: '🎡', color: '#94a3b8', w: 78, h: 78, desc: '改变用力方向。绳段数越多，理想拉力越小，F = G/n。', props: { segments: RANGE('绳段数', 1, 4, 1, 2, ' 段') } },
  ],
  chemistry: [
    { type: 'tube', name: '试管', icon: '🧪', color: '#38bdf8', w: 58, h: 118, desc: '盛放反应液。选择溶液后，等待滴管靠近并滴加试剂。', props: { solution: SELECT('溶液', [{ value: 'hcl', label: '稀盐酸' }, { value: 'naoh', label: '氢氧化钠' }, { value: 'cuso4', label: '硫酸铜' }], 'hcl') } },
    { type: 'dropper', name: '胶头滴管', icon: '💧', color: '#f472b6', w: 48, h: 94, desc: '吸取并滴加试剂。靠近试管后，在特性卡里点「滴加 1 滴」。', props: { reagent: SELECT('试剂', [{ value: 'phenolphthalein', label: '酚酞' }, { value: 'naoh', label: '氢氧化钠' }, { value: 'agno3', label: '硝酸银' }, { value: 'bacl2', label: '氯化钡' }], 'phenolphthalein') }, defaults: { drops: 0 } },
    { type: 'burner', name: '酒精灯', icon: '🔥', color: '#fb923c', w: 72, h: 92, desc: '加热试管。把灯放在试管下方并点燃，温度升高会加快反应。', props: { on: TOGGLE('点燃', true) } },
    { type: 'zinc', name: '锌粒', icon: '🪙', color: '#cbd5e1', w: 56, h: 56, desc: '活泼金属。放入稀盐酸中会产生氢气气泡。', props: {} },
    { type: 'beaker', name: '烧杯', icon: '🥛', color: '#a5f3fc', w: 76, h: 96, desc: '可盛放较多液体。把试管溶液倒进来，方便观察颜色。', props: {} },
  ],
  biology: [
    { type: 'microscope', name: '显微镜', icon: '🔬', color: '#a78bfa', w: 100, h: 120, desc: '观察工具。靠近玻片和光源可以对焦；靠近培养皿可观察菌落。', props: {} },
    { type: 'slide', name: '玻片标本', icon: '🧫', color: '#38bdf8', w: 72, h: 54, desc: '放在物镜下方。离显微镜越近，视野越清晰。', props: { magnification: SELECT('放大倍数', [{ value: 40, label: '40×' }, { value: 100, label: '100×' }, { value: 400, label: '400×' }, { value: 1000, label: '1000×' }], 400) } },
    { type: 'lamp', name: '光源', icon: '🔆', color: '#fde047', w: 66, h: 92, desc: '为显微镜和水草提供光照。拉近可以增加视野亮度。', props: { intensity: RANGE('光照强度', 0, 100, 5, 70, '%') } },
    { type: 'petri', name: '培养皿', icon: '🧫', color: '#86efac', w: 86, h: 62, desc: '微生物培养基。选好培养基并灭菌，点「接种并培养」观察菌落。', props: { medium: SELECT('培养基', [{ value: 'agar', label: '牛肉膏蛋白胨' }, { value: 'pda', label: '马铃薯葡萄糖' }, { value: 'water', label: '清水' }], 'agar'), temp: RANGE('培养温度', 20, 45, 1, 37, ' ℃'), sterile: TOGGLE('已灭菌', true) }, defaults: { culture: 0, culturing: false } },
    { type: 'incubator', name: '恒温培养箱', icon: '🗄️', color: '#fb7185', w: 120, h: 150, desc: '提供稳定温度。把培养皿放到它旁边，菌落会长得更快。', props: { temp: RANGE('箱内温度', 20, 45, 1, 37, ' ℃') } },
    { type: 'plant', name: '水草', icon: '🌿', color: '#4ade80', w: 68, h: 84, desc: '光合作用材料。和培养皿、光源放在一起可以比较代谢速率。', props: {} },
  ],
  math: [
    { type: 'axes', name: '平面直角坐标系', icon: '➕', color: '#fb923c', w: 190, h: 150, desc: '横轴 x、纵轴 y。把函数图像放进来，可以在坐标系里观察交点与趋势。', props: {} },
    { type: 'function', name: '一次函数', icon: '📈', color: '#38bdf8', w: 150, h: 100, desc: 'y = ax + b。改变斜率和截距，直线会随之倾斜或上下平移。', props: { a: RANGE('斜率 a', -5, 5, 0.5, 1), b: RANGE('截距 b', -5, 5, 0.5, 0) } },
    { type: 'triangle', name: '三角形', icon: '🔺', color: '#4ade80', w: 140, h: 120, desc: '底和高决定面积。和量角器放在一起，可以研究内角与边长的关系。', props: { base: RANGE('底', 1, 12, 1, 6, ' cm'), height: RANGE('高', 1, 12, 1, 4, ' cm') } },
    { type: 'circle', name: '圆', icon: '⭕', color: '#c084fc', w: 140, h: 140, desc: '半径决定周长和面积。拖动参数，比较半径变化对两者的不同影响。', props: { r: RANGE('半径 r', 1, 10, 1, 3, ' cm') } },
    { type: 'chart', name: '统计图', icon: '📊', color: '#fde047', w: 150, h: 120, desc: '用柱形表示一组数据。样本越多，平均值越稳定，波动越小。', props: { samples: RANGE('样本数', 5, 50, 5, 20, ' 个') } },
  ],
}

const CATALOG_MAP = Object.fromEntries(
  Object.entries(CATALOG).map(([subject, list]) => [subject, Object.fromEntries(list.map((d) => [d.type, d]))]),
)

let uid = 1
const nextId = () => `i${uid++}`

function makeItem(type, x, y, props = {}) {
  const def = Object.values(CATALOG_MAP).map((m) => m[type]).find(Boolean)
  const defaults = {}
  if (def) {
    for (const [key, schema] of Object.entries(def.props)) defaults[key] = schema.value
    Object.assign(defaults, def.defaults || {})
  }
  return { id: nextId(), type, x, y, props: { ...defaults, ...props } }
}

function sampleItems(subject) {
  if (subject === 'optics') {
    return [
      makeItem('source', 150, 300),
      makeItem('convex', 430, 300, { f: 10 }),
      makeItem('screen', 590, 300),
    ]
  }
  if (subject === 'electric') {
    const battery = makeItem('battery', 190, 300, { voltage: 4.5 })
    const sw = makeItem('switch', 370, 300, { closed: true })
    const bulb = makeItem('bulb', 560, 300, { resistance: 12 })
    const res = makeItem('resistor', 740, 300, { resistance: 20 })
    return [battery, sw, bulb, res]
  }
  if (subject === 'mechanics') {
    return [
      makeItem('ramp', 330, 400),
      makeItem('cart', 410, 368),
      makeItem('spring', 700, 260),
      makeItem('weight', 700, 346),
    ]
  }
  if (subject === 'chemistry') {
    return [makeItem('tube', 440, 300), makeItem('dropper', 590, 190), makeItem('burner', 440, 440), makeItem('zinc', 300, 360)]
  }
  if (subject === 'math') {
    return [
      makeItem('axes', 420, 320),
      makeItem('function', 420, 320, { a: 1, b: 0 }),
      makeItem('triangle', 700, 300),
      makeItem('circle', 220, 320),
    ]
  }
  return [
    makeItem('microscope', 280, 340),
    makeItem('slide', 280, 220),
    makeItem('lamp', 420, 350),
    makeItem('petri', 520, 345),
    makeItem('incubator', 650, 350),
  ]
}

function sampleLinks(subject, items) {
  if (subject !== 'electric') return []
  const [battery, sw, bulb, res] = items
  if (!battery || !sw || !bulb || !res) return []
  return [
    { from: battery.id, to: sw.id },
    { from: sw.id, to: bulb.id },
    { from: bulb.id, to: res.id },
    { from: res.id, to: battery.id },
  ]
}

/* ---------------- 结果计算 ---------------- */

function nearestTouching(items, aType, bType, maxDist) {
  const a = items.find((i) => i.type === aType)
  const b = items.find((i) => i.type === bType)
  if (!a || !b) return false
  return Math.hypot(a.x - b.x, a.y - b.y) <= maxDist
}

/* ---------------- 光学路径追迹 ---------------- */

const RAY_HALF = { convex: 54, concave: 54, mirror: 59, screen: 64, prism: 34 }
const RAY_TIP_COLOR = '#fde047'
const RAY_BASE_COLOR = '#fb7185'
const RAY_AXIS_COLOR = '#7dd3fc'

function traceOpticsRays(items) {
  const source = items.find((i) => i.type === 'source')
  if (!source) return { paths: [], spots: [] }
  const elements = items.filter((i) => RAY_HALF[i.type] != null)
  if (!elements.length) return { paths: [], spots: [] }
  const axisY = source.y
  const halfH = (source.props.height * PX_PER_CM) / 2
  const origins = [
    { y: axisY - halfH, color: RAY_TIP_COLOR },
    { y: axisY + halfH, color: RAY_BASE_COLOR },
  ]
  const firstLens = elements
    .filter((i) => i.type === 'convex' || i.type === 'concave')
    .sort((a, b) => a.x - b.x)
    .find((i) => i.x > source.x + 20)
  const paths = []
  const spots = []

  const trace = (startX, startY, dirX, dirY, color, allowPrism = true) => {
    const pts = [[startX, startY]]
    let x = startX
    let y = startY
    let vx = dirX
    let vy = dirY
    for (let step = 0; step < 12; step++) {
      let hit = null
      let bestT = Infinity
      for (const el of elements) {
        if (Math.abs(vx) < 1e-6) continue
        const t = (el.x - x) / vx
        if (t <= 1) continue
        const iy = y + vy * t
        if (Math.abs(iy - el.y) > RAY_HALF[el.type] + 8) continue
        if (t < bestT) {
          bestT = t
          hit = el
        }
      }
      if (!hit) {
        const t = vx > 0 ? (WORLD_W + 60 - x) / vx : (-60 - x) / vx
        pts.push([x + vx * t, y + vy * t])
        break
      }
      x += vx * bestT
      y += vy * bestT
      pts.push([x, y])

      if (hit.type === 'screen') {
        spots.push({ x, y, color })
        break
      }
      if (hit.type === 'mirror') {
        const theta = ((hit.props.angle || 0) * Math.PI) / 180
        const nx = Math.cos(theta)
        const ny = Math.sin(theta)
        const dot = vx * nx + vy * ny
        vx -= 2 * dot * nx
        vy -= 2 * dot * ny
        x += vx * 1.4
        y += vy * 1.4
        pts.push([x, y])
        continue
      }
      if (hit.type === 'prism') {
        const m = vy / vx
        if (!allowPrism) {
          vy = (m + 0.06 * Math.sign(vx)) * vx
          x += vx * 1.4
          y += vy * 1.4
          continue
        }
        const colors = ['#ef4444', '#f97316', '#fde047', '#4ade80', '#38bdf8', '#6366f1', '#a855f7']
        colors.forEach((c, i) => {
          const offset = (-1 + (2 * i) / (colors.length - 1)) * 0.22
          const m2 = m + offset * Math.sign(vx)
          trace(x + vx * 1.4, y + vy * 1.4, vx, m2 * vx, c, false)
        })
        return
      }
      // 透镜：近轴薄透镜，斜率变化 −h/f（向左传播时符号相反）
      const f = (hit.type === 'concave' ? -1 : 1) * hit.props.f * PX_PER_CM
      const h = y - hit.y
      const m = vy / vx
      const m2 = m - Math.sign(vx) * (h / f)
      vy = m2 * vx
      x += vx * 1.4
      y += vy * 1.4
      pts.push([x, y])
    }
    paths.push({ points: pts, color })
  }

  for (const origin of origins) {
    trace(source.x + 14, origin.y, 1, 0, origin.color)
    if (firstLens) {
      const dx = firstLens.x - source.x - 14
      const dy = firstLens.y - origin.y
      if (Math.abs(dx) > 2) trace(source.x + 14, origin.y, dx, dy, RAY_AXIS_COLOR)
    }
  }
  return { paths, spots }
}

function computeOptics(items) {
  const sources = items.filter((i) => i.type === 'source')
  const lenses = items.filter((i) => i.type === 'convex' || i.type === 'concave').sort((a, b) => a.x - b.x)
  const screens = items.filter((i) => i.type === 'screen')
  const source = sources[0]
  if (!source) return { tone: 'idle', verdict: '从器材栏拖一支蜡烛进来开始实验', readouts: [['光源', '未放置'], ['透镜', `${lenses.length} 片`], ['光屏', `${screens.length} 块`], ['提示', '先放蜡烛']], note: '光学台需要光源、透镜和光屏。' }
  if (!lenses.length) {
    return {
      tone: 'idle',
      verdict: '光沿直线传播，还没有透镜让它偏折',
      readouts: [['光源高度', `${source.props.height} cm`], ['透镜', '0 片'], ['光屏', `${screens.length} 块`], ['像', '不存在']],
      note: '加入凸透镜或凹透镜，才能研究成像。',
    }
  }
  const axisY = source.y
  const aligned = lenses.filter((l) => Math.abs(l.y - axisY) < 75 && l.x > source.x)
  const offAxis = lenses.length - aligned.length
  if (!aligned.length) {
    return {
      tone: 'warn',
      verdict: '透镜没有对准光轴，请拖到和蜡烛差不多高的位置',
      readouts: [['光源高度', `${source.props.height} cm`], ['透镜', `${lenses.length} 片`], ['对准', '0 片'], ['偏离光轴', `${offAxis} 片`]],
      note: '把透镜中心拖到与烛焰同一水平线上。',
    }
  }
  let imgX = source.x
  let imgH = source.props.height * PX_PER_CM
  let m = 1
  let infinite = false
  let lastV = null
  let lastLens = null
  for (const lens of aligned) {
    const f = (lens.type === 'concave' ? -1 : 1) * lens.props.f * PX_PER_CM
    const u = lens.x - imgX
    if (Math.abs(u - f) < 0.8) {
      infinite = true
      break
    }
    const v = (u * f) / (u - f)
    imgH *= -v / u
    imgX = lens.x + v
    m *= -v / u
    lastV = v
    lastLens = lens
  }
  const screen = screens
    .filter((s) => Math.abs(s.y - axisY) < 90 && s.x > source.x)
    .sort((a, b) => a.x - b.x)[0]
  const real = !infinite && lastV != null && lastV > 0
  const blur = real && screen ? (26 * Math.abs(screen.x - imgX)) / Math.abs(lastV) : null
  const sharp = blur != null && blur < 9
  let verdict
  let tone = 'warn'
  if (infinite) {
    verdict = '折射光线平行射出，成像在无穷远'
  } else if (!real) {
    verdict = '凹透镜（或虚像位置）成的是虚像，光屏接不到'
    tone = 'idle'
  } else if (!screen) {
    verdict = '把光屏拖到透镜右侧、对准光轴，才能承接实像'
  } else if (sharp) {
    verdict = '光屏上出现了清晰的实像'
    tone = 'ok'
  } else {
    verdict = `光屏上是模糊光斑，再移动 ${(Math.abs(screen.x - imgX) / PX_PER_CM).toFixed(1)} cm 就清晰了`
  }
  return {
    tone,
    verdict,
    readouts: [
      ['像的位置', infinite ? '∞' : `${(imgX / PX_PER_CM).toFixed(1)} cm`],
      ['像距 v', infinite || lastV == null ? '—' : `${(lastV / PX_PER_CM).toFixed(1)} cm`],
      ['放大率', infinite ? '—' : `${Math.abs(m).toFixed(2)}×`],
      ['光屏', !screen ? '未放置' : sharp ? '清晰' : blur != null ? `模糊 ${(blur / PX_PER_CM).toFixed(1)} cm` : '接不到虚像'],
    ],
    note: `光轴在蜡烛高度。已对准 ${aligned.length} 片透镜${offAxis ? `，另有 ${offAxis} 片偏离光轴` : ''}。凸透镜 f 为正，凹透镜 f 为负；v = uf/(u−f)。`,
  }
}

/* ---------------- 电学：接线柱与真实回路 ---------------- */

const TERMINAL_LAYOUT = {
  battery: (def) => [
    { x: -def.w / 2 - 2, y: 0 },
    { x: def.w / 2 + 6, y: 0 },
  ],
  switch: () => [
    { x: -24, y: 4 },
    { x: 24, y: 4 },
  ],
  bulb: () => [
    { x: -16, y: 38 },
    { x: 16, y: 38 },
  ],
  resistor: (def) => [
    { x: -def.w / 2 - 2, y: 0 },
    { x: def.w / 2 + 2, y: 0 },
  ],
  ammeter: () => [
    { x: -30, y: 0 },
    { x: 30, y: 0 },
  ],
}

function terminalsOf(item) {
  const def = CATALOG_MAP.electric?.[item.type]
  const layout = TERMINAL_LAYOUT[item.type]
  if (!def || !layout) return []
  return layout(def).map((p) => ({ x: item.x + p.x, y: item.y + p.y }))
}

function nearestPort(item, target) {
  const ports = terminalsOf(item)
  if (!ports.length) return 0
  let best = 0
  let bestD = Infinity
  ports.forEach((p, i) => {
    const d = Math.hypot(p.x - target.x, p.y - target.y)
    if (d < bestD) {
      bestD = d
      best = i
    }
  })
  return best
}

function resolveLinkEnds(a, b, link) {
  const portsA = terminalsOf(a)
  const portsB = terminalsOf(b)
  if (!portsA.length || !portsB.length) return null
  const fromPort = Number.isInteger(link?.fromPort) ? link.fromPort : nearestPort(a, b)
  const from = portsA[fromPort] || portsA[0]
  const toPort = Number.isInteger(link?.toPort) ? link.toPort : nearestPort(b, from)
  const to = portsB[toPort] || portsB[0]
  return { from, to, fromPort, toPort }
}

// 同一器材只有两根导线时，尽量占用两端不同的接线柱；旧配置也能自动纠正
function resolveLinkMap(items, links) {
  const byId = new Map(items.map((i) => [i.id, i]))
  const rows = []
  for (const link of links) {
    const a = byId.get(link.from)
    const b = byId.get(link.to)
    if (!a || !b) continue
    const ends = resolveLinkEnds(a, b, link)
    if (!ends) continue
    rows.push({
      link,
      a,
      b,
      fromPort: ends.fromPort,
      toPort: ends.toPort,
      from: ends.from,
      to: ends.to,
      explicitFrom: Number.isInteger(link.fromPort),
      explicitTo: Number.isInteger(link.toPort),
    })
  }
  const usage = new Map()
  const addUse = (id, row, side) => {
    if (!usage.has(id)) usage.set(id, [])
    usage.get(id).push({ row, side })
  }
  rows.forEach((row) => {
    addUse(row.a.id, row, 'from')
    addUse(row.b.id, row, 'to')
  })
  for (const [id, uses] of usage) {
    if (uses.length !== 2) continue
    const [first, second] = uses
    if (first.row[`${first.side}Port`] !== second.row[`${second.side}Port`]) continue
    const isExplicit = (use) => (use.side === 'from' ? use.row.explicitFrom : use.row.explicitTo)
    let flip = null
    if (!isExplicit(first) && !isExplicit(second)) {
      const item = byId.get(id)
      const other = (use) => (use.side === 'from' ? use.row.b : use.row.a)
      const d1 = Math.hypot(other(first).x - item.x, other(first).y - item.y)
      const d2 = Math.hypot(other(second).x - item.x, other(second).y - item.y)
      flip = d1 >= d2 ? first : second
    } else if (!isExplicit(first)) flip = first
    else if (!isExplicit(second)) flip = second
    if (flip) {
      const key = flip.side === 'from' ? 'fromPort' : 'toPort'
      flip.row[key] = 1 - flip.row[key]
    }
  }
  for (const row of rows) {
    const portsA = terminalsOf(row.a)
    const portsB = terminalsOf(row.b)
    row.from = portsA[row.fromPort] || row.from
    row.to = portsB[row.toPort] || row.to
  }
  return rows
}

function wireWaypoints(aItem, a, bItem, b) {
  const outA = Math.sign(a.x - aItem.x) || 1
  const outB = Math.sign(b.x - bItem.x) || 1
  const ax = a.x + outA * 18
  const bx = b.x + outB * 18
  let midY = Math.round((a.y + b.y) / 2)
  // 长距离回线从器材下方绕行，避免从元件身上直接穿过
  if (Math.abs(b.x - a.x) > 220 && Math.abs(a.y - b.y) < 30) {
    midY = Math.min(WORLD_H - 30, Math.max(a.y, b.y) + 70)
  }
  const pts = [{ x: a.x, y: a.y }, { x: ax, y: a.y }]
  if (Math.abs(a.y - midY) > 0.5) pts.push({ x: ax, y: midY })
  pts.push({ x: bx, y: midY })
  if (Math.abs(b.y - midY) > 0.5) pts.push({ x: bx, y: b.y })
  pts.push({ x: b.x, y: b.y })
  return pts
}

function circuitStatus(items, links) {
  const byId = new Map(items.map((i) => [i.id, i]))
  const adj = new Map()
  const ensure = (key) => {
    if (!adj.has(key)) adj.set(key, [])
    return adj.get(key)
  }
  const connect = (k1, k2) => {
    ensure(k1).push(k2)
    ensure(k2).push(k1)
  }
  for (const item of items) {
    if (!terminalsOf(item).length) continue
    ensure(`${item.id}:0`)
    ensure(`${item.id}:1`)
  }
  for (const row of resolveLinkMap(items, links)) {
    connect(`${row.a.id}:${row.fromPort}`, `${row.b.id}:${row.toPort}`)
  }
  // 器材内部的导电通路：开关是否闭合决定内部是否导通，电池作为电源单独处理
  const openSwitchIds = new Set(items.filter((i) => i.type === 'switch' && !i.props.closed).map((i) => i.id))
  for (const item of items) {
    if (item.type === 'battery' || !terminalsOf(item).length) continue
    connect(`${item.id}:0`, `${item.id}:1`)
  }
  const battery = items.find((i) => i.type === 'battery')
  if (!battery || terminalsOf(battery).length < 2) {
    return { closed: false, wired: false, bulbInLoop: false, wiredBulbInLoop: false }
  }
  const start = `${battery.id}:0`
  const goal = `${battery.id}:1`
  const isInternalEdge = (cur, nb, id) => {
    const a0 = `${id}:0`
    const a1 = `${id}:1`
    return (cur === a0 && nb === a1) || (cur === a1 && nb === a0)
  }
  const reachable = (skipInternalOf, respectOpenSwitches = true) => {
    const seen = new Set([start])
    const stack = [start]
    while (stack.length) {
      const cur = stack.pop()
      if (cur === goal) return true
      for (const nb of adj.get(cur) || []) {
        if (skipInternalOf && isInternalEdge(cur, nb, skipInternalOf)) continue
        if (respectOpenSwitches) {
          let blocked = false
          for (const id of openSwitchIds) {
            if (isInternalEdge(cur, nb, id)) {
              blocked = true
              break
            }
          }
          if (blocked) continue
        }
        if (seen.has(nb)) continue
        seen.add(nb)
        stack.push(nb)
      }
    }
    return false
  }
  const closed = reachable(null, true)
  const wired = reachable(null, false)
  const bulb = items.find((i) => i.type === 'bulb')
  const bulbInLoop = Boolean(closed && bulb && !reachable(bulb.id, true))
  const wiredBulbInLoop = Boolean(wired && bulb && !reachable(bulb.id, false))
  return { closed, wired, bulbInLoop, wiredBulbInLoop }
}

function computeElectric(items, links) {
  const battery = items.find((i) => i.type === 'battery')
  const bulb = items.find((i) => i.type === 'bulb')
  const switches = items.filter((i) => i.type === 'switch')
  const resistors = items.filter((i) => i.type === 'resistor')
  const ammeter = items.find((i) => i.type === 'ammeter')
  if (!battery) {
    return { tone: 'idle', verdict: '先放一节电池，再用「连线」接出回路', readouts: [['电源', '未放置'], ['开关', `${switches.length} 个`], ['灯泡', bulb ? '1 只' : '0 只'], ['回路', '断路']], note: '电池提供电压，导线把元件连成闭合回路。点击两个器材的接线柱即可连线。' }
  }
  if (!bulb) {
    return { tone: 'idle', verdict: '回路里还没有灯泡，闭合后也不会发光', readouts: [['电源', `${battery.props.voltage} V`], ['灯泡', '未放置'], ['回路', '无负载'], ['电流', '0 A']], note: '加入灯泡或电阻作为负载。' }
  }
  const status = circuitStatus(items, links)
  const openSwitch = switches.some((s) => !s.props.closed)
  const connected = status.closed && status.bulbInLoop && !openSwitch
  const totalR = bulb.props.resistance + resistors.reduce((sum, r) => sum + r.props.resistance, 0)
  const current = connected ? battery.props.voltage / totalR : 0
  const power = current * current * bulb.props.resistance
  const brightness = power > 2 ? '很亮' : power > 0.7 ? '正常发光' : power > 0.1 ? '较暗' : '不亮'
  let verdict
  let tone = 'warn'
  if (!status.wired) verdict = '回路没有闭合：进入「连线」模式，点两个器材的接线柱把它们接起来'
  else if (!status.wiredBulbInLoop) verdict = '电池两端已经接通，但灯泡不在回路里，试着把灯泡串进去'
  else if (openSwitch) verdict = '回路已接好，但开关是断开的，灯泡不亮，合上开关才会亮'
  else {
    verdict = `闭合回路，电流 ${current.toFixed(2)} A，灯泡${brightness}`
    tone = 'ok'
    if (ammeter) verdict += '，电流表同步偏转'
  }
  return {
    tone,
    verdict,
    current,
    flow: connected,
    brightness: Math.min(1, power / 4),
    readouts: [
      ['电源电压', `${battery.props.voltage} V`],
      ['总电阻', `${totalR} Ω`],
      ['电流', `${current.toFixed(2)} A`],
      ammeter ? ['电流表读数', `${current.toFixed(2)} A`] : ['灯泡功率', `${power.toFixed(2)} W · ${brightness}`],
    ],
    note: `串联电路中 I = U/R。当前开关${openSwitch ? '断开' : '闭合'}，回路${status.wired ? (openSwitch ? '已接好但断开' : '已形成') : '未形成'}。导线接在器材两侧的接线柱上，只有从电池正极出发、经过灯泡再回到负极，才会亮。`,
  }
}

function computeMechanics(items) {
  const ramp = items.find((i) => i.type === 'ramp')
  const cart = items.find((i) => i.type === 'cart')
  const spring = items.find((i) => i.type === 'spring')
  const weight = items.find((i) => i.type === 'weight')
  const pulley = items.find((i) => i.type === 'pulley')
  const cartOnRamp = Boolean(ramp && cart && Math.abs(cart.x - ramp.x) < 110 && cart.y > ramp.y - 110 && cart.y < ramp.y + 60)
  const weightOnSpring = Boolean(spring && weight && Math.abs(weight.x - spring.x) < 70 && weight.y > spring.y + 20 && weight.y < spring.y + 190)
  const weightOnPulley = Boolean(pulley && weight && Math.abs(weight.x - pulley.x) < 100 && weight.y > pulley.y + 30 && weight.y < pulley.y + 220)
  const readouts = []
  let verdict = '把器材组装起来：小车拖到斜面，重物拖到弹簧或滑轮下方'
  let tone = 'idle'
  if (cartOnRamp) {
    const rad = (ramp.props.angle * Math.PI) / 180
    const a = 9.8 * (Math.sin(rad) - ramp.props.mu * Math.cos(rad))
    const slides = a > 0.05
    readouts.push(['斜面加速度', `${Math.max(0, a).toFixed(2)} m/s²`], ['小车质量', `${cart.props.mass} kg`], ['是否下滑', slides ? '会下滑' : '保持静止'])
    verdict = slides ? `小车已组装到斜面，沿斜面加速下滑，a ≈ ${a.toFixed(2)} m/s²` : '小车已组装到斜面，但摩擦力足够大，保持静止'
    tone = slides ? 'ok' : 'warn'
  } else if (ramp && cart) {
    readouts.push(['组装', '小车未贴合斜面'])
    verdict = '把小车拖到斜面附近，会自动吸附到斜面上'
    tone = 'warn'
  }
  if (weightOnSpring) {
    const T = 2 * Math.PI * Math.sqrt(weight.props.mass / spring.props.k)
    readouts.push(['弹簧周期 T', `${T.toFixed(2)} s`])
    if (!cartOnRamp) {
      verdict = `重物已挂在弹簧下端，振动周期约为 ${T.toFixed(2)} s（T = 2π√(m/k)）`
      tone = 'ok'
    }
  }
  if (weightOnPulley) {
    const force = (weight.props.mass * 9.8) / pulley.props.segments
    readouts.push(['绳端拉力', `${force.toFixed(2)} N`])
    if (!cartOnRamp && !weightOnSpring) {
      verdict = `重物已挂上滑轮，${pulley.props.segments} 段绳子承担重物，理想拉力约为 ${force.toFixed(2)} N`
      tone = 'ok'
    }
  }
  if (spring && weight && !weightOnSpring) {
    readouts.push(['弹簧', '重物未挂上'])
    if (!cartOnRamp) {
      verdict = '把重物拖到弹簧下端，或拖到滑轮下方，完成组装'
      tone = 'warn'
    }
  }
  return {
    tone,
    verdict,
    assembled: { cartOnRamp, weightOnSpring, weightOnPulley },
    readouts: readouts.length ? readouts.slice(0, 4) : [['斜面', ramp ? `${ramp.props.angle}°` : '未放置'], ['小车', cart ? `${cart.props.mass} kg` : '未放置'], ['弹簧', spring ? `k=${spring.props.k}` : '未放置'], ['重物', weight ? `${weight.props.mass} kg` : '未放置']],
    note: '把小车拖到斜面、重物拖到弹簧或滑轮附近会自动组装。斜面上 a = g(sinθ − μcosθ)；弹簧 T = 2π√(m/k)；滑轮组 F = G/n。',
  }
}

const SOLUTION_NAME = { hcl: '稀盐酸', naoh: '氢氧化钠', cuso4: '硫酸铜' }
const REAGENT_NAME = { phenolphthalein: '酚酞', naoh: '氢氧化钠', agno3: '硝酸银', bacl2: '氯化钡' }

function computeChemistry(items) {
  const tube = items.find((i) => i.type === 'tube')
  const dropper = items.find((i) => i.type === 'dropper')
  const burner = items.find((i) => i.type === 'burner')
  const zinc = items.find((i) => i.type === 'zinc')
  if (!tube) {
    return { tone: 'idle', verdict: '先放一支试管，再选择里面的溶液', readouts: [['试管', '未放置'], ['试剂', dropper ? REAGENT_NAME[dropper.props.reagent] : '未放置'], ['加热', burner?.props.on ? '是' : '否'], ['现象', '—']], note: '把滴管移到试管附近可以滴加试剂。' }
  }
  const nearDropper = dropper && Math.hypot(dropper.x - tube.x, dropper.y - tube.y) < 230
  const nearZinc = zinc && Math.hypot(zinc.x - tube.x, zinc.y - tube.y) < 190
  const nearBurner = burner && burner.props.on && Math.hypot(burner.x - tube.x, burner.y - tube.y) < 190
  const drops = Number(dropper?.props.drops) || 0
  const reagentAdded = Boolean(nearDropper && drops > 0)
  const solution = tube.props.solution
  const reagent = reagentAdded ? dropper.props.reagent : null
  const temp = nearBurner ? 78 : 25
  const phenomena = []
  let ph = solution === 'hcl' ? 1.2 : solution === 'naoh' ? 13 : 6.5
  let tone = 'idle'
  let rate = 0
  if (nearDropper && drops === 0) {
    phenomena.push('滴管已对准试管，点击特性卡里的「滴加 1 滴」')
    tone = 'warn'
  }
  if (nearZinc && solution === 'hcl') {
    phenomena.push('锌粒表面冒出气泡（H₂）')
    rate += 1
    tone = 'ok'
  }
  if (reagent === 'phenolphthalein' && solution === 'naoh') {
    phenomena.push(`滴入 ${drops} 滴酚酞，溶液由无色变为红色`)
    ph = 12.8
    tone = 'ok'
  }
  if (reagent === 'phenolphthalein' && solution !== 'naoh') {
    phenomena.push('酚酞仍为无色，说明溶液不显碱性')
  }
  if (reagent === 'naoh' && solution === 'cuso4') {
    phenomena.push(`滴入 ${drops} 滴氢氧化钠，生成蓝色 Cu(OH)₂ 沉淀`)
    ph = 12
    tone = 'ok'
  }
  if (reagent === 'agno3' && solution === 'hcl') {
    phenomena.push(`滴入 ${drops} 滴硝酸银，生成白色 AgCl 沉淀`)
    tone = 'ok'
  }
  if (reagent === 'bacl2' && solution === 'cuso4') {
    phenomena.push(`滴入 ${drops} 滴氯化钡，生成白色 BaSO₄ 沉淀`)
    tone = 'ok'
  }
  if (nearBurner) {
    phenomena.push('试管被加热，分子运动加快')
    rate += 0.6
  }
  if (!phenomena.length) phenomena.push('暂时没有明显现象，试着把滴管或锌粒移近试管')
  return {
    tone,
    verdict: phenomena.join('；'),
    bubbles: nearZinc && solution === 'hcl',
    readouts: [
      ['试管溶液', SOLUTION_NAME[solution]],
      ['滴加试剂', reagent ? `${REAGENT_NAME[reagent]} · ${drops} 滴` : nearDropper ? '待滴加' : '未靠近'],
      ['温度', `${temp} ℃`],
      ['反应速率', rate > 1.2 ? '较快' : rate > 0.5 ? '缓慢进行' : '几乎不反应'],
    ],
    note: `当前 pH 约为 ${ph.toFixed(1)}。点击器材可以查看特性并操作：滴管要点「滴加 1 滴」，酒精灯放在试管下方，锌粒靠近试管。`,
  }
}

const MEDIUM_NAME = { agar: '牛肉膏蛋白胨', pda: '马铃薯葡萄糖', water: '清水' }

function computeBiology(items) {
  const scope = items.find((i) => i.type === 'microscope')
  const slide = items.find((i) => i.type === 'slide')
  const lamp = items.find((i) => i.type === 'lamp')
  const petri = items.find((i) => i.type === 'petri')
  const incubator = items.find((i) => i.type === 'incubator')
  const plant = items.find((i) => i.type === 'plant')
  const readouts = []
  let verdict = '把显微镜、玻片和光源放在一起，或培养一皿微生物'
  let tone = 'idle'
  let microbeView = false
  let scopeView = null
  let colonies = 0
  if (scope && slide) {
    const dist = Math.hypot(scope.x - slide.x, scope.y - slide.y)
    const focus = dist < 180 ? '清晰' : dist < 300 ? '略模糊' : '完全模糊'
    const lit = lamp && Math.hypot(lamp.x - scope.x, lamp.y - scope.y) < 320
    readouts.push(['放大倍数', `${slide.props.magnification}×`], ['视野亮度', lit ? '明亮' : '偏暗'], ['对焦', focus])
    if (lit && focus === '清晰') {
      verdict = `显微镜已对好焦，可以看到 ${slide.props.magnification}× 的清晰物像`
      tone = 'ok'
      scopeView = 'cells'
    } else if (!lit) {
      verdict = '视野太暗，把光源移到显微镜附近'
      tone = 'warn'
    } else {
      verdict = '物像还模糊，把玻片靠近物镜一些'
      tone = 'warn'
    }
  }
  if (petri) {
    const culture = Number(petri.props.culture) || 0
    colonies = Math.round(culture * 0.6)
    const nearIncubator = incubator && Math.hypot(incubator.x - petri.x, incubator.y - petri.y) < 220
    const temp = nearIncubator ? incubator.props.temp : petri.props.temp
    const scopeNearPetri = scope && Math.hypot(scope.x - petri.x, scope.y - petri.y) < 340
    if (culture === 0) {
      if (!scope || !slide) {
        verdict = petri.props.culturing ? '正在接种，菌落马上就会长出来' : '培养皿已就位，点击它，在特性卡里点「接种并培养」'
        tone = 'warn'
      }
    } else {
      readouts.length = 0
      readouts.push(
        ['菌落数', `${colonies} 个`],
        ['培养基', MEDIUM_NAME[petri.props.medium] || '普通培养基'],
        ['培养温度', `${temp} ℃`],
        ['培养进度', `${Math.round(culture)}%`],
      )
      if (!petri.props.sterile) {
        verdict = '培养皿没有灭菌，菌落中混有杂菌，实验受到污染'
        tone = 'warn'
      } else if (culture < 100) {
        verdict = `菌落正在生长，已形成约 ${colonies} 个菌落（${Math.round(culture)}%）`
        tone = 'ok'
      } else {
        verdict = `培养完成，培养基上约有 ${colonies} 个菌落`
        tone = 'ok'
      }
      if (scopeNearPetri && culture >= 20) {
        microbeView = true
        scopeView = 'microbe'
        verdict = `显微镜下可见球菌与杆菌，视野里约 ${colonies} 个菌落（培养 ${Math.round(culture)}%），菌落形态清晰`
        tone = 'ok'
        readouts[0] = ['菌落数', `${colonies} 个`]
        readouts[3] = ['观察', `${slide ? slide.props.magnification : 400}× 清晰`]
      } else if (culture >= 20 && scope && !scopeNearPetri) {
        verdict += '；把显微镜移到培养皿旁边就能观察菌落'
      }
    }
  }
  if (petri && plant) {
    let intensity = 0
    if (lamp) {
      const d = Math.max(80, Math.hypot(lamp.x - petri.x, lamp.y - petri.y))
      intensity = lamp.props.intensity * (240 / Math.max(240, d))
    }
    const rate = Math.round(intensity * 0.9)
    if (!petri.props.culture) {
      readouts.push(['光合速率', `${rate} 相对值`], ['光照强度', `${lamp ? lamp.props.intensity : 0}%`])
    }
    if (!scope || !slide) {
      if (!verdict.includes('菌落')) {
        verdict = `水草在光照下进行光合作用，速率约 ${rate} 相对值`
        tone = rate > 20 ? 'ok' : 'warn'
      }
    }
  }
  if (!scope && !slide && !petri && !plant) {
    readouts.push(['显微镜', '未放置'], ['玻片', '未放置'], ['培养皿', '未放置'], ['水草', '未放置'])
  }
  return {
    tone,
    verdict,
    microbeView,
    scopeView,
    colonies,
    readouts: readouts.slice(0, 4),
    note: '微生物培养需要合适的培养基、温度和灭菌条件；把培养皿放在恒温箱旁会加快生长。显微镜放大倍数 = 目镜倍数 × 物镜倍数。',
  }
}

function computeMath(items) {
  const axes = items.find((i) => i.type === 'axes')
  const fn = items.find((i) => i.type === 'function')
  const triangle = items.find((i) => i.type === 'triangle')
  const circle = items.find((i) => i.type === 'circle')
  const chart = items.find((i) => i.type === 'chart')
  const readouts = []
  let verdict = '把坐标系、函数、三角形或圆拖进实验台，开始一次数学建模。'
  let tone = 'idle'

  if (axes && fn) {
    const a = Number(fn.props.a) || 0
    const b = Number(fn.props.b) || 0
    const root = a === 0 ? null : -b / a
    readouts.push(
      ['函数', `y = ${a}x ${b >= 0 ? '+' : '−'} ${Math.abs(b)}`],
      ['斜率', `${a}`],
      ['截距', `${b}`],
      ['与 x 轴交点', root === null ? '无' : `x = ${root.toFixed(2)}`],
    )
    verdict = a === 0
      ? `y = ${b} 是一条水平线，斜率 0，表示函数值不随 x 改变`
      : a > 0
        ? `直线从左下向右上延伸，斜率 ${a} 大于 0，函数单调递增`
        : `直线从左上向右下延伸，斜率 ${a} 小于 0，函数单调递减`
    tone = 'ok'
  }
  if (triangle) {
    const base = Number(triangle.props.base) || 0
    const height = Number(triangle.props.height) || 0
    readouts.push(['三角形面积', `${((base * height) / 2).toFixed(1)} cm²`], ['底 × 高', `${base} × ${height}`])
    if (!axes || !fn) {
      verdict = `底 ${base} cm、高 ${height} cm 的三角形面积为 ${((base * height) / 2).toFixed(1)} cm²`
      tone = 'ok'
    } else {
      verdict += `；三角形的面积是 ${((base * height) / 2).toFixed(1)} cm²`
    }
  }
  if (circle) {
    const r = Number(circle.props.r) || 0
    readouts.push(['周长', `${(2 * Math.PI * r).toFixed(2)} cm`], ['面积', `${(Math.PI * r * r).toFixed(2)} cm²`])
    if (!axes && !fn && !triangle) {
      verdict = `半径 ${r} cm 的圆，周长约 ${(2 * Math.PI * r).toFixed(2)} cm，面积约 ${(Math.PI * r * r).toFixed(2)} cm²`
      tone = 'ok'
    } else {
      verdict += `；半径为 ${r} cm 的圆面积约 ${(Math.PI * r * r).toFixed(2)} cm²`
    }
  }
  if (chart) {
    const samples = Math.round(Number(chart.props.samples) || 0)
    readouts.push(['样本数', `${samples} 个`], ['建议', samples >= 30 ? '样本较充足' : '可继续增加样本'])
    if (!axes && !fn && !triangle && !circle) {
      verdict = samples >= 30
        ? `已收集 ${samples} 个样本，统计结果开始稳定，可以比较平均值与波动`
        : `当前只有 ${samples} 个样本，继续增加样本能减少偶然误差`
      tone = samples >= 30 ? 'ok' : 'warn'
    }
  }
  if (!items.length) {
    readouts.push(['器材', '0 件'], ['状态', '等待搭建'])
  }
  return { tone, verdict, readouts: readouts.slice(0, 4) }
}

function computeResult(subject, items, links) {
  if (subject === 'optics') return computeOptics(items)
  if (subject === 'electric') return computeElectric(items, links)
  if (subject === 'mechanics') return computeMechanics(items)
  if (subject === 'chemistry') return computeChemistry(items)
  if (subject === 'math') return computeMath(items)
  return computeBiology(items)
}

/* ---------------- 器材绘制 ---------------- */

function drawEquipment(ctx, item, def, selected, t) {
  const { x, y } = item
  ctx.save()
  ctx.translate(x, y)

  if (selected) {
    ctx.fillStyle = 'rgba(56, 189, 248, 0.08)'
    ctx.strokeStyle = 'rgba(56, 189, 248, 0.8)'
    ctx.lineWidth = 1.5
    ctx.setLineDash([5, 5])
    ctx.beginPath()
    ctx.roundRect(-def.w / 2 - 7, -def.h / 2 - 7, def.w + 14, def.h + 14, 10)
    ctx.fill()
    ctx.stroke()
    ctx.setLineDash([])
  }

  const stroke = 'rgba(226, 232, 240, 0.85)'
  const dim = 'rgba(148, 163, 184, 0.5)'

  switch (item.type) {
    case 'source': {
      const h = item.props.height * 8
      ctx.fillStyle = 'rgba(158, 148, 132, 0.9)'
      ctx.fillRect(-7, 26, 14, h)
      ctx.fillStyle = 'rgba(253, 230, 138, 0.95)'
      ctx.fillRect(-7, 26, 5, h)
      const fg = ctx.createLinearGradient(0, 26 - 26, 0, 26)
      fg.addColorStop(0, '#fef08a')
      fg.addColorStop(0.55, '#fb923c')
      fg.addColorStop(1, 'rgba(239, 68, 68, 0.7)')
      ctx.fillStyle = fg
      ctx.beginPath()
      ctx.moveTo(0, 26 - 28 - Math.sin(t * 6) * 2)
      ctx.quadraticCurveTo(15, 26 - 12, 0, 26)
      ctx.quadraticCurveTo(-15, 26 - 12, 0, 26 - 28 - Math.sin(t * 6) * 2)
      ctx.fill()
      ctx.fillStyle = 'rgba(148, 163, 184, 0.85)'
      ctx.fillRect(-20, 26 + h, 40, 6)
      break
    }
    case 'convex':
    case 'concave': {
      const h = def.h / 2
      const b = item.type === 'convex' ? 15 : -8
      ctx.fillStyle = 'rgba(56, 189, 248, 0.16)'
      ctx.strokeStyle = item.type === 'convex' ? 'rgba(56, 189, 248, 0.95)' : 'rgba(192, 132, 252, 0.95)'
      ctx.lineWidth = 2
      ctx.beginPath()
      ctx.moveTo(-b, -h)
      ctx.quadraticCurveTo(b * 1.4, 0, -b, h)
      ctx.quadraticCurveTo(-b + (item.type === 'convex' ? 16 : 8), 0, -b, -h)
      ctx.closePath()
      ctx.fill()
      ctx.stroke()
      ctx.strokeStyle = dim
      ctx.lineWidth = 1
      ctx.beginPath()
      ctx.moveTo(0, -h - 8)
      ctx.lineTo(0, h + 8)
      ctx.stroke()
      break
    }
    case 'mirror': {
      ctx.rotate(((item.props.angle || 0) * Math.PI) / 180)
      ctx.strokeStyle = 'rgba(203, 213, 225, 0.95)'
      ctx.lineWidth = 5
      ctx.beginPath()
      ctx.moveTo(0, -def.h / 2)
      ctx.lineTo(0, def.h / 2)
      ctx.stroke()
      ctx.strokeStyle = 'rgba(125, 211, 252, 0.3)'
      ctx.lineWidth = 2
      for (let i = 0; i < 6; i++) {
        ctx.beginPath()
        ctx.moveTo(0, -def.h / 2 + i * 20)
        ctx.lineTo(13, -def.h / 2 + 12 + i * 20)
        ctx.stroke()
      }
      break
    }
    case 'screen': {
      ctx.fillStyle = 'rgba(241, 245, 249, 0.95)'
      ctx.strokeStyle = 'rgba(148, 163, 184, 0.85)'
      ctx.lineWidth = 1.5
      ctx.fillRect(-4, -def.h / 2, 8, def.h)
      ctx.strokeRect(-4, -def.h / 2, 8, def.h)
      ctx.fillStyle = 'rgba(100, 116, 139, 0.85)'
      ctx.fillRect(-16, def.h / 2, 32, 6)
      break
    }
    case 'prism': {
      ctx.fillStyle = 'rgba(165, 180, 252, 0.22)'
      ctx.strokeStyle = 'rgba(165, 180, 252, 0.9)'
      ctx.lineWidth = 2
      ctx.beginPath()
      ctx.moveTo(0, -38)
      ctx.lineTo(38, 34)
      ctx.lineTo(-38, 34)
      ctx.closePath()
      ctx.fill()
      ctx.stroke()
      break
    }
    case 'battery': {
      ctx.fillStyle = 'rgba(51, 65, 85, 0.95)'
      ctx.strokeStyle = 'rgba(251, 191, 36, 0.9)'
      ctx.lineWidth = 2
      ctx.beginPath()
      ctx.roundRect(-def.w / 2, -24, def.w, 48, 8)
      ctx.fill()
      ctx.stroke()
      ctx.fillStyle = '#fbbf24'
      ctx.fillRect(def.w / 2 - 4, -10, 8, 20)
      ctx.fillStyle = '#e2e8f0'
      ctx.font = '700 16px "Segoe UI", sans-serif'
      ctx.textAlign = 'center'
      ctx.textBaseline = 'middle'
      ctx.fillText('+', -def.w / 2 + 15, 0)
      ctx.fillText('−', def.w / 2 - 15, 0)
      ctx.font = '600 11px "Segoe UI", sans-serif'
      ctx.fillStyle = '#fbbf24'
      ctx.fillText(`${item.props.voltage}V`, 0, 0)
      ctx.textAlign = 'left'
      ctx.textBaseline = 'alphabetic'
      break
    }
    case 'switch': {
      ctx.fillStyle = 'rgba(51, 65, 85, 0.95)'
      ctx.strokeStyle = 'rgba(148, 163, 184, 0.85)'
      ctx.lineWidth = 2
      ctx.beginPath()
      ctx.roundRect(-34, 2, 68, 20, 4)
      ctx.fill()
      ctx.stroke()
      ctx.strokeStyle = item.props.closed ? 'rgba(74, 222, 128, 0.95)' : 'rgba(248, 113, 113, 0.95)'
      ctx.lineWidth = 4
      ctx.beginPath()
      ctx.moveTo(-24, 4)
      if (item.props.closed) ctx.lineTo(24, 4)
      else ctx.lineTo(20, -18)
      ctx.stroke()
      ctx.fillStyle = 'rgba(203, 213, 225, 0.9)'
      ctx.beginPath()
      ctx.arc(-24, 4, 4, 0, Math.PI * 2)
      ctx.arc(24, 4, 4, 0, Math.PI * 2)
      ctx.fill()
      break
    }
    case 'bulb': {
      const glow = item._brightness || 0
      if (glow > 0) {
        const g = ctx.createRadialGradient(0, -18, 4, 0, -18, 50)
        g.addColorStop(0, `rgba(253, 224, 71, ${0.55 + glow * 0.4})`)
        g.addColorStop(1, 'rgba(253, 224, 71, 0)')
        ctx.fillStyle = g
        ctx.beginPath()
        ctx.arc(0, -18, 50, 0, Math.PI * 2)
        ctx.fill()
      }
      ctx.fillStyle = 'rgba(30, 41, 59, 0.9)'
      ctx.strokeStyle = 'rgba(203, 213, 225, 0.8)'
      ctx.lineWidth = 2
      ctx.beginPath()
      ctx.roundRect(-16, 16, 32, 20, 5)
      ctx.fill()
      ctx.stroke()
      ctx.beginPath()
      ctx.arc(0, -14, 24, 0, Math.PI * 2)
      ctx.fillStyle = glow > 0 ? 'rgba(253, 224, 71, 0.85)' : 'rgba(100, 116, 139, 0.35)'
      ctx.fill()
      ctx.stroke()
      ctx.strokeStyle = 'rgba(251, 191, 36, 0.8)'
      ctx.lineWidth = 1.5
      ctx.beginPath()
      ctx.moveTo(-8, -10)
      ctx.lineTo(-3, -22)
      ctx.lineTo(2, -8)
      ctx.lineTo(8, -20)
      ctx.stroke()
      break
    }
    case 'resistor': {
      ctx.fillStyle = 'rgba(51, 65, 85, 0.95)'
      ctx.strokeStyle = 'rgba(251, 146, 60, 0.9)'
      ctx.lineWidth = 2
      ctx.beginPath()
      ctx.roundRect(-def.w / 2, -20, def.w, 40, 8)
      ctx.fill()
      ctx.stroke()
      ctx.strokeStyle = 'rgba(253, 186, 116, 0.9)'
      ctx.lineWidth = 2
      ctx.beginPath()
      for (let i = 0; i < 6; i++) {
        const x = -26 + i * 10
        ctx.lineTo(x, i % 2 ? -8 : 8)
      }
      ctx.stroke()
      ctx.fillStyle = 'rgba(203, 213, 225, 0.9)'
      ctx.font = '600 10px "Segoe UI", sans-serif'
      ctx.textAlign = 'center'
      ctx.fillText(`${item.props.resistance}Ω`, 0, 34)
      ctx.textAlign = 'left'
      break
    }
    case 'ammeter': {
      ctx.fillStyle = 'rgba(30, 41, 59, 0.95)'
      ctx.strokeStyle = 'rgba(74, 222, 128, 0.85)'
      ctx.lineWidth = 2
      ctx.beginPath()
      ctx.arc(0, 0, 30, 0, Math.PI * 2)
      ctx.fill()
      ctx.stroke()
      ctx.fillStyle = '#4ade80'
      ctx.font = '700 18px "Segoe UI", sans-serif'
      ctx.textAlign = 'center'
      ctx.textBaseline = 'middle'
      ctx.fillText('A', 0, 1)
      ctx.textAlign = 'left'
      ctx.textBaseline = 'alphabetic'
      break
    }
    case 'ramp': {
      const a = (item.props.angle * Math.PI) / 180
      ctx.fillStyle = 'rgba(74, 222, 128, 0.18)'
      ctx.strokeStyle = 'rgba(74, 222, 128, 0.85)'
      ctx.lineWidth = 3
      ctx.beginPath()
      ctx.moveTo(-80, 40)
      ctx.lineTo(80, 40)
      ctx.lineTo(80, 40 - 160 * Math.tan(a))
      ctx.closePath()
      ctx.fill()
      ctx.stroke()
      ctx.setLineDash([4, 5])
      ctx.strokeStyle = 'rgba(148, 163, 184, 0.45)'
      ctx.lineWidth = 1
      ctx.beginPath()
      ctx.moveTo(80, 40)
      ctx.lineTo(80, 40 - 160 * Math.tan(a))
      ctx.stroke()
      ctx.setLineDash([])
      label(ctx, `${item.props.angle}°`, 58, 28 - 60 * Math.tan(a), { size: 10, color: '#4ade80', align: 'center' })
      label(ctx, `μ=${item.props.mu.toFixed(2)}`, -50, 58, { size: 10, color: 'rgba(148, 163, 184, 0.8)' })
      break
    }
    case 'cart': {
      ctx.fillStyle = 'rgba(251, 191, 36, 0.9)'
      ctx.strokeStyle = 'rgba(253, 230, 138, 0.9)'
      ctx.lineWidth = 2
      ctx.beginPath()
      ctx.roundRect(-30, -20, 60, 34, 6)
      ctx.fill()
      ctx.stroke()
      ctx.fillStyle = 'rgba(30, 41, 59, 0.95)'
      ctx.beginPath()
      ctx.arc(-16, 18, 9, 0, Math.PI * 2)
      ctx.arc(16, 18, 9, 0, Math.PI * 2)
      ctx.fill()
      ctx.fillStyle = 'rgba(30, 41, 59, 0.9)'
      ctx.font = '600 10px "Segoe UI", sans-serif'
      ctx.textAlign = 'center'
      ctx.fillText(`${item.props.mass}kg`, 0, 4)
      ctx.textAlign = 'left'
      break
    }
    case 'spring': {
      ctx.strokeStyle = 'rgba(56, 189, 248, 0.9)'
      ctx.lineWidth = 2
      ctx.beginPath()
      ctx.moveTo(0, -def.h / 2)
      for (let i = 0; i < 14; i++) {
        const y = -def.h / 2 + (i / 14) * def.h
        ctx.lineTo(i % 2 ? 15 : -15, y)
      }
      ctx.lineTo(0, def.h / 2)
      ctx.stroke()
      break
    }
    case 'weight': {
      ctx.fillStyle = 'rgba(192, 132, 252, 0.85)'
      ctx.strokeStyle = 'rgba(216, 180, 254, 0.9)'
      ctx.lineWidth = 2
      ctx.beginPath()
      ctx.roundRect(-24, -24, 48, 48, 8)
      ctx.fill()
      ctx.stroke()
      ctx.fillStyle = '#0b1220'
      ctx.font = '700 11px "Segoe UI", sans-serif'
      ctx.textAlign = 'center'
      ctx.textBaseline = 'middle'
      ctx.fillText(`${item.props.mass}kg`, 0, 1)
      ctx.textAlign = 'left'
      ctx.textBaseline = 'alphabetic'
      break
    }
    case 'pulley': {
      ctx.strokeStyle = 'rgba(203, 213, 225, 0.85)'
      ctx.lineWidth = 2.5
      ctx.beginPath()
      ctx.arc(0, -8, 24, 0, Math.PI * 2)
      ctx.stroke()
      ctx.fillStyle = 'rgba(148, 163, 184, 0.4)'
      ctx.beginPath()
      ctx.arc(0, -8, 12, 0, Math.PI * 2)
      ctx.fill()
      ctx.beginPath()
      ctx.moveTo(-24, -8)
      ctx.lineTo(-24, 34)
      ctx.moveTo(24, -8)
      ctx.lineTo(24, 34)
      ctx.stroke()
      break
    }
    case 'tube': {
      ctx.fillStyle = 'rgba(15, 23, 42, 0.4)'
      ctx.strokeStyle = 'rgba(203, 213, 225, 0.85)'
      ctx.lineWidth = 2
      ctx.beginPath()
      ctx.moveTo(-22, -def.h / 2)
      ctx.lineTo(-22, def.h / 2 - 24)
      ctx.quadraticCurveTo(-22, def.h / 2, 0, def.h / 2)
      ctx.quadraticCurveTo(22, def.h / 2, 22, def.h / 2 - 24)
      ctx.lineTo(22, -def.h / 2)
      ctx.stroke()
      const liquid = item.props.solution === 'cuso4' ? 'rgba(56, 189, 248, 0.6)' : item.props.solution === 'naoh' ? 'rgba(192, 132, 252, 0.35)' : 'rgba(125, 211, 252, 0.25)'
      ctx.fillStyle = liquid
      ctx.beginPath()
      ctx.moveTo(-19, def.h / 2 - 58)
      ctx.lineTo(-19, def.h / 2 - 22)
      ctx.quadraticCurveTo(-19, def.h / 2 - 3, 0, def.h / 2 - 3)
      ctx.quadraticCurveTo(19, def.h / 2 - 3, 19, def.h / 2 - 22)
      ctx.lineTo(19, def.h / 2 - 58)
      ctx.closePath()
      ctx.fill()
      if (item._bubbles) {
        for (let i = 0; i < 7; i++) {
          const bx = -12 + ((i * 7) % 24)
          const by = def.h / 2 - 12 - ((t * 30 + i * 11) % 42)
          ctx.beginPath()
          ctx.arc(bx, by, 2, 0, Math.PI * 2)
          ctx.fillStyle = 'rgba(226, 232, 240, 0.7)'
          ctx.fill()
        }
      }
      break
    }
    case 'dropper': {
      ctx.fillStyle = 'rgba(244, 114, 182, 0.55)'
      ctx.strokeStyle = 'rgba(249, 168, 212, 0.9)'
      ctx.lineWidth = 2
      ctx.beginPath()
      ctx.ellipse(0, -22, 13, 18, 0, 0, Math.PI * 2)
      ctx.fill()
      ctx.stroke()
      ctx.fillStyle = 'rgba(203, 213, 225, 0.7)'
      ctx.fillRect(-5, -6, 10, 44)
      ctx.beginPath()
      ctx.moveTo(-5, 38)
      ctx.lineTo(0, 50)
      ctx.lineTo(5, 38)
      ctx.closePath()
      ctx.fill()
      break
    }
    case 'burner': {
      ctx.fillStyle = 'rgba(100, 116, 139, 0.9)'
      ctx.beginPath()
      ctx.roundRect(-20, 20, 40, 20, 5)
      ctx.fill()
      ctx.fillRect(-8, 2, 16, 22)
      if (item.props.on) {
        const g = ctx.createLinearGradient(0, 0, 0, -44)
        g.addColorStop(0, 'rgba(251, 146, 60, 0.95)')
        g.addColorStop(0.6, 'rgba(253, 224, 71, 0.85)')
        g.addColorStop(1, 'rgba(253, 224, 71, 0)')
        ctx.fillStyle = g
        ctx.beginPath()
        ctx.moveTo(0, -46 - Math.sin(t * 7) * 3)
        ctx.quadraticCurveTo(17, -14, 0, -8)
        ctx.quadraticCurveTo(-17, -14, 0, -46 - Math.sin(t * 7) * 3)
        ctx.fill()
      }
      break
    }
    case 'zinc': {
      for (let i = 0; i < 5; i++) {
        ctx.beginPath()
        ctx.arc(-14 + (i % 3) * 14, -8 + Math.floor(i / 3) * 16, 7, 0, Math.PI * 2)
        ctx.fillStyle = 'rgba(203, 213, 225, 0.85)'
        ctx.fill()
        ctx.strokeStyle = 'rgba(100, 116, 139, 0.8)'
        ctx.lineWidth = 1
        ctx.stroke()
      }
      break
    }
    case 'beaker': {
      ctx.strokeStyle = 'rgba(203, 213, 225, 0.85)'
      ctx.lineWidth = 2
      ctx.beginPath()
      ctx.moveTo(-30, -30)
      ctx.lineTo(-24, 36)
      ctx.lineTo(24, 36)
      ctx.lineTo(30, -30)
      ctx.stroke()
      ctx.fillStyle = 'rgba(125, 211, 252, 0.22)'
      ctx.fillRect(-25, 2, 50, 33)
      break
    }
    case 'microscope': {
      ctx.strokeStyle = 'rgba(167, 139, 250, 0.9)'
      ctx.fillStyle = 'rgba(167, 139, 250, 0.25)'
      ctx.lineWidth = 3
      ctx.beginPath()
      ctx.roundRect(-34, 42, 68, 14, 6)
      ctx.fill()
      ctx.stroke()
      ctx.beginPath()
      ctx.moveTo(-16, 42)
      ctx.lineTo(-16, -30)
      ctx.quadraticCurveTo(-16, -48, 2, -48)
      ctx.lineTo(22, -48)
      ctx.stroke()
      ctx.strokeStyle = 'rgba(56, 189, 248, 0.9)'
      ctx.lineWidth = 4
      ctx.beginPath()
      ctx.moveTo(22, -48)
      ctx.lineTo(22, 4)
      ctx.stroke()
      ctx.fillStyle = 'rgba(56, 189, 248, 0.7)'
      ctx.beginPath()
      ctx.arc(22, 6, 8, 0, Math.PI * 2)
      ctx.fill()
      ctx.fillStyle = 'rgba(148, 163, 184, 0.8)'
      ctx.fillRect(-4, 8, 44, 6)
      break
    }
    case 'slide': {
      ctx.fillStyle = 'rgba(186, 230, 253, 0.35)'
      ctx.strokeStyle = 'rgba(125, 211, 252, 0.9)'
      ctx.lineWidth = 1.5
      ctx.beginPath()
      ctx.roundRect(-def.w / 2, -def.h / 2, def.w, def.h, 4)
      ctx.fill()
      ctx.stroke()
      ctx.fillStyle = 'rgba(74, 222, 128, 0.6)'
      ctx.beginPath()
      ctx.ellipse(0, 0, 20, 12, 0.3, 0, Math.PI * 2)
      ctx.fill()
      break
    }
    case 'lamp': {
      ctx.strokeStyle = 'rgba(148, 163, 184, 0.85)'
      ctx.lineWidth = 2
      ctx.beginPath()
      ctx.moveTo(0, 24)
      ctx.lineTo(0, 44)
      ctx.moveTo(-18, 44)
      ctx.lineTo(18, 44)
      ctx.stroke()
      const g = ctx.createRadialGradient(0, -8, 4, 0, -8, 42)
      g.addColorStop(0, 'rgba(253, 224, 71, 0.85)')
      g.addColorStop(1, 'rgba(253, 224, 71, 0)')
      ctx.fillStyle = g
      ctx.beginPath()
      ctx.arc(0, -8, 42, 0, Math.PI * 2)
      ctx.fill()
      ctx.beginPath()
      ctx.arc(0, -8, 17, 0, Math.PI * 2)
      ctx.fillStyle = 'rgba(253, 230, 138, 0.95)'
      ctx.fill()
      break
    }
    case 'petri': {
      ctx.strokeStyle = 'rgba(134, 239, 172, 0.85)'
      ctx.lineWidth = 2
      ctx.beginPath()
      ctx.ellipse(0, 0, def.w / 2, def.h / 2, 0, 0, Math.PI * 2)
      ctx.stroke()
      ctx.fillStyle = 'rgba(134, 239, 172, 0.12)'
      ctx.fill()
      ctx.beginPath()
      ctx.ellipse(0, 0, def.w / 2 - 8, def.h / 2 - 7, 0, 0, Math.PI * 2)
      ctx.strokeStyle = 'rgba(134, 239, 172, 0.3)'
      ctx.stroke()
      const culture = Math.max(0, Math.min(100, Number(item.props.culture) || 0))
      if (culture > 0) {
        const count = Math.min(58, Math.round(culture * 0.6))
        ctx.fillStyle = item.props.sterile ? 'rgba(190, 242, 100, 0.85)' : 'rgba(251, 146, 60, 0.85)'
        for (let i = 0; i < count; i++) {
          const a = i * 2.399963
          const r = Math.sqrt((i + 0.5) / count) * 0.82
          const cx = Math.cos(a) * r * (def.w / 2 - 12)
          const cy = Math.sin(a) * r * (def.h / 2 - 11)
          const size = 1.7 + ((i * 37) % 10) / 10
          ctx.beginPath()
          ctx.arc(cx, cy, size, 0, Math.PI * 2)
          ctx.fill()
        }
        ctx.strokeStyle = 'rgba(134, 239, 172, 0.9)'
        ctx.lineWidth = 3
        ctx.beginPath()
        ctx.arc(0, 0, def.w / 2 + 7, -Math.PI / 2, -Math.PI / 2 + (Math.PI * 2 * culture) / 100)
        ctx.stroke()
        label(ctx, `${Math.round(culture)}%`, 0, def.h / 2 + 16, { size: 10, color: '#86efac', align: 'center' })
      }
      break
    }
    case 'plant': {
      ctx.strokeStyle = 'rgba(74, 222, 128, 0.9)'
      ctx.lineWidth = 3
      for (let i = -2; i <= 2; i++) {
        ctx.beginPath()
        ctx.moveTo(0, 30)
        ctx.quadraticCurveTo(i * 14, 4, i * 20, -26)
        ctx.stroke()
      }
      for (let i = 0; i < 6; i++) {
        ctx.beginPath()
        ctx.ellipse(-22 + i * 9, -12 + (i % 3) * 14, 8, 4, i * 0.6, 0, Math.PI * 2)
        ctx.fillStyle = 'rgba(74, 222, 128, 0.7)'
        ctx.fill()
      }
      break
    }
    case 'axes': {
      ctx.strokeStyle = 'rgba(248, 250, 252, 0.75)'
      ctx.lineWidth = 1.5
      ctx.beginPath()
      ctx.moveTo(-85, 0)
      ctx.lineTo(85, 0)
      ctx.moveTo(0, -65)
      ctx.lineTo(0, 65)
      ctx.stroke()
      ctx.fillStyle = 'rgba(248, 250, 252, 0.75)'
      ctx.font = '600 11px "Segoe UI", sans-serif'
      ctx.fillText('x', 78, -8)
      ctx.fillText('y', 8, -58)
      break
    }
    case 'function': {
      const a = Number(item.props.a) || 0
      const b = Number(item.props.b) || 0
      ctx.strokeStyle = 'rgba(56, 189, 248, 0.95)'
      ctx.lineWidth = 2.5
      ctx.beginPath()
      ctx.moveTo(-65, 46 - a * 6 - b * 6)
      ctx.lineTo(65, 46 + a * 6 - b * 6)
      ctx.stroke()
      ctx.fillStyle = 'rgba(56, 189, 248, 0.9)'
      ctx.font = '600 11px "Segoe UI", sans-serif'
      ctx.fillText(`y=${a}x${b >= 0 ? '+' : ''}${b}`, -54, -42)
      break
    }
    case 'triangle': {
      const base = Math.min(120, (Number(item.props.base) || 4) * 10)
      const height = Math.min(100, (Number(item.props.height) || 3) * 10)
      ctx.fillStyle = 'rgba(74, 222, 128, 0.18)'
      ctx.strokeStyle = 'rgba(74, 222, 128, 0.95)'
      ctx.lineWidth = 2
      ctx.beginPath()
      ctx.moveTo(-base / 2, height / 2)
      ctx.lineTo(base / 2, height / 2)
      ctx.lineTo(-base / 4, height / 2 - height)
      ctx.closePath()
      ctx.fill()
      ctx.stroke()
      break
    }
    case 'circle': {
      const r = Math.min(62, (Number(item.props.r) || 3) * 8)
      ctx.strokeStyle = 'rgba(192, 132, 252, 0.95)'
      ctx.fillStyle = 'rgba(192, 132, 252, 0.12)'
      ctx.lineWidth = 2
      ctx.beginPath()
      ctx.arc(0, 0, r, 0, Math.PI * 2)
      ctx.fill()
      ctx.stroke()
      ctx.beginPath()
      ctx.moveTo(0, 0)
      ctx.lineTo(r, 0)
      ctx.strokeStyle = 'rgba(253, 224, 71, 0.85)'
      ctx.stroke()
      break
    }
    case 'chart': {
      const samples = Math.max(1, Math.round((Number(item.props.samples) || 10) / 5))
      for (let i = 0; i < samples; i++) {
        const h = 18 + ((i * 13) % 46)
        ctx.fillStyle = i % 2 ? 'rgba(253, 224, 71, 0.75)' : 'rgba(251, 146, 60, 0.75)'
        ctx.fillRect(-70 + i * (140 / samples), 45 - h, Math.max(6, 120 / samples), h)
      }
      break
    }
    default:
      break
  }

  ctx.restore()

  // 名称
  ctx.fillStyle = 'rgba(226, 232, 240, 0.88)'
  ctx.font = '600 11px "Segoe UI", sans-serif'
  ctx.textAlign = 'center'
  ctx.fillText(def.name, x, y + def.h / 2 + 18)
  ctx.textAlign = 'left'
}

/* ---------------- 组件 ---------------- */

function parseConfig(raw) {
  try {
    return typeof raw === 'string' ? JSON.parse(raw) : raw
  } catch {
    return null
  }
}

function legacyToSandbox(parsed) {
  const mod = parsed.module || (parsed.lenses ? 'optics' : '')
  if (mod === 'optics' || parsed.lenses) {
    const items = [makeItem('source', 100 + (Number(parsed.sourceX) || 8) * 10, 300, { height: Number(parsed.sourceH) || 3 })]
    for (const lens of parsed.lenses || []) {
      items.push(makeItem('convex', 100 + (Number(lens.x) || 30) * 10, 300, { f: Number(lens.f) || 10 }))
    }
    if (Number.isFinite(Number(parsed.screenX))) {
      items.push(makeItem('screen', 100 + Number(parsed.screenX) * 10, 300))
    }
    return { subject: 'optics', items, links: [] }
  }
  if (mod === 'electric') {
    const battery = makeItem('battery', 190, 300, { voltage: (Number(parsed.batteries) || 3) * 1.5 })
    const sw = makeItem('switch', 370, 300, { closed: true })
    const bulb = makeItem('bulb', 550, 300, { resistance: Number(parsed.resistance) || 12 })
    const copies = Math.max(0, Math.min(3, (Number(parsed.bulbs) || 1) - 1))
    const items = [battery, sw, bulb]
    for (let i = 0; i < copies; i++) items.push(makeItem('bulb', 690 + i * 90, 300, { resistance: Number(parsed.resistance) || 12 }))
    const links = [{ from: battery.id, to: sw.id }, { from: sw.id, to: bulb.id }]
    let prev = bulb
    for (let i = 0; i < copies; i++) {
      links.push({ from: prev.id, to: items[3 + i].id })
      prev = items[3 + i]
    }
    links.push({ from: prev.id, to: battery.id })
    return { subject: 'electric', items, links }
  }
  if (mod === 'mechanics') {
    return {
      subject: 'mechanics',
      items: [
        makeItem('ramp', 330, 400, { angle: Number(parsed.angle) || 30, mu: Number(parsed.mu) || 0.2 }),
        makeItem('cart', 410, 368, { mass: Number(parsed.mass) || 2 }),
      ],
      links: [],
    }
  }
  if (mod === 'chemistry') {
    return {
      subject: 'chemistry',
      items: [
        makeItem('tube', 440, 300, { solution: 'naoh' }),
        makeItem('dropper', 590, 190, { reagent: 'phenolphthalein' }),
        makeItem('burner', 440, 440, { on: false }),
      ],
      links: [],
    }
  }
  if (mod === 'biology') {
    return {
      subject: 'biology',
      items: [
        makeItem('microscope', 300, 340),
        makeItem('slide', 300, 220, { magnification: Number(parsed.magnification) || 400 }),
        makeItem('lamp', 500, 350),
      ],
      links: [],
    }
  }
  return null
}

function normalizeSandbox(parsed) {
  if (!parsed || !Array.isArray(parsed.items)) return null
  const subject = SUBJECT_MAP[parsed.subject] ? parsed.subject : 'optics'
  const allowed = CATALOG_MAP[subject] || {}
  const idMap = new Map()
  const items = []
  for (const raw of parsed.items.slice(0, 30)) {
    if (!raw || !allowed[raw.type]) continue
    const item = makeItem(
      raw.type,
      Math.min(ITEM_MAX_X, Math.max(ITEM_MIN, Number(raw.x) || 200)),
      Math.min(ITEM_MAX_Y, Math.max(ITEM_MIN, Number(raw.y) || 300)),
      raw.props || {},
    )
    idMap.set(raw.id, item.id)
    items.push(item)
  }
  const links = (parsed.links || [])
    .map((l) => ({
      from: idMap.get(l.from),
      to: idMap.get(l.to),
      fromPort: Number.isInteger(l.fromPort) ? l.fromPort : null,
      toPort: Number.isInteger(l.toPort) ? l.toPort : null,
    }))
    .filter((l) => l.from && l.to && l.from !== l.to)
  return { subject, items, links }
}

function experimentSummary(raw) {
  const parsed = parseConfig(raw)
  if (!parsed) return '实验配置'
  if (Array.isArray(parsed.items)) {
    const subject = SUBJECT_MAP[parsed.subject]
    return `${subject ? subject.name : '自由'} · ${parsed.items.length} 件器材${parsed.links?.length ? ` · ${parsed.links.length} 条连接` : ''}`
  }
  if (parsed.lenses) {
    return `光学 · ${parsed.lenses.length} 片透镜 · 蜡烛 ${parsed.sourceX} cm`
  }
  if (parsed.module === 'electric') return `电学 · ${parsed.batteries} 节电池 · ${parsed.bulbs} 只灯泡`
  if (parsed.module === 'mechanics') return `力学 · 倾角 ${parsed.angle}°`
  if (parsed.module === 'chemistry') return `化学 · ${parsed.conc} mol/L`
  if (parsed.module === 'biology') return `生物 · ${parsed.magnification}×`
  return '实验配置'
}

export default function Workshop() {
  const { user } = useAuth()
  const navigate = useNavigate()
  const location = useLocation()

  const canvasWrapRef = useRef(null)
  const canvasRef = useRef(null)
  const dragRef = useRef(null)
  const loadedOnce = useRef(false)

  const [subject, setSubject] = useState('optics')
  const [items, setItems] = useState(() => sampleItems('optics'))
  const [links, setLinks] = useState([])
  const [selectedId, setSelectedId] = useState(null)
  const [mode, setMode] = useState('move')
  const [pendingLink, setPendingLink] = useState(null)
  const [pendingPort, setPendingPort] = useState(null)
  const [notice, setNotice] = useState('')
  const [legacyNote, setLegacyNote] = useState('')

  const [experiments, setExperiments] = useState([])
  const [expName, setExpName] = useState('')
  const [saveMsg, setSaveMsg] = useState('')
  const [shareTitle, setShareTitle] = useState('')
  const [shareBody, setShareBody] = useState('')
  const [shareMsg, setShareMsg] = useState('')
  const [busy, setBusy] = useState(false)

  const [contactName, setContactName] = useState('')
  const [contactEmail, setContactEmail] = useState('')
  const [contactSubject, setContactSubject] = useState('')
  const [contactBody, setContactBody] = useState('')
  const [contactSending, setContactSending] = useState(false)
  const [contactDone, setContactDone] = useState(false)
  const [contactError, setContactError] = useState('')

  useEffect(() => {
    if (!user) return
    setContactName(user.username)
    setContactEmail(user.email || '')
  }, [user])

  const resetSubject = useCallback((nextSubject) => {
    const sample = sampleItems(nextSubject)
    setSubject(nextSubject)
    setItems(sample)
    setLinks(sampleLinks(nextSubject, sample))
    setSelectedId(null)
    setPendingLink(null)
    setPendingPort(null)
    setMode('move')
    setNotice('')
    setLegacyNote('')
  }, [])

  const applyFullConfig = useCallback(
    (raw) => {
      const parsed = parseConfig(raw)
      if (!parsed) return
      const sandbox = normalizeSandbox(parsed)
      if (sandbox) {
        setSubject(sandbox.subject)
        setItems(sandbox.items)
        setLinks(sandbox.links)
        setSelectedId(null)
        setPendingLink(null)
        setPendingPort(null)
        setMode('move')
        setLegacyNote('')
        setNotice('已载入实验配置')
        return
      }
      const legacy = legacyToSandbox(parsed)
      if (legacy) {
        setSubject(legacy.subject)
        setItems(legacy.items)
        setLinks(legacy.links)
        setSelectedId(null)
        setPendingLink(null)
        setPendingPort(null)
        setMode('move')
        setLegacyNote('这是旧版参数实验，已自动转换成自由器材；可以继续拖动和调整。')
        setNotice('已载入旧版实验配置')
        return
      }
      setNotice('这份配置无法识别')
    },
    [],
  )

  useEffect(() => {
    if (loadedOnce.current) return
    const cfg = location.state?.config
    if (!cfg) return
    loadedOnce.current = true
    applyFullConfig(cfg)
  }, [location.state, applyFullConfig])

  useEffect(() => {
    if (!user) {
      setExperiments([])
      return
    }
    api('/api/experiments')
      .then((d) => setExperiments(d.experiments))
      .catch(() => setExperiments([]))
  }, [user])

  useEffect(() => {
    const timer = setInterval(() => {
      setItems((prev) => {
        if (!prev.some((i) => i.type === 'petri' && i.props.culturing)) return prev
        return prev.map((i) => {
          if (i.type !== 'petri' || !i.props.culturing) return i
          const temp = Number(i.props.temp) || 37
          const optimal = Math.max(0, 1 - Math.abs(temp - 37) / 20)
          const rate = 3 + optimal * 7 + (i.props.medium === 'water' ? -1.5 : 0)
          const culture = Math.min(100, (Number(i.props.culture) || 0) + Math.max(1, rate))
          return { ...i, props: { ...i.props, culture, culturing: culture < 100 } }
        })
      })
    }, 700)
    return () => clearInterval(timer)
  }, [])

  const subjectDef = SUBJECT_MAP[subject]
  const catalog = CATALOG[subject] || []
  const selected = items.find((i) => i.id === selectedId) || null
  const selectedDef = selected ? CATALOG_MAP[subject]?.[selected.type] : null

  const result = useMemo(() => computeResult(subject, items, links), [subject, items, links])

  const activeConfig = useMemo(
    () => ({
      module: 'sandbox',
      subject,
      items: items.map((i) => ({ id: i.id, type: i.type, x: Math.round(i.x), y: Math.round(i.y), props: i.props })),
      links,
    }),
    [subject, items, links],
  )

  const addItem = useCallback(
    (type, x, y) => {
      const item = makeItem(type, x, y)
      setItems((prev) => [...prev, item])
      setSelectedId(item.id)
      setNotice(`已放入${CATALOG_MAP[subject]?.[type]?.name || '器材'}`)
      return item
    },
    [subject],
  )

  const removeItem = useCallback((id) => {
    setItems((prev) => prev.filter((i) => i.id !== id))
    setLinks((prev) => prev.filter((l) => l.from !== id && l.to !== id))
    setSelectedId((cur) => (cur === id ? null : cur))
    setPendingLink((cur) => (cur === id ? null : cur))
    setPendingPort(null)
  }, [])

  /* ------- 画布绘制 ------- */
  const drawRef = useRef(null)
  const renderInfoRef = useRef({ subject, items, links, selectedId, mode, pendingLink, pendingPort, result, subjectDef })
  renderInfoRef.current = { subject, items, links, selectedId, mode, pendingLink, pendingPort, result, subjectDef }

  const draw = useCallback((ctx, w, h, t) => {
    const info = renderInfoRef.current
    ctx.fillStyle = '#0b1220'
    ctx.fillRect(0, 0, w, h)

    // 网格
    ctx.strokeStyle = 'rgba(148, 163, 184, 0.06)'
    ctx.lineWidth = 1
    for (let x = 0; x < WORLD_W; x += 50) {
      ctx.beginPath()
      ctx.moveTo(x, 0)
      ctx.lineTo(x, WORLD_H)
      ctx.stroke()
    }
    for (let y = 0; y < WORLD_H; y += 50) {
      ctx.beginPath()
      ctx.moveTo(0, y)
      ctx.lineTo(WORLD_W, y)
      ctx.stroke()
    }

    // 光学光轴
    if (info.subject === 'optics') {
      const src = info.items.find((i) => i.type === 'source')
      const axisY = src ? src.y : 300
      ctx.setLineDash([7, 8])
      ctx.strokeStyle = 'rgba(148, 163, 184, 0.28)'
      ctx.beginPath()
      ctx.moveTo(20, axisY)
      ctx.lineTo(WORLD_W - 20, axisY)
      ctx.stroke()
      ctx.setLineDash([])
      ctx.fillStyle = 'rgba(148, 163, 184, 0.5)'
      ctx.font = '11px "Segoe UI", sans-serif'
      ctx.fillText('光轴', 28, axisY - 8)
    }

    // 光学：从光源出发、经透镜/镜面/棱镜到光屏的真实光线
    if (info.subject === 'optics') {
      const rays = traceOpticsRays(info.items)
      ctx.save()
      ctx.lineCap = 'round'
      ctx.lineJoin = 'round'
      ctx.globalCompositeOperation = 'lighter'
      rays.paths.forEach((path) => {
        if (!path.points || path.points.length < 2) return
        ctx.strokeStyle = path.color
        ctx.globalAlpha = 0.88
        ctx.lineWidth = 1.8
        ctx.shadowColor = path.color
        ctx.shadowBlur = 10
        ctx.beginPath()
        ctx.moveTo(path.points[0][0], path.points[0][1])
        for (let i = 1; i < path.points.length; i++) ctx.lineTo(path.points[i][0], path.points[i][1])
        ctx.stroke()
      })
      ctx.shadowBlur = 0
      rays.spots.forEach((spot) => {
        const g = ctx.createRadialGradient(spot.x, spot.y, 1, spot.x, spot.y, 24)
        g.addColorStop(0, 'rgba(255, 255, 255, 0.98)')
        g.addColorStop(0.32, spot.color)
        g.addColorStop(1, 'rgba(253, 224, 71, 0)')
        ctx.globalAlpha = 1
        ctx.fillStyle = g
        ctx.beginPath()
        ctx.arc(spot.x, spot.y, 24, 0, Math.PI * 2)
        ctx.fill()
      })
      ctx.restore()
    }

    // 连接线
    const byId = new Map(info.items.map((i) => [i.id, i]))
    const electricFlow = info.subject === 'electric' && Boolean(info.result?.flow)
    const resolvedByLink = new Map(
      (info.subject === 'electric' ? resolveLinkMap(info.items, info.links) : []).map((row) => [row.link, row]),
    )
    const strokeWaypoints = (pts) => {
      ctx.beginPath()
      ctx.moveTo(pts[0].x, pts[0].y)
      for (let i = 1; i < pts.length; i++) ctx.lineTo(pts[i].x, pts[i].y)
      ctx.stroke()
    }
    info.links.forEach((l) => {
      const a = byId.get(l.from)
      const b = byId.get(l.to)
      if (!a || !b) return
      const active = info.pendingLink === l.from || info.pendingLink === l.to
      if (info.subject === 'electric') {
        const row = resolvedByLink.get(l)
        if (!row) return
        const pts = wireWaypoints(row.a, row.from, row.b, row.to)
        ctx.lineJoin = 'round'
        ctx.lineCap = 'round'
        ctx.strokeStyle = active ? 'rgba(56, 189, 248, 0.95)' : 'rgba(148, 163, 184, 0.9)'
        ctx.lineWidth = 3.4
        strokeWaypoints(pts)
        ctx.strokeStyle = electricFlow ? 'rgba(251, 146, 60, 0.95)' : 'rgba(71, 85, 105, 0.9)'
        ctx.lineWidth = 1.5
        strokeWaypoints(pts)
        if (electricFlow) {
          ctx.save()
          ctx.strokeStyle = 'rgba(254, 240, 138, 0.95)'
          ctx.lineWidth = 2.6
          ctx.setLineDash([5, 16])
          ctx.lineDashOffset = -((t * 52) % 21)
          strokeWaypoints(pts)
          ctx.restore()
        }
        return
      }
      ctx.strokeStyle = info.subject === 'optics'
        ? 'rgba(253, 224, 71, 0.55)'
        : active
          ? 'rgba(56, 189, 248, 0.8)'
          : 'rgba(148, 163, 184, 0.45)'
      ctx.lineWidth = 1.6
      ctx.setLineDash([6, 5])
      ctx.beginPath()
      ctx.moveTo(a.x, a.y)
      ctx.lineTo(b.x, b.y)
      ctx.stroke()
      ctx.setLineDash([])
    })

    // 器材
    info.items.forEach((item) => {
      const def = CATALOG_MAP[info.subject]?.[item.type]
      if (!def) return
      if (item.type === 'bulb') {
        const elec = info.result
        const bright = elec?.brightness || 0
        item._brightness = bright
      }
      if (item.type === 'tube') {
        item._bubbles = Boolean(info.result?.bubbles)
      }
      drawEquipment(ctx, item, def, item.id === info.selectedId, t)
    })

    // 电学接线柱（画在器材上方，方便点选）
    if (info.subject === 'electric') {
      info.items.forEach((item) => {
        const ports = terminalsOf(item)
        ports.forEach((port, index) => {
          const hot = info.mode === 'link' || (info.pendingLink === item.id && info.pendingPort === index)
          ctx.beginPath()
          ctx.arc(port.x, port.y, hot ? 5.6 : 3.6, 0, Math.PI * 2)
          ctx.fillStyle = hot ? '#38bdf8' : 'rgba(226, 232, 240, 0.95)'
          ctx.fill()
          ctx.strokeStyle = 'rgba(15, 23, 42, 0.85)'
          ctx.lineWidth = 1
          ctx.stroke()
          if (hot) {
            ctx.beginPath()
            ctx.arc(port.x, port.y, 10, 0, Math.PI * 2)
            ctx.strokeStyle = 'rgba(56, 189, 248, 0.45)'
            ctx.lineWidth = 1.5
            ctx.stroke()
          }
        })
      })
    }

    // 待连线高亮
    if (info.pendingLink) {
      const a = byId.get(info.pendingLink)
      if (a) {
        const ports = terminalsOf(a)
        const target = info.subject === 'electric' && ports[info.pendingPort] ? ports[info.pendingPort] : { x: a.x, y: a.y }
        ctx.strokeStyle = 'rgba(56, 189, 248, 0.9)'
        ctx.lineWidth = 2.5
        ctx.setLineDash([4, 4])
        ctx.beginPath()
        ctx.arc(target.x, target.y, info.subject === 'electric' ? 17 : 48, 0, Math.PI * 2)
        ctx.stroke()
        ctx.setLineDash([])
      }
    }

    // 力学：组装后的绳与连接
    if (info.subject === 'mechanics' && info.result?.assembled) {
      const assembled = info.result.assembled
      const spring = info.items.find((i) => i.type === 'spring')
      const weight = info.items.find((i) => i.type === 'weight')
      const pulley = info.items.find((i) => i.type === 'pulley')
      ctx.strokeStyle = 'rgba(203, 213, 225, 0.8)'
      ctx.lineWidth = 2
      ctx.setLineDash([])
      if (spring && weight && assembled.weightOnSpring) {
        ctx.beginPath()
        ctx.moveTo(spring.x, spring.y + 52)
        ctx.lineTo(weight.x, weight.y - 24)
        ctx.stroke()
        ctx.fillStyle = 'rgba(74, 222, 128, 0.9)'
        ctx.font = '600 10px "Segoe UI", sans-serif'
        ctx.textAlign = 'center'
        ctx.fillText('已挂接', spring.x, spring.y + 72)
      }
      if (pulley && weight && assembled.weightOnPulley) {
        ctx.beginPath()
        ctx.moveTo(pulley.x + 24, pulley.y - 8)
        ctx.lineTo(weight.x, weight.y - 24)
        ctx.stroke()
        ctx.fillStyle = 'rgba(74, 222, 128, 0.9)'
        ctx.font = '600 10px "Segoe UI", sans-serif'
        ctx.textAlign = 'center'
        ctx.fillText('已绕绳', pulley.x, pulley.y + 52)
      }
      ctx.textAlign = 'left'
    }

    // 化学：滴管靠近试管口的滴加动画
    if (info.subject === 'chemistry') {
      const tube = info.items.find((i) => i.type === 'tube')
      const dropper = info.items.find((i) => i.type === 'dropper')
      const drops = Number(dropper?.props.drops) || 0
      const dist = tube && dropper ? Math.hypot(dropper.x - tube.x, dropper.y - tube.y) : Infinity
      if (tube && dropper && drops > 0 && dist < 230) {
        const x0 = dropper.x
        const y0 = dropper.y + 50
        const x1 = tube.x
        const y1 = tube.y - 52
        const cx = (x0 + x1) / 2 + 26
        const cy = Math.min(y0, y1) - 44
        ctx.fillStyle = 'rgba(244, 114, 182, 0.92)'
        for (let i = 0; i < 3; i++) {
          const phase = (t * 0.9 + i / 3) % 1
          const inv = 1 - phase
          const x = inv * inv * x0 + 2 * inv * phase * cx + phase * phase * x1
          const y = inv * inv * y0 + 2 * inv * phase * cy + phase * phase * y1
          ctx.beginPath()
          ctx.ellipse(x, y, 2.3, 3.8, 0, 0, Math.PI * 2)
          ctx.fill()
        }
      }
    }

    // 生物：显微镜视野
    if (info.subject === 'biology' && info.result?.scopeView) {
      const cx = 112
      const cy = 118
      const r = 66
      ctx.save()
      ctx.beginPath()
      ctx.arc(cx, cy, r, 0, Math.PI * 2)
      ctx.clip()
      const bg = ctx.createRadialGradient(cx, cy, 4, cx, cy, r)
      bg.addColorStop(0, 'rgba(240, 253, 244, 1)')
      bg.addColorStop(1, 'rgba(187, 247, 208, 0.96)')
      ctx.fillStyle = bg
      ctx.fillRect(cx - r, cy - r, r * 2, r * 2)
      if (info.result.scopeView === 'microbe') {
        for (let i = 0; i < 16; i++) {
          const ang = i * 2.399963
          const rad = Math.sqrt((i + 0.5) / 16) * (r - 16)
          const x = cx + Math.cos(ang) * rad
          const y = cy + Math.sin(ang) * rad
          if (i % 4 === 0) {
            ctx.save()
            ctx.translate(x, y)
            ctx.rotate(ang)
            ctx.fillStyle = 'rgba(22, 101, 52, 0.85)'
            ctx.beginPath()
            ctx.roundRect(-7, -2.2, 14, 4.4, 2.2)
            ctx.fill()
            ctx.restore()
          } else {
            ctx.fillStyle = i % 3 === 0 ? 'rgba(21, 128, 61, 0.9)' : 'rgba(34, 197, 94, 0.85)'
            ctx.beginPath()
            ctx.arc(x, y, 2.4 + (i % 3), 0, Math.PI * 2)
            ctx.fill()
          }
        }
      } else {
        ctx.strokeStyle = 'rgba(22, 101, 52, 0.55)'
        ctx.lineWidth = 1.5
        ctx.fillStyle = 'rgba(134, 239, 172, 0.55)'
        for (let gx = -2; gx <= 2; gx++) {
          for (let gy = -1; gy <= 1; gy++) {
            ctx.beginPath()
            ctx.roundRect(cx + gx * 22 - 9, cy + gy * 26 - 11, 18, 22, 4)
            ctx.fill()
            ctx.stroke()
          }
        }
        ctx.fillStyle = 'rgba(21, 128, 61, 0.85)'
        for (let i = 0; i < 6; i++) {
          ctx.beginPath()
          ctx.arc(cx - 52 + i * 18, cy + ((i % 3) - 1) * 26, 3.4, 0, Math.PI * 2)
          ctx.fill()
        }
      }
      ctx.restore()
      ctx.beginPath()
      ctx.arc(cx, cy, r + 3, 0, Math.PI * 2)
      ctx.strokeStyle = 'rgba(167, 139, 250, 0.95)'
      ctx.lineWidth = 5
      ctx.stroke()
      ctx.beginPath()
      ctx.arc(cx, cy, r + 9, 0, Math.PI * 2)
      ctx.strokeStyle = 'rgba(148, 163, 184, 0.4)'
      ctx.lineWidth = 1.5
      ctx.stroke()
      ctx.fillStyle = 'rgba(226, 232, 240, 0.9)'
      ctx.font = '600 11px "Segoe UI", sans-serif'
      ctx.textAlign = 'center'
      ctx.fillText('显微镜视野', cx, cy + r + 24)
      ctx.textAlign = 'left'
    }


    // 底部提示
    ctx.fillStyle = 'rgba(148, 163, 184, 0.55)'
    ctx.font = '11px "Segoe UI", sans-serif'
    if (info.mode === 'link') {
      ctx.fillText('连线模式：依次点击两个器材，建立一条连接（再点一次可取消）', 18, WORLD_H - 16)
    } else if (info.mode === 'erase') {
      ctx.fillText('删除模式：点击器材把它移出实验台', 18, WORLD_H - 16)
    } else {
      ctx.fillText('拖动器材自由摆放；从左侧器材栏拖入新器材', 18, WORLD_H - 16)
    }

    // 顶部状态
    ctx.textAlign = 'right'
    ctx.font = '600 13px "Segoe UI", sans-serif'
    ctx.fillStyle = info.result?.tone === 'ok' ? '#4ade80' : info.result?.tone === 'warn' ? '#fbbf24' : '#94a3b8'
    ctx.fillText(info.result?.verdict || '', WORLD_W - 18, 30, WORLD_W * 0.7)
    ctx.textAlign = 'left'
  }, [])

  useEffect(() => {
    drawRef.current = draw
  }, [draw])

  useEffect(() => {
    const wrap = canvasWrapRef.current
    const canvas = canvasRef.current
    if (!wrap || !canvas) return

    let raf = 0
    let last = performance.now()
    let elapsed = 0

    const loop = (now) => {
      const dt = Math.min(0.05, Math.max(0, (now - last) / 1000))
      last = now
      elapsed += dt
      const rect = wrap.getBoundingClientRect()
      const cssW = Math.max(320, rect.width)
      const minHeight = cssW < 520 ? 340 : 480
      const cssH = Math.max(minHeight, Math.round(cssW * (WORLD_H / WORLD_W)))
      const dpr = window.devicePixelRatio || 1
      if (canvas.width !== Math.round(cssW * dpr) || canvas.height !== Math.round(cssH * dpr)) {
        canvas.width = Math.round(cssW * dpr)
        canvas.height = Math.round(cssH * dpr)
        canvas.style.height = `${cssH}px`
      }
      const ctx = canvas.getContext('2d')
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
      ctx.clearRect(0, 0, cssW, cssH)
      ctx.save()
      ctx.scale(cssW / WORLD_W, cssH / WORLD_H)
      drawRef.current?.(ctx, WORLD_W, WORLD_H, elapsed)
      ctx.restore()
      raf = requestAnimationFrame(loop)
    }

    raf = requestAnimationFrame(loop)
    return () => cancelAnimationFrame(raf)
  }, [])

  const toWorld = (e) => {
    const canvas = canvasRef.current
    if (!canvas) return { x: 0, y: 0 }
    const rect = canvas.getBoundingClientRect()
    return {
      x: ((e.clientX - rect.left) / rect.width) * WORLD_W,
      y: ((e.clientY - rect.top) / rect.height) * WORLD_H,
    }
  }

  const hitItem = (p) => {
    for (let i = items.length - 1; i >= 0; i--) {
      const item = items[i]
      const def = CATALOG_MAP[subject]?.[item.type]
      if (!def) continue
      if (
        p.x >= item.x - def.w / 2 - 10 &&
        p.x <= item.x + def.w / 2 + 10 &&
        p.y >= item.y - def.h / 2 - 10 &&
        p.y <= item.y + def.h / 2 + 18
      ) {
        return item
      }
    }
    return null
  }

  const onPointerDown = (e) => {
    const p = toWorld(e)
    const item = hitItem(p)
    if (mode === 'erase') {
      if (item) removeItem(item.id)
      return
    }
    if (mode === 'link') {
      if (!item) {
        setPendingLink(null)
        setPendingPort(null)
        return
      }
      if (!pendingLink) {
        const port = nearestPort(item, p)
        setPendingLink(item.id)
        setPendingPort(port)
        setSelectedId(item.id)
        return
      }
      if (pendingLink === item.id) {
        setPendingLink(null)
        setPendingPort(null)
        return
      }
      const fromItem = items.find((i) => i.id === pendingLink)
      const fromPort = pendingPort ?? nearestPort(fromItem || item, p)
      const toPort = nearestPort(item, p)
      const exists = links.some(
        (l) =>
          ((l.from === pendingLink && l.to === item.id && (l.fromPort ?? null) === fromPort && (l.toPort ?? null) === toPort) ||
            (l.from === item.id && l.to === pendingLink && (l.fromPort ?? null) === toPort && (l.toPort ?? null) === fromPort)),
      )
      if (!exists) setLinks((prev) => [...prev, { from: pendingLink, to: item.id, fromPort, toPort }])
      setPendingLink(null)
      setPendingPort(null)
      setSelectedId(item.id)
      return
    }
    if (!item) {
      setSelectedId(null)
      return
    }
    setSelectedId(item.id)
    dragRef.current = { id: item.id, dx: item.x - p.x, dy: item.y - p.y }
    canvasRef.current?.setPointerCapture?.(e.pointerId)
  }

  const onPointerMove = (e) => {
    const drag = dragRef.current
    if (!drag) return
    const p = toWorld(e)
    const x = Math.min(ITEM_MAX_X, Math.max(ITEM_MIN, p.x + drag.dx))
    const y = Math.min(ITEM_MAX_Y, Math.max(ITEM_MIN, p.y + drag.dy))
    setItems((prev) => prev.map((i) => (i.id === drag.id ? { ...i, x, y } : i)))
  }

  const onPointerUp = () => {
    const drag = dragRef.current
    dragRef.current = null
    if (!drag || subject !== 'mechanics') return
    const item = items.find((i) => i.id === drag.id)
    if (!item) return
    let next = null
    let message = ''
    if (item.type === 'cart') {
      const ramp = items.find((i) => i.type === 'ramp')
      if (ramp) {
        const rel = (item.x - (ramp.x - 80)) / 160
        const near = Math.abs(item.x - ramp.x) < 155 && Math.abs(item.y - ramp.y) < 185
        if (near && rel > 0.04 && rel < 0.96) {
          const surface = ramp.y + 40 - rel * 160 * Math.tan((ramp.props.angle * Math.PI) / 180)
          next = { x: item.x, y: Math.max(ITEM_MIN, surface - 26) }
          message = '小车已吸附到斜面，沿斜面方向摆放'
        }
      }
    } else if (item.type === 'weight') {
      const spring = items.find((i) => i.type === 'spring')
      const pulley = items.find((i) => i.type === 'pulley')
      if (spring && Math.hypot(item.x - spring.x, item.y - spring.y) < 135) {
        next = { x: spring.x, y: Math.min(ITEM_MAX_Y, spring.y + 89) }
        message = '重物已挂到弹簧下端，可以观察振动周期'
      } else if (pulley && Math.hypot(item.x - pulley.x, item.y - pulley.y) < 150) {
        next = { x: Math.min(ITEM_MAX_X, pulley.x + 24), y: Math.min(ITEM_MAX_Y, pulley.y + 70) }
        message = '重物已挂上滑轮绳端，绳段数决定理想拉力'
      }
    }
    if (next && (Math.abs(next.x - item.x) > 0.5 || Math.abs(next.y - item.y) > 0.5)) {
      setItems((prev) => prev.map((i) => (i.id === item.id ? { ...i, ...next } : i)))
      setNotice(message)
    }
  }

  const onDrop = (e) => {
    e.preventDefault()
    const type = e.dataTransfer.getData('text/plain')
    if (!type || !CATALOG_MAP[subject]?.[type]) return
    const p = toWorld(e)
    addItem(type, Math.min(ITEM_MAX_X, Math.max(ITEM_MIN, p.x)), Math.min(ITEM_MAX_Y, Math.max(ITEM_MIN, p.y)))
  }

  const updateProp = (key, value) => {
    if (!selected) return
    setItems((prev) =>
      prev.map((i) => {
        if (i.id !== selected.id) return i
        const props = { ...i.props, [key]: value }
        if (i.type === 'dropper' && key === 'reagent') props.drops = 0
        return { ...i, props }
      }),
    )
  }

  const addDrop = () => {
    if (!selected || selected.type !== 'dropper') return
    const tube = items.find((i) => i.type === 'tube')
    if (!tube || Math.hypot(selected.x - tube.x, selected.y - tube.y) >= 230) {
      setNotice('先把滴管移到试管上方，再点「滴加 1 滴」')
      return
    }
    const drops = (Number(selected.props.drops) || 0) + 1
    setItems((prev) => prev.map((i) => (i.id === selected.id ? { ...i, props: { ...i.props, drops } } : i)))
    setNotice(`已滴加第 ${drops} 滴试剂，观察试管里的变化`)
  }

  const resetDrops = () => {
    if (!selected || selected.type !== 'dropper') return
    setItems((prev) => prev.map((i) => (i.id === selected.id ? { ...i, props: { ...i.props, drops: 0 } } : i)))
    setNotice('滴管已清洗，可以重新滴加')
  }

  const startCulture = () => {
    if (!selected || selected.type !== 'petri') return
    setItems((prev) =>
      prev.map((i) =>
        i.id === selected.id ? { ...i, props: { ...i.props, culture: 0, culturing: true } } : i,
      ),
    )
    setNotice(selected.props.sterile ? '已接种，培养皿开始培养，菌落会慢慢长出来' : '培养皿未灭菌，接种后会被杂菌污染')
  }

  const stopCulture = () => {
    if (!selected || selected.type !== 'petri') return
    setItems((prev) => prev.map((i) => (i.id === selected.id ? { ...i, props: { ...i.props, culturing: false } } : i)))
    setNotice('已暂停培养，当前菌落数保留在培养皿里')
  }

  const clearAll = () => {
    setItems([])
    setLinks([])
    setSelectedId(null)
    setPendingLink(null)
    setPendingPort(null)
    setNotice('实验台已清空')
    setLegacyNote('')
  }

  const saveExperiment = async () => {
    if (!user) {
      setSaveMsg('登录后才能保存实验')
      return
    }
    const name = expName.trim()
    if (!name) {
      setSaveMsg('给实验起个名字')
      return
    }
    if (!items.length) {
      setSaveMsg('先往实验台上放几件器材')
      return
    }
    setBusy(true)
    setSaveMsg('')
    try {
      const saved = await api('/api/experiments', { method: 'POST', body: { name, kind: 'workshop', config: activeConfig } })
      notifyNewBadges(saved.newBadges)
      notifyEconomy(saved.rewards)
      const d = await api('/api/experiments')
      setExperiments(d.experiments)
      setSaveMsg('已保存到「我的实验」')
      setExpName('')
    } catch (err) {
      setSaveMsg(err.message)
    } finally {
      setBusy(false)
    }
  }

  const deleteExperiment = async (id) => {
    try {
      await api(`/api/experiments/${id}`, { method: 'DELETE' })
      setExperiments((list) => list.filter((e) => e.id !== id))
    } catch (err) {
      setSaveMsg(err.message)
    }
  }

  const shareToCommunity = async () => {
    if (!user) {
      setShareMsg('登录后才能发布到社区')
      return
    }
    const title = shareTitle.trim()
    const content = shareBody.trim()
    if (title.length < 2) {
      setShareMsg('标题至少 2 个字')
      return
    }
    if (!content) {
      setShareMsg('写点实验心得再发布吧')
      return
    }
    setBusy(true)
    setShareMsg('')
    try {
      const d = await api('/api/posts', { method: 'POST', body: { title, content, demoId: 'workshop', config: activeConfig } })
      notifyNewBadges(d.newBadges)
      notifyEconomy(d.rewards)
      navigate(`/community/${d.id}`)
    } catch (err) {
      setShareMsg(err.message)
    } finally {
      setBusy(false)
    }
  }

  const submitContact = async (e) => {
    e.preventDefault()
    setContactError('')
    if (!user && (!contactName.trim() || !contactEmail.trim())) {
      setContactError('请填写称呼和联系邮箱')
      return
    }
    if (!contactSubject.trim() || !contactBody.trim()) {
      setContactError('主题和留言都要写一点')
      return
    }
    setContactSending(true)
    try {
      await api('/api/contact', {
        method: 'POST',
        body: user
          ? { subject: contactSubject.trim(), body: contactBody.trim() }
          : { name: contactName.trim(), email: contactEmail.trim(), subject: contactSubject.trim(), body: contactBody.trim() },
      })
      setContactDone(true)
      setContactSubject('')
      setContactBody('')
    } catch (err) {
      setContactError(err.message)
    } finally {
      setContactSending(false)
    }
  }

  return (
    <div className="page workshop-page">
      <section className="page-head">
        <div>
          <span className="eyebrow">自主实验 · 自由搭建</span>
          <h1>把器材拖进实验台</h1>
          <p>{subjectDef.tip} 不用按固定步骤，摆成什么样，就看到什么样的结果。</p>
        </div>
        <div className="page-head-actions">
          <button className="btn ghost small" onClick={() => resetSubject(subject)}>
            载入示例
          </button>
          <button className="btn ghost small" onClick={clearAll}>
            清空实验台
          </button>
        </div>
      </section>

      <nav className="module-tabs" aria-label="实验学科">
        {SUBJECTS.map((s) => (
          <button
            key={s.id}
            type="button"
            className={`module-tab ${subject === s.id ? 'active' : ''}`}
            style={{ '--tab-color': s.color }}
            onClick={() => resetSubject(s.id)}
          >
            <span className="module-icon">{s.icon}</span>
            <span className="module-name">{s.name}</span>
          </button>
        ))}
      </nav>

      {legacyNote && <p className="legacy-note">{legacyNote}</p>}

      <div className="free-workbench">
        <aside className="equipment-palette panel">
          <div className="palette-head">
            <h3>器材栏</h3>
            <span className="panel-note">拖进实验台，或点一下添加</span>
          </div>
          <div className="equipment-grid">
            {catalog.map((def) => (
              <button
                key={def.type}
                type="button"
                className="equipment-chip"
                style={{ '--equip-color': def.color }}
                draggable
                onDragStart={(e) => {
                  e.dataTransfer.setData('text/plain', def.type)
                  e.dataTransfer.effectAllowed = 'copy'
                }}
                onClick={() => addItem(def.type, 300 + (items.length % 5) * 90, 200 + ((items.length * 3) % 4) * 70)}
              >
                <span className="equipment-icon">{def.icon}</span>
                <span className="equipment-name">{def.name}</span>
                <span className="equipment-drag">⋮⋮</span>
              </button>
            ))}
          </div>

          <p className="panel-note palette-empty">点选实验台上的器材，在右侧调整参数；先把器材拖进或点进中间实验台。</p>
        </aside>

        <section className="workbench-main">
          <div className="workbench-toolbar">
            <div className="segmented">
              <button className={mode === 'move' ? 'active' : ''} onClick={() => { setMode('move'); setPendingLink(null); setPendingPort(null) }}>
                移动
              </button>
              <button className={mode === 'link' ? 'active' : ''} onClick={() => { setMode('link'); setPendingLink(null); setPendingPort(null) }}>
                连线
              </button>
              <button className={mode === 'erase' ? 'active' : ''} onClick={() => { setMode('erase'); setPendingLink(null); setPendingPort(null) }}>
                删除
              </button>
            </div>
            <span className="workbench-count">
              {items.length} 件器材 · {links.length} 条连接
            </span>
            {notice && <span className="form-hint workbench-notice">{notice}</span>}
          </div>

          <div
            className="workbench-canvas"
            ref={canvasWrapRef}
            onDragOver={(e) => {
              e.preventDefault()
              e.dataTransfer.dropEffect = 'copy'
            }}
            onDrop={onDrop}
          >
            <canvas
              ref={canvasRef}
              className="demo-canvas"
              onPointerDown={onPointerDown}
              onPointerMove={onPointerMove}
              onPointerUp={onPointerUp}
              onPointerCancel={onPointerUp}
            />
            <span className="canvas-badge">{subjectDef.icon} {subjectDef.name}实验台</span>
          </div>

          <section className={`result-bar panel ${result.tone || ''}`}>
            <div className="result-verdict">
              <span className={`result-dot ${result.tone || ''}`} />
              <div>
                <strong>{result.verdict}</strong>
                <p className="panel-note">{result.note}</p>
              </div>
            </div>
            <div className="readouts workbench-readouts">
              {(result.readouts || []).map(([label, value]) => (
                <div className="readout" key={label}>
                  <span>{label}</span>
                  <strong>{value}</strong>
                </div>
              ))}
            </div>
          </section>
        </section>

        <aside className="workbench-side">
          <section className={`selected-equipment panel${selected ? ' has-selection' : ''}`}>
            {selected && selectedDef ? (
              <>
                <div className="selected-head">
                  <span className="equipment-icon">{selectedDef.icon}</span>
                  <div>
                    <strong>{selectedDef.name}</strong>
                    <span className="panel-note">已选中，可在实验台上拖动</span>
                  </div>
                  <button className="exp-del" onClick={() => removeItem(selected.id)} title="移除">
                    ×
                  </button>
                </div>
                <p className="equipment-desc">{selectedDef.desc}</p>
                {selected.type === 'dropper' && (
                  <div className="equipment-actions">
                    <button className="btn primary small" type="button" onClick={addDrop}>
                      滴加 1 滴
                    </button>
                    <button className="btn ghost small" type="button" onClick={resetDrops}>
                      清洗滴管
                    </button>
                    <span className="panel-note">已滴 {Number(selected.props.drops) || 0} 滴</span>
                  </div>
                )}
                {selected.type === 'petri' && (
                  <div className="equipment-actions">
                    <button className="btn primary small" type="button" onClick={startCulture} disabled={selected.props.culturing}>
                      {selected.props.culturing ? '培养中…' : '接种并培养'}
                    </button>
                    {selected.props.culturing && (
                      <button className="btn ghost small" type="button" onClick={stopCulture}>
                        暂停
                      </button>
                    )}
                    <span className="panel-note">培养进度 {Math.round(Number(selected.props.culture) || 0)}%</span>
                  </div>
                )}
                <div className="selected-props">
                  {Object.entries(selectedDef.props).map(([key, schema]) => {
                    if (schema.type === 'range') {
                      return (
                        <div className="control" key={key}>
                          <label>
                            <span>{schema.label}</span>
                            <strong>
                              {Number(selected.props[key]).toFixed(schema.step < 1 ? 2 : 0)}
                              {schema.unit}
                            </strong>
                          </label>
                          <input
                            type="range"
                            min={schema.min}
                            max={schema.max}
                            step={schema.step}
                            value={selected.props[key]}
                            onChange={(e) => updateProp(key, Number(e.target.value))}
                          />
                        </div>
                      )
                    }
                    if (schema.type === 'toggle') {
                      return (
                        <div className="control" key={key}>
                          <label>
                            <span>{schema.label}</span>
                            <strong>{selected.props[key] ? '开' : '关'}</strong>
                          </label>
                          <div className="segmented">
                            <button className={selected.props[key] ? 'active' : ''} onClick={() => updateProp(key, true)}>
                              开
                            </button>
                            <button className={!selected.props[key] ? 'active' : ''} onClick={() => updateProp(key, false)}>
                              关
                            </button>
                          </div>
                        </div>
                      )
                    }
                    return (
                      <div className="control" key={key}>
                        <label>
                          <span>{schema.label}</span>
                        </label>
                        <div className="segmented wrap">
                          {schema.options.map((opt) => (
                            <button
                              key={opt.value}
                              className={selected.props[key] === opt.value ? 'active' : ''}
                              onClick={() => updateProp(key, opt.value)}
                            >
                              {opt.label}
                            </button>
                          ))}
                        </div>
                      </div>
                    )
                  })}
                  {!Object.keys(selectedDef.props).length && (
                    <p className="panel-note">这件器材没有可调参数，摆好位置就能参与实验。</p>
                  )}
                </div>
              </>
            ) : (
              <>
                <h3>器材参数</h3>
                <p className="panel-note">点击实验台上的任意器材，这里会出现可调参数；结果读数会显示在实验台下方。</p>
              </>
            )}
          </section>

          <div className="palette-tip panel">
            <strong>怎么玩</strong>
            <p>{subjectDef.tip}</p>
          </div>

          <div className="workshop-contact panel">
            <div className="contact-mini-head">
            <h3>联系实验助教</h3>
            <Link to="/contact" className="panel-note">完整页面</Link>
          </div>
          <p className="panel-note">
            连线接不上、器材不够用、结果和预期不一样？把问题发到站长信箱，登录后回复会进你的站内信。
          </p>
          {contactDone ? (
            <div className="contact-mini-done">
              <strong>✓ 留言已送到站长信箱</strong>
              <p className="panel-note">站长会尽快查看。遇到连线问题，可以顺便写上学段和器材名称。</p>
              <div className="equipment-actions">
                <button
                  className="btn ghost small"
                  type="button"
                  onClick={() => {
                    setContactDone(false)
                    setContactSubject('')
                    setContactBody('')
                  }}
                >
                  再写一条
                </button>
                {user && (
                  <Link to="/mail" className="btn primary small">
                    去信箱
                  </Link>
                )}
              </div>
            </div>
          ) : (
            <form className="contact-mini-form" onSubmit={submitContact}>
              {!user && (
                <>
                  <input
                    value={contactName}
                    onChange={(e) => setContactName(e.target.value)}
                    placeholder="怎么称呼你？"
                    maxLength={20}
                    enterKeyHint="next"
                    required
                  />
                  <input
                    type="email"
                    inputMode="email"
                    autoComplete="off"
                    autoCorrect="off"
                    autoCapitalize="off"
                    spellCheck={false}
                    value={contactEmail}
                    onChange={(e) => setContactEmail(e.target.value)}
                    placeholder="联系邮箱"
                    maxLength={120}
                    enterKeyHint="next"
                    required
                  />
                </>
              )}
              {user && (
                <p className="contact-identity">
                  以 <strong>{user.username}</strong> 的身份发送
                </p>
              )}
              <input
                value={contactSubject}
                onChange={(e) => setContactSubject(e.target.value)}
                placeholder="主题：例如电学连线接不上"
                maxLength={80}
                enterKeyHint="next"
                required
              />
              <textarea
                value={contactBody}
                onChange={(e) => setContactBody(e.target.value)}
                placeholder="描述你卡在哪一步、放了哪些器材…"
                rows={4}
                maxLength={3000}
                enterKeyHint="enter"
                required
              />
              {contactError && <p className="form-hint error-hint">{contactError}</p>}
              <div className="equipment-actions">
                <button className="btn primary small" type="submit" disabled={contactSending}>
                  {contactSending ? '发送中…' : '发送留言'}
                </button>
                <span className="panel-note">{contactBody.length}/3000</span>
              </div>
            </form>
          )}
          <div className="contact-mini-presets">
            {WORKSHOP_CONTACT_PRESETS.map((preset) => (
              <button
                key={preset.label}
                type="button"
                className="contact-preset"
                onClick={() => {
                  setContactDone(false)
                  setContactSubject(preset.subject)
                  setContactBody(preset.body)
                }}
              >
                {preset.label}
              </button>
            ))}
          </div>
          </div>
        </aside>
      </div>

      <div className="workshop-panels">
        <section className="panel">
          <h3>保存这个实验</h3>
          <p className="panel-note">保存的是器材种类、位置、参数和连线，随时能重新打开继续搭。</p>
          {user ? (
            <>
              <div className="inline-form">
                <input
                  value={expName}
                  onChange={(e) => setExpName(e.target.value)}
                  placeholder={`例如：${subjectDef.name}自由搭建`}
                  maxLength={40}
                  enterKeyHint="done"
                />
                <button className="btn primary small" onClick={saveExperiment} disabled={busy}>
                  保存
                </button>
              </div>
              {saveMsg && <p className="form-hint">{saveMsg}</p>}
              <div className="exp-list">
                {experiments.length === 0 ? (
                  <p className="empty-mini">还没有保存的实验。</p>
                ) : (
                  experiments.map((exp) => (
                    <div key={exp.id} className="exp-item">
                      <button className="exp-name" onClick={() => applyFullConfig(exp.config)} title="载入这套配置">
                        {exp.name}
                      </button>
                      <span className="exp-meta">{experimentSummary(exp.config)}</span>
                      <button className="exp-del" onClick={() => deleteExperiment(exp.id)} title="删除">
                        ×
                      </button>
                    </div>
                  ))
                )}
              </div>
            </>
          ) : (
            <p className="panel-note">
              登录后可以保存自己的实验配置。<a href="/login">去登录</a>
            </p>
          )}
        </section>

        <section className="panel">
          <h3>分享到社区</h3>
          <p className="panel-note">连同器材布局和连线一起发布，别人点开就能原样复现。</p>
          <input
            value={shareTitle}
            onChange={(e) => setShareTitle(e.target.value)}
            placeholder="帖子标题（2-60 字）"
            maxLength={60}
            enterKeyHint="next"
          />
          <textarea
            value={shareBody}
            onChange={(e) => setShareBody(e.target.value)}
            placeholder="说说你搭了什么，观察到了什么…"
            rows={4}
            maxLength={5000}
            enterKeyHint="enter"
          />
          <div className="panel-actions">
            <button className="btn primary small" onClick={shareToCommunity} disabled={busy}>
              发布到社区
            </button>
            {shareMsg && <span className="form-hint">{shareMsg}</span>}
          </div>
        </section>
      </div>
    </div>
  )
}
