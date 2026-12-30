import { db } from './db.js'

// 与服务端保持一致的演示清单，用于统计各学科的探索进度。
// 互动演示在这里列出；每节课程（如 physics-xxx）按学科前缀额外统计。
export const SUBJECT_DEMOS = {
  physics: ['pendulum', 'projectile', 'circuit', 'freefall', 'spring', 'collision', 'buoyancy', 'lever', 'pulley', 'wave'],
  chemistry: ['atom', 'titration', 'ph', 'electrolysis', 'combustion', 'precipitate', 'metal', 'diffusion', 'solubility', 'battery'],
  biology: ['cell', 'genetics', 'photosynthesis', 'enzyme', 'osmosis', 'respiration', 'bloodtype', 'foodchain', 'population', 'mitosis'],
  optics: ['lens', 'bench', 'prism', 'reflection', 'refraction', 'planemirror', 'pinhole', 'concavelens', 'fiber', 'colormix'],
  math: [],
  chinese: [],
  english: [],
  science: [],
  morality: [],
}

export const BADGE_GROUPS = ['学习', '练习', '社区', '工坊', '社交']

export const BADGES = [
  {
    id: 'first-demo',
    name: '初次实验',
    desc: '打开第一个交互演示',
    icon: '🔬',
    tier: 'bronze',
    group: '学习',
    metric: 'demoCount',
    goal: 1,
  },
  {
    id: 'explore-physics',
    name: '物理探索者',
    desc: '完成物理 50 个课程或实验',
    icon: '⚛️',
    tier: 'silver',
    group: '学习',
    metric: 'subjectCounts.physics',
    goal: 50,
  },
  {
    id: 'explore-chemistry',
    name: '化学探索者',
    desc: '完成化学 50 个课程或实验',
    icon: '🧪',
    tier: 'silver',
    group: '学习',
    metric: 'subjectCounts.chemistry',
    goal: 50,
  },
  {
    id: 'explore-biology',
    name: '生物探索者',
    desc: '完成生物 50 个课程或实验',
    icon: '🧬',
    tier: 'silver',
    group: '学习',
    metric: 'subjectCounts.biology',
    goal: 50,
  },
  {
    id: 'explore-optics',
    name: '光学探索者',
    desc: '完成光学 50 个课程或实验',
    icon: '🔭',
    tier: 'silver',
    group: '学习',
    metric: 'subjectCounts.optics',
    goal: 50,
  },
  {
    id: 'explore-math',
    name: '数学探索者',
    desc: '学完数学全部 160 节课程',
    icon: '📐',
    tier: 'silver',
    group: '学习',
    metric: 'subjectCounts.math',
    goal: 160,
  },
  {
    id: 'all-demos',
    name: '全能学者',
    desc: '累计完成 360 个课程或实验',
    icon: '🏆',
    tier: 'gold',
    group: '学习',
    metric: 'demoCount',
    goal: 360,
  },
  {
    id: 'first-practice',
    name: '练习起步',
    desc: '完成第一次随堂练习',
    icon: '✏️',
    tier: 'bronze',
    group: '练习',
    metric: 'practiceAttempts',
    goal: 1,
  },
  {
    id: 'practice-50',
    name: '五十题',
    desc: '累计完成 50 道练习',
    icon: '📘',
    tier: 'silver',
    group: '练习',
    metric: 'practiceQuestions',
    goal: 50,
  },
  {
    id: 'practice-100',
    name: '百题斩',
    desc: '累计完成 100 道练习',
    icon: '📚',
    tier: 'gold',
    group: '练习',
    metric: 'practiceQuestions',
    goal: 100,
  },
  {
    id: 'perfect',
    name: '满分答卷',
    desc: '一套学科练习全部答对',
    icon: '💯',
    tier: 'silver',
    group: '练习',
    metric: 'perfectCount',
    goal: 1,
  },
  {
    id: 'perfect-5',
    name: '稳如磐石',
    desc: '5 套学科练习全部答对',
    icon: '🛡️',
    tier: 'gold',
    group: '练习',
    metric: 'perfectCount',
    goal: 5,
  },
  {
    id: 'four-subjects',
    name: '五科通练',
    desc: '物理、化学、生物、光学、数学都完成过练习',
    icon: '🌈',
    tier: 'gold',
    group: '练习',
    metric: 'practicedSubjects',
    goal: 5,
  },
  {
    id: 'first-post',
    name: '社区新人',
    desc: '在社区发布第一篇帖子',
    icon: '📝',
    tier: 'bronze',
    group: '社区',
    metric: 'posts',
    goal: 1,
  },
  {
    id: 'liked-10',
    name: '人气作者',
    desc: '帖子累计收到 10 个赞',
    icon: '❤️',
    tier: 'silver',
    group: '社区',
    metric: 'likesReceived',
    goal: 10,
  },
  {
    id: 'first-experiment',
    name: '实验记录家',
    desc: '在工坊保存第一个实验',
    icon: '🧪',
    tier: 'bronze',
    group: '工坊',
    metric: 'experiments',
    goal: 1,
  },
  {
    id: 'experiment-5',
    name: '工坊常客',
    desc: '保存 5 个自由实验',
    icon: '⚗️',
    tier: 'silver',
    group: '工坊',
    metric: 'experiments',
    goal: 5,
  },
  {
    id: 'first-friend',
    name: '并肩学习',
    desc: '结交第一位好友',
    icon: '🤝',
    tier: 'bronze',
    group: '社交',
    metric: 'friends',
    goal: 1,
  },
]

const stmtOwned = db.prepare('SELECT badge_id, earned_at FROM user_badges WHERE user_id = ?')
const stmtInsert = db.prepare('INSERT OR IGNORE INTO user_badges (user_id, badge_id) VALUES (?, ?)')
const stmtCustomBadges = db.prepare(`
  SELECT id, name, description, icon, tier, group_name, metric, goal, active, created_at
  FROM custom_badges
  WHERE active = 1
  ORDER BY id DESC
`)

export const BADGE_TIERS = ['bronze', 'silver', 'gold']

// 站长新建勋章时可选的统计口径，必须与 buildStats 返回的字段一致。
export const BADGE_METRICS = [
  { id: 'demoCount', label: '完成演示 / 课程总数' },
  { id: 'subjectCounts.physics', label: '物理探索数' },
  { id: 'subjectCounts.chemistry', label: '化学探索数' },
  { id: 'subjectCounts.biology', label: '生物探索数' },
  { id: 'subjectCounts.optics', label: '光学探索数' },
  { id: 'subjectCounts.math', label: '数学探索数' },
  { id: 'practiceAttempts', label: '练习次数' },
  { id: 'practiceQuestions', label: '完成的练习题数' },
  { id: 'practiceCorrect', label: '答对的练习题数' },
  { id: 'perfectCount', label: '满分练习套数' },
  { id: 'posts', label: '发帖数' },
  { id: 'likesReceived', label: '帖子获赞数' },
  { id: 'comments', label: '评论数' },
  { id: 'experiments', label: '保存实验数' },
  { id: 'friends', label: '好友数' },
]

const METRIC_IDS = new Set(BADGE_METRICS.map((m) => m.id))

export function isKnownMetric(metric) {
  return METRIC_IDS.has(metric)
}

export function listCustomBadges() {
  return stmtCustomBadges.all().map((row) => ({
    id: row.id,
    name: row.name,
    desc: row.description,
    icon: row.icon,
    tier: row.tier,
    group: row.group_name,
    metric: row.metric,
    goal: row.goal,
    custom: true,
    active: !!row.active,
    createdAt: row.created_at,
  }))
}

// 内置勋章 + 站长发布的勋章，统一参与评定。
export function allBadges() {
  return [...BADGES, ...listCustomBadges()]
}

const stmtPractice = db.prepare(`
  SELECT COUNT(*) AS attempts,
    COALESCE(SUM(total), 0) AS questions,
    COALESCE(SUM(correct), 0) AS correct,
    COALESCE(SUM(CASE WHEN total >= 10 AND correct = total THEN 1 ELSE 0 END), 0) AS perfect,
    COUNT(DISTINCT subject_id) AS subjects
  FROM practice_attempts WHERE user_id = ?
`)
const stmtPosts = db.prepare('SELECT COUNT(*) AS n FROM posts WHERE user_id = ?')
const stmtLikes = db.prepare(`
  SELECT COUNT(*) AS n FROM likes l JOIN posts p ON p.id = l.post_id WHERE p.user_id = ?
`)
const stmtComments = db.prepare('SELECT COUNT(*) AS n FROM comments WHERE user_id = ?')
const stmtExperiments = db.prepare('SELECT COUNT(*) AS n FROM experiments WHERE user_id = ?')
const stmtFriends = db.prepare(`
  SELECT COUNT(*) AS n FROM friendships
  WHERE status = 'accepted' AND (requester_id = ? OR addressee_id = ?)
`)
const stmtDemoIds = db.prepare('SELECT demo_id FROM progress WHERE user_id = ?')

export function buildStats(userId) {
  const demoIds = stmtDemoIds.all(userId).map((r) => r.demo_id)
  const subjectCounts = {}
  for (const [subjectId, ids] of Object.entries(SUBJECT_DEMOS)) {
    const set = new Set(ids)
    const lessonPrefix = `${subjectId}-`
    subjectCounts[subjectId] = demoIds.filter(
      (id) => set.has(id) || id.startsWith(lessonPrefix),
    ).length
  }
  const practice = stmtPractice.get(userId)
  return {
    demoCount: demoIds.length,
    subjectCounts,
    practiceAttempts: practice.attempts,
    practiceQuestions: practice.questions,
    practiceCorrect: practice.correct,
    perfectCount: practice.perfect,
    practicedSubjects: practice.subjects,
    posts: stmtPosts.get(userId).n,
    likesReceived: stmtLikes.get(userId).n,
    comments: stmtComments.get(userId).n,
    experiments: stmtExperiments.get(userId).n,
    friends: stmtFriends.get(userId, userId).n,
  }
}

function metricValue(stats, path) {
  return path.split('.').reduce((value, key) => (value == null ? 0 : value[key]), stats) || 0
}

export function evaluateBadges(userId, stats = buildStats(userId)) {
  const owned = new Set(stmtOwned.all(userId).map((r) => r.badge_id))
  const earned = []
  for (const badge of allBadges()) {
    if (owned.has(badge.id)) continue
    if (metricValue(stats, badge.metric) < badge.goal) continue
    stmtInsert.run(userId, badge.id)
    earned.push(badge)
  }
  return earned
}

export function getBadgeState(userId) {
  const stats = buildStats(userId)
  const newlyEarned = evaluateBadges(userId, stats)
  const owned = new Map(stmtOwned.all(userId).map((r) => [r.badge_id, r.earned_at]))
  return {
    stats,
    newlyEarned,
    badges: allBadges().map((badge) => ({
      ...badge,
      earned: owned.has(badge.id),
      earnedAt: owned.get(badge.id) || null,
      value: Math.min(metricValue(stats, badge.metric), badge.goal),
    })),
  }
}

export function earnedBadgeList(userId) {
  evaluateBadges(userId)
  const owned = new Map(stmtOwned.all(userId).map((r) => [r.badge_id, r.earned_at]))
  return allBadges().filter((b) => owned.has(b.id)).map((b) => ({
    ...b,
    earnedAt: owned.get(b.id),
  }))
}
