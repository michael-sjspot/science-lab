// 试卷中心：按「年级 + 学科」确定性生成单元卷、期中卷、期末卷与增强卷。
// 组卷只使用该年级、该学科的题目，保证有年级的用户不会看到其他年级的内容。
import {
  GRADE_STAGE,
  subjectsForGrade,
  demosOfSubject,
  getSubject,
} from './subjects.js'
import { questionsForGrade } from './questions.js'

export const EXAM_TYPES = [
  {
    id: 'unit',
    label: '单元卷',
    short: '单元',
    desc: '跟着教材单元走，每学完一个单元就做一套 20 题 100 分整卷。',
    icon: '📘',
  },
  {
    id: 'midterm',
    label: '期中卷',
    short: '期中',
    desc: '覆盖前半学期课程，20 题 100 分整卷检查阶段性掌握情况。',
    icon: '📗',
  },
  {
    id: 'final',
    label: '期末卷',
    short: '期末',
    desc: '覆盖整个年级的课程，20 题 100 分整卷适合期末总复习。',
    icon: '📙',
  },
  {
    id: 'enhanced',
    label: '增强卷',
    short: '增强',
    desc: '30 题 150 分整卷，题量更大、综合题更多，适合学有余力时冲高分。',
    icon: '🔥',
  },
]

const CN_NUMBERS = ['一', '二', '三', '四', '五', '六', '七', '八', '九', '十', '十一', '十二']

function splitEven(list, count) {
  const n = Math.max(1, Math.min(count, list.length || 1))
  const result = []
  let start = 0
  for (let i = 0; i < n; i += 1) {
    const size = Math.ceil((list.length - start) / (n - i))
    result.push(list.slice(start, start + size))
    start += size
  }
  return result.filter((group) => group.length > 0)
}

function durationFor(questionCount, factor = 1.3) {
  if (!questionCount) return 10
  return Math.max(10, Math.ceil((questionCount * factor) / 5) * 5)
}

function enhanceDuration(questionCount) {
  return Math.max(15, Math.ceil((questionCount * 1.8) / 5) * 5)
}

// 把某个课程范围内的题按课程轮流取出，保证一张卷子覆盖尽量多的课程。
function interleave(range, demoQuestions, general) {
  const groups = range
    .map((demo) => demoQuestions.get(demo.id) || [])
    .filter((list) => list.length > 0)
  const out = []
  const seen = new Set()
  let round = 0
  while (groups.some((list) => list.length > round)) {
    for (const list of groups) {
      const q = list[round]
      if (q && !seen.has(q.id)) {
        seen.add(q.id)
        out.push(q)
      }
    }
    round += 1
  }
  for (const q of general) {
    if (!seen.has(q.id)) {
      seen.add(q.id)
      out.push(q)
    }
  }
  return out
}

function uniqueById(list) {
  const seen = new Set()
  return list.filter((q) => {
    if (seen.has(q.id)) return false
    seen.add(q.id)
    return true
  })
}

function makePaper({ id, type, name, description, questions, durationMin, extra }) {
  return {
    id,
    type,
    typeLabel: EXAM_TYPES.find((t) => t.id === type)?.label || '试卷',
    name,
    description,
    durationMin,
    questions,
    questionCount: questions.length,
    totalScore: questions.length * 5,
    ...extra,
  }
}

// 某年级有可用试卷的学科列表（只含该年级真实存在且题库有题的学科）。
export function getExamSubjects(grade) {
  if (!GRADE_STAGE[grade]) return []
  return subjectsForGrade(grade).filter(
    (subject) => questionsForGrade(subject.id, grade).length > 0,
  )
}

// 列出某年级某学科的全部试卷（单元卷 + 期中卷 + 期末卷 + 增强卷）。
export function getExamPapers(subjectId, grade) {
  const subject = getSubject(subjectId)
  if (!subject || !GRADE_STAGE[grade]) return []
  const all = questionsForGrade(subjectId, grade)
  if (!all.length) return []
  const demos = demosOfSubject(subjectId, grade)
  const demoQuestions = new Map()
  const general = []
  for (const q of all) {
    if (q.demoId) {
      if (!demoQuestions.has(q.demoId)) demoQuestions.set(q.demoId, [])
      demoQuestions.get(q.demoId).push(q)
    } else {
      general.push(q)
    }
  }

  const papers = []

  // ---------- 单元卷 ----------
  const unitCount = demos.length
    ? Math.min(Math.max(1, Math.ceil(demos.length / 3)), Math.max(1, Math.floor(all.length / 5)))
    : Math.max(1, Math.ceil(all.length / 8))
  if (demos.length) {
    const unitDemos = splitEven(demos, unitCount)
    unitDemos.forEach((range, index) => {
      let questions = uniqueById(interleave(range, demoQuestions, []))
      // 单元卷是整套 20 题整卷：优先只用本单元课程题目，题量不足时用同年级同学科题目补足。
      if (questions.length < 20) {
        const ownIds = new Set(questions.map((q) => q.id))
        const fill = all.filter((q) => !ownIds.has(q.id))
        questions = uniqueById([...questions, ...fill]).slice(0, Math.min(20, all.length))
      } else {
        questions = questions.slice(0, 20)
      }
      if (questions.length < 3) questions = all.slice(0, Math.min(5, all.length))
      const rangeLabel =
        range.length <= 2
          ? range.map((d) => d.title).join('、')
          : `${range[0].title} 等 ${range.length} 个知识主题`
      papers.push(
        makePaper({
          id: `unit-${index + 1}`,
          type: 'unit',
          name: `${grade}${subject.name} · 第${CN_NUMBERS[index] || index + 1}单元检测卷`,
          description: `覆盖「${rangeLabel}」，${questions.length} 题 ${questions.length * 5} 分整卷，建议用时 ${durationFor(questions.length)} 分钟。`,
          questions,
          durationMin: durationFor(questions.length),
          extra: { unitIndex: index + 1, unitLabel: `第${CN_NUMBERS[index] || index + 1}单元`, rangeTitle: rangeLabel },
        }),
      )
    })
  } else {
    // 没有课程信息的学科（只有综合题）：按题目顺序分成单元卷。
    const chunks = splitEven(all, Math.max(1, Math.ceil(all.length / 8))).slice(0, 4)
    chunks.forEach((questions, index) => {
      papers.push(
        makePaper({
          id: `unit-${index + 1}`,
          type: 'unit',
          name: `${grade}${subject.name} · 第${CN_NUMBERS[index] || index + 1}单元检测卷`,
          description: `综合检测第 ${index + 1} 组知识点，${questions.length} 题 ${questions.length * 5} 分整卷，建议用时 ${durationFor(questions.length)} 分钟。`,
          questions,
          durationMin: durationFor(questions.length),
          extra: { unitIndex: index + 1, unitLabel: `第${CN_NUMBERS[index] || index + 1}单元` },
        }),
      )
    })
  }

  // ---------- 期中卷 ----------
  // 期中卷同样是整套 20 题整卷，覆盖前半学期课程并均衡抽题。
  let midQuestions
  if (demos.length) {
    const half = Math.max(1, Math.ceil(demos.length / 2))
    const base = uniqueById(interleave(demos.slice(0, half), demoQuestions, general))
    const ids = new Set(base.map((q) => q.id))
    midQuestions = uniqueById([
      ...base,
      ...all.filter((q) => !ids.has(q.id)),
    ]).slice(0, Math.min(20, all.length))
  } else {
    midQuestions = all.slice(0, Math.min(20, all.length))
  }
  if (midQuestions.length >= 3) {
    papers.push(
      makePaper({
        id: 'midterm',
        type: 'midterm',
        name: `${grade}${subject.name} · 期中综合卷`,
        description: `覆盖前半学期课程，${midQuestions.length} 题 ${midQuestions.length * 5} 分整卷，建议用时 ${durationFor(midQuestions.length)} 分钟。`,
        questions: midQuestions,
        durationMin: durationFor(midQuestions.length),
        extra: { half: true },
      }),
    )
  }

  // ---------- 期末卷 ----------
  let finalQuestions = demos.length
    ? interleave(demos, demoQuestions, general)
    : [...all]
  finalQuestions = uniqueById(finalQuestions).slice(0, 20)
  if (finalQuestions.length < 3) finalQuestions = all.slice(0, Math.min(20, all.length))
  papers.push(
    makePaper({
      id: 'final',
      type: 'final',
      name: `${grade}${subject.name} · 期末总复习卷`,
      description: `覆盖整个${grade}课程，${finalQuestions.length} 题 ${finalQuestions.length * 5} 分整卷，建议用时 ${durationFor(finalQuestions.length)} 分钟。`,
      questions: finalQuestions,
      durationMin: durationFor(finalQuestions.length),
      extra: { full: true },
    }),
  )

  // ---------- 增强卷 ----------
  const enhancedQuestions = uniqueById([
    ...general,
    ...interleave(demos, demoQuestions, []),
    ...all,
  ]).slice(0, 30)
  papers.push(
    makePaper({
      id: 'enhanced',
      type: 'enhanced',
      name: `${grade}${subject.name} · 增强卷（冲高分）`,
      description: `覆盖整个${grade}课程，综合题更多、题量更大，${enhancedQuestions.length} 题 ${enhancedQuestions.length * 5} 分整卷，建议用时 ${enhanceDuration(enhancedQuestions.length)} 分钟。`,
      questions: enhancedQuestions,
      durationMin: enhanceDuration(enhancedQuestions.length),
      extra: { enhanced: true },
    }),
  )

  return papers
}

export function getExamPaper(subjectId, grade, paperId) {
  return getExamPapers(subjectId, grade).find((paper) => paper.id === paperId) || null
}

// 统计某年级所有学科全部试卷的粗略信息（教材/试卷中心首页用）。
export function countPapersForGrade(grade) {
  return getExamSubjects(grade).reduce((sum, subject) => sum + getExamPapers(subject.id, grade).length, 0)
}

export { GRADE_STAGE }
