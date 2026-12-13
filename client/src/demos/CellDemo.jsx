import { useState } from 'react'

const PARTS = {
  wall: {
    name: '细胞壁',
    color: '#86efac',
    plantOnly: true,
    desc: '植物细胞特有，主要成分是纤维素和果胶。它起支持和保护作用，让植物细胞具有一定的形状，也让植物能“站”起来。',
  },
  membrane: {
    name: '细胞膜',
    color: '#38bdf8',
    desc: '细胞与外界环境的边界，具有选择透过性：有用的物质可以进入，废物可以排出，有害物质被挡在外面。它还参与细胞间的信息交流。',
  },
  nucleus: {
    name: '细胞核',
    color: '#818cf8',
    desc: '储存遗传信息（DNA），是细胞代谢和遗传的控制中心。就像工厂的“总指挥部”，决定细胞做什么、怎么分裂。',
  },
  nucleolus: {
    name: '核仁',
    color: '#c7d2fe',
    desc: '细胞核内折光性较强的致密结构，与核糖体的形成有关。细胞分裂时核仁会暂时消失。',
  },
  mitochondria: {
    name: '线粒体',
    color: '#fb923c',
    desc: '有氧呼吸的主要场所，把有机物中的化学能释放出来，转化成细胞可以直接利用的能量，因此被称为细胞的“动力车间”。',
  },
  er: {
    name: '内质网',
    color: '#f472b6',
    desc: '由膜连接成的网状结构，像工厂里的“传送带”，参与蛋白质和脂质的合成与运输。',
  },
  golgi: {
    name: '高尔基体',
    color: '#facc15',
    desc: '对来自内质网的蛋白质进行加工、分类和包装，再运送到细胞的不同部位，相当于“包装车间”。',
  },
  ribosome: {
    name: '核糖体',
    color: '#e2e8f0',
    desc: '蛋白质合成的场所，被称为“生产蛋白质的机器”。有的附着在内质网上，有的游离在细胞质中。',
  },
  vacuole: {
    name: '液泡',
    color: '#22d3ee',
    plantOnly: true,
    desc: '植物细胞中较大，内含细胞液，储存水分、糖类、色素等。它维持细胞的形态和渗透压，花瓣的颜色很多就来自液泡中的色素。',
  },
  chloroplast: {
    name: '叶绿体',
    color: '#4ade80',
    plantOnly: true,
    desc: '植物细胞特有，是光合作用的场所。它把光能转化为化学能，储存在有机物中，是几乎所有生物能量的源头。',
  },
}

function Mitochondrion({ x, y, rot, selected, onSelect }) {
  return (
    <g
      transform={`translate(${x} ${y}) rotate(${rot})`}
      className={`organelle${selected === 'mitochondria' ? ' active' : ''}`}
      onClick={() => onSelect('mitochondria')}
    >
      <ellipse rx="42" ry="19" fill="rgba(251,146,60,0.12)" stroke="#fb923c" strokeWidth="2.5" />
      <path
        d="M -30 -8 Q -18 6 -6 -7 Q 6 6 18 -7 Q 26 2 30 -3"
        fill="none"
        stroke="#fdba74"
        strokeWidth="1.8"
        opacity="0.9"
      />
      <path
        d="M -30 8 Q -18 -6 -6 7 Q 6 -6 18 7 Q 26 -2 30 3"
        fill="none"
        stroke="#fdba74"
        strokeWidth="1.8"
        opacity="0.6"
      />
    </g>
  )
}

export default function CellDemo() {
  const [plant, setPlant] = useState(true)
  const [selected, setSelected] = useState('nucleus')
  const part = PARTS[selected]
  const cls = (id) => `organelle${selected === id ? ' active' : ''}`

  return (
    <div className="demo-stage">
      <div className="cell-toolbar">
        <div className="segmented">
          <button
            className={plant ? 'active' : ''}
            onClick={() => {
              setPlant(true)
              if (selected === 'chloroplast' || selected === 'vacuole' || selected === 'wall') setSelected('nucleus')
            }}
          >
            植物细胞
          </button>
          <button
            className={!plant ? 'active' : ''}
            onClick={() => {
              setPlant(false)
              setSelected('nucleus')
            }}
          >
            动物细胞
          </button>
        </div>
        <span className="cell-hint">点击任意结构查看功能</span>
      </div>

      <div className="canvas-wrap cell-wrap">
        <svg viewBox="0 0 640 480" className="cell-svg" role="img" aria-label="细胞结构示意图">
          <rect width="640" height="480" fill="#0b1220" />

          {/* 细胞壁（仅植物） */}
          {plant && (
            <ellipse
              className={cls('wall')}
              cx="320"
              cy="240"
              rx="298"
              ry="214"
              fill="none"
              stroke="#86efac"
              strokeWidth="12"
              onClick={() => setSelected('wall')}
            />
          )}

          {/* 细胞膜 / 细胞质 */}
          <ellipse
            className={cls('membrane')}
            cx="320"
            cy="240"
            rx="280"
            ry="197"
            fill="rgba(56,189,248,0.05)"
            stroke="#38bdf8"
            strokeWidth="3"
            onClick={() => setSelected('membrane')}
          />

          {/* 细胞核 */}
          <g className={cls('nucleus')} onClick={() => setSelected('nucleus')}>
            <circle cx="300" cy="224" r="72" fill="rgba(99,102,241,0.18)" stroke="#818cf8" strokeWidth="3" />
            <circle cx="300" cy="224" r="55" fill="rgba(129,140,248,0.08)" stroke="rgba(129,140,248,0.3)" strokeWidth="1" />
            <circle
              className={cls('nucleolus')}
              cx="300"
              cy="224"
              r="20"
              fill="rgba(129,140,248,0.5)"
              stroke="#c7d2fe"
              strokeWidth="2"
              onClick={(e) => {
                e.stopPropagation()
                setSelected('nucleolus')
              }}
            />
          </g>

          {/* 内质网 */}
          <g className={cls('er')} onClick={() => setSelected('er')}>
            <path
              d="M 368 196 C 400 170, 438 178, 448 206 C 458 234, 432 246, 414 232"
              fill="none"
              stroke="#f472b6"
              strokeWidth="3"
              strokeLinecap="round"
            />
            <path
              d="M 372 214 C 404 188, 440 196, 452 222 C 462 246, 438 258, 420 246"
              fill="none"
              stroke="#f472b6"
              strokeWidth="3"
              strokeLinecap="round"
              opacity="0.75"
            />
            <path
              d="M 378 234 C 406 210, 436 218, 448 240"
              fill="none"
              stroke="#f472b6"
              strokeWidth="3"
              strokeLinecap="round"
              opacity="0.5"
            />
          </g>

          {/* 高尔基体 */}
          <g className={cls('golgi')} onClick={() => setSelected('golgi')}>
            <path d="M 432 300 Q 478 306 480 342" fill="none" stroke="#facc15" strokeWidth="4" strokeLinecap="round" />
            <path d="M 444 312 Q 484 318 486 348" fill="none" stroke="#facc15" strokeWidth="4" strokeLinecap="round" opacity="0.8" />
            <path d="M 456 324 Q 490 330 492 354" fill="none" stroke="#facc15" strokeWidth="4" strokeLinecap="round" opacity="0.6" />
            <circle cx="500" cy="360" r="5" fill="#facc15" opacity="0.8" />
            <circle cx="512" cy="352" r="4" fill="#facc15" opacity="0.6" />
          </g>

          {/* 线粒体 */}
          <Mitochondrion x={205} y={352} rot={24} selected={selected} onSelect={setSelected} />
          <Mitochondrion x={468} y={148} rot={-32} selected={selected} onSelect={setSelected} />
          <Mitochondrion x={318} y={392} rot={172} selected={selected} onSelect={setSelected} />

          {/* 核糖体 */}
          <g className={cls('ribosome')} onClick={() => setSelected('ribosome')}>
            {[
              [392, 300], [408, 314], [380, 326], [430, 268], [416, 288], [370, 350],
              [250, 160], [228, 176], [268, 148], [442, 380], [462, 372],
            ].map(([x, y], i) => (
              <circle key={i} cx={x} cy={y} r="3.2" fill="#e2e8f0" opacity="0.85" />
            ))}
          </g>

          {/* 液泡（仅植物） */}
          {plant && (
            <g className={cls('vacuole')} onClick={() => setSelected('vacuole')}>
              <ellipse cx="176" cy="306" rx="76" ry="50" fill="rgba(34,211,238,0.08)" stroke="#22d3ee" strokeWidth="2.5" />
              <text x="176" y="310" textAnchor="middle" fill="rgba(34,211,238,0.5)" fontSize="12" pointerEvents="none">
                H₂O
              </text>
            </g>
          )}

          {/* 叶绿体（仅植物） */}
          {plant && (
            <g className={cls('chloroplast')} onClick={() => setSelected('chloroplast')}>
              {[
                [236, 118, -28],
                [492, 108, 32],
                [150, 196, 62],
              ].map(([x, y, rot], i) => (
                <g key={i} transform={`translate(${x} ${y}) rotate(${rot})`}>
                  <ellipse rx="34" ry="16" fill="rgba(74,222,128,0.1)" stroke="#4ade80" strokeWidth="2.2" />
                  <path d="M -22 0 Q -12 -8 0 0 Q 12 8 22 0" fill="none" stroke="#86efac" strokeWidth="1.6" opacity="0.8" />
                </g>
              ))}
            </g>
          )}

          {/* 标签 */}
          <g fill="rgba(226,232,240,0.55)" fontSize="11.5" pointerEvents="none" fontFamily="'Segoe UI', sans-serif">
            <text x="300" y="316" textAnchor="middle">细胞核</text>
            <text x="470" y="196" textAnchor="middle">内质网</text>
            <text x="468" y="288" textAnchor="middle">高尔基体</text>
            <text x="205" y="330" textAnchor="middle">线粒体</text>
            <text x="320" y="462" textAnchor="middle">细胞膜</text>
            {plant && <text x="176" y="370" textAnchor="middle">液泡</text>}
            {plant && <text x="150" y="228" textAnchor="middle">叶绿体</text>}
          </g>
        </svg>
      </div>

      <div className="cell-info" style={{ '--part-color': part.color }}>
        <div className="cell-info-head">
          <span className="cell-dot" />
          <h3>{part.name}</h3>
          {part.plantOnly && <span className="chip plant-chip">植物细胞特有</span>}
        </div>
        <p>{part.desc}</p>
      </div>
    </div>
  )
}
