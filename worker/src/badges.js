// 徽章体系：与 server/src/badges.js 完全一致，数据库访问改为 async。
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
  { id: 'first-demo', name: '初次实验', desc: '打开第一个交互演示', icon: '🔬', tier: 'bronze', group: '学习', metric: 'demoCount', goal: 1 },
  { id: 'explore-physics', name: '物理探索者', desc: '完成物理 50 个课程或实验', icon: '⚛️', tier: 'silver', group: '学习', metric: 'subjectCounts.physics', goal: 50 },
  { id: 'explore-chemistry', name: '化学探索者', desc: '完成化学 50 个课程或实验', icon: '🧪', tier: 'silver', group: '学习', metric: 'subjectCounts.chemistry', goal: 50 },
  { id: 'explore-biology', name: '生物探索者', desc: '完成生物 50 个课程或实验', icon: '🧬', tier: 'silver', group: '学习', metric: 'subjectCounts.biology', goal: 50 },
  { id: 'explore-optics', name: '光学探索者', desc: '完成光学 50 个课程或实验', icon: '🔭', tier: 'silver', group: '学习', metric: 'subjectCounts.optics', goal: 50 },
  { id: 'explore-math', name: '数学探索者', desc: '学完数学全部 160 节课程', icon: '📐', tier: 'silver', group: '学习', metric: 'subjectCounts.math', goal: 160 },
  { id: 'all-demos', name: '全能学者', desc: '累计完成 360 个课程或实验', icon: '🏆', tier: 'gold', group: '学习', metric: 'demoCount', goal: 360 },
  { id: 'first-practice', name: '练习起步', desc: '完成第一次随堂练习', icon: '✏️', tier: 'bronze', group: '练习', metric: 'practiceAttempts', goal: 1 },
  { id: 'practice-50', name: '五十题', desc: '累计完成 50 道练习', icon: '📘', tier: 'silver', group: '练习', metric: 'practiceQuestions', goal: 50 },
  { id: 'practice-100', name: '百题斩', desc: '累计完成 100 道练习', icon: '📚', tier: 'gold', group: '练习', metric: 'practiceQuestions', goal: 100 },
  { id: 'perfect', name: '满分答卷', desc: '一套学科练习全部答对', icon: '💯', tier: 'silver', group: '练习', metric: 'perfectCount', goal: 1 },
  { id: 'perfect-5', name: '稳如磐石', desc: '5 套学科练习全部答对', icon: '🛡️', tier: 'gold', group: '练习', metric: 'perfectCount', goal: 5 },
  { id: 'four-subjects', name: '五科通练', desc: '物理、化学、生物、光学、数学都完成过练习', icon: '🌈', tier: 'gold', group: '练习', metric: 'practicedSubjects', goal: 5 },
  { id: 'first-post', name: '社区新人', desc: '在社区发布第一篇帖子', icon: '📝', tier: 'bronze', group: '社区', metric: 'posts', goal: 1 },
  { id: 'liked-10', name: '人气作者', desc: '帖子累计收到 10 个赞', icon: '❤️', tier: 'silver', group: '社区', metric: 'likesReceived', goal: 10 },
  { id: 'first-experiment', name: '实验记录家', desc: '在工坊保存第一个实验', icon: '🧪', tier: 'bronze', group: '工坊', metric: 'experiments', goal: 1 },
  { id: 'experiment-5', name: '工坊常客', desc: '保存 5 个自由实验', icon: '⚗️', tier: 'silver', group: '工坊', metric: 'experiments', goal: 5 },
  { id: 'first-friend', name: '并肩学习', desc: '结交第一位好友', icon: '🤝', tier: 'bronze', group: '社交', metric: 'friends', goal: 1 },
]

function metricValue(stats, path) {
  return path.split('.').reduce((value, key) => (value == null ? 0 : value[key]), stats) || 0
}

export function createBadges(db) {
  async function buildStats(userId) {
    const [demoRows, practice, posts, likes, comments, experiments, friends] = await Promise.all([
      db.all('SELECT demo_id FROM progress WHERE user_id = ?', userId),
      db.get(
        `SELECT COUNT(*) AS attempts,
           COALESCE(SUM(total), 0) AS questions,
           COALESCE(SUM(correct), 0) AS correct,
           COALESCE(SUM(CASE WHEN total >= 10 AND correct = total THEN 1 ELSE 0 END), 0) AS perfect,
           COUNT(DISTINCT subject_id) AS subjects
         FROM practice_attempts WHERE user_id = ?`,
        userId,
      ),
      db.get('SELECT COUNT(*) AS n FROM posts WHERE user_id = ?', userId),
      db.get('SELECT COUNT(*) AS n FROM likes l JOIN posts p ON p.id = l.post_id WHERE p.user_id = ?', userId),
      db.get('SELECT COUNT(*) AS n FROM comments WHERE user_id = ?', userId),
      db.get('SELECT COUNT(*) AS n FROM experiments WHERE user_id = ?', userId),
      db.get("SELECT COUNT(*) AS n FROM friendships WHERE status = 'accepted' AND (requester_id = ? OR addressee_id = ?)", userId, userId),
    ])

    const demoIds = demoRows.map((r) => r.demo_id)
    const subjectCounts = {}
    for (const [subjectId, ids] of Object.entries(SUBJECT_DEMOS)) {
      const set = new Set(ids)
      const lessonPrefix = `${subjectId}-`
      subjectCounts[subjectId] = demoIds.filter((id) => set.has(id) || id.startsWith(lessonPrefix)).length
    }

    return {
      demoCount: demoIds.length,
      subjectCounts,
      practiceAttempts: practice.attempts,
      practiceQuestions: practice.questions,
      practiceCorrect: practice.correct,
      perfectCount: practice.perfect,
      practicedSubjects: practice.subjects,
      posts: posts.n,
      likesReceived: likes.n,
      comments: comments.n,
      experiments: experiments.n,
      friends: friends.n,
    }
  }

  async function evaluateBadges(userId, stats = null) {
    const data = stats || (await buildStats(userId))
    const ownedRows = await db.all('SELECT badge_id FROM user_badges WHERE user_id = ?', userId)
    const owned = new Set(ownedRows.map((r) => r.badge_id))
    const earned = []
    const pending = []
    for (const badge of BADGES) {
      if (owned.has(badge.id)) continue
      if (metricValue(data, badge.metric) < badge.goal) continue
      pending.push(badge)
      earned.push(badge)
    }
    if (pending.length) {
      await db.batch(
        pending.map((badge) => ({
          sql: 'INSERT OR IGNORE INTO user_badges (user_id, badge_id) VALUES (?, ?)',
          args: [userId, badge.id],
        })),
      )
    }
    return earned
  }

  async function ownedMap(userId) {
    const rows = await db.all('SELECT badge_id, earned_at FROM user_badges WHERE user_id = ?', userId)
    return new Map(rows.map((r) => [r.badge_id, r.earned_at]))
  }

  async function getBadgeState(userId) {
    const stats = await buildStats(userId)
    const newlyEarned = await evaluateBadges(userId, stats)
    const owned = await ownedMap(userId)
    return {
      stats,
      newlyEarned,
      badges: BADGES.map((badge) => ({
        ...badge,
        earned: owned.has(badge.id),
        earnedAt: owned.get(badge.id) || null,
        value: Math.min(metricValue(stats, badge.metric), badge.goal),
      })),
    }
  }

  async function earnedBadgeList(userId) {
    await evaluateBadges(userId)
    const owned = await ownedMap(userId)
    return BADGES.filter((b) => owned.has(b.id)).map((b) => ({ ...b, earnedAt: owned.get(b.id) }))
  }

  return { buildStats, evaluateBadges, getBadgeState, earnedBadgeList }
}
