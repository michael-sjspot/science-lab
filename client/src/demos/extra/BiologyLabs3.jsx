import { useEffect, useRef, useState } from 'react'
import { background, label, arrow, DemoShell, Range, Choice, clamp, useCanvas, useTicker } from './shared.jsx'

/* 基础配色与密码子表 */
const BASE_COLORS = {
  A: '#4ade80',
  T: '#60a5fa',
  U: '#60a5fa',
  G: '#fbbf24',
  C: '#f472b6',
}

const CODON_TABLE = {
  UUU: 'Phe', UUC: 'Phe', UUA: 'Leu', UUG: 'Leu',
  CUU: 'Leu', CUC: 'Leu', CUA: 'Leu', CUG: 'Leu',
  AUU: 'Ile', AUC: 'Ile', AUA: 'Ile', AUG: 'Met',
  GUU: 'Val', GUC: 'Val', GUA: 'Val', GUG: 'Val',
  UCU: 'Ser', UCC: 'Ser', UCA: 'Ser', UCG: 'Ser',
  CCU: 'Pro', CCC: 'Pro', CCA: 'Pro', CCG: 'Pro',
  ACU: 'Thr', ACC: 'Thr', ACA: 'Thr', ACG: 'Thr',
  GCU: 'Ala', GCC: 'Ala', GCA: 'Ala', GCG: 'Ala',
  UAU: 'Tyr', UAC: 'Tyr', UAA: 'Stop', UAG: 'Stop',
  CAU: 'His', CAC: 'His', CAA: 'Gln', CAG: 'Gln',
  AAU: 'Asn', AAC: 'Asn', AAA: 'Lys', AAG: 'Lys',
  GAU: 'Asp', GAC: 'Asp', GAA: 'Glu', GAG: 'Glu',
  UGU: 'Cys', UGC: 'Cys', UGA: 'Stop', UGG: 'Trp',
  CGU: 'Arg', CGC: 'Arg', CGA: 'Arg', CGG: 'Arg',
  AGU: 'Ser', AGC: 'Ser', AGA: 'Arg', AGG: 'Arg',
  GGU: 'Gly', GGC: 'Gly', GGA: 'Gly', GGG: 'Gly',
}

function translateDNA(dna) {
  const rna = dna.replace(/T/g, 'U')
  const aas = []
  for (let i = 0; i + 3 <= rna.length; i += 3) {
    const codon = rna.slice(i, i + 3)
    const aa = CODON_TABLE[codon] || '—'
    aas.push(aa)
    if (aa === 'Stop') break
  }
  return { rna, aas }
}

/* 1. 遗传系谱 */
const MOTHERS = {
  ad: [
    { value: 'affected', label: '患病 Aa' },
    { value: 'normal', label: '正常 aa' },
  ],
  ar: [
    { value: 'carrier', label: '携带 Aa' },
    { value: 'affected', label: '患病 aa' },
    { value: 'normal', label: '正常 AA' },
  ],
  xd: [
    { value: 'affected', label: '患病 X^DX^d' },
    { value: 'normal', label: '正常 X^dX^d' },
  ],
  xr: [
    { value: 'carrier', label: '携带 X^DX^d' },
    { value: 'affected', label: '患病 X^dX^d' },
    { value: 'normal', label: '正常 X^DX^D' },
  ],
}

function pedigreeStats(mode, ma) {
  if (mode === 'ad') {
    const motherAff = ma === 'affected'
    return {
      modeName: '常染色体显性',
      p: motherAff ? 0.75 : 0.5,
      carrier: null,
      sonP: motherAff ? 0.75 : 0.5,
      daughterP: motherAff ? 0.75 : 0.5,
      fatherAff: true,
      motherAff,
      fatherCarrier: false,
      motherCarrier: false,
      fatherG: 'Aa',
      motherG: motherAff ? 'Aa' : 'aa',
    }
  }
  if (mode === 'ar') {
    const map = {
      carrier: { p: 0.25, carrier: 0.5 },
      affected: { p: 0.5, carrier: 0.5 },
      normal: { p: 0, carrier: 0.5 },
    }
    const s = map[ma] || map.carrier
    return {
      modeName: '常染色体隐性',
      p: s.p,
      carrier: s.carrier,
      sonP: s.p,
      daughterP: s.p,
      fatherAff: false,
      motherAff: ma === 'affected',
      fatherCarrier: true,
      motherCarrier: ma === 'carrier',
      fatherG: 'Aa',
      motherG: ma === 'affected' ? 'aa' : ma === 'normal' ? 'AA' : 'Aa',
    }
  }
  if (mode === 'xd') {
    const motherAff = ma === 'affected'
    return {
      modeName: '伴 X 显性',
      p: motherAff ? 0.75 : 0.5,
      carrier: null,
      sonP: motherAff ? 0.5 : 0,
      daughterP: 1,
      fatherAff: true,
      motherAff,
      fatherCarrier: false,
      motherCarrier: false,
      fatherG: 'X^DY',
      motherG: motherAff ? 'X^DX^d' : 'X^dX^d',
    }
  }
  const map = {
    carrier: { p: 0.25, carrier: 0.25, son: 0.5, daughter: 0 },
    affected: { p: 0.5, carrier: 0.5, son: 1, daughter: 0 },
    normal: { p: 0, carrier: 0, son: 0, daughter: 0 },
  }
  const s = map[ma] || map.carrier
  return {
    modeName: '伴 X 隐性',
    p: s.p,
    carrier: s.carrier,
    sonP: s.son,
    daughterP: s.daughter,
    fatherAff: false,
    motherAff: ma === 'affected',
    fatherCarrier: false,
    motherCarrier: ma === 'carrier',
    fatherG: 'X^DY',
    motherG: ma === 'affected' ? 'X^dX^d' : ma === 'normal' ? 'X^DX^D' : 'X^DX^d',
  }
}

export function PedigreeDemo() {
  const [mode, setMode] = useState('ad')
  const [mother, setMother] = useState('affected')
  const [kids, setKids] = useState(3)
  const data = useRef({ mode, mother, kids })
  useEffect(() => {
    data.current = { mode, mother, kids }
  }, [mode, mother, kids])

  const options = MOTHERS[mode]
  const safeMother = options.some((o) => o.value === mother) ? mother : options[0].value
  useEffect(() => {
    if (safeMother !== mother) setMother(safeMother)
  }, [safeMother, mother])

  const st = pedigreeStats(mode, safeMother)

  const { wrapRef, canvasRef } = useCanvas(440, ({ ctx, w, h, t }) => {
    background(ctx, w, h)
    const d = data.current
    const opts = MOTHERS[d.mode]
    const ma = opts.some((o) => o.value === d.mother) ? d.mother : opts[0].value
    const s = pedigreeStats(d.mode, ma)
    const topY = 96
    const midY = 218
    const childY = 338
    const gp1 = 48
    const gp2 = 112
    const gm1 = w - 112
    const gm2 = w - 48
    const fatherX = (gp1 + gp2) / 2
    const motherX = (gm1 + gm2) / 2
    const midX = (fatherX + motherX) / 2

    const line = (x1, y1, x2, y2) => {
      ctx.beginPath()
      ctx.moveTo(x1, y1)
      ctx.lineTo(x2, y2)
      ctx.stroke()
    }

    const person = (x, y, sex, affected, carrier, dim = false, dashed = false) => {
      ctx.save()
      ctx.globalAlpha = dim ? 0.62 : 1
      ctx.lineWidth = 2
      ctx.strokeStyle = affected ? '#f87171' : 'rgba(148, 163, 184, 0.9)'
      ctx.fillStyle = affected ? 'rgba(248, 113, 113, 0.32)' : 'rgba(15, 23, 42, 0.9)'
      if (dashed) ctx.setLineDash([4, 4])
      if (sex === 'm') {
        ctx.beginPath()
        ctx.rect(x - 11, y - 11, 22, 22)
      } else {
        ctx.beginPath()
        ctx.arc(x, y, 11, 0, Math.PI * 2)
      }
      ctx.fill()
      ctx.stroke()
      ctx.setLineDash([])
      if (carrier) {
        ctx.fillStyle = '#fbbf24'
        ctx.beginPath()
        ctx.arc(x, y, 4, 0, Math.PI * 2)
        ctx.fill()
      }
      if (dashed) {
        label(ctx, '?', x, y + 4, { align: 'center', size: 11, color: 'rgba(226, 232, 240, 0.75)' })
      }
      ctx.restore()
    }

    const statusText = (aff, car) => (aff ? '患病' : car ? '携带' : '正常')
    const statusColor = (aff, car) => (aff ? '#f87171' : car ? '#fbbf24' : 'rgba(148, 163, 184, 0.8)')

    // 亲代与祖代的连接
    ctx.strokeStyle = 'rgba(148, 163, 184, 0.55)'
    ctx.lineWidth = 1.5
    line(gp1, topY, gp2, topY)
    line(fatherX, topY, fatherX, midY - 12)
    line(gm1, topY, gm2, topY)
    line(motherX, topY, motherX, midY - 12)
    line(fatherX + 11, midY, motherX - 11, midY)
    line(midX, midY, midX, childY - 34)

    // 子代位置
    const n = d.kids
    const spacing = Math.min(62, (w - 96) / Math.max(1, n))
    const totalW = spacing * (n - 1)
    const firstX = w / 2 - totalW / 2
    line(firstX, childY - 34, firstX + totalW, childY - 34)
    for (let i = 0; i < n; i++) {
      const x = firstX + i * spacing
      line(x, childY - 34, x, childY - 11)
    }

    // 祖代
    person(gp1, topY, 'm', false, false, true)
    person(gp2, topY, 'f', false, false, true)
    person(gm1, topY, 'm', false, false, true)
    person(gm2, topY, 'f', false, false, true)
    label(ctx, 'Ⅰ', 16, topY + 4, { size: 12, color: 'rgba(148, 163, 184, 0.85)' })
    label(ctx, 'Ⅱ', 16, midY + 4, { size: 12, color: 'rgba(148, 163, 184, 0.85)' })
    label(ctx, 'Ⅲ', 16, childY + 4, { size: 12, color: 'rgba(251, 191, 36, 0.85)' })

    // 亲代
    person(fatherX, midY, 'm', s.fatherAff, s.fatherCarrier)
    person(motherX, midY, 'f', s.motherAff, s.motherCarrier)
    label(ctx, s.fatherG, fatherX, midY + 27, { align: 'center', size: 9, color: 'rgba(148, 163, 184, 0.9)' })
    label(ctx, s.motherG, motherX, midY + 27, { align: 'center', size: 9, color: 'rgba(148, 163, 184, 0.9)' })
    label(ctx, statusText(s.fatherAff, s.fatherCarrier), fatherX, midY - 20, {
      align: 'center', size: 10, color: statusColor(s.fatherAff, s.fatherCarrier),
    })
    label(ctx, statusText(s.motherAff, s.motherCarrier), motherX, midY - 20, {
      align: 'center', size: 10, color: statusColor(s.motherAff, s.motherCarrier),
    })
    label(ctx, '父亲', fatherX, midY + 41, { align: 'center', size: 9, color: 'rgba(148, 163, 184, 0.65)' })
    label(ctx, '母亲', motherX, midY + 41, { align: 'center', size: 9, color: 'rgba(148, 163, 184, 0.65)' })

    // 可能子代
    for (let i = 0; i < n; i++) {
      const x = firstX + i * spacing
      person(x, childY, i % 2 === 0 ? 'f' : 'm', false, false, false, true)
    }
    label(ctx, '可能子代（性别按 1:1 示意）', w / 2, childY + 28, {
      align: 'center', size: 10, color: 'rgba(148, 163, 184, 0.75)',
    })

    // 顶部信息
    const pulse = 0.55 + 0.45 * Math.sin(t * 2.4)
    label(ctx, `三代系谱 · ${s.modeName}`, 18, 28, { size: 13 })
    label(ctx, `每胎患病概率 ${(s.p * 100).toFixed(0)}%`, w - 18, 28, {
      align: 'right', size: 13, color: '#fbbf24',
    })
    ctx.strokeStyle = `rgba(251, 191, 36, ${0.2 + pulse * 0.3})`
    ctx.lineWidth = 2
    ctx.beginPath()
    ctx.arc(w - 30, 44, 4 + pulse * 2, 0, Math.PI * 2)
    ctx.stroke()
    label(ctx, `亲代：${s.fatherG} × ${s.motherG}`, 18, 50, {
      size: 10, color: 'rgba(148, 163, 184, 0.85)',
    })

    label(ctx, '□ 男   ○ 女   实心 = 患病   圆点 = 携带者   虚线 = 可能子代', 18, h - 14, {
      size: 9, color: 'rgba(148, 163, 184, 0.7)',
    })
  })

  return (
    <DemoShell
      wrapRef={wrapRef}
      canvasRef={canvasRef}
      controls={
        <>
          <Choice
            label="遗传方式"
            value={mode}
            onChange={setMode}
            options={[
              { value: 'ad', label: '常显' },
              { value: 'ar', label: '常隐' },
              { value: 'xd', label: '伴X显' },
              { value: 'xr', label: '伴X隐' },
            ]}
          />
          <Choice label="母亲状态" value={safeMother} onChange={setMother} options={options} />
          <Range label="子代数量" value={kids} unit=" 个" min={1} max={5} step={1} onChange={setKids} />
        </>
      }
      readouts={[
        { label: '遗传方式', value: st.modeName },
        { label: '子代患病率', value: `${(st.p * 100).toFixed(0)}%` },
        { label: '儿子患病率', value: `${(st.sonP * 100).toFixed(0)}%` },
        { label: '女儿患病率', value: `${(st.daughterP * 100).toFixed(0)}%` },
        { label: '子代携带率', value: st.carrier == null ? '不适用' : `${(st.carrier * 100).toFixed(0)}%` },
      ]}
      note="先根据“无中生有”或“有中生无”判断显隐性，再看男女患病比例判断基因在常染色体还是 X 染色体上。图中子代为虚线示意，概率是每次生育的独立风险，并不表示一定生出几个患儿。"
    />
  )
}

/* 2. 基因突变 */
const ORIGINAL_DNA = 'ATGGCTTGCAAGTTC'
const SUB_POS = [0, 2, 2, 0, 2]

function buildMutation(type, codonIndex) {
  const arr = ORIGINAL_DNA.split('')
  if (type === 'sub') {
    const idx = codonIndex * 3 + SUB_POS[codonIndex]
    const old = arr[idx]
    const next = { A: 'G', T: 'C', G: 'A', C: 'T' }[old]
    arr[idx] = next
    return { dna: arr.join(''), detail: `第 ${idx + 1} 位碱基 ${old}→${next}`, from: idx }
  }
  const at = codonIndex * 3 + 1
  if (type === 'insert') {
    arr.splice(at, 0, 'A')
    return { dna: arr.join(''), detail: `第 ${at + 1} 位后插入 A`, from: at }
  }
  const old = arr[at]
  arr.splice(at, 1)
  return { dna: arr.join(''), detail: `第 ${at + 1} 位碱基 ${old} 缺失`, from: at }
}

export function MutationDemo() {
  const [type, setType] = useState('sub')
  const [position, setPosition] = useState(2)
  const data = useRef({ type, position })
  useEffect(() => {
    data.current = { type, position }
  }, [type, position])

  const mut = buildMutation(type, position - 1)
  const origInfo = translateDNA(ORIGINAL_DNA)
  const mutInfo = translateDNA(mut.dna)

  let changed = 0
  const maxLen = Math.max(origInfo.aas.length, mutInfo.aas.length)
  for (let i = 0; i < maxLen; i++) {
    if (origInfo.aas[i] !== mutInfo.aas[i]) changed += 1
  }

  let kind = '移码突变'
  if (type === 'sub') {
    if (mutInfo.aas.join() === origInfo.aas.join()) kind = '同义突变'
    else if (mutInfo.aas.includes('Stop') && !origInfo.aas.includes('Stop')) kind = '无义突变'
    else kind = '错义突变'
  }
  const effect =
    kind === '同义突变' ? '氨基酸序列不变'
      : kind === '无义突变' ? '肽链提前终止'
        : kind === '移码突变' ? '下游序列整体改变'
          : '单个氨基酸被替换'

  const { wrapRef, canvasRef } = useCanvas(450, ({ ctx, w, h, t }) => {
    background(ctx, w, h)
    const d = data.current
    const m = buildMutation(d.type, d.position - 1)
    const oi = translateDNA(ORIGINAL_DNA)
    const mi = translateDNA(m.dna)

    const drawLadder = (dna, cy, from, to) => {
      const step = clamp((w - 130) / Math.max(16, dna.length), 13, 24)
      const x0 = Math.max(70, (w - step * (dna.length - 1)) / 2)
      ctx.strokeStyle = 'rgba(148, 163, 184, 0.4)'
      ctx.lineWidth = 2
      ctx.beginPath()
      ctx.moveTo(x0 - 10, cy - 13)
      ctx.lineTo(x0 + step * (dna.length - 1) + 10, cy - 13)
      ctx.moveTo(x0 - 10, cy + 15)
      ctx.lineTo(x0 + step * (dna.length - 1) + 10, cy + 15)
      ctx.stroke()
      for (let i = 0; i < dna.length; i++) {
        const x = x0 + i * step
        const hot = i >= from && i <= to
        ctx.strokeStyle = 'rgba(148, 163, 184, 0.32)'
        ctx.lineWidth = 1
        ctx.beginPath()
        ctx.moveTo(x, cy - 12)
        ctx.lineTo(x, cy + 14)
        ctx.stroke()
        if (hot) {
          ctx.fillStyle = 'rgba(248, 113, 113, 0.26)'
          ctx.beginPath()
          ctx.arc(x, cy + 1, Math.min(11, step * 0.55), 0, Math.PI * 2)
          ctx.fill()
        }
        ctx.fillStyle = BASE_COLORS[dna[i]] || '#e2e8f0'
        ctx.beginPath()
        ctx.arc(x, cy + 1, Math.min(8, step * 0.38), 0, Math.PI * 2)
        ctx.fill()
        label(ctx, dna[i], x, cy + 5, {
          align: 'center', size: step >= 18 ? 10 : 8, color: '#0f172a', weight: 700,
        })
      }
    }

    label(ctx, 'DNA 片段（编码链）', 18, 28, { size: 13 })
    label(ctx, `${type === 'sub' ? '碱基替换' : type === 'insert' ? '碱基插入' : '碱基缺失'} · ${mut.detail}`, w - 18, 28, {
      align: 'right', size: 11, color: '#fbbf24',
    })
    label(ctx, '原序列', 18, 86, { size: 10, color: 'rgba(148, 163, 184, 0.8)' })
    label(ctx, '突变后', 18, 128, { size: 10, color: '#f87171' })
    const hotToOrig = d.type === 'sub' ? m.from : ORIGINAL_DNA.length - 1
    const hotToMut = d.type === 'sub' ? m.from : m.dna.length - 1
    drawLadder(ORIGINAL_DNA, 84, m.from, hotToOrig)
    drawLadder(m.dna, 126, m.from, hotToMut)

    // mRNA（突变后）
    const codonCount = Math.ceil(mi.rna.length / 3)
    const cw = Math.min(66, (w - 56) / Math.max(1, codonCount))
    const sx = (w - cw * codonCount) / 2
    label(ctx, 'mRNA 原序列', 18, 154, { size: 8, color: 'rgba(148, 163, 184, 0.75)' })
    label(ctx, oi.rna.match(/.{1,3}/g).join(' '), w / 2, 154, {
      align: 'center', size: 8, color: 'rgba(148, 163, 184, 0.75)',
    })
    label(ctx, `mRNA 突变后（${mi.rna.length} 个碱基）`, 18, 168, { size: 9, color: '#7dd3fc' })
    for (let i = 0; i < codonCount; i++) {
      const x = sx + i * cw
      ctx.fillStyle = 'rgba(56, 189, 248, 0.1)'
      ctx.strokeStyle = 'rgba(56, 189, 248, 0.45)'
      ctx.lineWidth = 1
      ctx.beginPath()
      ctx.roundRect(x + 2, 174, cw - 4, 28, 6)
      ctx.fill()
      ctx.stroke()
      label(ctx, mi.rna.slice(i * 3, i * 3 + 3), x + cw / 2, 193, {
        align: 'center', size: 11, color: '#7dd3fc', weight: 700,
      })
    }

    // 氨基酸链
    const n = Math.max(oi.aas.length, mi.aas.length, 1)
    const aw = Math.min(70, (w - 56) / n)
    const ax = (w - aw * n) / 2
    const drawChain = (aas, y, other) => {
      for (let i = 0; i < n; i++) {
        const x = ax + i * aw
        const aa = aas[i]
        if (!aa) {
          ctx.setLineDash([3, 3])
          ctx.strokeStyle = 'rgba(148, 163, 184, 0.35)'
          ctx.beginPath()
          ctx.roundRect(x + 3, y, aw - 6, 32, 8)
          ctx.stroke()
          ctx.setLineDash([])
          label(ctx, '缺', x + aw / 2, y + 21, { align: 'center', size: 9, color: 'rgba(148, 163, 184, 0.45)' })
          continue
        }
        const diff = aa !== other[i]
        const stop = aa === 'Stop'
        ctx.fillStyle = stop ? 'rgba(248, 113, 113, 0.24)' : diff ? 'rgba(251, 191, 36, 0.18)' : 'rgba(56, 189, 248, 0.1)'
        ctx.strokeStyle = stop ? 'rgba(248, 113, 113, 0.85)' : diff ? 'rgba(251, 191, 36, 0.75)' : 'rgba(56, 189, 248, 0.4)'
        ctx.lineWidth = 1.5
        ctx.beginPath()
        ctx.roundRect(x + 3, y, aw - 6, 32, 8)
        ctx.fill()
        ctx.stroke()
        label(ctx, aa, x + aw / 2, y + 21, {
          align: 'center', size: aw > 50 ? 11 : 9, color: stop ? '#f87171' : '#e2e8f0', weight: 700,
        })
      }
    }
    label(ctx, '原氨基酸序列', 18, 230, { size: 10, color: 'rgba(148, 163, 184, 0.85)' })
    drawChain(oi.aas, 238, mi.aas)
    label(ctx, '突变后氨基酸序列', 18, 296, { size: 10, color: '#fbbf24' })
    drawChain(mi.aas, 304, oi.aas)

    // 结论
    const pulse = 0.55 + 0.45 * Math.sin(t * 2.2)
    ctx.fillStyle = 'rgba(15, 23, 42, 0.65)'
    ctx.strokeStyle = `rgba(251, 191, 36, ${0.35 + pulse * 0.25})`
    ctx.lineWidth = 1.5
    ctx.beginPath()
    ctx.roundRect(18, 360, w - 36, 52, 10)
    ctx.fill()
    ctx.stroke()
    label(ctx, `突变类型：${kind}`, 32, 382, { size: 12, color: '#fbbf24' })
    label(ctx, `蛋白质影响：${effect} · 改变 ${changed} 个氨基酸`, 32, 401, {
      size: 10, color: 'rgba(226, 232, 240, 0.9)',
    })
    label(ctx, 'A 绿 · T 蓝 · G 黄 · C 粉；RNA 中以 U 代替 T', 18, h - 12, {
      size: 9, color: 'rgba(148, 163, 184, 0.65)',
    })
  })

  return (
    <DemoShell
      wrapRef={wrapRef}
      canvasRef={canvasRef}
      controls={
        <>
          <Choice
            label="突变方式"
            value={type}
            onChange={setType}
            options={[
              { value: 'sub', label: '替换' },
              { value: 'insert', label: '插入' },
              { value: 'delete', label: '缺失' },
            ]}
          />
          <Range label="突变位点" value={position} display={`第 ${position} 个密码子`} min={1} max={5} step={1} onChange={setPosition} />
        </>
      }
      readouts={[
        { label: '突变方式', value: type === 'sub' ? '碱基替换' : type === 'insert' ? '碱基插入' : '碱基缺失' },
        { label: '突变类型', value: kind },
        { label: 'mRNA 长度', value: `${mutInfo.rna.length} 个碱基` },
        { label: '氨基酸数', value: `${mutInfo.aas.length} 个` },
        { label: '改变氨基酸数', value: `${changed} 个` },
      ]}
      note="替换只影响一个密码子，可能同义、错义或提前终止；插入或缺失一个碱基对会改变阅读框，使下游氨基酸整体改变。密码子具有简并性，因此并非所有碱基改变都会改变蛋白质。"
    />
  )
}

/* 3. 伴性遗传 */
const SL_DISEASES = {
  colorblind: { name: '红绿色盲', normal: 'B', mutant: 'b', maleRate: '约 5%' },
  hemophilia: { name: '血友病', normal: 'H', mutant: 'h', maleRate: '约 0.02%' },
}

const SL_COMBOS = [
  { value: 'nn', label: '正常×正常', mother: 'normal', father: 'normal' },
  { value: 'cn', label: '携带×正常', mother: 'carrier', father: 'normal' },
  { value: 'ca', label: '携带×患病', mother: 'carrier', father: 'affected' },
  { value: 'an', label: '患病×正常', mother: 'affected', father: 'normal' },
]

function sexLinkedStats(combo) {
  const ma = combo.mother === 'normal' ? ['N', 'N'] : combo.mother === 'carrier' ? ['N', 'm'] : ['m', 'm']
  const fa = combo.father === 'normal' ? ['N', 'Y'] : ['m', 'Y']
  let sons = 0
  let daughters = 0
  let carriers = 0
  for (const a of ma) {
    for (const b of fa) {
      if (b === 'Y') {
        if (a === 'm') sons += 0.25
      } else {
        if (a === 'm' && b === 'm') daughters += 0.25
        if ((a === 'm') !== (b === 'm')) carriers += 0.25
      }
    }
  }
  return {
    sons: sons * 2,
    daughters: daughters * 2,
    carriers: carriers * 2,
    total: sons + daughters,
  }
}

export function SexLinkedDemo() {
  const [disease, setDisease] = useState('colorblind')
  const [combo, setCombo] = useState('cn')
  const data = useRef({ disease, combo })
  useEffect(() => {
    data.current = { disease, combo }
  }, [disease, combo])

  const genes = SL_DISEASES[disease]
  const current = SL_COMBOS.find((c) => c.value === combo) || SL_COMBOS[1]
  const st = sexLinkedStats(current)

  const { wrapRef, canvasRef } = useCanvas(440, ({ ctx, w, h, t }) => {
    background(ctx, w, h)
    const d = data.current
    const g = SL_DISEASES[d.disease]
    const cb = SL_COMBOS.find((c) => c.value === d.combo) || SL_COMBOS[1]
    const stats = sexLinkedStats(cb)

    const drawX = (x, y, mut, letter) => {
      ctx.strokeStyle = mut ? '#f87171' : '#7dd3fc'
      ctx.lineWidth = 4
      ctx.beginPath()
      ctx.moveTo(x - 8, y - 14)
      ctx.quadraticCurveTo(x, y, x + 8, y + 14)
      ctx.moveTo(x + 8, y - 14)
      ctx.quadraticCurveTo(x, y, x - 8, y + 14)
      ctx.stroke()
      ctx.fillStyle = mut ? '#f87171' : '#7dd3fc'
      ctx.beginPath()
      ctx.arc(x, y, 2.5, 0, Math.PI * 2)
      ctx.fill()
      label(ctx, letter, x, y - 19, { align: 'center', size: 9, color: mut ? '#f87171' : '#7dd3fc' })
    }

    const drawY = (x, y) => {
      ctx.strokeStyle = 'rgba(148, 163, 184, 0.8)'
      ctx.lineWidth = 4
      ctx.beginPath()
      ctx.moveTo(x, y - 13)
      ctx.lineTo(x, y + 10)
      ctx.moveTo(x, y - 2)
      ctx.lineTo(x - 7, y + 10)
      ctx.stroke()
      label(ctx, 'Y', x, y - 19, { align: 'center', size: 9, color: 'rgba(148, 163, 184, 0.9)' })
    }

    const card = (x, y, cw, ch) => {
      ctx.fillStyle = 'rgba(15, 23, 42, 0.6)'
      ctx.strokeStyle = 'rgba(148, 163, 184, 0.28)'
      ctx.lineWidth = 1
      ctx.beginPath()
      ctx.roundRect(x, y, cw, ch, 10)
      ctx.fill()
      ctx.stroke()
    }

    const pw = Math.min(200, w * 0.43)
    const px = 20
    label(ctx, `${g.name} · X 连锁隐性`, 18, 28, { size: 13 })
    label(ctx, '亲本基因型与配子', px, 56, { size: 10, color: 'rgba(148, 163, 184, 0.8)' })

    // 父亲
    card(px, 68, pw, 86)
    label(ctx, '父亲', px + 12, 88, { size: 10, color: 'rgba(226, 232, 240, 0.9)' })
    const fatherX = cb.father === 'normal' ? g.normal : g.mutant
    drawX(px + 44, 116, fatherX === g.mutant, `X^${fatherX}`)
    drawY(px + 82, 116)
    label(ctx, cb.father === 'normal' ? '正常男性' : '患病男性', px + pw - 10, 88, {
      align: 'right', size: 9, color: cb.father === 'normal' ? '#4ade80' : '#f87171',
    })

    // 母亲
    card(px, 164, pw, 96)
    label(ctx, '母亲', px + 12, 184, { size: 10, color: 'rgba(226, 232, 240, 0.9)' })
    const ma = cb.mother === 'normal' ? [g.normal, g.normal]
      : cb.mother === 'carrier' ? [g.normal, g.mutant] : [g.mutant, g.mutant]
    drawX(px + 40, 214, ma[0] === g.mutant, `X^${ma[0]}`)
    drawX(px + 76, 214, ma[1] === g.mutant, `X^${ma[1]}`)
    const motherText = cb.mother === 'normal' ? '正常女性' : cb.mother === 'carrier' ? '携带者女性' : '患病女性'
    label(ctx, motherText, px + pw - 10, 184, {
      align: 'right', size: 9,
      color: cb.mother === 'normal' ? '#4ade80' : cb.mother === 'carrier' ? '#fbbf24' : '#f87171',
    })

    // 旁纳特方格
    const gx = px + pw + 22
    const gw = w - gx - 20
    const cellW = Math.min(56, gw / 2)
    const cellH = 54
    const gridX = gx + (gw - cellW * 2) / 2
    const gridY = 100
    label(ctx, '配子组合', gx, 56, { size: 10, color: 'rgba(148, 163, 184, 0.8)' })
    const maternalGametes = cb.mother === 'normal' ? [g.normal, g.normal]
      : cb.mother === 'carrier' ? [g.normal, g.mutant] : [g.mutant, g.mutant]
    const fatherAllele = cb.father === 'affected' ? g.mutant : g.normal
    label(ctx, `X^${maternalGametes[0]}`, gridX + cellW / 2, gridY - 6, {
      align: 'center', size: 9, color: maternalGametes[0] === g.mutant ? '#f87171' : '#7dd3fc',
    })
    label(ctx, `X^${maternalGametes[1]}`, gridX + cellW * 1.5, gridY - 6, {
      align: 'center', size: 9, color: maternalGametes[1] === g.mutant ? '#f87171' : '#7dd3fc',
    })
    label(ctx, `X^${fatherAllele}`, gridX - 8, gridY + cellH / 2 + 3, {
      align: 'right', size: 9, color: fatherAllele === g.mutant ? '#f87171' : '#7dd3fc',
    })
    label(ctx, 'Y', gridX - 8, gridY + cellH * 1.5 + 3, { align: 'right', size: 9, color: 'rgba(148, 163, 184, 0.9)' })

    for (let r = 0; r < 2; r++) {
      for (let c = 0; c < 2; c++) {
        const x = gridX + c * cellW
        const y = gridY + r * cellH
        const maternalMut = maternalGametes[c] === g.mutant
        const paternal = r === 0 ? fatherAllele : 'Y'
        const son = paternal === 'Y'
        const paternalMut = paternal === g.mutant
        const affected = son ? maternalMut : maternalMut && paternalMut
        const carrierD = !son && (maternalMut !== paternalMut)
        ctx.fillStyle = affected ? 'rgba(248, 113, 113, 0.18)' : carrierD ? 'rgba(251, 191, 36, 0.14)' : 'rgba(74, 222, 128, 0.09)'
        ctx.strokeStyle = affected ? 'rgba(248, 113, 113, 0.55)' : carrierD ? 'rgba(251, 191, 36, 0.45)' : 'rgba(74, 222, 128, 0.32)'
        ctx.lineWidth = 1
        ctx.beginPath()
        ctx.roundRect(x, y, cellW, cellH, 6)
        ctx.fill()
        ctx.stroke()
        const geno = son
          ? `X^${maternalMut ? g.mutant : g.normal}Y`
          : `X^${paternalMut ? g.mutant : g.normal}X^${maternalMut ? g.mutant : g.normal}`
        label(ctx, geno, x + cellW / 2, y + 21, { align: 'center', size: 9, color: '#e2e8f0', weight: 600 })
        label(ctx, son ? '儿子' : '女儿', x + cellW / 2, y + 37, { align: 'center', size: 8, color: 'rgba(148, 163, 184, 0.8)' })
        label(ctx, affected ? '患病' : carrierD ? '携带' : '正常', x + cellW / 2, y + 48, {
          align: 'center', size: 8,
          color: affected ? '#f87171' : carrierD ? '#fbbf24' : '#4ade80',
        })
      }
    }
    label(ctx, '儿子 : 女儿 = 1 : 1', gx, gridY + cellH * 2 + 18, { size: 9, color: 'rgba(148, 163, 184, 0.75)' })

    // 概率条
    const bars = [
      { name: '儿子患病', v: stats.sons, color: 'rgba(248, 113, 113, 0.85)' },
      { name: '女儿患病', v: stats.daughters, color: 'rgba(244, 114, 182, 0.85)' },
      { name: '女儿携带', v: stats.carriers, color: 'rgba(251, 191, 36, 0.85)' },
    ]
    const bx = 92
    const bw = w - bx - 44
    bars.forEach((bar, i) => {
      const y = 300 + i * 34
      label(ctx, bar.name, 18, y + 14, { size: 9, color: 'rgba(148, 163, 184, 0.85)' })
      ctx.fillStyle = 'rgba(15, 23, 42, 0.7)'
      ctx.fillRect(bx, y, bw, 16)
      ctx.fillStyle = bar.color
      ctx.fillRect(bx, y, bw * bar.v, 16)
      label(ctx, `${(bar.v * 100).toFixed(0)}%`, w - 18, y + 13, { align: 'right', size: 9, color: '#e2e8f0' })
    })

    const pulse = 0.55 + 0.45 * Math.sin(t * 2.2)
    ctx.strokeStyle = `rgba(251, 191, 36, ${0.25 + pulse * 0.25})`
    ctx.lineWidth = 1.5
    ctx.beginPath()
    ctx.roundRect(18, 398, w - 36, 26, 8)
    ctx.stroke()
    label(ctx, `子代总患病率 ${(stats.total * 100).toFixed(0)}% · 男性人群发病率 ${g.maleRate}`, w / 2, 415, {
      align: 'center', size: 9, color: '#fbbf24',
    })
  })

  return (
    <DemoShell
      wrapRef={wrapRef}
      canvasRef={canvasRef}
      controls={
        <>
          <Choice
            label="疾病"
            value={disease}
            onChange={setDisease}
            options={[
              { value: 'colorblind', label: '红绿色盲' },
              { value: 'hemophilia', label: '血友病' },
            ]}
          />
          <Choice label="亲本组合" value={combo} onChange={setCombo} options={SL_COMBOS} />
        </>
      }
      readouts={[
        { label: '疾病', value: genes.name },
        { label: '儿子患病率', value: `${(st.sons * 100).toFixed(0)}%` },
        { label: '女儿患病率', value: `${(st.daughters * 100).toFixed(0)}%` },
        { label: '女儿携带率', value: `${(st.carriers * 100).toFixed(0)}%` },
        { label: '男性人群发病率', value: genes.maleRate },
      ]}
      note="红绿色盲和血友病都是伴 X 隐性遗传。父亲把 X 传给所有女儿、把 Y 传给儿子；儿子是否患病取决于母亲给出的 X。因此携带者母亲所生儿子约有半数患病，而女儿多为携带者。"
    />
  )
}

/* 4. 过敏反应 */
function allergyResult(stage, dose, sens) {
  if (stage === 'first') {
    return {
      histamine: 0,
      activation: 0,
      symptom: '致敏阶段，尚无症状',
      risk: '低',
      riskColor: '#4ade80',
    }
  }
  const resp = dose < 6 ? 0 : clamp((dose / 100) * (0.25 + (sens / 100) * 0.85), 0, 1)
  const histamine = Math.round(resp * 100)
  const symptom = histamine < 12 ? '基本无症状'
    : histamine < 38 ? '轻微：喷嚏、流涕'
      : histamine < 70 ? '中度：瘙痒、荨麻疹'
        : '重度：气道痉挛风险'
  const risk = histamine < 20 ? '低' : histamine < 50 ? '中' : histamine < 78 ? '高' : '极高'
  const riskColor = histamine < 20 ? '#4ade80' : histamine < 50 ? '#fbbf24' : '#f87171'
  return { histamine, activation: Math.round(resp * 100), symptom, risk, riskColor }
}

export function AllergyDemo() {
  const [dose, setDose] = useState(55)
  const [sens, setSens] = useState(65)
  const [stage, setStage] = useState('second')
  const data = useRef({ dose, sens, stage })
  useEffect(() => {
    data.current = { dose, sens, stage }
  }, [dose, sens, stage])

  const res = allergyResult(stage, dose, sens)

  const { wrapRef, canvasRef } = useCanvas(440, ({ ctx, w, h, t }) => {
    background(ctx, w, h)
    const d = data.current
    const r = allergyResult(d.stage, d.dose, d.sens)
    const second = d.stage === 'second'
    const cx = Math.min(w * 0.3, 118)
    const cy = 205
    const radius = Math.min(70, w * 0.2)
    const resp = r.histamine / 100

    // 肥大细胞
    const grd = ctx.createRadialGradient(cx - 18, cy - 20, 8, cx, cy, radius)
    grd.addColorStop(0, 'rgba(129, 140, 248, 0.45)')
    grd.addColorStop(1, 'rgba(67, 56, 202, 0.28)')
    ctx.fillStyle = grd
    ctx.strokeStyle = 'rgba(165, 180, 252, 0.85)'
    ctx.lineWidth = 3
    ctx.beginPath()
    ctx.arc(cx, cy, radius, 0, Math.PI * 2)
    ctx.fill()
    ctx.stroke()

    // 细胞核
    ctx.fillStyle = 'rgba(49, 46, 129, 0.9)'
    ctx.beginPath()
    ctx.arc(cx - 8, cy + 4, radius * 0.28, 0, Math.PI * 2)
    ctx.fill()

    // 颗粒
    const granuleCount = 12
    for (let i = 0; i < granuleCount; i++) {
      const ang = (i / granuleCount) * Math.PI * 2 + 0.4
      const rr = radius * (0.42 + (i % 3) * 0.12)
      const released = second && i < Math.round(resp * granuleCount)
      if (released) continue
      ctx.fillStyle = 'rgba(251, 191, 36, 0.85)'
      ctx.beginPath()
      ctx.arc(cx + Math.cos(ang) * rr, cy + Math.sin(ang) * rr, 4.5, 0, Math.PI * 2)
      ctx.fill()
    }

    // IgE 抗体
    const igeCount = second ? 8 : Math.round(d.sens / 14)
    for (let i = 0; i < igeCount; i++) {
      const ang = (i / igeCount) * Math.PI * 2 - Math.PI / 2
      const x = cx + Math.cos(ang) * (radius + 2)
      const y = cy + Math.sin(ang) * (radius + 2)
      ctx.save()
      ctx.translate(x, y)
      ctx.rotate(ang + Math.PI / 2)
      ctx.strokeStyle = '#f472b6'
      ctx.lineWidth = 2
      ctx.beginPath()
      ctx.moveTo(0, 0)
      ctx.lineTo(0, 9)
      ctx.moveTo(0, 0)
      ctx.lineTo(-6, -7)
      ctx.moveTo(0, 0)
      ctx.lineTo(6, -7)
      ctx.stroke()
      ctx.restore()
    }
    label(ctx, '肥大细胞', cx, cy + radius + 22, { align: 'center', size: 10, color: 'rgba(226, 232, 240, 0.85)' })

    // 过敏原
    const allergenCount = Math.round(d.dose / 9)
    for (let i = 0; i < allergenCount; i++) {
      const ang = (i / allergenCount) * Math.PI * 2 + 0.3
      const dist = radius + 42 + Math.sin(t * 1.1 + i) * 6
      const x = cx + Math.cos(ang) * dist
      const y = cy + Math.sin(ang) * dist
      ctx.fillStyle = 'rgba(251, 146, 60, 0.9)'
      ctx.strokeStyle = 'rgba(254, 215, 170, 0.9)'
      ctx.lineWidth = 1
      ctx.beginPath()
      ctx.arc(x, y, 5, 0, Math.PI * 2)
      ctx.fill()
      ctx.stroke()
      for (let k = 0; k < 4; k++) {
        const a = (k / 4) * Math.PI * 2
        ctx.beginPath()
        ctx.moveTo(x + Math.cos(a) * 5, y + Math.sin(a) * 5)
        ctx.lineTo(x + Math.cos(a) * 9, y + Math.sin(a) * 9)
        ctx.stroke()
      }
    }
    label(ctx, '过敏原', cx, cy - radius - 34, { align: 'center', size: 9, color: '#fb923c' })

    // 组胺释放
    if (second) {
      const n = Math.round(resp * 22)
      for (let i = 0; i < n; i++) {
        const ang = (i / Math.max(1, n)) * Math.PI * 2 + t * 0.4
        const dist = radius + 8 + ((t * 34 + i * 17) % 62)
        ctx.fillStyle = `rgba(251, 191, 36, ${clamp(0.7 - dist / 150, 0.15, 0.7)})`
        ctx.beginPath()
        ctx.arc(cx + Math.cos(ang) * dist, cy + Math.sin(ang) * dist, 3, 0, Math.PI * 2)
        ctx.fill()
      }
    }

    // 右侧：活化与症状
    const rx = Math.min(w * 0.56, 200)
    const rw = w - rx - 22
    label(ctx, '反应强度', rx, 58, { size: 10, color: 'rgba(148, 163, 184, 0.85)' })
    const bars = [
      { name: '组胺释放', v: resp, color: 'rgba(251, 191, 36, 0.9)' },
      { name: '细胞活化', v: r.activation / 100, color: 'rgba(244, 114, 182, 0.9)' },
    ]
    bars.forEach((bar, i) => {
      const y = 78 + i * 52
      label(ctx, bar.name, rx, y - 6, { size: 9, color: 'rgba(226, 232, 240, 0.85)' })
      ctx.fillStyle = 'rgba(15, 23, 42, 0.7)'
      ctx.fillRect(rx, y, rw, 18)
      ctx.fillStyle = bar.color
      ctx.fillRect(rx, y, rw * clamp(bar.v, 0, 1), 18)
      label(ctx, `${(clamp(bar.v, 0, 1) * 100).toFixed(0)}%`, rx + rw, y - 6, {
        align: 'right', size: 9, color: 'rgba(148, 163, 184, 0.9)',
      })
    })

    // 症状等级
    const sy = 196
    ctx.fillStyle = 'rgba(15, 23, 42, 0.65)'
    ctx.strokeStyle = r.riskColor
    ctx.lineWidth = 1.5
    ctx.beginPath()
    ctx.roundRect(rx, sy, rw, 62, 10)
    ctx.fill()
    ctx.stroke()
    label(ctx, `症状：${r.symptom}`, rx + 12, sy + 24, { size: 9, color: '#e2e8f0' })
    label(ctx, `风险等级：${r.risk}`, rx + 12, sy + 45, { size: 10, color: r.riskColor, weight: 700 })

    if (!second) {
      label(ctx, 'B 细胞', rx + 22, 300, { size: 9, color: 'rgba(226, 232, 240, 0.8)' })
      ctx.strokeStyle = 'rgba(125, 211, 252, 0.8)'
      ctx.lineWidth = 2
      ctx.beginPath()
      ctx.arc(rx + 22, 318, 16, 0, Math.PI * 2)
      ctx.stroke()
      label(ctx, 'B', rx + 22, 322, { align: 'center', size: 10, color: '#7dd3fc' })
      arrow(ctx, rx + 42, 318, cx + radius + 12, cy - 8, 'rgba(244, 114, 182, 0.65)', 1.5)
      label(ctx, '产生 IgE', rx + 48, 340, { size: 9, color: '#f472b6' })
    }

    // 毛细血管
    const vy = h - 62
    const dilation = 6 + resp * 12
    ctx.strokeStyle = 'rgba(248, 113, 113, 0.35)'
    ctx.lineWidth = dilation
    ctx.lineCap = 'round'
    ctx.beginPath()
    ctx.moveTo(30, vy)
    ctx.quadraticCurveTo(w * 0.5, vy - 8, w - 30, vy)
    ctx.stroke()
    ctx.lineCap = 'butt'
    for (let i = 0; i < 7; i++) {
      const x = 44 + ((i * 43 + t * 26) % Math.max(60, w - 88))
      ctx.fillStyle = 'rgba(254, 202, 202, 0.9)'
      ctx.beginPath()
      ctx.ellipse(x, vy - 2, 4, 2.6, 0, 0, Math.PI * 2)
      ctx.fill()
    }
    label(ctx, second && resp > 0.3 ? '毛细血管扩张、通透性增加' : '毛细血管状态平稳', 30, vy + 24, {
      size: 9, color: second && resp > 0.3 ? '#f87171' : 'rgba(148, 163, 184, 0.7)',
    })

    label(ctx, second ? '再次接触：脱颗粒释放组胺' : '首次接触：致敏，尚无症状', 18, 28, {
      size: 12, color: second ? '#fbbf24' : '#7dd3fc',
    })
  })

  return (
    <DemoShell
      wrapRef={wrapRef}
      canvasRef={canvasRef}
      controls={
        <>
          <Choice
            label="接触阶段"
            value={stage}
            onChange={setStage}
            options={[
              { value: 'first', label: '首次接触' },
              { value: 'second', label: '再次接触' },
            ]}
          />
          <Range label="过敏原剂量" value={dose} unit="%" min={0} max={100} step={5} onChange={setDose} />
          <Range label="个体敏感度" value={sens} unit="%" min={0} max={100} step={5} onChange={setSens} />
        </>
      }
      readouts={[
        { label: '接触阶段', value: stage === 'first' ? '首次（致敏）' : '再次（发作）' },
        { label: '组胺释放', value: `${res.histamine}%` },
        { label: '肥大细胞活化', value: `${res.activation}%` },
        { label: '症状程度', value: res.symptom },
        { label: '风险等级', value: res.risk, color: res.riskColor },
      ]}
      note="首次接触过敏原时，B 细胞产生 IgE 并使肥大细胞致敏，通常没有症状；再次接触时过敏原与 IgE 结合，肥大细胞脱颗粒释放组胺，才出现红肿、瘙痒、流涕甚至气道痉挛。严重过敏需立即就医。"
    />
  )
}

/* 5. 体温调节 */
function thermoStats(env, exercise) {
  const shiver = clamp((18 - env) / 18, 0, 1) * clamp(1 - exercise / 100, 0, 1)
  const production = 70 + exercise * 1.6 + shiver * 35
  const envGain = Math.max(0, env - 28) * 2.5
  const dryLoss = 55 + Math.max(0, 30 - env) * 2.0
  const sweat = clamp(clamp((env - 26) / 14, 0, 1) * clamp(0.35 + exercise / 110, 0, 1), 0, 1)
  const loss = dryLoss + sweat * 55
  const balance = production + envGain - loss
  const temp = clamp(37 + balance * 0.012, 35.2, 40.5)
  const dilation = clamp((env - 28) / 10 + exercise / 120, 0, 1)
  const state = temp > 37.6 || (env > 33 && sweat > 0.2) ? '散热加强'
    : temp < 36.7 || shiver > 0.1 ? '产热加强' : '产热散热平衡'
  return { shiver, production, loss, sweat, temp, dilation, state, balance }
}

export function ThermoregulationDemo() {
  const [env, setEnv] = useState(12)
  const [exercise, setExercise] = useState(40)
  const data = useRef({ env, exercise })
  useEffect(() => {
    data.current = { env, exercise }
  }, [env, exercise])

  const st = thermoStats(env, exercise)

  const { wrapRef, canvasRef } = useCanvas(440, ({ ctx, w, h, t }) => {
    background(ctx, w, h)
    const d = data.current
    const s = thermoStats(d.env, d.exercise)
    const hot = s.temp > 37.4
    const cold = s.temp < 36.8
    const cx = Math.min(w * 0.25, 92)

    // 身体轮廓
    const skin = hot ? `rgba(248, 113, 113, ${0.12 + s.dilation * 0.16})`
      : cold ? `rgba(96, 165, 250, ${0.14 + s.shiver * 0.14})` : 'rgba(148, 163, 184, 0.14)'
    ctx.fillStyle = skin
    ctx.strokeStyle = 'rgba(226, 232, 240, 0.65)'
    ctx.lineWidth = 2
    ctx.beginPath()
    ctx.arc(cx, 92, 22, 0, Math.PI * 2)
    ctx.fill()
    ctx.stroke()
    ctx.beginPath()
    ctx.roundRect(cx - 30, 118, 60, 112, 18)
    ctx.fill()
    ctx.stroke()
    ctx.beginPath()
    ctx.moveTo(cx - 28, 134)
    ctx.lineTo(cx - 48, 196)
    ctx.moveTo(cx + 28, 134)
    ctx.lineTo(cx + 48, 196)
    ctx.moveTo(cx - 14, 228)
    ctx.lineTo(cx - 20, 296)
    ctx.moveTo(cx + 14, 228)
    ctx.lineTo(cx + 20, 296)
    ctx.stroke()

    // 产热：肌肉
    label(ctx, '产热', cx, 330, { align: 'center', size: 10, color: '#fbbf24' })
    const muscleGlow = clamp(d.exercise / 100, 0, 1)
    ctx.fillStyle = `rgba(251, 191, 36, ${0.1 + muscleGlow * 0.25})`
    ctx.beginPath()
    ctx.roundRect(cx - 22, 168, 44, 48, 10)
    ctx.fill()

    // 寒战
    if (s.shiver > 0.08) {
      for (let i = 0; i < 5; i++) {
        const y = 150 + i * 16
        ctx.strokeStyle = `rgba(125, 211, 252, ${0.3 + s.shiver * 0.5})`
        ctx.lineWidth = 1.5
        ctx.beginPath()
        ctx.moveTo(cx - 44, y)
        ctx.lineTo(cx - 38, y - 5)
        ctx.lineTo(cx - 34, y + 5)
        ctx.stroke()
      }
      label(ctx, '骨骼肌战栗', cx - 50, 258, { size: 9, color: '#7dd3fc' })
    }

    // 汗滴
    const drops = Math.round(s.sweat * 9)
    for (let i = 0; i < drops; i++) {
      const x = cx + 26 + (i % 2) * 20
      const y = 110 + ((t * 22 + i * 19) % 120)
      ctx.fillStyle = 'rgba(125, 211, 252, 0.8)'
      ctx.beginPath()
      ctx.ellipse(x, y, 3, 5, 0, 0, Math.PI * 2)
      ctx.fill()
    }
    if (drops > 0) label(ctx, '出汗', cx + 42, 108, { size: 9, color: '#7dd3fc' })

    // 右侧皮肤剖面
    const px = Math.min(w * 0.47, 178)
    const pw = w - px - 20
    label(ctx, '皮肤剖面', px, 58, { size: 10, color: 'rgba(148, 163, 184, 0.85)' })
    ctx.fillStyle = 'rgba(148, 163, 184, 0.1)'
    ctx.fillRect(px, 72, pw, 46)
    ctx.fillStyle = 'rgba(244, 114, 182, 0.08)'
    ctx.fillRect(px, 118, pw, 130)
    ctx.fillStyle = 'rgba(251, 191, 36, 0.06)'
    ctx.fillRect(px, 248, pw, 64)
    ctx.strokeStyle = 'rgba(148, 163, 184, 0.35)'
    ctx.lineWidth = 1
    ctx.beginPath()
    ctx.moveTo(px, 72)
    ctx.lineTo(px + pw, 72)
    ctx.moveTo(px, 118)
    ctx.lineTo(px + pw, 118)
    ctx.moveTo(px, 248)
    ctx.lineTo(px + pw, 248)
    ctx.stroke()
    label(ctx, '表皮', px + 6, 92, { size: 8, color: 'rgba(148, 163, 184, 0.75)' })
    label(ctx, '真皮', px + 6, 138, { size: 8, color: 'rgba(148, 163, 184, 0.75)' })
    label(ctx, '皮下组织', px + 6, 266, { size: 8, color: 'rgba(148, 163, 184, 0.75)' })

    // 血管
    const vesselW = 2 + s.dilation * 11
    const drawVessel = (y, color, width) => {
      ctx.strokeStyle = color
      ctx.lineWidth = width
      ctx.lineCap = 'round'
      ctx.beginPath()
      ctx.moveTo(px + 8, y)
      ctx.bezierCurveTo(px + pw * 0.3, y - 9, px + pw * 0.65, y + 9, px + pw - 8, y)
      ctx.stroke()
      ctx.lineCap = 'butt'
    }
    drawVessel(152, 'rgba(248, 113, 113, 0.75)', vesselW)
    drawVessel(184, 'rgba(96, 165, 250, 0.7)', vesselW * 0.8)
    label(ctx, '小动脉', px + 6, 168, { size: 8, color: '#f87171' })
    label(ctx, '小静脉', px + 6, 200, { size: 8, color: '#60a5fa' })
    label(ctx, s.dilation > 0.5 ? '血管舒张' : s.dilation < 0.2 ? '血管收缩' : '血管中度', px + pw / 2, 220, {
      align: 'center', size: 9, color: s.dilation > 0.5 ? '#f87171' : '#7dd3fc',
    })

    // 汗腺
    const gx = px + pw * 0.72
    ctx.strokeStyle = 'rgba(125, 211, 252, 0.8)'
    ctx.lineWidth = 2
    ctx.beginPath()
    ctx.moveTo(gx, 118)
    ctx.lineTo(gx, 236)
    ctx.stroke()
    ctx.beginPath()
    for (let i = 0; i < 26; i++) {
      const a = (i / 26) * Math.PI * 3.4
      const rr = 6 + i * 0.35
      const x = gx + Math.cos(a) * rr
      const y = 242 + Math.sin(a) * rr
      if (i === 0) ctx.moveTo(x, y)
      else ctx.lineTo(x, y)
    }
    ctx.stroke()
    const sweatDots = Math.round(s.sweat * 4)
    for (let i = 0; i < sweatDots; i++) {
      ctx.fillStyle = 'rgba(125, 211, 252, 0.85)'
      ctx.beginPath()
      ctx.arc(gx + 8 + i * 4, 114 - ((t * 14 + i * 7) % 18), 2.5, 0, Math.PI * 2)
      ctx.fill()
    }
    label(ctx, `汗腺${s.sweat > 0.45 ? '活跃' : s.sweat > 0.12 ? '轻度' : '减弱'}`, gx - 12, 286, {
      size: 9, color: '#7dd3fc',
    })

    // 体温
    label(ctx, `${s.temp.toFixed(1)} ℃`, w - 20, 28, { align: 'right', size: 21, color: hot ? '#f87171' : cold ? '#7dd3fc' : '#4ade80' })
    label(ctx, s.state, w - 20, 50, { align: 'right', size: 9, color: 'rgba(226, 232, 240, 0.85)' })
    label(ctx, `环境 ${d.env} ℃ · 运动强度 ${d.exercise}%`, 18, 28, { size: 12 })
    label(ctx, `产热 ${s.production.toFixed(0)} W · 散热 ${s.loss.toFixed(0)} W`, 18, 48, {
      size: 9, color: 'rgba(148, 163, 184, 0.85)',
    })
    label(ctx, hot ? '体温偏高：皮肤血管舒张、汗腺分泌增强' : cold ? '体温偏低：血管收缩、战栗产热' : '产热与散热基本平衡', w / 2, h - 16, {
      align: 'center', size: 9, color: hot ? '#f87171' : cold ? '#7dd3fc' : '#4ade80',
    })
  })

  return (
    <DemoShell
      wrapRef={wrapRef}
      canvasRef={canvasRef}
      controls={
        <>
          <Range label="环境温度" value={env} unit=" ℃" min={0} max={40} step={1} onChange={setEnv} />
          <Range label="运动强度" value={exercise} unit="%" min={0} max={100} step={5} onChange={setExercise} />
        </>
      }
      readouts={[
        { label: '产热量', value: `${st.production.toFixed(0)} W` },
        { label: '散热量', value: `${st.loss.toFixed(0)} W` },
        { label: '估算体温', value: `${st.temp.toFixed(1)} ℃` },
        { label: '调节状态', value: st.state },
        { label: '汗腺活动', value: `${(st.sweat * 100).toFixed(0)}%` },
      ]}
      note="下丘脑是体温调节中枢。寒冷时皮肤血管收缩、汗腺分泌减少，骨骼肌战栗增加产热；炎热或运动时皮肤血管舒张、汗液蒸发加快散热。产热与散热保持动态平衡，体温才能稳定在 37 ℃ 左右。"
    />
  )
}

/* 6. 呼吸运动 */
export function BreathingDemo() {
  const [rate, setRate] = useState(14)
  const [depth, setDepth] = useState(500)
  const data = useRef({ rate, depth })
  useEffect(() => {
    data.current = { rate, depth }
  }, [rate, depth])

  const minute = (rate * depth) / 1000
  const alveolar = (Math.max(0, depth - 150) * rate) / 1000
  const eff = clamp(alveolar / 5, 0, 1)

  const { wrapRef, canvasRef } = useCanvas(440, ({ ctx, w, h, t }) => {
    background(ctx, w, h)
    const d = data.current
    const cx = w * 0.46
    const phase = (t * d.rate) / 60
    const frac = phase % 1
    const inflation = 0.5 - 0.5 * Math.cos(frac * Math.PI * 2)
    const amp = clamp((d.depth - 200) / 700, 0.12, 1)
    const inhaling = frac < 0.5
    const sc = 0.88 + inflation * amp * 0.16
    const ribExpand = inflation * amp * 9

    // 胸廓
    ctx.strokeStyle = 'rgba(226, 232, 240, 0.55)'
    ctx.lineWidth = 2
    ctx.beginPath()
    ctx.moveTo(cx, 62)
    ctx.lineTo(cx, 112)
    ctx.moveTo(cx - 8, 112)
    ctx.lineTo(cx - 52, 154)
    ctx.moveTo(cx + 8, 112)
    ctx.lineTo(cx + 52, 154)
    ctx.stroke()

    // 肋骨
    for (let i = 0; i < 5; i++) {
      const y = 132 + i * 27
      const ex = ribExpand * (1 - i * 0.08)
      ctx.strokeStyle = 'rgba(226, 232, 240, 0.42)'
      ctx.lineWidth = 2
      ctx.beginPath()
      ctx.moveTo(cx + 6, y)
      ctx.quadraticCurveTo(cx + 48 + ex, y - 5, cx + 36 + ex, y + 15)
      ctx.moveTo(cx - 6, y)
      ctx.quadraticCurveTo(cx - 48 - ex, y - 5, cx - 36 - ex, y + 15)
      ctx.stroke()
    }
    label(ctx, '肋骨', cx + 64, 288, { size: 9, color: 'rgba(148, 163, 184, 0.8)' })

    // 肺
    const lungFill = 'rgba(248, 113, 113, 0.16)'
    const lungStroke = 'rgba(251, 113, 133, 0.8)'
    const drawLung = (x, dir) => {
      ctx.fillStyle = lungFill
      ctx.strokeStyle = lungStroke
      ctx.lineWidth = 2
      ctx.beginPath()
      ctx.moveTo(x, 132)
      ctx.bezierCurveTo(x + dir * 52 * sc, 130, x + dir * 58 * sc, 216, x + dir * 18 * sc, 244)
      ctx.bezierCurveTo(x + dir * 4 * sc, 254, x - dir * 4 * sc, 252, x - dir * 6 * sc, 242)
      ctx.bezierCurveTo(x - dir * 22 * sc, 204, x - dir * 20 * sc, 150, x, 132)
      ctx.closePath()
      ctx.fill()
      ctx.stroke()
    }
    drawLung(cx - 10, -1)
    drawLung(cx + 10, 1)
    label(ctx, '肺', cx + 4, 196, { align: 'center', size: 11, color: 'rgba(254, 205, 211, 0.9)' })

    // 膈肌
    const diaY = 292
    const ctrlY = 270 + inflation * amp * 34
    ctx.strokeStyle = inhaling ? '#7dd3fc' : '#fbbf24'
    ctx.lineWidth = 5
    ctx.beginPath()
    ctx.moveTo(cx - 78, diaY)
    ctx.quadraticCurveTo(cx, ctrlY, cx + 78, diaY)
    ctx.stroke()
    label(ctx, `膈肌${inhaling ? '收缩下降' : '舒张回升'}`, cx, diaY + 20, {
      align: 'center', size: 9, color: inhaling ? '#7dd3fc' : '#fbbf24',
    })

    // 气流箭头
    const arrowY = 188
    if (inhaling) {
      arrow(ctx, 26, arrowY, cx - 88, arrowY - 6, 'rgba(125, 211, 252, 0.85)', 2)
      arrow(ctx, w - 22, arrowY, cx + 88, arrowY - 6, 'rgba(125, 211, 252, 0.85)', 2)
      label(ctx, '吸气：胸廓扩大，肺内压下降', 26, 352, { size: 9, color: '#7dd3fc' })
    } else {
      arrow(ctx, cx - 88, arrowY - 6, 26, arrowY, 'rgba(251, 191, 36, 0.85)', 2)
      arrow(ctx, cx + 88, arrowY - 6, w - 22, arrowY, 'rgba(251, 191, 36, 0.85)', 2)
      label(ctx, '呼气：胸廓缩小，肺内压升高', 26, 352, { size: 9, color: '#fbbf24' })
    }

    // 肺泡气体交换插图
    const ax = w - 92
    const ay = 330
    ctx.fillStyle = 'rgba(248, 113, 113, 0.12)'
    ctx.strokeStyle = 'rgba(251, 113, 133, 0.75)'
    ctx.lineWidth = 2
    ctx.beginPath()
    ctx.arc(ax, ay, 34, 0, Math.PI * 2)
    ctx.fill()
    ctx.stroke()
    ctx.strokeStyle = 'rgba(248, 113, 113, 0.45)'
    ctx.lineWidth = 10
    ctx.beginPath()
    ctx.moveTo(ax - 48, ay + 38)
    ctx.lineTo(ax + 48, ay + 38)
    ctx.stroke()
    label(ctx, '肺泡', ax, ay + 4, { align: 'center', size: 9, color: 'rgba(254, 205, 211, 0.95)' })
    label(ctx, '毛细血管', ax, ay + 58, { align: 'center', size: 8, color: '#f87171' })
    arrow(ctx, ax - 12, ay + 26, ax - 12, ay + 44, 'rgba(125, 211, 252, 0.9)', 1.5)
    label(ctx, 'O₂', ax - 26, ay + 38, { size: 8, color: '#7dd3fc' })
    arrow(ctx, ax + 12, ay + 44, ax + 12, ay + 24, 'rgba(251, 191, 36, 0.9)', 1.5)
    label(ctx, 'CO₂', ax + 18, ay + 36, { size: 8, color: '#fbbf24' })

    const pulse = 0.55 + 0.45 * Math.sin(t * 2.6)
    label(ctx, `呼吸频率 ${d.rate} 次/分 · 潮气量 ${d.depth} mL`, 18, 28, { size: 12 })
    label(ctx, `每分通气量 ${((d.rate * d.depth) / 1000).toFixed(1)} L/min`, 18, 48, {
      size: 9, color: 'rgba(148, 163, 184, 0.85)',
    })
    label(ctx, inhaling ? '吸气中' : '呼气中', w - 18, 28, {
      align: 'right', size: 12, color: inhaling ? '#7dd3fc' : '#fbbf24',
    })
    ctx.fillStyle = `rgba(74, 222, 128, ${0.4 + pulse * 0.4})`
    ctx.beginPath()
    ctx.arc(w - 26, 45, 3 + pulse * 2, 0, Math.PI * 2)
    ctx.fill()
  })

  return (
    <DemoShell
      wrapRef={wrapRef}
      canvasRef={canvasRef}
      controls={
        <>
          <Range label="呼吸频率" value={rate} unit=" 次/分" min={6} max={32} step={1} onChange={setRate} />
          <Range label="呼吸深度（潮气量）" value={depth} unit=" mL" min={250} max={950} step={25} onChange={setDepth} />
        </>
      }
      readouts={[
        { label: '每分通气量', value: `${minute.toFixed(1)} L/min` },
        { label: '肺泡通气量', value: `${alveolar.toFixed(1)} L/min` },
        { label: '呼吸周期', value: `${(60 / rate).toFixed(2)} s` },
        { label: '气体交换效率', value: `${(eff * 100).toFixed(0)}%` },
        { label: '呼吸状态', value: depth < 350 ? '浅快呼吸' : depth > 700 ? '深呼吸' : '平静呼吸' },
      ]}
      note="肺通气量 = 潮气量 × 呼吸频率，但真正参与气体交换的是扣除约 150 mL 解剖无效腔后的肺泡通气量。浅而快的呼吸虽然总通气量不小，肺泡通气量却可能下降，所以运动时更要主动加深呼吸。"
    />
  )
}

/* 7. 突触传递 */
function synapseResult(freq, release, kind) {
  const base = release / 100
  const single = base * 12
  const decay = Math.exp(-1 / (freq * 0.09)) + Math.exp(-2 / (freq * 0.09))
  const amp = clamp(single * (1 + decay), 0, 28)
  const excitatory = kind === 'excitatory'
  const potential = excitatory ? -70 + amp : -70 - amp * 0.55
  const excited = excitatory && potential >= -55
  const result = !excitatory ? '产生抑制' : excited ? '产生兴奋' : '未达阈电位'
  return { amp, single, potential, excited, result, excitatory }
}

export function SynapseDemo() {
  const [freq, setFreq] = useState(45)
  const [release, setRelease] = useState(60)
  const [kind, setKind] = useState('excitatory')
  const data = useRef({ freq, release, kind })
  useEffect(() => {
    data.current = { freq, release, kind }
  }, [freq, release, kind])

  const st = synapseResult(freq, release, kind)

  const { wrapRef, canvasRef } = useCanvas(440, ({ ctx, w, h, t }) => {
    background(ctx, w, h)
    const d = data.current
    const s = synapseResult(d.freq, d.release, d.kind)
    const cx = Math.min(w * 0.28, 108)
    const top = 76
    const termW = Math.min(180, w * 0.52)
    const left = cx - termW / 2
    const termBottom = 214

    // 轴突
    ctx.strokeStyle = 'rgba(165, 180, 252, 0.85)'
    ctx.lineWidth = 16
    ctx.lineCap = 'round'
    ctx.beginPath()
    ctx.moveTo(24, 46)
    ctx.lineTo(cx - 30, 86)
    ctx.stroke()
    ctx.lineCap = 'butt'

    // 突触小体
    const grd = ctx.createRadialGradient(cx - 20, 110, 10, cx, 145, termW / 2)
    grd.addColorStop(0, 'rgba(129, 140, 248, 0.4)')
    grd.addColorStop(1, 'rgba(79, 70, 229, 0.24)')
    ctx.fillStyle = grd
    ctx.strokeStyle = 'rgba(165, 180, 252, 0.85)'
    ctx.lineWidth = 3
    ctx.beginPath()
    ctx.roundRect(left, top, termW, termBottom - top, 34)
    ctx.fill()
    ctx.stroke()
    label(ctx, '突触小体', cx, top + 22, { align: 'center', size: 10, color: 'rgba(226, 232, 240, 0.85)' })

    // 突触小泡
    const vesCount = 8
    const releaseCount = Math.round((d.release / 100) * vesCount)
    for (let i = 0; i < vesCount; i++) {
      const ang = (i / vesCount) * Math.PI * 2
      const vx = cx + Math.cos(ang) * 42
      const vy = 150 + Math.sin(ang) * 30
      const moving = i < releaseCount
      const yy = moving ? termBottom - 10 - ((t * 26 + i * 11) % 38) : vy
      ctx.strokeStyle = 'rgba(196, 181, 253, 0.85)'
      ctx.lineWidth = 1.5
      ctx.beginPath()
      ctx.arc(vx, yy, 7, 0, Math.PI * 2)
      ctx.stroke()
      ctx.fillStyle = 'rgba(251, 191, 36, 0.75)'
      ctx.beginPath()
      ctx.arc(vx, yy, 2, 0, Math.PI * 2)
      ctx.fill()
    }

    // 递质释放
    const nDots = Math.round((d.release / 100) * 14)
    for (let i = 0; i < nDots; i++) {
      const x = cx - 34 + ((i * 37) % 68)
      const y = termBottom + ((t * (30 + d.freq * 0.4) + i * 15) % 34)
      ctx.fillStyle = 'rgba(251, 191, 36, 0.85)'
      ctx.beginPath()
      ctx.arc(x, y, 2.5, 0, Math.PI * 2)
      ctx.fill()
    }
    label(ctx, '突触间隙', cx, 234, { align: 'center', size: 8, color: 'rgba(148, 163, 184, 0.7)' })

    // 突触后膜与受体
    ctx.strokeStyle = 'rgba(125, 211, 252, 0.8)'
    ctx.lineWidth = 5
    ctx.beginPath()
    ctx.moveTo(cx - 78, 252)
    ctx.lineTo(cx + 78, 252)
    ctx.stroke()
    for (let i = 0; i < 7; i++) {
      const x = cx - 60 + i * 20
      ctx.strokeStyle = s.excitatory ? '#4ade80' : '#f472b6'
      ctx.lineWidth = 2
      ctx.beginPath()
      ctx.moveTo(x - 5, 250)
      ctx.lineTo(x, 244)
      ctx.lineTo(x + 5, 250)
      ctx.stroke()
      label(ctx, 'Y', x, 241, { align: 'center', size: 7, color: s.excitatory ? '#4ade80' : '#f472b6' })
    }
    label(ctx, '突触后膜（受体）', cx, 270, { align: 'center', size: 9, color: 'rgba(125, 211, 252, 0.9)' })

    // 膜电位曲线
    const gx = Math.min(w * 0.58, 190)
    const gy = 72
    const gw = w - gx - 20
    const gh = 170
    const vToY = (v) => gy + ((40 - v) / 45) * gh
    label(ctx, '突触后膜电位', gx, 58, { size: 10, color: 'rgba(148, 163, 184, 0.85)' })
    ctx.strokeStyle = 'rgba(148, 163, 184, 0.25)'
    ctx.lineWidth = 1
    ctx.strokeRect(gx, gy, gw, gh)
    ctx.setLineDash([4, 4])
    ctx.strokeStyle = 'rgba(148, 163, 184, 0.45)'
    ctx.beginPath()
    ctx.moveTo(gx, vToY(-70))
    ctx.lineTo(gx + gw, vToY(-70))
    ctx.stroke()
    ctx.strokeStyle = 'rgba(248, 113, 113, 0.6)'
    ctx.beginPath()
    ctx.moveTo(gx, vToY(-55))
    ctx.lineTo(gx + gw, vToY(-55))
    ctx.stroke()
    ctx.setLineDash([])
    label(ctx, '-55', gx - 4, vToY(-55) + 3, { align: 'right', size: 7, color: '#f87171' })
    label(ctx, '-70', gx - 4, vToY(-70) + 3, { align: 'right', size: 7, color: 'rgba(148, 163, 184, 0.8)' })
    label(ctx, '阈电位', gx + 4, vToY(-55) - 4, { size: 7, color: '#f87171' })

    // 形成含时间叠加的电位曲线
    ctx.strokeStyle = s.excitatory ? 'rgba(74, 222, 128, 0.95)' : 'rgba(244, 114, 182, 0.95)'
    ctx.lineWidth = 2
    ctx.beginPath()
    for (let i = 0; i <= gw; i++) {
      const f = i / gw
      const tt = t - (1 - f) * 1.5
      let dep = 0
      for (let k = 0; k < 3; k++) {
        const ev = (Math.floor(tt * d.freq) - k) / d.freq
        const since = tt - ev
        if (since >= 0) dep += s.single * Math.exp(-since / 0.09)
      }
      dep = Math.min(dep, 28)
      const v = s.excitatory ? -70 + dep : -70 - dep * 0.55
      const x = gx + i
      const y = vToY(clamp(v, -85, -40))
      if (i === 0) ctx.moveTo(x, y)
      else ctx.lineTo(x, y)
    }
    ctx.stroke()

    const lastV = clamp(s.potential, -85, -40)
    ctx.fillStyle = s.excitatory ? '#4ade80' : '#f472b6'
    ctx.beginPath()
    ctx.arc(gx + gw, vToY(lastV), 4, 0, Math.PI * 2)
    ctx.fill()

    const pulse = 0.55 + 0.45 * Math.sin(t * 2.5)
    label(ctx, s.result, w - 20, 28, {
      align: 'right', size: 15, color: s.excited ? '#4ade80' : s.excitatory ? '#fbbf24' : '#f472b6',
    })
    label(ctx, `叠加后去极化 ≈ ${s.amp.toFixed(1)} mV`, w - 20, 48, {
      align: 'right', size: 9, color: 'rgba(148, 163, 184, 0.85)',
    })
    ctx.strokeStyle = `rgba(251, 191, 36, ${0.2 + pulse * 0.3})`
    ctx.lineWidth = 1.5
    ctx.beginPath()
    ctx.roundRect(18, 310, w - 36, 54, 10)
    ctx.stroke()
    label(ctx, `刺激 ${d.freq} Hz · 递质释放 ${d.release}%`, 32, 332, { size: 10 })
    label(ctx, d.freq > 60 ? '高频刺激产生时间叠加，易达到阈电位' : '低频刺激时每次 EPSP 多可逐渐衰减', 32, 350, {
      size: 9, color: 'rgba(148, 163, 184, 0.85)',
    })
  })

  return (
    <DemoShell
      wrapRef={wrapRef}
      canvasRef={canvasRef}
      controls={
        <>
          <Range label="刺激频率" value={freq} unit=" Hz" min={1} max={100} step={1} onChange={setFreq} />
          <Range label="递质释放量" value={release} unit="%" min={0} max={100} step={5} onChange={setRelease} />
          <Choice
            label="递质性质"
            value={kind}
            onChange={setKind}
            options={[
              { value: 'excitatory', label: '兴奋性' },
              { value: 'inhibitory', label: '抑制性' },
            ]}
          />
        </>
      }
      readouts={[
        { label: '刺激频率', value: `${freq} Hz` },
        { label: '递质释放', value: `${release}%` },
        { label: '突触后电位', value: `${st.potential.toFixed(1)} mV` },
        { label: '阈电位', value: '-55 mV' },
        { label: '传导结果', value: st.result, color: st.excited ? '#4ade80' : undefined },
      ]}
      note="兴奋性递质使突触后膜去极化，产生 EPSP；抑制性递质使后膜超极化。单个 EPSP 往往不足以达到阈电位，但高频刺激时多个 EPSP 可以时间叠加。递质只能由突触前膜释放，所以兴奋在突触处单向传递。"
    />
  )
}

/* 8. 甲状腺调节 */
function thyroidStats(iodine, tsh) {
  const capacity = clamp(iodine / 150, 0, 1.35)
  const th = clamp(capacity * (0.3 + tsh / 3) * 100, 0, 220)
  const metabolism = 100 + (th - 100) * 0.38
  const trh = clamp(140 - th * 0.9, 10, 150)
  const goiter = clamp((tsh / 7) * (1.5 - iodine / 180), 0, 1.4)
  const status = th < 60 ? '功能减退' : th > 150 ? '功能亢进' : '功能正常'
  const statusColor = th < 60 ? '#60a5fa' : th > 150 ? '#f87171' : '#4ade80'
  return { th, metabolism, trh, goiter, status, statusColor }
}

export function ThyroidDemo() {
  const [iodine, setIodine] = useState(150)
  const [tsh, setTsh] = useState(2)
  const data = useRef({ iodine, tsh })
  useEffect(() => {
    data.current = { iodine, tsh }
  }, [iodine, tsh])

  const st = thyroidStats(iodine, tsh)

  const { wrapRef, canvasRef } = useCanvas(440, ({ ctx, w, h, t }) => {
    background(ctx, w, h)
    const d = data.current
    const s = thyroidStats(d.iodine, d.tsh)
    const ax = Math.min(w * 0.3, 100)
    const pulse = 0.55 + 0.45 * Math.sin(t * 2.3)

    // 下丘脑
    ctx.fillStyle = 'rgba(129, 140, 248, 0.22)'
    ctx.strokeStyle = 'rgba(165, 180, 252, 0.85)'
    ctx.lineWidth = 2
    ctx.beginPath()
    ctx.ellipse(ax, 78, 42, 26, 0, 0, Math.PI * 2)
    ctx.fill()
    ctx.stroke()
    ctx.strokeStyle = 'rgba(196, 181, 253, 0.7)'
    ctx.lineWidth = 1.5
    for (let i = 0; i < 4; i++) {
      ctx.beginPath()
      ctx.arc(ax - 24 + i * 15, 78, 7, 0.2, Math.PI - 0.2)
      ctx.stroke()
    }
    label(ctx, '下丘脑', ax, 44, { align: 'center', size: 10, color: '#c4b5fd' })
    label(ctx, 'TRH', ax + 52, 82, { size: 9, color: '#c4b5fd' })

    // 垂体
    ctx.fillStyle = 'rgba(56, 189, 248, 0.2)'
    ctx.strokeStyle = 'rgba(125, 211, 252, 0.85)'
    ctx.beginPath()
    ctx.ellipse(ax, 158, 30, 18, 0, 0, Math.PI * 2)
    ctx.fill()
    ctx.stroke()
    label(ctx, '垂体', ax, 132, { align: 'center', size: 10, color: '#7dd3fc' })
    label(ctx, 'TSH', ax + 42, 162, { size: 9, color: '#7dd3fc' })

    // 甲状腺
    const size = 1 + s.goiter * 0.55
    const thColor = s.th > 150 ? 'rgba(248, 113, 113, 0.8)' : s.th < 60 ? 'rgba(96, 165, 250, 0.8)' : 'rgba(74, 222, 128, 0.8)'
    ctx.fillStyle = s.th > 150 ? 'rgba(248, 113, 113, 0.28)' : s.th < 60 ? 'rgba(96, 165, 250, 0.22)' : 'rgba(74, 222, 128, 0.2)'
    ctx.strokeStyle = thColor
    ctx.lineWidth = 2
    ctx.beginPath()
    ctx.ellipse(ax - 13 * size, 258, 16 * size, 24 * size, -0.25, 0, Math.PI * 2)
    ctx.ellipse(ax + 13 * size, 258, 16 * size, 24 * size, 0.25, 0, Math.PI * 2)
    ctx.fill()
    ctx.stroke()
    ctx.fillStyle = thColor
    ctx.fillRect(ax - 8 * size, 252, 16 * size, 12)
    label(ctx, '甲状腺', ax, 300, { align: 'center', size: 10, color: thColor })
    if (s.goiter > 0.5) {
      label(ctx, '代偿性肿大', ax, 316, { align: 'center', size: 8, color: '#fbbf24' })
    }

    // 分级调节箭头
    arrow(ctx, ax, 104, ax, 136, 'rgba(196, 181, 253, 0.8)', 2)
    arrow(ctx, ax, 178, ax, 228, 'rgba(125, 211, 252, 0.8)', 2)
    label(ctx, 'TRH', ax - 10, 122, { align: 'right', size: 8, color: '#c4b5fd' })
    label(ctx, 'TSH', ax - 10, 206, { align: 'right', size: 8, color: '#7dd3fc' })

    // 负反馈
    const fbStrength = clamp((s.th - 80) / 120, 0, 1)
    ctx.setLineDash([5, 5])
    ctx.strokeStyle = `rgba(248, 113, 113, ${0.25 + fbStrength * 0.55})`
    ctx.lineWidth = 1.5 + fbStrength * 2
    ctx.beginPath()
    ctx.moveTo(ax + 34, 258)
    ctx.bezierCurveTo(ax + 88, 220, ax + 88, 110, ax + 40, 78)
    ctx.stroke()
    ctx.setLineDash([])
    arrow(ctx, ax + 52, 104, ax + 38, 82, `rgba(248, 113, 113, ${0.3 + fbStrength * 0.5})`, 1.5)
    label(ctx, '负反馈', ax + 48, 176, { size: 9, color: '#f87171' })
    label(ctx, `强度 ${(fbStrength * 100).toFixed(0)}%`, ax + 48, 192, { size: 8, color: 'rgba(248, 113, 113, 0.8)' })

    // 右侧指标
    const rx = Math.min(w * 0.58, 188)
    const rw = w - rx - 20
    label(ctx, '激素与代谢', rx, 58, { size: 10, color: 'rgba(148, 163, 184, 0.85)' })
    const bars = [
      { name: '甲状腺激素', v: clamp(s.th / 220, 0, 1), text: s.th.toFixed(0), color: thColor },
      { name: '基础代谢率', v: clamp((s.metabolism - 50) / 110, 0, 1), text: `${s.metabolism.toFixed(0)}%`, color: 'rgba(251, 191, 36, 0.85)' },
      { name: 'TRH 反馈', v: clamp(s.trh / 150, 0, 1), text: s.trh.toFixed(0), color: 'rgba(196, 181, 253, 0.85)' },
    ]
    bars.forEach((bar, i) => {
      const y = 82 + i * 54
      label(ctx, bar.name, rx, y - 6, { size: 9, color: 'rgba(226, 232, 240, 0.85)' })
      ctx.fillStyle = 'rgba(15, 23, 42, 0.7)'
      ctx.fillRect(rx, y, rw, 18)
      ctx.fillStyle = bar.color
      ctx.fillRect(rx, y, rw * bar.v, 18)
      label(ctx, bar.text, rx + rw, y - 6, { align: 'right', size: 9, color: 'rgba(148, 163, 184, 0.9)' })
    })

    // 状态框
    ctx.fillStyle = 'rgba(15, 23, 42, 0.65)'
    ctx.strokeStyle = s.statusColor
    ctx.lineWidth = 1.5
    ctx.beginPath()
    ctx.roundRect(rx, 250, rw, 66, 10)
    ctx.fill()
    ctx.stroke()
    label(ctx, `状态：${s.status}`, rx + 12, 274, { size: 11, color: s.statusColor, weight: 700 })
    label(ctx, d.iodine < 60 && d.tsh > 4 ? '缺碘 + 高TSH' : d.iodine > 180 && d.tsh > 5 ? '碘过量 + 高TSH' : '分级调节与负反馈', rx + 12, 296, {
      size: 8, color: 'rgba(226, 232, 240, 0.8)',
    })

    label(ctx, `碘摄入 ${d.iodine} μg/天 · TSH ${d.tsh.toFixed(1)} mU/L`, 18, 28, { size: 11 })
    label(ctx, s.th > 150 ? '甲状腺激素偏高，代谢加快' : s.th < 60 ? '甲状腺激素偏低，代谢减慢' : '甲状腺激素处于适宜范围', w - 18, 28, {
      align: 'right', size: 9, color: s.statusColor,
    })

    // 右下角代谢示意
    const hx = w - 54
    const hy = 360
    ctx.strokeStyle = `rgba(251, 191, 36, ${0.3 + pulse * 0.3})`
    ctx.lineWidth = 1.5
    for (let i = 0; i < 3; i++) {
      ctx.beginPath()
      ctx.arc(hx, hy, 12 + i * 8, -0.8, 0.8)
      ctx.stroke()
    }
    label(ctx, '产热', hx, hy + 40, { align: 'center', size: 8, color: '#fbbf24' })
    label(ctx, 'TSH 促进甲状腺激素合成与腺体增生；T₃/T₄ 过高时负反馈抑制 TRH 与 TSH', w / 2, h - 14, {
      align: 'center', size: 8, color: 'rgba(148, 163, 184, 0.7)',
    })
  })

  return (
    <DemoShell
      wrapRef={wrapRef}
      canvasRef={canvasRef}
      controls={
        <>
          <Range label="碘摄入" value={iodine} unit=" μg/天" min={0} max={220} step={10} onChange={setIodine} />
          <Range label="TSH 水平" value={tsh} display={`${tsh.toFixed(1)} mU/L`} min={0.1} max={10} step={0.1} onChange={setTsh} />
        </>
      }
      readouts={[
        { label: '甲状腺激素', value: `${st.th.toFixed(0)}（正常 60–150）` },
        { label: '基础代谢率', value: `${st.metabolism.toFixed(0)}%` },
        { label: 'TRH 反馈', value: st.trh.toFixed(0) },
        { label: '甲状腺状态', value: st.status, color: st.statusColor },
        { label: '甲状腺体积', value: `${(1 + st.goiter * 0.55).toFixed(1)} 倍` },
      ]}
      note="碘是合成甲状腺激素的原料，TSH 促进激素合成和甲状腺增生。激素过高时通过负反馈抑制下丘脑和垂体，减少 TRH、TSH。长期缺碘会因 TSH 代偿性升高而甲状腺肿大；补碘应适量，不要自行长期服用含碘制剂。"
    />
  )
}

/* 9. 植物运输 */
export function TransportDemo() {
  const [transpiration, setTranspiration] = useState(55)
  const [light, setLight] = useState(65)
  const data = useRef({ transpiration, light })
  useEffect(() => {
    data.current = { transpiration, light }
  }, [transpiration, light])

  const waterFlow = clamp(transpiration * 0.8 + light * 0.25, 0, 120)
  const organicFlow = clamp(light * 0.9 + 8, 0, 110)

  const { wrapRef, canvasRef } = useCanvas(440, ({ ctx, w, h, t }) => {
    background(ctx, w, h)
    const d = data.current
    const water = clamp(d.transpiration * 0.8 + d.light * 0.25, 0, 120)
    const organic = clamp(d.light * 0.9 + 8, 0, 110)
    const cx = w / 2
    const soilY = h - 72
    const stemTop = 108
    const stemBottom = soilY - 8
    const xylemX = cx - 7
    const phloemX = cx + 7

    // 光照
    const lightAlpha = 0.15 + (d.light / 100) * 0.5
    for (let i = 0; i < 5; i++) {
      const x = 24 + i * 19
      ctx.strokeStyle = `rgba(251, 191, 36, ${lightAlpha})`
      ctx.lineWidth = 2
      ctx.beginPath()
      ctx.moveTo(x, 40)
      ctx.lineTo(x + 24, 108)
      ctx.stroke()
    }
    label(ctx, `光照 ${d.light}%`, 24, 30, { size: 10, color: '#fbbf24' })

    // 土壤
    ctx.fillStyle = 'rgba(120, 83, 47, 0.55)'
    ctx.fillRect(48, soilY, w - 96, h - soilY - 20)
    ctx.strokeStyle = 'rgba(180, 133, 83, 0.7)'
    ctx.lineWidth = 2
    ctx.beginPath()
    ctx.moveTo(48, soilY)
    ctx.lineTo(w - 48, soilY)
    ctx.stroke()
    label(ctx, '土壤', 54, soilY + 22, { size: 9, color: 'rgba(226, 232, 240, 0.65)' })

    // 茎
    ctx.strokeStyle = 'rgba(74, 222, 128, 0.8)'
    ctx.lineWidth = 20
    ctx.lineCap = 'round'
    ctx.beginPath()
    ctx.moveTo(cx, stemBottom)
    ctx.lineTo(cx, stemTop)
    ctx.stroke()
    ctx.lineCap = 'butt'

    // 导管与筛管
    ctx.strokeStyle = 'rgba(56, 189, 248, 0.4)'
    ctx.lineWidth = 6
    ctx.beginPath()
    ctx.moveTo(xylemX, stemBottom)
    ctx.lineTo(xylemX, stemTop)
    ctx.stroke()
    ctx.strokeStyle = 'rgba(251, 146, 60, 0.4)'
    ctx.beginPath()
    ctx.moveTo(phloemX, stemBottom)
    ctx.lineTo(phloemX, stemTop)
    ctx.stroke()

    // 水与无机盐向上
    const upCount = 8
    for (let i = 0; i < upCount; i++) {
      const y = stemBottom - ((t * 38 * (0.3 + water / 100) + i * 34) % (stemBottom - stemTop - 16))
      ctx.fillStyle = 'rgba(125, 211, 252, 0.9)'
      ctx.beginPath()
      ctx.arc(xylemX + Math.sin(y * 0.1) * 1.5, y, 3, 0, Math.PI * 2)
      ctx.fill()
    }

    // 有机物向下
    const downCount = 8
    for (let i = 0; i < downCount; i++) {
      const y = stemTop + ((t * 34 * (0.25 + organic / 100) + i * 34) % (stemBottom - stemTop - 16))
      ctx.fillStyle = 'rgba(251, 146, 60, 0.9)'
      ctx.beginPath()
      ctx.arc(phloemX + Math.sin(y * 0.12) * 1.5, y, 3, 0, Math.PI * 2)
      ctx.fill()
    }

    // 叶片
    const leaves = [
      { x: cx - 46, y: 148, r: -0.5 },
      { x: cx + 46, y: 196, r: 0.5 },
      { x: cx - 42, y: 246, r: -0.35 },
    ]
    for (const leaf of leaves) {
      ctx.save()
      ctx.translate(leaf.x, leaf.y)
      ctx.rotate(leaf.r)
      ctx.fillStyle = 'rgba(34, 197, 94, 0.7)'
      ctx.strokeStyle = 'rgba(134, 239, 172, 0.85)'
      ctx.lineWidth = 2
      ctx.beginPath()
      ctx.ellipse(0, 0, 38, 14, 0, 0, Math.PI * 2)
      ctx.fill()
      ctx.stroke()
      ctx.strokeStyle = 'rgba(187, 247, 208, 0.55)'
      ctx.lineWidth = 1
      ctx.beginPath()
      ctx.moveTo(-30, 0)
      ctx.lineTo(30, 0)
      ctx.stroke()
      ctx.restore()
    }

    // 蒸腾水汽
    const vapor = Math.round(3 + (d.transpiration / 100) * 14)
    for (let i = 0; i < vapor; i++) {
      const base = leaves[i % leaves.length]
      const ang = -1.1 + (i % 3) * 0.55
      const dist = 16 + ((t * 30 + i * 23) % 58)
      ctx.fillStyle = `rgba(186, 230, 253, ${clamp(0.4 - dist / 190, 0.08, 0.4)})`
      ctx.beginPath()
      ctx.arc(base.x + Math.cos(ang) * dist, base.y + Math.sin(ang) * dist, 3, 0, Math.PI * 2)
      ctx.fill()
    }

    // 根
    ctx.strokeStyle = 'rgba(180, 133, 83, 0.85)'
    ctx.lineWidth = 3
    ctx.beginPath()
    ctx.moveTo(cx, stemBottom)
    ctx.lineTo(cx, soilY + 38)
    ctx.stroke()
    for (let i = 0; i < 5; i++) {
      const dir = i % 2 === 0 ? -1 : 1
      ctx.lineWidth = 2
      ctx.beginPath()
      ctx.moveTo(cx, soilY + 14 + i * 6)
      ctx.quadraticCurveTo(cx + dir * 24, soilY + 30 + i * 5, cx + dir * (38 + i * 5), soilY + 52 + i * 3)
      ctx.stroke()
    }
    label(ctx, '根吸水', cx + 46, soilY + 58, { size: 8, color: '#7dd3fc' })

    // 方向箭头与标签
    arrow(ctx, xylemX - 18, stemBottom - 20, xylemX - 18, stemTop + 20, 'rgba(125, 211, 252, 0.9)', 2)
    arrow(ctx, phloemX + 18, stemTop + 20, phloemX + 18, stemBottom - 20, 'rgba(251, 146, 60, 0.9)', 2)
    label(ctx, '导管', xylemX - 30, stemTop + 48, { align: 'right', size: 9, color: '#7dd3fc' })
    label(ctx, '水和无机盐 ↑', xylemX - 30, stemTop + 62, { align: 'right', size: 8, color: 'rgba(125, 211, 252, 0.8)' })
    label(ctx, '筛管', phloemX + 30, stemTop + 48, { size: 9, color: '#fb923c' })
    label(ctx, '有机物 ↓', phloemX + 30, stemTop + 62, { size: 8, color: 'rgba(251, 146, 60, 0.8)' })

    label(ctx, `蒸腾强度 ${d.transpiration}% · 水分上升 ${water.toFixed(0)}%`, 18, 50, {
      size: 9, color: 'rgba(148, 163, 184, 0.85)',
    })
    label(ctx, `有机物运输 ${organic.toFixed(0)}%`, w - 18, 30, {
      align: 'right', size: 10, color: '#fb923c',
    })
    label(ctx, '蒸腾拉力是水分上升的主要动力；筛管运输方向由源到库，并不总是向下', w / 2, h - 12, {
      align: 'center', size: 8, color: 'rgba(148, 163, 184, 0.68)',
    })
  })

  return (
    <DemoShell
      wrapRef={wrapRef}
      canvasRef={canvasRef}
      controls={
        <>
          <Range label="蒸腾强度" value={transpiration} unit="%" min={0} max={100} step={5} onChange={setTranspiration} />
          <Range label="光照强度" value={light} unit="%" min={0} max={100} step={5} onChange={setLight} />
        </>
      }
      readouts={[
        { label: '水分上升速率', value: `${waterFlow.toFixed(0)}%` },
        { label: '无机盐运输', value: waterFlow > 55 ? '较快' : waterFlow > 20 ? '一般' : '较慢' },
        { label: '有机物运输', value: `${organicFlow.toFixed(0)}%` },
        { label: '蒸腾拉力', value: transpiration > 65 ? '强' : transpiration > 30 ? '中' : '弱' },
        { label: '运输方向', value: '水向上 · 有机物向下' },
      ]}
      note="导管位于木质部，由死细胞构成，把根吸收的水和无机盐向上运输到叶；筛管位于韧皮部，由活细胞构成，把叶制造的有机物运往根、茎、果实等库器官。光照增强会促进光合作用和蒸腾，从而加快两种运输。"
    />
  )
}

/* 10. 种子萌发 */
function germinationScore(water, temp, oxygen) {
  const wS = Math.exp(-(((water - 60) / 28) ** 2))
  const tS = Math.exp(-(((temp - 25) / 7.5) ** 2))
  const oS = clamp(oxygen / 55, 0, 1)
  const score = clamp(wS * tS * oS * 100, 0, 100)
  let limit = '条件适宜'
  let limitColor = '#4ade80'
  if (score < 12) {
    const vals = [{ name: '水分', v: wS }, { name: '温度', v: tS }, { name: '氧气', v: oS }]
    vals.sort((a, b) => a.v - b.v)
    limit = `${vals[0].name}不足`
    limitColor = '#f87171'
  } else if (score < 55) {
    const vals = [{ name: '水分', v: wS }, { name: '温度', v: tS }, { name: '氧气', v: oS }]
    vals.sort((a, b) => a.v - b.v)
    limit = `${vals[0].name}偏弱`
    limitColor = '#fbbf24'
  }
  return { score, limit, limitColor }
}

export function GerminationDemo() {
  const [water, setWater] = useState(60)
  const [temp, setTemp] = useState(25)
  const [oxygen, setOxygen] = useState(70)
  const data = useRef({ water, temp, oxygen })
  const anim = useRef({ g: 0 })
  useEffect(() => {
    data.current = { water, temp, oxygen }
    anim.current = { g: 0 }
  }, [water, temp, oxygen])

  const st = germinationScore(water, temp, oxygen)
  useTicker(true, 300)

  const { wrapRef, canvasRef } = useCanvas(440, ({ ctx, w, h, t, dt }) => {
    background(ctx, w, h)
    const d = data.current
    const s = germinationScore(d.water, d.temp, d.oxygen)
    const a = anim.current
    if (s.score > 15) {
      a.g = clamp(a.g + dt * (0.05 + (s.score / 100) * 0.22), 0, 1)
    }
    const g = a.g
    const cx = w / 2
    const soilY = 282

    // 光照提示（萌发通常不需要）
    ctx.strokeStyle = 'rgba(251, 191, 36, 0.16)'
    ctx.lineWidth = 2
    for (let i = 0; i < 4; i++) {
      ctx.beginPath()
      ctx.moveTo(w - 70 + i * 12, 40)
      ctx.lineTo(w - 30 + i * 12, 92)
      ctx.stroke()
    }
    label(ctx, '光照不是多数种子萌发的必需条件', w - 18, 30, {
      align: 'right', size: 8, color: 'rgba(251, 191, 36, 0.65)',
    })

    // 土壤
    const grd = ctx.createLinearGradient(0, soilY, 0, h)
    grd.addColorStop(0, 'rgba(120, 83, 47, 0.55)')
    grd.addColorStop(1, 'rgba(68, 47, 27, 0.8)')
    ctx.fillStyle = grd
    ctx.fillRect(36, soilY, w - 72, h - soilY - 16)
    ctx.strokeStyle = 'rgba(180, 133, 83, 0.7)'
    ctx.lineWidth = 2
    ctx.beginPath()
    ctx.moveTo(36, soilY)
    ctx.lineTo(w - 36, soilY)
    ctx.stroke()

    // 水分与氧气
    const waterDots = Math.round(d.water / 10)
    for (let i = 0; i < waterDots; i++) {
      const x = 52 + ((i * 53) % Math.max(40, w - 104))
      const y = soilY + 18 + ((i * 37) % 82)
      ctx.fillStyle = 'rgba(56, 189, 248, 0.4)'
      ctx.beginPath()
      ctx.arc(x + Math.sin(t + i) * 1.5, y, 2.2, 0, Math.PI * 2)
      ctx.fill()
    }
    const airDots = Math.round(d.oxygen / 12)
    for (let i = 0; i < airDots; i++) {
      const x = 58 + ((i * 61) % Math.max(40, w - 116))
      const y = soilY + 24 + ((i * 29) % 92)
      ctx.strokeStyle = 'rgba(226, 232, 240, 0.3)'
      ctx.lineWidth = 1
      ctx.beginPath()
      ctx.arc(x, y, 3 + (i % 3), 0, Math.PI * 2)
      ctx.stroke()
    }

    // 种子
    const seedY = soilY - 4
    ctx.fillStyle = 'rgba(180, 83, 9, 0.85)'
    ctx.strokeStyle = 'rgba(253, 186, 116, 0.9)'
    ctx.lineWidth = 2
    ctx.beginPath()
    ctx.ellipse(cx, seedY, 22, 14, -0.12, 0, Math.PI * 2)
    ctx.fill()
    ctx.stroke()
    label(ctx, '种子', cx, seedY + 3, { align: 'center', size: 8, color: '#ffedd5' })

    // 胚根向下
    if (g > 0.02) {
      const rootLen = 70 * g
      ctx.strokeStyle = 'rgba(253, 224, 171, 0.9)'
      ctx.lineWidth = 3
      ctx.beginPath()
      ctx.moveTo(cx, seedY + 8)
      ctx.quadraticCurveTo(cx - 8, seedY + rootLen * 0.5, cx + 2, seedY + rootLen)
      ctx.stroke()
      for (let i = 1; i <= 4; i++) {
        const yy = seedY + (rootLen * i) / 5
        const dir = i % 2 === 0 ? 1 : -1
        ctx.lineWidth = 1.5
        ctx.beginPath()
        ctx.moveTo(cx, yy)
        ctx.lineTo(cx + dir * (8 + i * 2), yy + 7)
        ctx.stroke()
      }
      // 根毛
      for (let i = 0; i < 6; i++) {
        const yy = seedY + 14 + i * (rootLen / 7)
        ctx.strokeStyle = 'rgba(253, 224, 171, 0.5)'
        ctx.lineWidth = 1
        ctx.beginPath()
        ctx.moveTo(cx + 2, yy)
        ctx.lineTo(cx + 2 + (i % 2 === 0 ? 8 : -8), yy + 4)
        ctx.stroke()
      }
      label(ctx, '胚根', cx + 26, seedY + rootLen * 0.7, { size: 8, color: '#fde68a' })
    }

    // 胚芽向上
    if (g > 0.08) {
      const shootLen = 104 * g
      const topY = seedY - shootLen
      ctx.strokeStyle = 'rgba(74, 222, 128, 0.9)'
      ctx.lineWidth = 4
      ctx.beginPath()
      ctx.moveTo(cx, seedY - 8)
      ctx.quadraticCurveTo(cx + Math.sin(t * 1.2) * 3, seedY - shootLen * 0.55, cx, topY)
      ctx.stroke()
      const leafSize = clamp(g, 0.2, 1)
      ctx.fillStyle = 'rgba(34, 197, 94, 0.8)'
      ctx.strokeStyle = 'rgba(134, 239, 172, 0.9)'
      ctx.lineWidth = 1.5
      ctx.beginPath()
      ctx.ellipse(cx - 13 * leafSize, topY + 12, 14 * leafSize, 6 * leafSize, -0.5, 0, Math.PI * 2)
      ctx.fill()
      ctx.stroke()
      ctx.beginPath()
      ctx.ellipse(cx + 13 * leafSize, topY + 22, 14 * leafSize, 6 * leafSize, 0.5, 0, Math.PI * 2)
      ctx.fill()
      ctx.stroke()
      label(ctx, '胚芽', cx - 30, topY + 4, { size: 8, color: '#86efac' })
    }

    // 条件标签
    const chip = (x, y, text, value, color) => {
      ctx.fillStyle = 'rgba(15, 23, 42, 0.7)'
      ctx.strokeStyle = color
      ctx.lineWidth = 1
      ctx.beginPath()
      ctx.roundRect(x, y, 70, 38, 8)
      ctx.fill()
      ctx.stroke()
      label(ctx, text, x + 8, y + 15, { size: 8, color: 'rgba(148, 163, 184, 0.9)' })
      label(ctx, value, x + 8, y + 30, { size: 10, color, weight: 700 })
    }
    chip(20, 56, '水分', `${d.water}%`, d.water >= 35 && d.water <= 85 ? '#7dd3fc' : '#f87171')
    chip(98, 56, '温度', `${d.temp} ℃`, d.temp >= 15 && d.temp <= 33 ? '#fbbf24' : '#f87171')
    chip(176, 56, '氧气', `${d.oxygen}%`, d.oxygen >= 35 ? '#4ade80' : '#f87171')

    // 状态
    label(ctx, `发芽率 ${s.score.toFixed(0)}%`, 18, 28, { size: 13 })
    label(ctx, s.limit, w - 18, 30, { align: 'right', size: 10, color: s.limitColor })
    label(ctx, `萌发进度 ${(g * 100).toFixed(0)}%`, 18, 118, {
      size: 9, color: 'rgba(148, 163, 184, 0.85)',
    })

    // 幼苗高度标尺
    const heightCm = (g * 8 + (g > 0 ? 1 : 0)).toFixed(1)
    ctx.strokeStyle = 'rgba(148, 163, 184, 0.3)'
    ctx.lineWidth = 1
    ctx.beginPath()
    ctx.moveTo(w - 50, soilY)
    ctx.lineTo(w - 50, 150)
    ctx.stroke()
    for (let i = 0; i <= 4; i++) {
      const y = soilY - i * 33
      ctx.beginPath()
      ctx.moveTo(w - 55, y)
      ctx.lineTo(w - 45, y)
      ctx.stroke()
    }
    label(ctx, `${heightCm} cm`, w - 58, 142, { align: 'right', size: 8, color: 'rgba(148, 163, 184, 0.8)' })

    label(ctx, '种子萌发需要一定的水分、适宜的温度和充足的空气', w / 2, h - 12, {
      align: 'center', size: 8, color: 'rgba(148, 163, 184, 0.68)',
    })
  })

  return (
    <DemoShell
      wrapRef={wrapRef}
      canvasRef={canvasRef}
      controls={
        <>
          <Range label="水分" value={water} unit="%" min={0} max={100} step={5} onChange={setWater} />
          <Range label="温度" value={temp} unit=" ℃" min={0} max={40} step={1} onChange={setTemp} />
          <Range label="氧气" value={oxygen} unit="%" min={0} max={100} step={5} onChange={setOxygen} />
        </>
      }
      readouts={[
        { label: '发芽率', value: `${st.score.toFixed(0)}%` },
        { label: '萌发进度', value: `${Math.round(anim.current.g * 100)}%` },
        { label: '幼苗高度', value: `${(anim.current.g * 8 + (anim.current.g > 0 ? 1 : 0)).toFixed(1)} cm` },
        { label: '限制因素', value: st.limit, color: st.limitColor },
        { label: '萌发状态', value: st.score >= 75 ? '适宜萌发' : st.score >= 35 ? '缓慢萌发' : '难以萌发' },
      ]}
      note="种子萌发需要一定的水分使种皮变软、酶活化，适宜温度保证酶促反应，充足氧气用于有氧呼吸供能。水分过多会排挤土壤中的空气，温度过高或过低都会降低发芽率；多数种子萌发并不需要光照。"
    />
  )
}

