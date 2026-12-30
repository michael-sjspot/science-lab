// 视频讲解的动态画面：按学科绘制 SVG 场景，配合 LessonDemo 的逐幕播放。
// 所有动画都由 CSS 控制，暂停时会整体冻结。

const TONES = ['#38bdf8', '#a78bfa', '#f472b6', '#34d399', '#fbbf24', '#fb7185']

function MathScene() {
  return (
    <g>
      <g className="vs-grid-lines">
        {[0, 1, 2, 3, 4, 5, 6].map((i) => (
          <line key={`m-v-${i}`} x1={90 + i * 76} y1="34" x2={90 + i * 76} y2="222" />
        ))}
        {[0, 1, 2, 3].map((i) => (
          <line key={`m-h-${i}`} x1="80" y1={46 + i * 56} x2="566" y2={46 + i * 56} />
        ))}
      </g>
      <line x1="76" y1="214" x2="576" y2="214" className="vs-axis" />
      <line x1="150" y1="32" x2="150" y2="232" className="vs-axis" />
      <path d="M150 190 Q 250 46 350 140 T 566 74" className="vs-curve vs-draw" />
      <circle cx="440" cy="86" r="46" className="vs-orbit-ring vs-spin-slow" />
      <circle cx="440" cy="86" r="6" className="vs-node" />
      <path d="M96 188 L150 96 L204 188 Z" className="vs-shape vs-float" />
      <path d="M530 196 L566 130 L602 196 Z" className="vs-shape vs-float-2" />
      <g className="vs-formula vs-float" transform="translate(196 60)">
        <text>y = ax² + bx + c</text>
      </g>
      <g className="vs-formula vs-float-2" transform="translate(452 156)">
        <text>S = πr²</text>
      </g>
      <text className="vs-bubble-char vs-float-3" x="330" y="58">π</text>
      <text className="vs-bubble-char vs-float" x="250" y="196">△</text>
      <text className="vs-bubble-char vs-float-2" x="500" y="228">√</text>
      <g className="vs-dots">
        {[0, 1, 2, 3, 4].map((i) => (
          <circle key={i} cx={110 + i * 105} cy={i % 2 ? 40 : 232} r={3 + (i % 2)} />
        ))}
      </g>
    </g>
  )
}

function ChineseScene() {
  return (
    <g>
      <g className="vs-book">
        <path d="M104 92 Q 220 66 320 96 Q 420 66 536 92 L 536 208 Q 420 182 320 212 Q 220 182 104 208 Z" />
        <path d="M320 96 L 320 212" />
        <path d="M136 118 Q 216 100 290 120" className="vs-ink-line" />
        <path d="M136 146 Q 216 128 286 146" className="vs-ink-line" />
        <path d="M350 120 Q 424 100 504 118" className="vs-ink-line" />
        <path d="M350 146 Q 424 128 500 146" className="vs-ink-line" />
      </g>
      <g className="vs-ink-drop">
        <circle cx="320" cy="56" r="10" />
      </g>
      <g className="vs-brush vs-float-2">
        <line x1="424" y1="22" x2="386" y2="98" />
        <path d="M386 98 L 376 118 L 392 106 Z" className="vs-brush-tip" />
      </g>
      <text className="vs-hanzi vs-float" x="150" y="62">诗</text>
      <text className="vs-hanzi vs-float-2" x="480" y="58">书</text>
      <text className="vs-hanzi vs-float-3" x="250" y="52">读</text>
      <text className="vs-hanzi vs-float-3" x="390" y="48">写</text>
      <g className="vs-seal vs-pulse">
        <rect x="520" y="140" width="40" height="40" rx="6" />
        <text x="540" y="166" textAnchor="middle">文</text>
      </g>
    </g>
  )
}

function EnglishScene() {
  return (
    <g>
      <g className="vs-bubble-a vs-float">
        <rect x="78" y="58" width="196" height="76" rx="22" />
        <path d="M120 134 L 108 164 L 152 134 Z" />
        <text x="176" y="105" textAnchor="middle">Hello!</text>
      </g>
      <g className="vs-bubble-b vs-float-2">
        <rect x="360" y="96" width="210" height="82" rx="24" />
        <path d="M516 178 L 532 208 L 486 178 Z" />
        <text x="465" y="146" textAnchor="middle">How are you?</text>
      </g>
      <text className="vs-letter vs-float" x="88" y="198">A</text>
      <text className="vs-letter vs-float-2" x="286" y="70">a</text>
      <text className="vs-letter vs-float-3" x="592" y="74">B</text>
      <text className="vs-letter vs-float-2" x="318" y="206">b</text>
      <text className="vs-letter vs-float" x="566" y="208">C</text>
      <g className="vs-wave">
        {[0, 1, 2, 3, 4, 5, 6].map((i) => (
          <rect key={i} x={240 + i * 18} y={196} width="7" height={22 + (i % 3) * 12} rx="3.5" />
        ))}
      </g>
    </g>
  )
}

function PhysicsScene() {
  return (
    <g>
      <g className="vs-pendulum">
        <line x1="170" y1="34" x2="170" y2="164" />
        <circle cx="170" cy="170" r="18" />
      </g>
      <g className="vs-prism">
        <path d="M300 162 L 360 62 L 420 162 Z" />
      </g>
      <line x1="216" y1="118" x2="300" y2="122" className="vs-beam" />
      <g className="vs-spectrum">
        <line x1="410" y1="150" x2="560" y2="112" stroke="#ef4444" />
        <line x1="412" y1="154" x2="566" y2="134" stroke="#f97316" />
        <line x1="414" y1="158" x2="570" y2="156" stroke="#eab308" />
        <line x1="414" y1="162" x2="570" y2="178" stroke="#22c55e" />
        <line x1="408" y1="164" x2="552" y2="202" stroke="#3b82f6" />
        <line x1="402" y1="166" x2="534" y2="222" stroke="#8b5cf6" />
      </g>
      <g className="vs-gear vs-spin-slow" transform="translate(104 196)">
        <circle r="28" className="vs-gear-ring" />
        {[0, 1, 2, 3, 4, 5, 6, 7].map((i) => {
          const a = (i / 8) * Math.PI * 2
          return (
            <line
              key={i}
              x1={Math.cos(a) * 28}
              y1={Math.sin(a) * 28}
              x2={Math.cos(a) * 38}
              y2={Math.sin(a) * 38}
            />
          )
        })}
      </g>
      <g className="vs-lamp vs-pulse" transform="translate(526 62)">
        <circle r="18" />
        <line x1="-30" y1="0" x2="-48" y2="0" />
        <line x1="30" y1="0" x2="48" y2="0" />
      </g>
      <text className="vs-formula vs-float" x="70" y="64">F = ma</text>
      <text className="vs-formula vs-float-2" x="452" y="48">v = s / t</text>
    </g>
  )
}

function ChemistryScene() {
  return (
    <g>
      <g className="vs-beaker">
        <path d="M108 62 L 108 204 Q 108 218 124 218 L 236 218 Q 252 218 252 204 L 252 62" />
        <path d="M108 132 L 252 132" className="vs-liquid" />
        <path d="M96 62 L 132 62" />
        <path d="M130 86 L 130 112" className="vs-tick" />
        <path d="M130 146 L 130 172" className="vs-tick" />
      </g>
      <g className="vs-bubbles">
        <circle cx="142" cy="190" r="7" />
        <circle cx="186" cy="176" r="5" />
        <circle cx="222" cy="196" r="8" />
        <circle cx="164" cy="160" r="4" />
      </g>
      <g className="vs-molecule vs-spin-slow" transform="translate(402 112)">
        <line x1="0" y1="0" x2="-58" y2="-34" />
        <line x1="0" y1="0" x2="58" y2="-34" />
        <line x1="0" y1="0" x2="0" y2="58" />
        <circle cx="0" cy="0" r="20" className="vs-atom-core" />
        <circle cx="-58" cy="-34" r="13" />
        <circle cx="58" cy="-34" r="13" />
        <circle cx="0" cy="58" r="13" />
      </g>
      <text className="vs-formula vs-float" x="320" y="56">H₂O</text>
      <text className="vs-formula vs-float-2" x="486" y="64">O₂</text>
      <text className="vs-formula vs-float-3" x="470" y="188">CO₂</text>
      <g className="vs-flame vs-pulse" transform="translate(530 150)">
        <path d="M0 -26 Q 18 -4 8 16 Q 0 26 -8 16 Q -18 -4 0 -26 Z" />
      </g>
    </g>
  )
}

function BiologyScene() {
  return (
    <g>
      <g className="vs-cell vs-pulse">
        <circle cx="156" cy="118" r="74" />
        <circle cx="180" cy="104" r="26" className="vs-nucleus" />
        <ellipse cx="112" cy="146" rx="16" ry="7" className="vs-organelle" />
        <ellipse cx="186" cy="164" rx="14" ry="6" className="vs-organelle" />
      </g>
      <g className="vs-leaf vs-sway">
        <path d="M318 164 Q 344 58 496 68 Q 480 156 350 176 Q 330 176 318 164 Z" />
        <path d="M328 162 Q 396 116 478 78" className="vs-ink-line" />
      </g>
      <g className="vs-dna vs-float-2">
        <path d="M512 50 Q 552 90 512 130 Q 472 170 512 210" />
        <path d="M552 50 Q 512 90 552 130 Q 592 170 552 210" />
        {[0, 1, 2, 3, 4].map((i) => (
          <line key={i} x1={522 - (i % 2) * 6} y1={66 + i * 30} x2={542 + (i % 2) * 6} y2={66 + i * 30} />
        ))}
      </g>
      <text className="vs-formula vs-float" x="306" y="52">光能 + CO₂ + H₂O</text>
      <text className="vs-formula vs-float-2" x="330" y="206">→ 有机物 + O₂</text>
      <circle cx="92" cy="42" r="9" className="vs-sun vs-pulse" />
      <line x1="92" y1="62" x2="92" y2="76" className="vs-ray vs-dash" />
      <line x1="72" y1="42" x2="58" y2="42" className="vs-ray vs-dash" />
      <line x1="112" y1="42" x2="126" y2="42" className="vs-ray vs-dash" />
    </g>
  )
}

function ScienceScene() {
  return (
    <g>
      <g className="vs-globe vs-spin-slow" transform="translate(168 118)">
        <circle r="68" />
        <ellipse rx="68" ry="26" />
        <ellipse rx="26" ry="68" />
        <line x1="-68" y1="0" x2="68" y2="0" />
      </g>
      <g className="vs-glass vs-float" transform="translate(390 100)">
        <circle r="46" />
        <line x1="33" y1="34" x2="76" y2="76" />
        <circle cx="-12" cy="-10" r="10" className="vs-glass-shine" />
      </g>
      <g className="vs-gear vs-spin-slow" transform="translate(516 190)">
        <circle r="26" className="vs-gear-ring" />
        {[0, 1, 2, 3, 4, 5, 6, 7].map((i) => {
          const a = (i / 8) * Math.PI * 2
          return (
            <line
              key={i}
              x1={Math.cos(a) * 26}
              y1={Math.sin(a) * 26}
              x2={Math.cos(a) * 36}
              y2={Math.sin(a) * 36}
            />
          )
        })}
      </g>
      <g className="vs-rocket vs-float-2" transform="translate(300 48)">
        <path d="M0 -24 Q 16 -4 12 24 L -12 24 Q -16 -4 0 -24 Z" />
        <path d="M-12 14 L -24 30 L -12 28 Z" />
        <path d="M12 14 L 24 30 L 12 28 Z" />
        <circle cx="0" cy="0" r="5" className="vs-rocket-window" />
      </g>
      <text className="vs-bubble-char vs-float-3" x="70" y="52">✦</text>
      <text className="vs-bubble-char vs-float" x="470" y="48">✦</text>
      <text className="vs-bubble-char vs-float-2" x="560" y="92">✦</text>
    </g>
  )
}

function GeographyScene() {
  return (
    <g>
      <g className="vs-geo-globe vs-spin-slow" transform="translate(170 122)">
        <circle r="76" />
        <ellipse rx="76" ry="30" />
        <ellipse rx="34" ry="76" />
        <ellipse rx="60" ry="60" />
        <path d="M104 100 Q 128 86 148 98 Q 154 122 132 126 Q 108 122 104 100 Z" className="vs-continent" />
        <path d="M190 136 Q 216 128 224 148 Q 210 164 192 156 Z" className="vs-continent" />
      </g>
      <g className="vs-pin vs-float" transform="translate(386 88)">
        <path d="M0 40 Q -24 8 0 -18 Q 24 8 0 40 Z" />
        <circle cx="0" cy="2" r="8" className="vs-pin-dot" />
      </g>
      <path d="M300 196 L 354 130 L 402 176 L 454 112 L 516 196 Z" className="vs-mountain" />
      <path d="M454 130 L 472 152 L 452 150 L 438 140" className="vs-snow" />
      <g className="vs-cloud vs-float-2">
        <ellipse cx="520" cy="64" rx="34" ry="16" />
        <ellipse cx="548" cy="56" rx="24" ry="14" />
      </g>
      <text className="vs-formula vs-float-3" x="274" y="214">七大洲 · 四大洋</text>
      <text className="vs-formula vs-float-2" x="520" y="128">中国</text>
    </g>
  )
}

function HistoryScene() {
  return (
    <g>
      <line x1="64" y1="176" x2="584" y2="176" className="vs-axis" />
      <g className="vs-timeline">
        {[
          { x: 104, label: '夏商周' },
          { x: 228, label: '秦汉' },
          { x: 352, label: '隋唐' },
          { x: 476, label: '明清' },
        ].map((item, i) => (
          <g key={item.label} className={`vs-timeline-node vs-delay-${i}`}>
            <circle cx={item.x} cy="176" r="8" />
            <line x1={item.x} y1="176" x2={item.x} y2="142" />
            <text x={item.x} y="132" textAnchor="middle">{item.label}</text>
          </g>
        ))}
      </g>
      <g className="vs-palace vs-float">
        <path d="M212 86 L 320 42 L 428 86 Z" />
        <rect x="236" y="86" width="168" height="8" />
        <rect x="252" y="94" width="14" height="42" />
        <rect x="376" y="94" width="14" height="42" />
        <rect x="308" y="94" width="24" height="42" />
      </g>
      <g className="vs-scroll vs-float-2">
        <rect x="500" y="44" width="54" height="76" rx="8" />
        <line x1="514" y1="62" x2="540" y2="62" />
        <line x1="514" y1="78" x2="540" y2="78" />
        <line x1="514" y1="94" x2="540" y2="94" />
      </g>
      <text className="vs-formula vs-float-3" x="76" y="80">以史为鉴</text>
      <text className="vs-bubble-char vs-float-3" x="556" y="150">📜</text>
    </g>
  )
}

function MoralityScene() {
  return (
    <g>
      <g className="vs-scale">
        <line x1="250" y1="148" x2="250" y2="204" />
        <rect x="212" y="200" width="76" height="10" rx="5" />
        <g className="vs-scale-beam">
          <line x1="140" y1="76" x2="360" y2="76" />
          <line x1="140" y1="76" x2="112" y2="132" />
          <line x1="360" y1="76" x2="388" y2="132" />
          <path d="M90 132 Q 112 160 134 132 Z" />
          <path d="M366 132 Q 388 160 410 132 Z" />
          <circle cx="250" cy="76" r="8" />
        </g>
        <circle cx="250" cy="148" r="18" />
      </g>
      <g className="vs-shield vs-float">
        <path d="M492 50 L 548 68 L 548 118 Q 548 156 492 176 Q 436 156 436 118 L 436 68 Z" />
        <path d="M462 112 L 484 134 L 522 92" className="vs-shield-check" />
      </g>
      <g className="vs-rings">
        <circle cx="492" cy="112" r="90" className="vs-ring vs-pulse" />
        <circle cx="492" cy="112" r="110" className="vs-ring vs-pulse vs-delay-2" />
      </g>
      <text className="vs-bubble-char vs-float-2" x="70" y="54">⚖</text>
      <text className="vs-formula vs-float-3" x="76" y="216">规则 · 责任 · 尊重</text>
    </g>
  )
}

function DefaultScene() {
  return (
    <g>
      <g className="vs-atom vs-spin-slow" transform="translate(320 118)">
        <ellipse rx="120" ry="44" />
        <ellipse rx="120" ry="44" transform="rotate(60)" />
        <ellipse rx="120" ry="44" transform="rotate(-60)" />
        <circle r="18" className="vs-atom-core" />
        <circle cx="120" cy="0" r="7" />
        <circle cx="-60" cy="104" r="7" />
        <circle cx="-60" cy="-104" r="7" />
      </g>
      <text className="vs-bubble-char vs-float" x="90" y="58">✦</text>
      <text className="vs-bubble-char vs-float-2" x="530" y="70">✧</text>
      <text className="vs-bubble-char vs-float-3" x="120" y="214">✦</text>
      <text className="vs-bubble-char vs-float" x="512" y="208">✧</text>
    </g>
  )
}

const SCENES = {
  math: MathScene,
  chinese: ChineseScene,
  english: EnglishScene,
  physics: PhysicsScene,
  chemistry: ChemistryScene,
  biology: BiologyScene,
  science: ScienceScene,
  geography: GeographyScene,
  history: HistoryScene,
  morality: MoralityScene,
}

const SUBJECT_LABELS = {
  math: '数学',
  chinese: '语文',
  english: '英语',
  physics: '物理',
  chemistry: '化学',
  biology: '生物',
  science: '科学',
  geography: '地理',
  history: '历史',
  morality: '道德与法治',
}

export default function LessonVideoScene({
  subjectId = 'science',
  sceneIndex = 0,
  sceneKind = 'knowledge',
  term = '',
  playing = true,
}) {
  const Scene = SCENES[subjectId] || DefaultScene
  const tone = TONES[sceneIndex % TONES.length]
  const shortTerm = term.length > 12 ? `${term.slice(0, 12)}…` : term
  const kindLabel =
    sceneKind === 'intro' ? '课程导入' : sceneKind === 'outro' ? '本课小结' : '知识讲解'

  return (
    <div
      className={`video-scene video-scene-${subjectId}${playing ? '' : ' video-scene-paused'}`}
      style={{ '--vs-tone': tone }}
      aria-hidden="true"
    >
      <svg className="video-scene-svg" viewBox="0 0 640 300" preserveAspectRatio="xMidYMid slice">
        <defs>
          <radialGradient id="vs-glow" cx="50%" cy="40%" r="70%">
            <stop offset="0%" stopColor={tone} stopOpacity="0.28" />
            <stop offset="100%" stopColor={tone} stopOpacity="0" />
          </radialGradient>
        </defs>
        <rect x="0" y="0" width="640" height="300" fill="url(#vs-glow)" />
        <Scene />
        <g className="vs-term-plate">
          <rect x="150" y="244" width="340" height="40" rx="20" />
          <text x="320" y="270" textAnchor="middle" className="vs-term-text">
            {shortTerm || SUBJECT_LABELS[subjectId] || '知识讲解'}
          </text>
        </g>
        <text x="24" y="286" className="vs-kind-label">
          {kindLabel}
        </text>
        <text x="616" y="286" textAnchor="end" className="vs-kind-label">
          {SUBJECT_LABELS[subjectId] || '知理微课'}
        </text>
      </svg>
    </div>
  )
}
