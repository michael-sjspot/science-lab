// 教材版本与教材目录：同一套课程按「版本 → 年级 → 学科 → 册次 → 单元 → 课程」组织，
// 供教材中心与学科页选教材使用。课程内容与互动实验直接复用现有 DEMOS，不重复造数据。
import {
  GRADE_STAGE,
  GRADE_ORDER,
  demosOfSubject,
  getSubject,
} from './subjects.js'

const ALL_STAGES = ['小学', '初中', '高中']
const SUBJECTS_WITH_TEXTBOOK = [
  'chinese',
  'math',
  'english',
  'science',
  'physics',
  'chemistry',
  'biology',
  'geography',
  'history',
  'morality',
]

export const TEXTBOOK_SUBJECTS = SUBJECTS_WITH_TEXTBOOK

// 教材版本列表：每个版本有自己的学科范围、单元规模和特色说明。
// 为了满足“每本教材的学科和课程超级齐全”，各版本都覆盖小学到高中。
export const TEXTBOOK_VERSIONS = [
  {
    id: 'renjiao',
    name: '人教版（统编）',
    short: '人教',
    publisher: '人民教育出版社',
    stages: ALL_STAGES,
    subjects: SUBJECTS_WITH_TEXTBOOK,
    unitSize: 3,
    color: '#dc2626',
    intro: '全国使用最广的版本，语文、历史、道德与法治采用统编教材，学科覆盖最完整。',
  },
  {
    id: 'beishida',
    name: '北师大版',
    short: '北师大',
    publisher: '北京师范大学出版社',
    stages: ALL_STAGES,
    subjects: SUBJECTS_WITH_TEXTBOOK,
    unitSize: 2,
    color: '#2563eb',
    intro: '重视探究与数学建模，理科单元层次清晰，适合自主阅读和探究式学习。',
  },
  {
    id: 'sujiao',
    name: '苏教版',
    short: '苏教',
    publisher: '江苏凤凰教育出版社',
    stages: ALL_STAGES,
    subjects: SUBJECTS_WITH_TEXTBOOK,
    unitSize: 2,
    color: '#0891b2',
    intro: '江苏等地区常用，理科实验与探究活动丰富，单元结构紧凑。',
  },
  {
    id: 'waiyan',
    name: '外研版',
    short: '外研',
    publisher: '外语教学与研究出版社',
    stages: ALL_STAGES,
    subjects: ['english'],
    unitSize: 2,
    color: '#7c3aed',
    intro: '以真实语境和任务型活动见长，主打英语学科，听说读写能力并重。',
  },
  {
    id: 'xiangjiao',
    name: '湘教版',
    short: '湘教',
    publisher: '湖南教育出版社',
    stages: ALL_STAGES,
    subjects: ['geography', 'math', 'english', 'chemistry', 'biology'],
    unitSize: 2,
    color: '#059669',
    intro: '地理与数学特色鲜明，地图、案例与生活情境资源丰富。',
  },
  {
    id: 'huadong',
    name: '华师大版',
    short: '华师大',
    publisher: '华东师范大学出版社',
    stages: ALL_STAGES,
    subjects: ['math', 'history', 'geography', 'physics', 'chemistry', 'biology'],
    unitSize: 3,
    color: '#d97706',
    intro: '数学与人文社科见长，注重思维过程与史料阅读。',
  },
  {
    id: 'hujiao',
    name: '沪教版',
    short: '沪教',
    publisher: '上海教育出版社',
    stages: ALL_STAGES,
    subjects: ['math', 'english', 'physics', 'chemistry', 'science', 'biology', 'geography'],
    unitSize: 2,
    color: '#0ea5e9',
    intro: '上海等地区常用，英语与理科编排紧凑，强调应用与实践。',
  },
  {
    id: 'zhejiao',
    name: '浙教版',
    short: '浙教',
    publisher: '浙江教育出版社',
    stages: ALL_STAGES,
    subjects: ['math', 'science', 'physics', 'chemistry', 'biology'],
    unitSize: 2,
    color: '#16a34a',
    intro: '浙江等地区常用，以综合科学课程闻名，实验探究设计突出。',
  },
  {
    id: 'yuelu',
    name: '岳麓版',
    short: '岳麓',
    publisher: '岳麓书社',
    stages: ALL_STAGES,
    subjects: ['history', 'morality', 'chinese'],
    unitSize: 2,
    color: '#b45309',
    intro: '历史与人文社科特色版本，史料阅读与思辨问题丰富。',
  },
  {
    id: 'kepu',
    name: '教科版',
    short: '教科',
    publisher: '教育科学出版社',
    stages: ALL_STAGES,
    subjects: ['science', 'physics', 'biology', 'english'],
    unitSize: 2,
    color: '#475569',
    intro: '科学探究设计突出，适合动手观察、记录与自主实验。',
  },
]

const CN_NUMBERS = ['一', '二', '三', '四', '五', '六', '七', '八', '九', '十', '十一', '十二']

function isLowerVolume(demo) {
  const id = String(demo?.id || '')
  const text = `${demo?.title || ''} ${demo?.tagline || ''}`
  return /g\d+b/.test(id) || /下册/.test(text)
}

// 册次划分：六年级带 g6b 标记的课程归入下册；其余年级与学科按课程顺序前后分册，
// 课程很少时合并为全一册。
export function splitVolumes(demos, grade) {
  if (!demos?.length) return []
  const hasExplicitLower = demos.some(isLowerVolume)
  if (hasExplicitLower) {
    const upper = demos.filter((d) => !isLowerVolume(d))
    const lower = demos.filter(isLowerVolume)
    return [
      upper.length ? { id: 'upper', name: `${grade}上册`, demos: upper } : null,
      lower.length ? { id: 'lower', name: `${grade}下册`, demos: lower } : null,
    ].filter(Boolean)
  }
  if (demos.length <= 2) return [{ id: 'full', name: `${grade}全一册`, demos }]
  const half = Math.ceil(demos.length / 2)
  return [
    { id: 'upper', name: `${grade}上册`, demos: demos.slice(0, half) },
    { id: 'lower', name: `${grade}下册`, demos: demos.slice(half) },
  ]
}

export function getTextbookVersion(versionId) {
  return TEXTBOOK_VERSIONS.find((v) => v.id === versionId) || null
}

// 某年级、某学科可选的教材版本。
export function textbookVersionsFor(grade, subjectId) {
  const stage = GRADE_STAGE[grade]
  if (!stage || !subjectId) return []
  return TEXTBOOK_VERSIONS.filter(
    (v) =>
      v.subjects.includes(subjectId) &&
      v.stages.includes(stage) &&
      demosOfSubject(subjectId, grade).length > 0,
  )
}

// 构建一本教材：包含册次、单元与每节课（直接引用 DEMOS 的对象）。
export function buildTextbook(versionOrId, grade, subjectId) {
  const version =
    typeof versionOrId === 'string' ? getTextbookVersion(versionOrId) : versionOrId
  if (!version || !grade || !subjectId) return null
  const stage = GRADE_STAGE[grade]
  if (!stage || !version.stages.includes(stage) || !version.subjects.includes(subjectId)) return null
  const demos = demosOfSubject(subjectId, grade)
  if (!demos.length) return null
  const unitSize = Math.max(1, version.unitSize || 2)
  const volumes = splitVolumes(demos, grade).map((volume, volumeIndex) => {
    const units = []
    for (let i = 0; i < volume.demos.length; i += unitSize) {
      const lessons = volume.demos.slice(i, i + unitSize)
      const number = units.length + 1
      units.push({
        id: `${volume.id}-u${number}`,
        index: number,
        title: `第${CN_NUMBERS[number - 1] || number}单元 · ${lessons[0].title}`,
        lessons,
      })
    }
    return {
      ...volume,
      index: volumeIndex + 1,
      units,
    }
  })
  return {
    versionId: version.id,
    versionName: version.name,
    publisher: version.publisher,
    grade,
    subjectId,
    volumes,
    lessonCount: demos.length,
    unitCount: volumes.reduce((sum, v) => sum + v.units.length, 0),
  }
}

// 给教材中心首页用：列出某个年级全部学科、全部可用版本的教材概览。
export function textbooksForGrade(grade, subjectId = '') {
  if (!GRADE_STAGE[grade]) return []
  const subjectIds = subjectId ? [subjectId] : SUBJECTS_WITH_TEXTBOOK
  const list = []
  for (const sid of subjectIds) {
    const subject = getSubject(sid)
    if (!subject) continue
    for (const version of textbookVersionsFor(grade, sid)) {
      const book = buildTextbook(version, grade, sid)
      if (book) list.push({ ...book, subjectName: subject.name, subjectIcon: subject.icon })
    }
  }
  return list
}

// 所有年级 × 学科 × 版本的总览（用于教材中心统计与全量目录）。
export function allTextbooks() {
  return GRADE_ORDER.flatMap((grade) => textbooksForGrade(grade))
}

const STORAGE_PREFIX = 'zhili:textbook:'

export function textbookStorageKey(grade, subjectId) {
  return `${STORAGE_PREFIX}${grade}:${subjectId}`
}

export function getSavedTextbookVersion(grade, subjectId) {
  if (typeof window === 'undefined' || !grade || !subjectId) return ''
  try {
    return window.localStorage.getItem(textbookStorageKey(grade, subjectId)) || ''
  } catch {
    return ''
  }
}

export function saveTextbookVersion(grade, subjectId, versionId) {
  if (typeof window === 'undefined' || !grade || !subjectId) return
  try {
    window.localStorage.setItem(textbookStorageKey(grade, subjectId), versionId)
  } catch {
    /* 隐私模式或存储不可用时忽略 */
  }
}
