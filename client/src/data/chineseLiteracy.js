// 语文识字卡：按小学语文课文一一对应组织，供「语文生字词」页面的识字学习与识字测验使用。
// 每个生字包含拼音、部首、笔画、结构、组词与识字提示；题目全部由字卡自动生成。

import { CHINESE_LITERACY_G123 } from './chineseLiteracy-g123.js'
import { CHINESE_LITERACY_G456 } from './chineseLiteracy-g456.js'

export const CHINESE_LITERACY = [...CHINESE_LITERACY_G123, ...CHINESE_LITERACY_G456]

export const LITERACY_GRADE_ORDER = ['一年级', '二年级', '三年级', '四年级', '五年级', '六年级']

export const LITERACY_STRUCTURES = ['独体字', '上下', '左右', '半包围', '全包围', '左中右', '上中下']

export function literacyGrades() {
  return LITERACY_GRADE_ORDER.filter((grade) => CHINESE_LITERACY.some((item) => item.grade === grade))
}

export function literacyBooksForGrade(grade) {
  const books = new Map()
  for (const item of CHINESE_LITERACY) {
    if (grade && item.grade !== grade) continue
    if (!books.has(item.book)) {
      books.set(item.book, { id: item.short, grade: item.grade, name: item.book, short: item.short, lessons: [] })
    }
    books.get(item.book).lessons.push({ lessonId: item.lessonId, title: item.title })
  }
  return [...books.values()]
}

export function literacyStats() {
  const lessons = CHINESE_LITERACY.length
  const chars = CHINESE_LITERACY.reduce((sum, item) => sum + item.chars.length, 0)
  const books = new Set(CHINESE_LITERACY.map((item) => item.book)).size
  return { books, lessons, chars }
}

// 收集符合年级 / 册次 / 课文条件的识字卡，附带出处信息。
export function collectLiteracy({ grade = '', bookId = 'all', lessonId = 'all' } = {}) {
  const result = []
  for (const item of CHINESE_LITERACY) {
    if (grade && item.grade !== grade) continue
    if (bookId !== 'all' && item.short !== bookId) continue
    if (lessonId !== 'all' && item.lessonId !== lessonId) continue
    for (const char of item.chars) {
      result.push({
        ...char,
        grade: item.grade,
        bookId: item.short,
        bookName: item.book,
        lessonId: item.lessonId,
        unitId: item.lessonId,
        lessonTitle: item.title,
        unitName: item.title,
      })
    }
  }
  return result
}

function shuffle(list) {
  const copy = [...list]
  for (let i = copy.length - 1; i > 0; i -= 1) {
    const j = Math.floor(Math.random() * (i + 1))
    ;[copy[i], copy[j]] = [copy[j], copy[i]]
  }
  return copy
}

function pickDistinct(pool, count, exclude = []) {
  const banned = new Set(exclude)
  const out = []
  for (const item of shuffle(pool)) {
    if (out.length >= count) break
    if (banned.has(item)) continue
    banned.add(item)
    out.push(item)
  }
  return out
}

function makeOptions(correct, distractors) {
  const options = shuffle([correct, ...distractors])
  return { options, answer: options.indexOf(correct) }
}

function explain(item, extra = '') {
  const tip = item.tip ? ` ${item.tip}` : ''
  return `${extra}「${item.char}」读 ${item.pinyin}，部首是“${item.radical}”，共 ${item.strokes} 画，结构为${item.structure}。组词：${item.words.join('、')}。${tip}`.trim()
}

function buildQuestion(type, item, allItems) {
  const restChars = allItems.filter((x) => x.char !== item.char)
  const restItems = restChars
  if (type === 'pinyin-to-char') {
    const others = []
    for (const x of shuffle(restChars)) {
      if (x.char === item.char || x.pinyin === item.pinyin) continue
      others.push(x.char)
      if (others.length >= 3) break
    }
    if (others.length < 3) return null
    const { options, answer } = makeOptions(item.char, others)
    return {
      type,
      typeLabel: '看拼音选字',
      stem: `拼音「${item.pinyin}」对应下面哪个汉字？`,
      options,
      answer,
      explanation: explain(item, `拼音 ${item.pinyin} 对应汉字「${item.char}」。`),
    }
  }
  if (type === 'char-to-pinyin') {
    const others = []
    for (const x of shuffle(restChars)) {
      if (x.pinyin === item.pinyin) continue
      others.push(x.pinyin)
      if (others.length >= 3) break
    }
    if (others.length < 3) return null
    const { options, answer } = makeOptions(item.pinyin, others)
    return {
      type,
      typeLabel: '汉字选读音',
      stem: `汉字「${item.char}」的正确读音是？`,
      options,
      answer,
      explanation: explain(item, `「${item.char}」的正确读音是 ${item.pinyin}。`),
    }
  }
  if (type === 'stroke-count') {
    const numbers = new Set([item.strokes])
    for (const delta of [1, -1, 2, -2, 3]) {
      const n = item.strokes + delta
      if (n >= 1) numbers.add(n)
      if (numbers.size >= 4) break
    }
    while (numbers.size < 4) numbers.add(Math.max(1, item.strokes + numbers.size + 4))
    const strings = [...numbers].map((n) => `${n} 画`)
    const { options, answer } = makeOptions(
      `${item.strokes} 画`,
      strings.filter((s) => s !== `${item.strokes} 画`).slice(0, 3),
    )
    return {
      type,
      typeLabel: '数笔画',
      stem: `汉字「${item.char}」一共有几画？`,
      options,
      answer,
      explanation: explain(item, `按规范笔顺书写，「${item.char}」共 ${item.strokes} 画。`),
    }
  }
  if (type === 'radical') {
    const others = pickDistinct(
      restChars.map((x) => x.radical).filter((r) => r !== item.radical),
      3,
    )
    if (others.length < 3) return null
    const { options, answer } = makeOptions(item.radical, others)
    return {
      type,
      typeLabel: '找部首',
      stem: `汉字「${item.char}」的部首是什么？`,
      options,
      answer,
      explanation: explain(item, `「${item.char}」的部首是“${item.radical}”。`),
    }
  }
  if (type === 'structure') {
    const others = pickDistinct(
      LITERACY_STRUCTURES.filter((s) => s !== item.structure),
      3,
    )
    const { options, answer } = makeOptions(item.structure, others)
    return {
      type,
      typeLabel: '辨结构',
      stem: `汉字「${item.char}」是什么结构？`,
      options,
      answer,
      explanation: explain(item, `「${item.char}」是${item.structure}的字。`),
    }
  }
  if (type === 'char-in-word') {
    const correct = item.words[Math.floor(Math.random() * item.words.length)]
    const others = pickDistinct(
      restItems.flatMap((x) => x.words).filter((w) => !w.includes(item.char)),
      3,
    )
    if (others.length < 3) return null
    const { options, answer } = makeOptions(correct, others)
    return {
      type,
      typeLabel: '组词选字',
      stem: `下面哪个词语中含有「${item.char}」？`,
      options,
      answer,
      explanation: explain(item, `「${correct}」中含有「${item.char}」。`),
    }
  }
  return null
}

const LITERACY_TYPES = ['pinyin-to-char', 'char-to-pinyin', 'stroke-count', 'radical', 'structure', 'char-in-word']

// 随机生成一组识字题：默认 10 题，尽量覆盖不同生字与不同题型。
export function buildLiteracyQuiz({ grade = '', bookId = 'all', lessonId = 'all', count = 10 } = {}) {
  const items = collectLiteracy({ grade, bookId, lessonId })
  if (items.length < 1) return []
  if (items.length < 4) return []
  const questions = []
  const used = new Set()
  const typeOrder = shuffle(LITERACY_TYPES)
  let typeIndex = 0
  // 同一个生字可以出不同题型的题目；多轮遍历，保证单课 4~5 个生字也能凑满一组题。
  for (let round = 0; round < LITERACY_TYPES.length && questions.length < count; round += 1) {
    for (const item of shuffle(items)) {
      if (questions.length >= count) break
      for (let attempt = 0; attempt < LITERACY_TYPES.length; attempt += 1) {
        const type = typeOrder[(typeIndex + attempt) % typeOrder.length]
        const key = `${item.char}|${type}`
        if (used.has(key)) continue
        const base = buildQuestion(type, item, items)
        if (!base) continue
        used.add(key)
        typeIndex = (typeIndex + attempt + 1) % typeOrder.length
        questions.push({
          id: `cl-${questions.length + 1}-${item.char}-${type}`,
          ...base,
          word: item.char,
          pinyin: item.pinyin,
          meaning: `部首：${item.radical} · ${item.strokes} 画 · ${item.structure} · 组词：${item.words.join('、')}`,
          tip: item.tip || '',
          grade: item.grade,
          bookId: item.bookId,
          bookName: item.bookName,
          unitId: item.lessonId,
          unitName: item.lessonTitle,
          lessonId: item.lessonId,
        })
        break
      }
    }
  }
  return questions
}
