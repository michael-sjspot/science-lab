import { EXTRA_DEMOS } from './extraDemos.js'
import { PHYSICS_LESSONS } from './lessons-physics.js'
import { PHYSICS_LESSONS_2 } from './lessons-physics-2.js'
import { CHEMISTRY_LESSONS } from './lessons-chemistry.js'
import { CHEMISTRY_LESSONS_2 } from './lessons-chemistry-2.js'
import { BIOLOGY_LESSONS } from './lessons-biology.js'
import { BIOLOGY_LESSONS_2 } from './lessons-biology-2.js'
import { OPTICS_LESSONS } from './lessons-optics.js'
import { OPTICS_LESSONS_2 } from './lessons-optics-2.js'
import { MATH_LESSONS } from './lessons-math.js'
import { MATH_LESSONS_2 } from './lessons-math-2.js'
import { MATH_LESSONS_3 } from './lessons-math-3.js'
import { MATH_LESSONS_4 } from './lessons-math-4.js'
import { MATH_PRIMARY_G1 } from './lessons-math-g1.js'
import { MATH_PRIMARY_G2 } from './lessons-math-g2.js'
import { MATH_PRIMARY_G3 } from './lessons-math-g3.js'
import { MATH_PRIMARY_G4 } from './lessons-math-g4.js'
import { MATH_PRIMARY_G5 } from './lessons-math-g5.js'
import { MATH_PRIMARY_G6 } from './lessons-math-g6.js'
import { CHINESE_PRIMARY_G6 } from './lessons-chinese-g6.js'
import { ENGLISH_PRIMARY_G6 } from './lessons-english-g6.js'
import { SCIENCE_PRIMARY_G6 } from './lessons-science-g6.js'
import { MORALITY_PRIMARY_G6 } from './lessons-morality-g6.js'
import { CHINESE_PRIMARY_G6_2 } from './lessons-chinese-g6-2.js'
import { CHINESE_JUNIOR_G7 } from './lessons-chinese-g7.js'
import { ENGLISH_PRIMARY_G6_2 } from './lessons-english-g6-2.js'
import { ENGLISH_JUNIOR_G7 } from './lessons-english-g7.js'
import { MORALITY_PRIMARY_G6_2 } from './lessons-morality-g6-2.js'
import { MORALITY_JUNIOR_G7 } from './lessons-morality-g7.js'
import { SCIENCE_PRIMARY_G6_2 } from './lessons-science-g6-2.js'
import { MATH_JUNIOR_G7 } from './lessons-math-g7.js'
import { GEOGRAPHY_PRIMARY_G6 } from './lessons-geography-g6.js'
import { GEOGRAPHY_JUNIOR_G7 } from './lessons-geography-g7.js'
import { HISTORY_PRIMARY_G6 } from './lessons-history-g6.js'
import { HISTORY_JUNIOR_G7 } from './lessons-history-g7.js'
import { CHINESE_PRIMARY_G1 } from './lessons-chinese-g1.js'
import { CHINESE_PRIMARY_G2 } from './lessons-chinese-g2.js'
import { CHINESE_PRIMARY_G3 } from './lessons-chinese-g3.js'
import { CHINESE_PRIMARY_G4 } from './lessons-chinese-g4.js'
import { CHINESE_PRIMARY_G5 } from './lessons-chinese-g5.js'
import { CHINESE_JUNIOR_G8 } from './lessons-chinese-g8.js'
import { CHINESE_JUNIOR_G9 } from './lessons-chinese-g9.js'
import { ENGLISH_PRIMARY_G1 } from './lessons-english-g1.js'
import { ENGLISH_PRIMARY_G2 } from './lessons-english-g2.js'
import { ENGLISH_PRIMARY_G3 } from './lessons-english-g3.js'
import { ENGLISH_PRIMARY_G4 } from './lessons-english-g4.js'
import { ENGLISH_PRIMARY_G5 } from './lessons-english-g5.js'
import { ENGLISH_JUNIOR_G8 } from './lessons-english-g8.js'
import { ENGLISH_JUNIOR_G9 } from './lessons-english-g9.js'
import { SCIENCE_PRIMARY_G1 } from './lessons-science-g1.js'
import { SCIENCE_PRIMARY_G2 } from './lessons-science-g2.js'
import { SCIENCE_PRIMARY_G3 } from './lessons-science-g3.js'
import { SCIENCE_PRIMARY_G4 } from './lessons-science-g4.js'
import { SCIENCE_PRIMARY_G5 } from './lessons-science-g5.js'
import { MORALITY_PRIMARY_G1 } from './lessons-morality-g1.js'
import { MORALITY_PRIMARY_G2 } from './lessons-morality-g2.js'
import { MORALITY_PRIMARY_G3 } from './lessons-morality-g3.js'
import { MORALITY_PRIMARY_G4 } from './lessons-morality-g4.js'
import { MORALITY_PRIMARY_G5 } from './lessons-morality-g5.js'
import { MORALITY_JUNIOR_G8 } from './lessons-morality-g8.js'
import { MORALITY_JUNIOR_G9 } from './lessons-morality-g9.js'
import { GEOGRAPHY_PRIMARY_G1 } from './lessons-geography-g1.js'
import { GEOGRAPHY_PRIMARY_G2 } from './lessons-geography-g2.js'
import { GEOGRAPHY_PRIMARY_G3 } from './lessons-geography-g3.js'
import { GEOGRAPHY_PRIMARY_G4 } from './lessons-geography-g4.js'
import { GEOGRAPHY_PRIMARY_G5 } from './lessons-geography-g5.js'
import { GEOGRAPHY_JUNIOR_G8 } from './lessons-geography-g8.js'
import { GEOGRAPHY_JUNIOR_G9 } from './lessons-geography-g9.js'
import { HISTORY_PRIMARY_G1 } from './lessons-history-g1.js'
import { HISTORY_PRIMARY_G2 } from './lessons-history-g2.js'
import { HISTORY_PRIMARY_G3 } from './lessons-history-g3.js'
import { HISTORY_PRIMARY_G4 } from './lessons-history-g4.js'
import { HISTORY_PRIMARY_G5 } from './lessons-history-g5.js'
import { HISTORY_JUNIOR_G8 } from './lessons-history-g8.js'
import { HISTORY_JUNIOR_G9 } from './lessons-history-g9.js'
import { PHYSICS_JUNIOR_G7 } from './lessons-physics-g7.js'
import { CHEMISTRY_JUNIOR_G7 } from './lessons-chemistry-g7.js'
import { CHEMISTRY_JUNIOR_G8 } from './lessons-chemistry-g8.js'
import { BIOLOGY_JUNIOR_G9 } from './lessons-biology-g9.js'
import { GRADE_ORDER, GRADE_STAGE, LESSON_GRADES, DEMO_GRADES } from './grades.js'

// 光学已合并进物理：所有光学课程和演示统一使用 physics 学科。
const asPhysics = (lessons) => lessons.map((lesson) => ({ ...lesson, subjectId: 'physics' }))

export const OPTICS_DEMO_IDS = [
  'lens',
  'bench',
  'prism',
  'reflection',
  'refraction',
  'planemirror',
  'pinhole',
  'concavelens',
  'fiber',
  'colormix',
  'telescope',
  'eyecorrection',
  'microscope',
  'spherical',
  'diffraction',
  'interference',
  'polarization',
  'photoelectric',
  'spectrum',
  'camera',
  'eclipse',
  'rainbow',
  'mirage',
  'apparentdepth',
  'totalprism',
  'lenscombo',
  'magnifier',
  'projector',
  'periscope',
  'kaleidoscope',
  'opticalmodulation',
  'laser',
  'fluorescence',
  'infraredtemp',
  'uvsterilize',
  'colorfilter',
  'lightspeed',
  'opticalillusion',
  'brewster',
  'threedmovie',
]

const ALL_LESSONS = [
  ...BIOLOGY_JUNIOR_G9,
  ...CHEMISTRY_JUNIOR_G8,
  ...CHEMISTRY_JUNIOR_G7,
  ...PHYSICS_JUNIOR_G7,
  ...HISTORY_JUNIOR_G9,
  ...HISTORY_JUNIOR_G8,
  ...HISTORY_PRIMARY_G5,
  ...HISTORY_PRIMARY_G4,
  ...HISTORY_PRIMARY_G3,
  ...HISTORY_PRIMARY_G2,
  ...HISTORY_PRIMARY_G1,
  ...GEOGRAPHY_JUNIOR_G9,
  ...GEOGRAPHY_JUNIOR_G8,
  ...GEOGRAPHY_PRIMARY_G5,
  ...GEOGRAPHY_PRIMARY_G4,
  ...GEOGRAPHY_PRIMARY_G3,
  ...GEOGRAPHY_PRIMARY_G2,
  ...GEOGRAPHY_PRIMARY_G1,
  ...MORALITY_JUNIOR_G9,
  ...MORALITY_JUNIOR_G8,
  ...MORALITY_PRIMARY_G5,
  ...MORALITY_PRIMARY_G4,
  ...MORALITY_PRIMARY_G3,
  ...MORALITY_PRIMARY_G2,
  ...MORALITY_PRIMARY_G1,
  ...SCIENCE_PRIMARY_G5,
  ...SCIENCE_PRIMARY_G4,
  ...SCIENCE_PRIMARY_G3,
  ...SCIENCE_PRIMARY_G2,
  ...SCIENCE_PRIMARY_G1,
  ...ENGLISH_JUNIOR_G9,
  ...ENGLISH_JUNIOR_G8,
  ...ENGLISH_PRIMARY_G5,
  ...ENGLISH_PRIMARY_G4,
  ...ENGLISH_PRIMARY_G3,
  ...ENGLISH_PRIMARY_G2,
  ...ENGLISH_PRIMARY_G1,
  ...CHINESE_JUNIOR_G9,
  ...CHINESE_JUNIOR_G8,
  ...CHINESE_PRIMARY_G5,
  ...CHINESE_PRIMARY_G4,
  ...CHINESE_PRIMARY_G3,
  ...CHINESE_PRIMARY_G2,
  ...CHINESE_PRIMARY_G1,
  ...PHYSICS_LESSONS,
  ...PHYSICS_LESSONS_2,
  ...CHEMISTRY_LESSONS,
  ...CHEMISTRY_LESSONS_2,
  ...BIOLOGY_LESSONS,
  ...BIOLOGY_LESSONS_2,
  ...asPhysics(OPTICS_LESSONS),
  ...asPhysics(OPTICS_LESSONS_2),
  ...MATH_PRIMARY_G1,
  ...MATH_PRIMARY_G2,
  ...MATH_PRIMARY_G3,
  ...MATH_PRIMARY_G4,
  ...MATH_PRIMARY_G5,
  ...MATH_PRIMARY_G6,
  ...CHINESE_PRIMARY_G6,
  ...CHINESE_PRIMARY_G6_2,
  ...CHINESE_JUNIOR_G7,
  ...ENGLISH_PRIMARY_G6,
  ...ENGLISH_PRIMARY_G6_2,
  ...ENGLISH_JUNIOR_G7,
  ...SCIENCE_PRIMARY_G6,
  ...SCIENCE_PRIMARY_G6_2,
  ...MORALITY_PRIMARY_G6,
  ...MORALITY_PRIMARY_G6_2,
  ...MORALITY_JUNIOR_G7,
  ...GEOGRAPHY_PRIMARY_G6,
  ...GEOGRAPHY_JUNIOR_G7,
  ...HISTORY_PRIMARY_G6,
  ...HISTORY_JUNIOR_G7,
  ...MATH_JUNIOR_G7,
  ...MATH_LESSONS,
  ...MATH_LESSONS_2,
  ...MATH_LESSONS_3,
  ...MATH_LESSONS_4,
]

const lessonIds = (lessons) => lessons.map((lesson) => lesson.id)

const RAW_SUBJECTS = [
  {
    id: 'physics',
    name: '物理',
    icon: '⚛️',
    color: '#3b82f6',
    soft: '#dbeafe',
    stages: ['初中', '高中'],
    intro:
      '从运动与力出发，把抽象的公式变成看得见的现象。拖动参数，观察规律如何改变结果。',
    demos: [
      'pendulum',
      'projectile',
      'circuit',
      'freefall',
      'spring',
      'collision',
      'buoyancy',
      'lever',
      'pulley',
      'wave',
      'incline',
      'electricfield',
      'circular',
      'orbit',
      'impulse',
      'energy',
      'pressure',
      'thermal',
      'resistance',
      'induction',
      'friction',
      'newtonsecond',
      'atwood',
      'conveyor',
      'turning',
      'submarine',
      'bernoulli',
      'vessels',
      'barometer',
      'conduction',
      'specificheat',
      'doppler',
      'standingwave',
      'capacitor',
      'lorentz',
      'transformer',
      'motor',
      'seriesparallel',
      'joule',
      'gear',
      ...lessonIds(PHYSICS_LESSONS),
      ...lessonIds(PHYSICS_LESSONS_2),
      ...lessonIds(PHYSICS_JUNIOR_G7),
      ...lessonIds(asPhysics(OPTICS_LESSONS)),
      ...lessonIds(asPhysics(OPTICS_LESSONS_2)),
      ...OPTICS_DEMO_IDS,
    ],
  },
  {
    id: 'chemistry',
    name: '化学',
    icon: '🧪',
    color: '#10b981',
    soft: '#d1fae5',
    stages: ['初中', '高中'],
    intro:
      '微观世界里，原子以规则的方式排列与运动。先看清结构，再理解性质与反应。',
    demos: [
      'atom',
      'titration',
      'ph',
      'electrolysis',
      'combustion',
      'precipitate',
      'metal',
      'diffusion',
      'solubility',
      'battery',
      'equilibrium',
      'crystallization',
      'reactionrate',
      'molarvolume',
      'dilution',
      'neutralization',
      'rust',
      'periodictrend',
      'molecule',
      'flame',
      'massconservation',
      'valence',
      'molarmass',
      'solutionprep',
      'filtration',
      'distillation',
      'extraction',
      'colloid',
      'ionreaction',
      'redox',
      'electroplating',
      'corrosion',
      'hardwater',
      'indicator',
      'phcalc',
      'gascollect',
      'combustionheat',
      'chemicalbond',
      'isomer',
      'esterification',
      ...lessonIds(CHEMISTRY_LESSONS),
      ...lessonIds(CHEMISTRY_LESSONS_2),
      ...lessonIds(CHEMISTRY_JUNIOR_G7),
      ...lessonIds(CHEMISTRY_JUNIOR_G8),
    ],
  },
  {
    id: 'biology',
    name: '生物',
    icon: '🧬',
    color: '#f59e0b',
    soft: '#fef3c7',
    stages: ['初中', '高中'],
    intro:
      '细胞是生命的基本单位。把结构拆开看，每个细胞器各司其职，共同维持生命活动。',
    demos: [
      'cell',
      'genetics',
      'photosynthesis',
      'enzyme',
      'osmosis',
      'respiration',
      'bloodtype',
      'foodchain',
      'population',
      'mitosis',
      'heart',
      'transpiration',
      'digestion',
      'kidney',
      'reflex',
      'bloodsugar',
      'immunity',
      'dna',
      'selection',
      'phototropism',
      'microscopeuse',
      'meiosis',
      'fermentation',
      'auxin',
      'ecopyramid',
      'carboncycle',
      'watercycle',
      'biodiversity',
      'sampling',
      'succession',
      'pedigree',
      'mutation',
      'sexlinked',
      'allergy',
      'thermoregulation',
      'breathing',
      'synapse',
      'thyroid',
      'transport',
      'germination',
      ...lessonIds(BIOLOGY_LESSONS),
      ...lessonIds(BIOLOGY_LESSONS_2),
      ...lessonIds(BIOLOGY_JUNIOR_G9),
    ],
  },
  {
    id: 'optics',
    name: '光学',
    icon: '🔭',
    color: '#8b5cf6',
    soft: '#ede9fe',
    stages: ['初中', '高中'],
    intro:
      '光沿直线传播，遇到透镜会偏折。用三条特殊光线，就能画出像的位置、大小与虚实。',
    demos: [
      'lens',
      'bench',
      'prism',
      'reflection',
      'refraction',
      'planemirror',
      'pinhole',
      'concavelens',
      'fiber',
      'colormix',
      'telescope',
      'eyecorrection',
      'microscope',
      'spherical',
      'diffraction',
      'interference',
      'polarization',
      'photoelectric',
      'spectrum',
      'camera',
      'eclipse',
      'rainbow',
      'mirage',
      'apparentdepth',
      'totalprism',
      'lenscombo',
      'magnifier',
      'projector',
      'periscope',
      'kaleidoscope',
      'opticalmodulation',
      'laser',
      'fluorescence',
      'infraredtemp',
      'uvsterilize',
      'colorfilter',
      'lightspeed',
      'opticalillusion',
      'brewster',
      'threedmovie',
      ...lessonIds(OPTICS_LESSONS),
      ...lessonIds(OPTICS_LESSONS_2),
    ],
  },
  {
    id: 'math',
    name: '数学',
    icon: '📐',
    color: '#ea580c',
    soft: '#ffedd5',
    stages: ['小学', '初中', '高中'],
    intro:
      '从数轴与方程到函数与几何，把抽象的符号变成能操作的图形。每节课程都能点开知识点，边看边练。',
    demos: [
      'linearfunction',
      'probability',
      'quadratic',
      'unitcircle',
      'pythagoras',
      'circle',
      'stats',
      'fractionline',
      'balance',
      'transform',
      'inverse',
      'exponential',
      'logarithm',
      'absolute',
      'piecewise',
      'functiontransform',
      'roots',
      'inequality',
      'sequence',
      'arithmetic',
      'geometric',
      'counting',
      'binomial',
      'vector',
      'sinecosine',
      'trianglearea',
      'similar',
      'tangent',
      'solidvolume',
      'sector',
      ...lessonIds(MATH_PRIMARY_G1),
      ...lessonIds(MATH_PRIMARY_G2),
      ...lessonIds(MATH_PRIMARY_G3),
      ...lessonIds(MATH_PRIMARY_G4),
      ...lessonIds(MATH_PRIMARY_G5),
      ...lessonIds(MATH_PRIMARY_G6),
      ...lessonIds(MATH_JUNIOR_G7),
      ...lessonIds(MATH_LESSONS),
      ...lessonIds(MATH_LESSONS_2),
      ...lessonIds(MATH_LESSONS_3),
      ...lessonIds(MATH_LESSONS_4),
    ],
  },
  {
    id: 'chinese',
    name: '语文',
    icon: '📖',
    color: '#dc2626',
    soft: '#fee2e2',
    stages: ['小学', '初中'],
    intro:
      '从低年级的识字写字、朗读积累，到高年级与初中的课文品读、古诗词与文言文，再到名著阅读和写作表达。跟着课文识字学词、品味语言、学习写法，把理解变成自己的表达。',
    demos: [
      ...lessonIds(CHINESE_PRIMARY_G1),
      ...lessonIds(CHINESE_PRIMARY_G2),
      ...lessonIds(CHINESE_PRIMARY_G3),
      ...lessonIds(CHINESE_PRIMARY_G4),
      ...lessonIds(CHINESE_PRIMARY_G5),
      ...lessonIds(CHINESE_PRIMARY_G6),
      ...lessonIds(CHINESE_PRIMARY_G6_2),
      ...lessonIds(CHINESE_JUNIOR_G7),
      ...lessonIds(CHINESE_JUNIOR_G8),
      ...lessonIds(CHINESE_JUNIOR_G9),
    ],
  },
  {
    id: 'english',
    name: '英语',
    icon: '🔤',
    color: '#0891b2',
    soft: '#cffafe',
    stages: ['小学', '初中'],
    intro:
      '从一二年级的字母、问候与生活单词，到小学各年级的日常情景对话，再到初中的语法与话题写作，用真实情景学核心词汇、句型和表达。',
    demos: [
      ...lessonIds(ENGLISH_PRIMARY_G1),
      ...lessonIds(ENGLISH_PRIMARY_G2),
      ...lessonIds(ENGLISH_PRIMARY_G3),
      ...lessonIds(ENGLISH_PRIMARY_G4),
      ...lessonIds(ENGLISH_PRIMARY_G5),
      ...lessonIds(ENGLISH_PRIMARY_G6),
      ...lessonIds(ENGLISH_PRIMARY_G6_2),
      ...lessonIds(ENGLISH_JUNIOR_G7),
      ...lessonIds(ENGLISH_JUNIOR_G8),
      ...lessonIds(ENGLISH_JUNIOR_G9),
    ],
  },
  {
    id: 'science',
    name: '科学',
    icon: '🔬',
    color: '#16a34a',
    soft: '#dcfce7',
    stages: ['小学'],
    intro:
      '从低年级观察身边的植物、动物、水和空气，到中高年级研究声音、光、电、地球与宇宙，用观察、实验和模型认识身边的科学。',
    demos: [...lessonIds(SCIENCE_PRIMARY_G1), ...lessonIds(SCIENCE_PRIMARY_G2), ...lessonIds(SCIENCE_PRIMARY_G3), ...lessonIds(SCIENCE_PRIMARY_G4), ...lessonIds(SCIENCE_PRIMARY_G5), ...lessonIds(SCIENCE_PRIMARY_G6), ...lessonIds(SCIENCE_PRIMARY_G6_2)],
  },
  {
    id: 'morality',
    name: '道德与法治',
    icon: '⚖️',
    color: '#be185d',
    soft: '#fce7f3',
    stages: ['小学', '初中'],
    intro:
      '从生活中的法律到宪法、公民的权利与义务，再到国家机构和未成年人保护，以及七年级的成长、友谊、集体与生命教育。',
    demos: [
      ...lessonIds(MORALITY_PRIMARY_G1),
      ...lessonIds(MORALITY_PRIMARY_G2),
      ...lessonIds(MORALITY_PRIMARY_G3),
      ...lessonIds(MORALITY_PRIMARY_G4),
      ...lessonIds(MORALITY_PRIMARY_G5),
      ...lessonIds(MORALITY_PRIMARY_G6),
      ...lessonIds(MORALITY_PRIMARY_G6_2),
      ...lessonIds(MORALITY_JUNIOR_G7),
    ],
  },
  {
    id: 'geography',
    name: '地理',
    icon: '🌍',
    color: '#0d9488',
    soft: '#ccfbf1',
    stages: ['小学', '初中'],
    intro:
      '从地球仪和地图出发，认识大洲大洋、气候与人口，再走进中国的疆域、地形、河流与区域发展。',
    demos: [...lessonIds(GEOGRAPHY_PRIMARY_G1), ...lessonIds(GEOGRAPHY_PRIMARY_G2), ...lessonIds(GEOGRAPHY_PRIMARY_G3), ...lessonIds(GEOGRAPHY_PRIMARY_G4), ...lessonIds(GEOGRAPHY_PRIMARY_G5), ...lessonIds(GEOGRAPHY_PRIMARY_G6), ...lessonIds(GEOGRAPHY_JUNIOR_G7)],
  },
  {
    id: 'history',
    name: '历史',
    icon: '🏛️',
    color: '#b45309',
    soft: '#fef3c7',
    stages: ['小学', '初中'],
    intro:
      '从中华文明的起源到秦汉隋唐宋元明清，沿着时间线看制度、人物与事件，学会像历史学家一样思考。',
    demos: [...lessonIds(HISTORY_PRIMARY_G1), ...lessonIds(HISTORY_PRIMARY_G2), ...lessonIds(HISTORY_PRIMARY_G3), ...lessonIds(HISTORY_PRIMARY_G4), ...lessonIds(HISTORY_PRIMARY_G5), ...lessonIds(HISTORY_PRIMARY_G6), ...lessonIds(HISTORY_JUNIOR_G7)],
  },
]

export const SUBJECTS = RAW_SUBJECTS.filter((subject) => subject.id !== 'optics')

export const DEMOS = {
  pendulum: {
    id: 'pendulum',
    subjectId: 'physics',
    title: '单摆运动',
    tagline: '摆长、重力与周期，究竟谁决定谁？',
    knowledge: [
      {
        term: '小角度近似',
        text: '摆角较小时，sinθ ≈ θ，单摆做简谐运动，周期与摆球质量、振幅无关。',
      },
      {
        term: '周期公式',
        text: 'T = 2π√(L/g)。摆长越长、重力越小，周期越大。',
      },
      {
        term: '能量转化',
        text: '摆球在最高点势能最大、速度为零；在最低点动能最大、势能最小。',
      },
      {
        term: '阻尼',
        text: '空气阻力会让振幅逐渐减小，但周期基本不变，这就是阻尼振动。',
      },
    ],
    tips: ['拖动摆球或调整滑块改变初始角度', '对比不同摆长下的周期读数', '打开阻尼观察振幅衰减'],
  },
  atom: {
    id: 'atom',
    subjectId: 'chemistry',
    title: '原子结构',
    tagline: '电子不是乱飞的点，它们有各自的“楼层”。',
    knowledge: [
      {
        term: '原子核',
        text: '由质子和中子组成，几乎集中了原子的全部质量，带正电。',
      },
      {
        term: '电子排布',
        text: '电子按能量从低到高填入各电子层，每层最多容纳 2n² 个电子（最外层不超过 8 个）。',
      },
      {
        term: '价电子',
        text: '最外层电子决定元素的化学性质，是理解化学键与反应的关键。',
      },
      {
        term: '模型局限',
        text: '电子云模型更接近真实：电子没有确定轨道，只有出现概率。此动画用于建立直观印象。',
      },
    ],
    tips: ['切换元素查看电子层排布', '注意最外层电子数的变化', '思考：为什么稀有气体很稳定？'],
  },
  cell: {
    id: 'cell',
    subjectId: 'biology',
    title: '细胞结构',
    tagline: '一个细胞，就是一座分工明确的微型工厂。',
    knowledge: [
      {
        term: '细胞膜',
        text: '具有选择透过性，控制物质进出，是细胞的边界。',
      },
      {
        term: '细胞核',
        text: '储存遗传信息（DNA），是细胞代谢和遗传的控制中心。',
      },
      {
        term: '线粒体',
        text: '有氧呼吸的主要场所，被称为细胞的“动力车间”。',
      },
      {
        term: '叶绿体',
        text: '植物细胞特有，进行光合作用，把光能转化为化学能。',
      },
      {
        term: '液泡',
        text: '植物细胞中较大，储存水分和溶解物质，维持细胞形态。',
      },
    ],
    tips: ['点击细胞器查看名称与功能', '切换动物细胞 / 植物细胞对比', '观察哪些结构是植物细胞特有的'],
  },
  lens: {
    id: 'lens',
    subjectId: 'optics',
    title: '凸透镜成像',
    tagline: '三条光线，足以确定一个像。',
    knowledge: [
      {
        term: '成像公式',
        text: '1/f = 1/u + 1/v。u 为物距，v 为像距，f 为焦距。',
      },
      {
        term: '三条特殊光线',
        text: '平行于主光轴的光线经透镜后过焦点；过光心的光线方向不变；过焦点的光线经透镜后平行于主光轴。',
      },
      {
        term: '实像与虚像',
        text: 'u > f 时成倒立实像，可用光屏承接；u < f 时成正立放大虚像，与物同侧。',
      },
      {
        term: '应用',
        text: 'u > 2f 照相机；f < u < 2f 投影仪；u < f 放大镜。',
      },
    ],
    tips: ['拖动蜡烛或滑块改变物距', '把物距调到焦距以内，观察虚像', '对照右侧数据验证成像公式'],
  },
  bench: {
    id: 'bench',
    subjectId: 'optics',
    title: '光学实验台',
    tagline: '自己摆蜡烛、透镜和光屏，把清晰的像找出来。',
    knowledge: [
      {
        term: '光具座',
        text: '蜡烛、凸透镜、光屏依次放在光具座上，调整高度使烛焰、透镜中心、光屏中心大致在同一高度。',
      },
      {
        term: '找像的方法',
        text: '固定蜡烛和透镜，左右移动光屏，直到屏上出现最清晰的像。此时光屏到透镜的距离就是像距 v。',
      },
      {
        term: '清晰与模糊',
        text: '光屏偏离像的位置时，屏上得到的是模糊光斑；偏离越远，光斑越大，这与相机对焦是同一个道理。',
      },
      {
        term: '物距决定像',
        text: 'u > 2f 成倒立缩小实像；f < u < 2f 成倒立放大实像；u < f 成正立放大虚像，光屏接不到。',
      },
    ],
    tips: [
      '拖动蜡烛、透镜、光屏改变位置',
      '左右移动光屏，让光斑变得最小最清晰',
      '把蜡烛移进焦点以内，看看光屏还能不能接到像',
      '点「自动对焦」可以检查你找的像对不对',
    ],
  },
  projectile: {
    id: 'projectile',
    subjectId: 'physics',
    title: '抛体运动',
    tagline: '调整初速度和角度，把炮弹打进靶心。',
    knowledge: [
      {
        term: '运动的分解',
        text: '水平方向匀速：x = v₀cosθ · t；竖直方向匀变速：y = v₀sinθ · t − ½gt²。两个方向互不影响。',
      },
      {
        term: '射程',
        text: 'R = v₀²sin2θ / g。同一初速度下，45° 发射射程最大；30° 和 60° 的射程相同。',
      },
      {
        term: '最大高度',
        text: 'H = v₀²sin²θ / (2g)，只由竖直分速度决定。',
      },
      {
        term: '飞行时间',
        text: 'T = 2v₀sinθ / g，同样只与竖直方向有关，与水平速度无关。',
      },
    ],
    tips: ['拖动滑块改变初速度和发射角', '点击「发射」观察轨迹与落点', '试试用 45° 打出最远射程', '用不同角度命中 70 m 处的靶子'],
  },
  titration: {
    id: 'titration',
    subjectId: 'chemistry',
    title: '酸碱滴定',
    tagline: '一滴一滴加入盐酸，看 pH 如何突然跳变。',
    knowledge: [
      {
        term: '中和反应',
        text: 'H⁺ + OH⁻ → H₂O。当加入的 H⁺ 恰好中和全部 OH⁻ 时，达到等当点，本实验中为 20.0 mL。',
      },
      {
        term: 'pH 计算',
        text: '碱性时 pH = 14 + lg c(OH⁻)；酸性时 pH = −lg c(H⁺)。体积变化也要计入浓度。',
      },
      {
        term: '滴定突跃',
        text: '接近等当点时，极少量的酸就能让 pH 急剧下降，曲线出现陡峭段，这也是滴定能精确定量的原因。',
      },
      {
        term: '指示剂',
        text: '酚酞在 pH 8.2–10 由无色变粉红；甲基橙在 pH 3.1–4.4 由红变黄。指示剂变色范围要落在突跃范围内。',
      },
    ],
    tips: ['点击「滴加一滴」慢慢逼近终点', '打开「连续滴加」观察 pH 突跃', '切换指示剂，比较变色范围', '注意等当点前后一滴酸带来的 pH 变化'],
  },
  genetics: {
    id: 'genetics',
    subjectId: 'biology',
    title: '遗传实验',
    tagline: '选一对亲本，杂交一百次，亲手验证 3:1。',
    knowledge: [
      {
        term: '基因型与表现型',
        text: 'Y 控制圆粒、y 控制皱粒。YY 和 Yy 都表现为圆粒，只有 yy 表现为皱粒。',
      },
      {
        term: '分离定律',
        text: '形成配子时，成对的基因彼此分离，每个配子只含其中一个。Yy 个体会产生等量的 Y 和 y 配子。',
      },
      {
        term: '棋盘法',
        text: 'Yy × Yy 的子代基因型为 1 YY : 2 Yy : 1 yy，表现型为 3 圆粒 : 1 皱粒。',
      },
      {
        term: '统计规律',
        text: '样本越大，实际比例越接近理论值。只杂交几次时，出现较大偏差是完全正常的。',
      },
    ],
    tips: ['选择父母本的基因型', '点「杂交一次」或「杂交 100 次」累积数据', '对比实际比例与理论比例', '试试 Yy × yy，看看比例变成多少'],
  },
  circuit: {
    id: 'circuit',
    subjectId: 'physics',
    title: '欧姆定律电路',
    tagline: '改变电压和电阻，看电流与灯泡亮度怎么变。',
    knowledge: [
      {
        term: '欧姆定律',
        text: 'I = U / R。导体中的电流与两端电压成正比，与电阻成反比。',
      },
      {
        term: '电功率',
        text: 'P = UI = I²R = U²/R。灯泡越亮，说明它消耗的电功率越大。',
      },
      {
        term: '串联电路',
        text: '串联电路中电流处处相等，总电压等于各部分电压之和，总电阻等于各电阻之和。',
      },
      {
        term: '安全用电',
        text: '电压越高、电阻越小，电流越大。家庭电路要避免短路，否则电流会急剧增大。',
      },
    ],
    tips: ['拖动电压滑块，观察电流表读数', '保持电压不变，增大电阻看电流如何减小', '注意灯泡亮度随电功率变化', '用 I = U / R 验算读数'],
  },
  ph: {
    id: 'ph',
    subjectId: 'chemistry',
    title: '溶液酸碱性',
    tagline: '换一种溶质、调一调浓度，看 pH 和指示剂颜色。',
    knowledge: [
      {
        term: 'pH 的定义',
        text: 'pH = −lg c(H⁺)。pH < 7 显酸性，pH = 7 显中性，pH > 7 显碱性。',
      },
      {
        term: '强弱电解质',
        text: '盐酸、氢氧化钠完全电离，是强酸强碱；醋酸、氨水只部分电离，是弱酸弱碱。',
      },
      {
        term: '稀释的影响',
        text: '强酸每稀释 10 倍，pH 增大 1；但弱酸稀释时 pH 变化更小，因为电离平衡会向右移动。',
      },
      {
        term: '指示剂',
        text: '紫色石蕊遇酸变红、遇碱变蓝；酚酞在碱性溶液中变粉红；广泛 pH 试纸可以粗略读出 pH。',
      },
    ],
    tips: ['切换盐酸、醋酸、氢氧化钠、氨水', '拖动浓度滑块，比较强酸与弱酸的 pH 差异', '观察试纸颜色随 pH 的变化', '思考：为什么弱酸稀释 10 倍，pH 变化不到 1？'],
  },
  photosynthesis: {
    id: 'photosynthesis',
    subjectId: 'biology',
    title: '光合作用速率',
    tagline: '光照、二氧化碳和温度，谁在拖后腿？',
    knowledge: [
      {
        term: '光合作用',
        text: '绿色植物利用光能，把 CO₂ 和水转化成有机物，并释放氧气：CO₂ + H₂O →(光能、叶绿体) 有机物 + O₂。',
      },
      {
        term: '限制因素',
        text: '当某个条件不足时，它就成为限制因素。此时再增加其他条件，光合速率也不会明显提高。',
      },
      {
        term: '光照与 CO₂',
        text: '光照增强，速率先上升后趋于饱和；CO₂ 浓度也有类似的饱和曲线。',
      },
      {
        term: '温度与酶',
        text: '光合作用需要酶催化。温度过低酶活性低，温度过高酶会变性，最适温度通常在 25 ℃ 左右。',
      },
    ],
    tips: ['先把光照调到很低，观察气泡变少', '逐渐增加 CO₂ 浓度，找出限制因素', '把温度调到 40 ℃ 以上，看看速率如何变化', '对比三个因素，谁最接近饱和'],
  },
  prism: {
    id: 'prism',
    subjectId: 'optics',
    title: '棱镜色散',
    tagline: '一束白光穿过三棱镜，为什么会散成彩虹？',
    knowledge: [
      {
        term: '折射与色散',
        text: '不同颜色的光在同一介质中折射率不同，紫光偏折最大、红光最小，于是白光被分开。',
      },
      {
        term: '折射定律',
        text: 'n₁sinθ₁ = n₂sinθ₂。光从空气进入玻璃时向法线偏折，从玻璃射出时远离法线。',
      },
      {
        term: '棱镜的偏向角',
        text: '光穿过顶角为 A 的棱镜，偏向角 δ = i₁ + i₂ − A。入射角改变时，偏向角先减小后增大。',
      },
      {
        term: '生活中的色散',
        text: '彩虹是阳光在小水滴中折射、反射再折射形成的；光盘表面的彩色也是色散。',
      },
    ],
    tips: ['拖动入射角，观察七色光带如何展开', '比较红光与紫光的偏折程度', '把入射角调到很小，看看光线是否还能射出', '思考：为什么天空是蓝色、晚霞是红色？'],
  },
}

Object.assign(DEMOS, EXTRA_DEMOS)

for (const lesson of ALL_LESSONS) {
  DEMOS[lesson.id] = {
    ...lesson,
    grade: lesson.grade || LESSON_GRADES[lesson.id] || '高一',
    kind: 'lesson',
  }
}

for (const demo of Object.values(DEMOS)) {
  if (demo.subjectId === 'optics') demo.subjectId = 'physics'
  if (!demo.grade) demo.grade = DEMO_GRADES[demo.id] || '八年级'
}

export const DEMO_LIST = Object.values(DEMOS)

// 指定年级“真实存在”的学科：该年级至少有一节课程或实验，且学段匹配。
export function subjectsForGrade(grade) {
  if (!grade || !GRADE_STAGE[grade]) return SUBJECTS
  return SUBJECTS.filter(
    (subject) =>
      (!subject.stages || subject.stages.includes(GRADE_STAGE[grade])) &&
      DEMO_LIST.some((demo) => demo.subjectId === subject.id && demo.grade === grade),
  )
}

// 年级访问控制：用户设置了年级后，只能访问该年级的课程与实验。
export function demoAllowedForGrade(demo, grade) {
  if (!grade || !GRADE_ORDER.includes(grade)) return true
  if (!demo) return false
  return demo.grade === grade
}

export function getSubject(id) {
  return SUBJECTS.find((s) => s.id === id)
}

export function getDemo(id) {
  return DEMOS[id]
}

export function demosOfSubject(subjectId, grade = '全部') {
  return DEMO_LIST.filter(
    (d) => d.subjectId === subjectId && (grade === '全部' || d.grade === grade),
  )
}

export function gradesOfSubject(subjectId) {
  const set = new Set(DEMO_LIST.filter((d) => d.subjectId === subjectId).map((d) => d.grade))
  return GRADE_ORDER.filter((grade) => set.has(grade))
}

export function gradeStage(grade) {
  return GRADE_STAGE[grade] || ''
}

// 某个学科的全部知识点，按课程顺序展开。练习页的「知识点速查」用它。
export function knowledgeOfSubject(subjectId) {
  return demosOfSubject(subjectId).flatMap((demo) =>
    (demo.knowledge || []).map((point, index) => ({
      ...point,
      id: `${demo.id}-k${index + 1}`,
      demoId: demo.id,
      courseTitle: demo.title,
      grade: demo.grade,
      subjectId: demo.subjectId,
    })),
  )
}

export function countKnowledge(subjectId) {
  return knowledgeOfSubject(subjectId).length
}

// 同一学科里标题相同的互动演示与图文课程视为同一个知识主题。
export function groupCourseRows(demos) {
  const map = new Map()
  const order = []
  for (const demo of demos) {
    const key = `${demo.subjectId}|${demo.title}`
    if (!map.has(key)) {
      map.set(key, {
        key,
        title: demo.title,
        grade: demo.grade,
        subjectId: demo.subjectId,
        items: [],
      })
      order.push(key)
    }
    map.get(key).items.push(demo)
  }
  return order.map((key) => {
    const group = map.get(key)
    const demoItem = group.items.find((d) => d.kind !== 'lesson') || null
    const lesson = group.items.find((d) => d.kind === 'lesson') || null
    return {
      ...group,
      demo: demoItem,
      lesson,
      primary: demoItem || lesson || group.items[0],
    }
  })
}

// 找到同一学科、同一标题的另一版本（互动演示 ↔ 图文课程）。
export function findTwinDemo(demo) {
  if (!demo) return null
  return (
    DEMO_LIST.find(
      (d) => d.id !== demo.id && d.subjectId === demo.subjectId && d.title === demo.title,
    ) || null
  )
}

// 对外展示口径：知识主题数（按学科 + 标题去重）、互动实验数、课程练习数。
export const TOPIC_COUNT = new Set(DEMO_LIST.map((d) => `${d.subjectId}|${d.title}`)).size
export const INTERACTIVE_COUNT = DEMO_LIST.filter((d) => d.kind !== 'lesson').length

export { GRADE_ORDER, GRADE_STAGE }
