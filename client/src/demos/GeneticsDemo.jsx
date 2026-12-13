import { useMemo, useState } from 'react'

const GENOTYPES = ['YY', 'Yy', 'yy']

function gametes(genotype) {
  return genotype.split('')
}

function combine(a, b) {
  return a === 'Y' && b === 'Y' ? 'YY' : a === 'y' && b === 'y' ? 'yy' : 'Yy'
}

function isRound(genotype) {
  return genotype.includes('Y')
}

function ParentPicker({ label, value, onChange }) {
  return (
    <div className="parent-picker">
      <span className="parent-label">{label}</span>
      <div className="segmented">
        {GENOTYPES.map((g) => (
          <button key={g} className={value === g ? 'active' : ''} onClick={() => onChange(g)}>
            {g}
          </button>
        ))}
      </div>
      <span className={`pea ${isRound(value) ? 'round' : 'wrinkled'}`} title={isRound(value) ? '圆粒' : '皱粒'} />
    </div>
  )
}

export default function GeneticsDemo() {
  const [parentA, setParentA] = useState('Yy')
  const [parentB, setParentB] = useState('Yy')
  const [counts, setCounts] = useState({ YY: 0, Yy: 0, yy: 0 })

  const empty = () => setCounts({ YY: 0, Yy: 0, yy: 0 })

  const changeParent = (setter, value) => {
    setter(value)
    empty()
  }

  const punnett = useMemo(() => {
    const ga = gametes(parentA)
    const gb = gametes(parentB)
    return ga.map((a) => gb.map((b) => combine(a, b)))
  }, [parentA, parentB])

  const theory = useMemo(() => {
    const ga = gametes(parentA)
    const gb = gametes(parentB)
    const map = { YY: 0, Yy: 0, yy: 0 }
    ga.forEach((a) => gb.forEach((b) => { map[combine(a, b)] += 1 }))
    const total = ga.length * gb.length
    return { YY: map.YY / total, Yy: map.Yy / total, yy: map.yy / total }
  }, [parentA, parentB])

  const total = counts.YY + counts.Yy + counts.yy
  const round = counts.YY + counts.Yy
  const wrinkled = counts.yy

  const crossOnce = () => {
    const a = gametes(parentA)[Math.random() < 0.5 ? 0 : 1]
    const b = gametes(parentB)[Math.random() < 0.5 ? 0 : 1]
    const child = combine(a, b)
    setCounts((c) => ({ ...c, [child]: c[child] + 1 }))
  }

  const crossMany = () => {
    setCounts((c) => {
      const next = { ...c }
      for (let i = 0; i < 100; i++) {
        const a = gametes(parentA)[Math.random() < 0.5 ? 0 : 1]
        const b = gametes(parentB)[Math.random() < 0.5 ? 0 : 1]
        next[combine(a, b)] += 1
      }
      return next
    })
  }

  const theoryRound = theory.YY + theory.Yy
  const theoryWrinkled = theory.yy

  const ratioText = (r, w) => {
    if (w === 0) return r > 0 ? '全部圆粒' : '—'
    if (r === 0) return '全部皱粒'
    return `圆 : 皱 ≈ ${(r / w).toFixed(2)} : 1`
  }

  return (
    <div className="demo-stage">
      <div className="genetics-parents">
        <ParentPicker label="父本" value={parentA} onChange={(v) => changeParent(setParentA, v)} />
        <span className="cross-sign">×</span>
        <ParentPicker label="母本" value={parentB} onChange={(v) => changeParent(setParentB, v)} />
      </div>

      <div className="genetics-main">
        <div className="punnett-card">
          <h4>配子棋盘</h4>
          <table className="punnett">
            <thead>
              <tr>
                <th />
                {gametes(parentB).map((g, j) => (
                  <th key={j}>{g}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {punnett.map((row, i) => (
                <tr key={i}>
                  <th>{gametes(parentA)[i]}</th>
                  {row.map((child, j) => (
                    <td key={j} className={isRound(child) ? 'round-cell' : 'wrinkled-cell'}>
                      {child}
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
          <p className="punnett-note">
            理论：{theoryRound > 0 ? `${(theoryRound * 100).toFixed(0)}% 圆粒` : ''}
            {theoryRound > 0 && theoryWrinkled > 0 ? ' · ' : ''}
            {theoryWrinkled > 0 ? `${(theoryWrinkled * 100).toFixed(0)}% 皱粒` : ''}
          </p>
        </div>

        <div className="genetics-stats">
          <div className="stat-row">
            <span>后代总数</span>
            <strong>{total}</strong>
          </div>
          <div className="stat-row">
            <span>圆粒 Y_</span>
            <strong>{round}</strong>
          </div>
          <div className="stat-row">
            <span>皱粒 yy</span>
            <strong>{wrinkled}</strong>
          </div>
          <div className="stat-row">
            <span>实际比例</span>
            <strong>{ratioText(round, wrinkled)}</strong>
          </div>
          <div className="stat-row">
            <span>基因型</span>
            <strong>
              {counts.YY} : {counts.Yy} : {counts.yy}
            </strong>
          </div>
        </div>
      </div>

      <div className="genetics-actions">
        <button className="btn primary small" onClick={crossOnce}>
          杂交一次
        </button>
        <button className="btn primary small" onClick={crossMany}>
          杂交 100 次
        </button>
        <button className="btn ghost small" onClick={empty}>
          清空数据
        </button>
      </div>

      <div className="genetics-dist">
        <div className="dist-row">
          <span className="pea round" />
          <span className="dist-label">圆粒</span>
          <div className="dist-bar">
            <div className="dist-fill round-fill" style={{ width: total ? `${(round / total) * 100}%` : '0%' }} />
          </div>
          <strong>{total ? `${((round / total) * 100).toFixed(1)}%` : '—'}</strong>
        </div>
        <div className="dist-row">
          <span className="pea wrinkled" />
          <span className="dist-label">皱粒</span>
          <div className="dist-bar">
            <div className="dist-fill wrinkled-fill" style={{ width: total ? `${(wrinkled / total) * 100}%` : '0%' }} />
          </div>
          <strong>{total ? `${((wrinkled / total) * 100).toFixed(1)}%` : '—'}</strong>
        </div>
      </div>

      <p className="demo-footnote">
        多杂交几轮，看看实际比例如何逐渐逼近理论值。样本越小，偏离 3:1 越明显——这正是孟德尔要统计大量后代的原因。
      </p>
    </div>
  )
}
