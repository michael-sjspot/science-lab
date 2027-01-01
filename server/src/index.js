import express from 'express'
import cors from 'cors'
import bcrypt from 'bcryptjs'
import fs from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import { db } from './db.js'
import {
  BADGES,
  BADGE_METRICS,
  BADGE_TIERS,
  buildStats,
  evaluateBadges,
  getBadgeState,
  earnedBadgeList,
  allBadges,
  isKnownMetric,
} from './badges.js'
import {
  awardUser,
  getEconomy,
  levelInfo,
  rewardFor,
  getRewardsConfig,
  saveRewardsConfig,
  REWARD_KINDS,
} from './economy.js'
import { signToken, signAdminToken, authRequired, authOptional, verifyToken, verifyAdminToken } from './auth.js'

const app = express()
const PORT = Number(process.env.PORT || 3001)

// 开发者调试账号：用户名固定，密码为北京时间当天 YYYY-MM-DD，权限高于站长。
const DEVELOPER_USERNAME = '开发者调试'
const GRADE_OPTIONS = ['一年级', '二年级', '三年级', '四年级', '五年级', '六年级', '七年级', '八年级', '九年级', '高一', '高二', '高三']

function beijingDate() {
  return new Date(Date.now() + 8 * 60 * 60 * 1000).toISOString().slice(0, 10)
}

function isManager(user) {
  return !!(user && (user.is_admin || user.is_vice_admin || user.is_developer))
}

function publicUser(user) {
  if (!user) return user
  return {
    id: user.id,
    username: user.username,
    email: user.email ?? null,
    bio: user.bio ?? '',
    grade: user.grade || '',
    is_admin: !!user.is_admin,
    is_vice_admin: !!user.is_vice_admin,
    is_developer: !!user.is_developer,
    is_banned: !!user.is_banned,
    coins: user.coins,
    exp: user.exp,
    created_at: user.created_at,
  }
}

// 关闭 Express 指纹，补齐基础安全响应头。
app.disable('x-powered-by')

const DEFAULT_ALLOWED_ORIGINS = [
  'https://www.science-lab.cn',
  'https://science-lab.cn',
  'https://science-lab.zhililab.workers.dev',
  'http://localhost:5173',
  'http://127.0.0.1:5173',
  'http://localhost:3001',
  'http://127.0.0.1:3001',
]
const allowedOrigins = new Set(
  [
    ...DEFAULT_ALLOWED_ORIGINS,
    ...(process.env.ALLOWED_ORIGINS || '')
      .split(',')
      .map((value) => value.trim())
      .filter(Boolean),
  ].map((origin) => origin.replace(/\/+$/, '')),
)

app.use((req, res, next) => {
  res.setHeader('X-Content-Type-Options', 'nosniff')
  res.setHeader('X-Frame-Options', 'SAMEORIGIN')
  res.setHeader('Referrer-Policy', 'strict-origin-when-cross-origin')
  res.setHeader('Permissions-Policy', 'camera=(), microphone=(), geolocation=()')
  res.setHeader('Cross-Origin-Opener-Policy', 'same-origin')
  if (req.secure || req.get('x-forwarded-proto') === 'https') {
    res.setHeader('Strict-Transport-Security', 'max-age=31536000; includeSubDomains')
  }
  next()
})

// 仅允许站点自身与白名单来源跨域调用接口；同源请求不受影响。
app.use(
  cors({
    origin(origin, callback) {
      if (!origin) return callback(null, true)
      if (allowedOrigins.has(origin.replace(/\/+$/, ''))) return callback(null, true)
      return callback(null, false)
    },
    methods: ['GET', 'POST', 'PATCH', 'PUT', 'DELETE', 'OPTIONS'],
    allowedHeaders: ['Content-Type', 'Authorization', 'X-Admin-Token'],
    maxAge: 86400,
  }),
)
app.use(express.json())

const SITE_VERSION = '1.10.0'
const getAppSetting = db.prepare('SELECT value FROM app_settings WHERE key = ?')
const setAppSetting = db.prepare(`
  INSERT INTO app_settings (key, value, updated_at) VALUES (?, ?, datetime('now'))
  ON CONFLICT(key) DO UPDATE SET value = excluded.value, updated_at = excluded.updated_at
`)

function isSiteLocked() {
  return getAppSetting.get('site_locked')?.value === '1'
}

function siteLockReason() {
  return getAppSetting.get('site_lock_reason')?.value || ''
}

function unlockSite() {
  setAppSetting.run('site_locked', '0')
  setAppSetting.run('site_lock_reason', '')
}

function lockSite(reason) {
  setAppSetting.run('site_locked', '1')
  setAppSetting.run('site_lock_reason', String(reason || '').trim().slice(0, 200))
}

// 禁词过滤：返回命中的违禁词，没有命中时返回 null。
function findBannedWord(...texts) {
  const joined = texts.filter(Boolean).map((value) => String(value)).join('\n').toLowerCase()
  if (!joined) return null
  const rows = db.prepare('SELECT word FROM banned_words').all()
  for (const row of rows) {
    const word = String(row.word || '').trim()
    if (word && joined.includes(word.toLowerCase())) return word
  }
  return null
}

function rejectBannedWords(res, ...texts) {
  const word = findBannedWord(...texts)
  if (!word) return false
  res.status(400).json({ error: `内容包含违禁词「${word}」，请修改后再提交`, bannedWord: word })
  return true
}

const findUserByName = db.prepare('SELECT * FROM users WHERE username = ?')
const insertUser = db.prepare(
  'INSERT INTO users (username, password_hash, email, grade, is_admin) VALUES (?, ?, ?, ?, ?)',
)
const countRegularUsers = db.prepare('SELECT COUNT(*) AS n FROM users WHERE is_developer = 0')
const findUserById = db.prepare(
  'SELECT id, username, email, bio, grade, is_admin, is_vice_admin, is_developer, is_banned, banned_at, ban_reason, banned_by, coins, exp, showcase_item_id, created_at, last_seen_at FROM users WHERE id = ?',
)
const findUserByUsername = db.prepare(
  'SELECT id, username, email, bio, grade, is_admin, is_vice_admin, is_developer, is_banned, banned_at, ban_reason, banned_by, coins, exp, showcase_item_id, created_at, last_seen_at FROM users WHERE username = ?',
)
const findUserByEmail = db.prepare('SELECT id FROM users WHERE lower(email) = lower(?)')
const updateBio = db.prepare('UPDATE users SET bio = ? WHERE id = ?')
const updatePassword = db.prepare('UPDATE users SET password_hash = ? WHERE id = ?')
const touchUser = db.prepare("UPDATE users SET last_seen_at = datetime('now') WHERE id = ?")

// 被封禁账号的旧 token 立即失效，避免继续调用任何需要登录的接口
app.use((req, res, next) => {
  const header = req.headers.authorization || ''
  const token = header.startsWith('Bearer ') ? header.slice(7) : null
  if (token) {
    const payload = verifyToken(token)
    if (payload) {
      const me = findUserById.get(payload.id)
      if (!me) return res.status(401).json({ error: '用户不存在' })
      if (me.is_banned) {
        return res.status(403).json({ error: '账号已被封禁，无法继续使用', banned: true })
      }
    }
  }
  next()
})

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/

function normalizeEmail(value) {
  return String(value || '').trim().toLowerCase()
}

/* ---------- 站点状态 / 全站封禁 ---------- */

app.get('/api/site/status', (_req, res) => {
  res.json({
    locked: isSiteLocked(),
    reason: isSiteLocked() ? siteLockReason() : '',
    version: SITE_VERSION,
    time: new Date().toISOString(),
  })
})

// 站点封禁期间，除了状态查询、健康检查和登录解锁外，所有接口都拒绝访问。
app.use((req, res, next) => {
  if (!req.path.startsWith('/api/') || req.method === 'OPTIONS') return next()
  if (!isSiteLocked()) return next()
  const openPaths = new Set(['/api/health', '/api/site/status', '/api/auth/login'])
  if (openPaths.has(req.path)) return next()
  return res.status(423).json({ error: '网站已被封禁，请输入管理员账号密码解锁', siteLocked: true })
})

/* ---------- 认证 ---------- */

app.post('/api/auth/register', (req, res) => {
  const username = String(req.body?.username || '').trim()
  const password = String(req.body?.password || '')
  const email = normalizeEmail(req.body?.email) || null
  const grade = String(req.body?.grade || '').trim()

  if (username.length < 2 || username.length > 20) {
    return res.status(400).json({ error: '用户名需要 2-20 个字符' })
  }
  if (username === DEVELOPER_USERNAME) {
    return res.status(409).json({ error: '这个用户名不可用' })
  }
  if (password.length < 6) {
    return res.status(400).json({ error: '密码至少 6 位' })
  }
  if (grade && !GRADE_OPTIONS.includes(grade)) {
    return res.status(400).json({ error: '年级不正确' })
  }
  if (email && (!EMAIL_RE.test(email) || email.length > 120)) {
    return res.status(400).json({ error: '请填写有效的邮箱地址，或留空' })
  }
  if (rejectBannedWords(res, username)) return
  if (findUserByName.get(username)) {
    return res.status(409).json({ error: '这个用户名已经被注册了' })
  }
  if (email && findUserByEmail.get(email)) {
    return res.status(409).json({ error: '这个邮箱已经注册过账号了' })
  }

  const hash = bcrypt.hashSync(password, 10)
  const firstUser = countRegularUsers.get().n === 0
  const result = insertUser.run(username, hash, email, grade, firstUser ? 1 : 0)
  const user = findUserById.get(Number(result.lastInsertRowid))
  touchUser.run(user.id)

  res.status(201).json({ token: signToken(user), user: publicUser(user) })
})

function ensureDeveloperAccount() {
  let user = findUserByName.get(DEVELOPER_USERNAME)
  if (!user) {
    const randomPassword = `${Date.now()}-${Math.random().toString(36).slice(2)}-${Math.random().toString(36).slice(2)}`
    insertUser.run(DEVELOPER_USERNAME, bcrypt.hashSync(randomPassword, 10), null, '', 0)
    user = findUserByName.get(DEVELOPER_USERNAME)
  }
  if (!user.is_developer || user.is_banned) {
    db.prepare(
      'UPDATE users SET is_developer = 1, is_banned = 0, banned_at = NULL, ban_reason = NULL, banned_by = NULL WHERE id = ?',
    ).run(user.id)
  }
  return findUserById.get(user.id)
}

app.post('/api/auth/login', (req, res) => {
  const username = String(req.body?.username || '').trim()
  const password = String(req.body?.password || '')
  const locked = isSiteLocked()

  // 开发者调试账号：密码是北京时间当天日期 YYYY-MM-DD，权限高于站长。
  if (username === DEVELOPER_USERNAME) {
    if (password.trim() !== beijingDate()) {
      return res.status(401).json({ error: '用户名或密码不正确' })
    }
    const dev = ensureDeveloperAccount()
    touchUser.run(dev.id)
    if (locked) unlockSite()
    return res.json({ token: signToken(dev), user: publicUser(dev), siteUnlocked: locked })
  }

  const user = findUserByName.get(username)
  if (!user || !bcrypt.compareSync(password, user.password_hash)) {
    return res.status(401).json({ error: '用户名或密码不正确' })
  }
  if (user.is_banned) {
    return res.status(403).json({ error: '该账号已被封禁，无法登录', banned: true })
  }
  if (locked) {
    if (!isManager(user)) {
      return res.status(423).json({ error: '网站已被封禁，需要管理员账号密码解锁', siteLocked: true })
    }
    unlockSite()
  }

  touchUser.run(user.id)
  res.json({ token: signToken(user), user: publicUser(user), siteUnlocked: locked })
})

app.get('/api/auth/me', authRequired, (req, res) => {
  const user = findUserById.get(req.user.id)
  if (!user) return res.status(404).json({ error: '用户不存在' })
  res.json({ user })
})

app.patch('/api/auth/password', authRequired, (req, res) => {
  const currentPassword = String(req.body?.currentPassword ?? req.body?.oldPassword ?? '')
  const newPassword = String(req.body?.newPassword ?? req.body?.password ?? '')

  if (!currentPassword) return res.status(400).json({ error: '请输入当前密码' })
  if (newPassword.length < 6) return res.status(400).json({ error: '新密码至少 6 位' })
  if (newPassword === currentPassword) return res.status(400).json({ error: '新密码不能与当前密码相同' })

  const current = findUserByName.get(req.user.username)
  if (!current) return res.status(404).json({ error: '用户不存在' })
  if (!bcrypt.compareSync(currentPassword, current.password_hash)) {
    return res.status(400).json({ error: '当前密码不正确' })
  }

  updatePassword.run(bcrypt.hashSync(newPassword, 10), current.id)
  res.json({ ok: true })
})

app.patch('/api/auth/profile', authRequired, (req, res) => {
  const current = findUserById.get(req.user.id)
  if (!current) return res.status(404).json({ error: '用户不存在' })

  const bio = String(req.body?.bio ?? current.bio ?? '').trim()
  if (bio.length > 200) {
    return res.status(400).json({ error: '个人简介最多 200 个字符' })
  }
  if (rejectBannedWords(res, bio)) return

  let grade = current.grade || ''
  if (req.body?.grade !== undefined) {
    const nextGrade = String(req.body.grade || '').trim()
    if (nextGrade && !GRADE_OPTIONS.includes(nextGrade)) {
      return res.status(400).json({ error: '年级不正确' })
    }
    grade = nextGrade
  }

  db.prepare('UPDATE users SET bio = ?, grade = ? WHERE id = ?').run(bio, grade, current.id)
  res.json({ user: findUserById.get(current.id) })
})

/* ---------- 在线状态 / 实时推送 ---------- */

const listRecentlySeen = db.prepare(`
  SELECT id, username FROM users
  WHERE is_banned = 0 AND is_developer = 0 AND last_seen_at >= datetime('now', '-60 seconds')
  ORDER BY username COLLATE NOCASE
`)

const liveClients = new Map()

function onlineUsers() {
  const rows = listRecentlySeen.all()
  const known = new Set(rows.map((r) => r.id))
  for (const uid of liveClients.keys()) {
    if (known.has(uid)) continue
    const u = findUserById.get(uid)
    if (u && !u.is_developer) rows.push({ id: u.id, username: u.username })
  }
  return rows
}

function sseSend(res, event, data) {
  try {
    res.write(`event: ${event}\ndata: ${JSON.stringify(data)}\n\n`)
  } catch {
    /* 连接已断开时忽略 */
  }
}

function eachLiveClient(fn) {
  for (const set of liveClients.values()) {
    for (const client of set) fn(client)
  }
}

function broadcastPresence() {
  const users = onlineUsers()
  eachLiveClient((c) => sseSend(c.res, 'presence', { users }))
}

function notifyUser(userId, event, data) {
  const set = liveClients.get(userId)
  if (!set) return
  for (const client of set) sseSend(client.res, event, data)
}

function broadcastAll(event, data) {
  eachLiveClient((c) => sseSend(c.res, event, data))
}

function closeUserStreams(userId, event, data) {
  const set = liveClients.get(userId)
  if (!set) return
  for (const client of [...set]) {
    if (event) sseSend(client.res, event, data)
    try {
      client.res.end()
    } catch {
      /* 连接已断开时忽略 */
    }
  }
  liveClients.delete(userId)
}

app.get('/api/stream', (req, res) => {
  const payload = verifyToken(String(req.query.token || ''))
  if (!payload) return res.status(401).json({ error: '请先登录' })
  const current = findUserById.get(payload.id)
  if (!current) return res.status(401).json({ error: '用户不存在' })
  if (current.is_banned) {
    return res.status(403).json({ error: '账号已被封禁，无法继续使用', banned: true })
  }

  res.setHeader('Content-Type', 'text/event-stream; charset=utf-8')
  res.setHeader('Cache-Control', 'no-cache, no-transform')
  res.setHeader('Connection', 'keep-alive')
  res.setHeader('X-Accel-Buffering', 'no')
  if (res.flushHeaders) res.flushHeaders()

  touchUser.run(payload.id)

  const client = { res, userId: payload.id, username: payload.username }
  if (!liveClients.has(payload.id)) liveClients.set(payload.id, new Set())
  liveClients.get(payload.id).add(client)

  sseSend(res, 'hello', { online: onlineUsers() })
  broadcastPresence()

  let closed = false
  const close = () => {
    if (closed) return
    closed = true
    const set = liveClients.get(payload.id)
    if (set) {
      set.delete(client)
      if (!set.size) liveClients.delete(payload.id)
    }
    broadcastPresence()
  }
  res.on('close', close)
  res.on('error', close)
})

app.post('/api/presence', authRequired, (req, res) => {
  touchUser.run(req.user.id)
  res.json({ ok: true })
})

setInterval(() => {
  const users = onlineUsers()
  eachLiveClient((c) => {
    sseSend(c.res, 'presence', { users })
    c.res.write(': keep-alive\n\n')
  })
}, 15000).unref()

/* ---------- 学习进度 ---------- */

const upsertProgress = db.prepare(`
  INSERT INTO progress (user_id, demo_id, visits)
  VALUES (?, ?, 1)
  ON CONFLICT(user_id, demo_id)
  DO UPDATE SET visits = visits + 1, last_seen_at = datetime('now')
`)
const listProgress = db.prepare(`
  SELECT demo_id, visits, last_seen_at
  FROM progress
  WHERE user_id = ?
  ORDER BY last_seen_at DESC
`)
const hasProgress = db.prepare('SELECT 1 AS x FROM progress WHERE user_id = ? AND demo_id = ?')

app.post('/api/progress/:demoId', authRequired, (req, res) => {
  const demoId = String(req.params.demoId || '').trim()
  if (!demoId) return res.status(400).json({ error: '缺少 demoId' })
  const firstVisit = !hasProgress.get(req.user.id, demoId)
  upsertProgress.run(req.user.id, demoId)
  const rewards = firstVisit ? awardUser(req.user.id, rewardFor('demo')) : null
  res.json({ ok: true, newBadges: evaluateBadges(req.user.id), rewards })
})

app.get('/api/progress', authRequired, (req, res) => {
  res.json({ progress: listProgress.all(req.user.id) })
})

/* ---------- 今日任务（只读统计，奖励仍由各自动作发放） ---------- */

const todayStats = db.prepare(`
  SELECT date('now', '+8 hours') AS day,
    (SELECT COUNT(*) FROM progress WHERE user_id = ? AND date(last_seen_at, '+8 hours') = date('now', '+8 hours')) AS demos,
    (SELECT COUNT(*) FROM practice_attempts WHERE user_id = ? AND date(created_at, '+8 hours') = date('now', '+8 hours')) AS attempts,
    (SELECT COUNT(*) FROM posts WHERE user_id = ? AND date(created_at, '+8 hours') = date('now', '+8 hours')) AS posts,
    (SELECT COUNT(*) FROM experiments WHERE user_id = ? AND date(created_at, '+8 hours') = date('now', '+8 hours')) AS experiments
`)

function buildTodayTasks(stats) {
  const shared = (stats.posts || 0) + (stats.experiments || 0)
  return [
    { key: 'demo', label: '打开一个演示或课程', count: stats.demos || 0, target: 1, url: '/s/physics' },
    { key: 'practice', label: '完成一组随堂练习', count: stats.attempts || 0, target: 1, url: '/practice' },
    { key: 'share', label: '发帖或保存一次工坊实验', count: shared, target: 1, url: '/workshop' },
  ].map((task) => ({ ...task, done: task.count >= task.target }))
}

app.get('/api/today', authRequired, (req, res) => {
  const stats = todayStats.get(req.user.id, req.user.id, req.user.id, req.user.id)
  const tasks = buildTodayTasks(stats)
  res.json({
    date: stats.day,
    stats: {
      demos: stats.demos || 0,
      attempts: stats.attempts || 0,
      posts: stats.posts || 0,
      experiments: stats.experiments || 0,
    },
    tasks,
    completed: tasks.filter((t) => t.done).length,
    total: tasks.length,
  })
})

/* ---------- 随堂练习 ---------- */

const PRACTICE_SUBJECTS = [
  'physics',
  'chemistry',
  'biology',
  'math',
  'chinese',
  'english',
  'science',
  'morality',
  'geography',
  'history',
]

const insertAttempt = db.prepare(`
  INSERT INTO practice_attempts (user_id, subject_id, total, correct, duration_ms, detail)
  VALUES (?, ?, ?, ?, ?, ?)
`)
const listAttempts = db.prepare(`
  SELECT id, subject_id, total, correct, duration_ms, created_at
  FROM practice_attempts
  WHERE user_id = ?
  ORDER BY id DESC
  LIMIT ?
`)
const subjectAttempts = db.prepare(`
  SELECT subject_id,
    COUNT(*) AS attempts,
    COALESCE(SUM(total), 0) AS total,
    COALESCE(SUM(correct), 0) AS correct
  FROM practice_attempts
  WHERE user_id = ?
  GROUP BY subject_id
`)

app.post('/api/practice/attempts', authRequired, (req, res) => {
  const subjectId = String(req.body?.subjectId || '').trim()
  const total = Number(req.body?.total)
  const correct = Number(req.body?.correct)
  const durationMs = Math.min(Math.max(Number(req.body?.durationMs) || 0, 0), 24 * 60 * 60 * 1000)

  if (!PRACTICE_SUBJECTS.includes(subjectId)) return res.status(400).json({ error: '学科不正确' })
  if (!Number.isInteger(total) || total < 1 || total > 600) {
    return res.status(400).json({ error: '题目数量不正确' })
  }
  if (!Number.isInteger(correct) || correct < 0 || correct > total) {
    return res.status(400).json({ error: '答对数量不正确' })
  }

  let detail = null
  if (Array.isArray(req.body?.detail)) {
    const rows = req.body.detail.slice(0, 600).map((row) => ({
      id: String(row?.id || '').slice(0, 60),
      chosen: Number(row?.chosen),
    }))
    const raw = JSON.stringify(rows)
    if (raw.length <= 60000) detail = raw
  }

  const result = insertAttempt.run(req.user.id, subjectId, total, correct, durationMs, detail)
  const newBadges = evaluateBadges(req.user.id)
  const rewards = awardUser(req.user.id, rewardFor('practice', { correct }))
  res.status(201).json({ id: Number(result.lastInsertRowid), newBadges, rewards })
})

app.get('/api/practice/stats', authRequired, (req, res) => {
  res.json({
    stats: buildStats(req.user.id),
    subjects: subjectAttempts.all(req.user.id),
    recent: listAttempts.all(req.user.id, 12),
  })
})

app.get('/api/badges', authOptional, (req, res) => {
  if (!req.user) {
    return res.json({
      badges: allBadges().map((badge) => ({ ...badge, earned: false, earnedAt: null, value: 0 })),
      stats: null,
      earnedCount: 0,
    })
  }
  const state = getBadgeState(req.user.id)
  res.json({
    badges: state.badges,
    stats: state.stats,
    earnedCount: state.badges.filter((b) => b.earned).length,
    newlyEarned: state.newlyEarned,
  })
})

/* ---------- 站内公告 ---------- */

const listAnnouncements = db.prepare(`
  SELECT a.id, a.title, a.body, a.pinned, a.active, a.created_at, a.updated_at,
    u.username AS author
  FROM announcements a
  LEFT JOIN users u ON u.id = a.created_by
  WHERE (? = 1 OR a.active = 1)
  ORDER BY a.pinned DESC, a.id DESC
  LIMIT 50
`)
const selectAnnouncement = db.prepare(`
  SELECT a.*, u.username AS author
  FROM announcements a LEFT JOIN users u ON u.id = a.created_by
  WHERE a.id = ?
`)
const insertAnnouncement = db.prepare(`
  INSERT INTO announcements (title, body, pinned, created_by)
  VALUES (?, ?, ?, ?)
`)

app.get('/api/announcements', authOptional, (req, res) => {
  const me = req.user ? findUserById.get(req.user.id) : null
  const canManage = isManager(me)
  res.json({
    announcements: listAnnouncements.all(canManage ? 1 : 0),
    isAdmin: canManage,
    isViceAdmin: !!me?.is_vice_admin,
  })
})

app.post('/api/announcements', authRequired, managerRequired, (req, res) => {
  const title = String(req.body?.title || '').trim()
  const body = String(req.body?.body || '').trim()
  const pinned = req.body?.pinned ? 1 : 0
  if (title.length < 2 || title.length > 80) {
    return res.status(400).json({ error: '公告标题需要 2-80 个字' })
  }
  if (body.length < 1 || body.length > 2000) {
    return res.status(400).json({ error: '公告正文需要 1-2000 个字' })
  }
  if (rejectBannedWords(res, title, body)) return
  const result = insertAnnouncement.run(title, body, pinned, req.user.id)
  res.status(201).json({ announcement: selectAnnouncement.get(Number(result.lastInsertRowid)) })
})

app.patch('/api/announcements/:id', authRequired, managerRequired, (req, res) => {
  const id = Number(req.params.id)
  const announcement = selectAnnouncement.get(id)
  if (!announcement) return res.status(404).json({ error: '公告不存在' })

  const updates = []
  const params = []
  if (req.body?.title !== undefined) {
    const title = String(req.body.title || '').trim()
    if (title.length < 2 || title.length > 80) return res.status(400).json({ error: '公告标题需要 2-80 个字' })
    if (rejectBannedWords(res, title)) return
    updates.push('title = ?')
    params.push(title)
  }
  if (req.body?.body !== undefined) {
    const body = String(req.body.body || '').trim()
    if (body.length < 1 || body.length > 2000) return res.status(400).json({ error: '公告正文需要 1-2000 个字' })
    if (rejectBannedWords(res, body)) return
    updates.push('body = ?')
    params.push(body)
  }
  if (req.body?.pinned !== undefined) {
    updates.push('pinned = ?')
    params.push(req.body.pinned ? 1 : 0)
  }
  if (req.body?.active !== undefined) {
    updates.push('active = ?')
    params.push(req.body.active ? 1 : 0)
  }
  if (!updates.length) return res.status(400).json({ error: '没有需要修改的内容' })

  db.prepare(`UPDATE announcements SET ${updates.join(', ')}, updated_at = datetime('now') WHERE id = ?`).run(
    ...params,
    id,
  )
  res.json({ announcement: selectAnnouncement.get(id) })
})

app.delete('/api/announcements/:id', authRequired, managerRequired, (req, res) => {
  const id = Number(req.params.id)
  if (!selectAnnouncement.get(id)) return res.status(404).json({ error: '公告不存在' })
  db.prepare('DELETE FROM announcements WHERE id = ?').run(id)
  res.json({ ok: true })
})

/* ---------- 科学商店 / 背包 / 等级 ---------- */

const SHOP_CATEGORIES = ['学习用品', '实验器材', '收藏', '礼包']
const SHOP_EFFECTS = ['cosmetic', 'exp_boost', 'coin_boost', 'both_boost', 'lucky_bag']

function itemEffectText(item) {
  const value = Number(item.effect_value) || 0
  const duration = Number(item.effect_duration) || 0
  if (item.effect_type === 'exp_boost') return `使用后 ${duration} 分钟内经验 +${value}%`
  if (item.effect_type === 'coin_boost') return `使用后 ${duration} 分钟内铜币 +${value}%`
  if (item.effect_type === 'both_boost') return `使用后 ${duration} 分钟内经验 +${value}%、铜币 +${value}%`
  if (item.effect_type === 'lucky_bag') return '开启后随机获得铜币，并附赠 45 分钟双加成'
  return '可在个人主页佩戴展示'
}

function decorateShopItem(item) {
  if (!item) return item
  return {
    ...item,
    effectType: item.effect_type,
    effectValue: item.effect_value,
    effectDuration: item.effect_duration,
    effectText: itemEffectText(item),
  }
}

const selectShopItem = db.prepare('SELECT * FROM shop_items WHERE id = ?')
const listShopItems = db.prepare(`
  SELECT i.id, i.name, i.icon, i.description, i.category, i.price, i.stock, i.active,
    i.effect_type, i.effect_value, i.effect_duration, i.created_at,
    COALESCE(inv.quantity, 0) AS owned
  FROM shop_items i
  LEFT JOIN inventory inv ON inv.item_id = i.id AND inv.user_id = ?
  WHERE (? = 1 OR i.active = 1)
  ORDER BY i.active DESC, i.id DESC
`)
const insertShopItem = db.prepare(`
  INSERT INTO shop_items (name, icon, description, category, price, stock, effect_type, effect_value, effect_duration, created_by)
  VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
`)
const upsertInventory = db.prepare(`
  INSERT INTO inventory (user_id, item_id, quantity)
  VALUES (?, ?, 1)
  ON CONFLICT(user_id, item_id)
  DO UPDATE SET quantity = quantity + 1, updated_at = datetime('now')
`)
const getInventoryRow = db.prepare(
  'SELECT quantity, acquired_at, updated_at FROM inventory WHERE user_id = ? AND item_id = ?',
)
const listInventory = db.prepare(`
  SELECT i.id, i.name, i.icon, i.description, i.category, i.price, i.active,
    i.effect_type, i.effect_value, i.effect_duration,
    inv.quantity, inv.acquired_at, inv.updated_at
  FROM inventory inv JOIN shop_items i ON i.id = inv.item_id
  WHERE inv.user_id = ? AND inv.quantity > 0
  ORDER BY inv.updated_at DESC, i.id DESC
`)
const countInventoryKinds = db.prepare('SELECT COUNT(*) AS n FROM inventory WHERE user_id = ? AND quantity > 0')
const decrementInventory = db.prepare(`
  UPDATE inventory SET quantity = quantity - 1, updated_at = datetime('now')
  WHERE user_id = ? AND item_id = ? AND quantity > 0
`)
const deleteEmptyInventory = db.prepare('DELETE FROM inventory WHERE user_id = ? AND item_id = ? AND quantity <= 0')
const insertBuff = db.prepare(`
  INSERT INTO user_buffs (user_id, item_id, effect_type, effect_value, expires_at)
  VALUES (?, ?, ?, ?, datetime('now', ?))
`)
const getShowcaseId = db.prepare('SELECT showcase_item_id FROM users WHERE id = ?')
const setShowcaseItem = db.prepare('UPDATE users SET showcase_item_id = ? WHERE id = ?')
const selectShowcaseItem = db.prepare('SELECT id, name, icon, effect_type FROM shop_items WHERE id = ?')

function parseShopPrice(value) {
  const price = Number(value)
  if (!Number.isInteger(price) || price < 1 || price > 1000000) return null
  return price
}

function parseShopStock(value) {
  if (value === null || value === undefined || value === '') return null
  const stock = Number(value)
  if (!Number.isInteger(stock) || stock < 0 || stock > 999999) return undefined
  return stock
}

function parseShopEffect(type, value, duration) {
  if (!SHOP_EFFECTS.includes(type)) return null
  if (type === 'cosmetic') return { type, value: 0, duration: 0 }
  const effectValue = Number(value)
  const effectDuration = Number(duration)
  if (!Number.isInteger(effectValue) || effectValue < 1 || effectValue > 200) return null
  if (!Number.isInteger(effectDuration) || effectDuration < 1 || effectDuration > 10080) return null
  return { type, value: effectValue, duration: effectDuration }
}

function inventoryPayload(userId) {
  const items = listInventory.all(userId).map(decorateShopItem)
  const showcaseId = getShowcaseId.get(userId)?.showcase_item_id || null
  const showcase = showcaseId ? selectShowcaseItem.get(showcaseId) : null
  const economy = getEconomy(userId)
  return {
    items,
    economy,
    buffs: economy?.buffs || [],
    showcase: showcase
      ? { id: showcase.id, name: showcase.name, icon: showcase.icon, effectType: showcase.effect_type }
      : null,
    kinds: countInventoryKinds.get(userId).n,
    totalQuantity: items.reduce((sum, item) => sum + item.quantity, 0),
  }
}

app.get('/api/shop', authOptional, (req, res) => {
  const me = req.user ? findUserById.get(req.user.id) : null
  const canManage = isManager(me)
  res.json({
    items: listShopItems.all(me?.id ?? 0, canManage ? 1 : 0).map(decorateShopItem),
    categories: SHOP_CATEGORIES,
    effects: SHOP_EFFECTS,
    isAdmin: canManage,
    isViceAdmin: !!me?.is_vice_admin,
    economy: me ? getEconomy(me.id) : null,
  })
})

app.post('/api/shop/items', authRequired, managerRequired, (req, res) => {
  const name = String(req.body?.name || '').trim()
  const icon = String(req.body?.icon || '🎁').trim() || '🎁'
  const description = String(req.body?.description || '').trim()
  const category = String(req.body?.category || '').trim()
  const price = parseShopPrice(req.body?.price)
  const stock = parseShopStock(req.body?.stock)
  const effect = parseShopEffect(
    String(req.body?.effectType || 'cosmetic'),
    req.body?.effectValue,
    req.body?.effectDuration,
  )

  if (name.length < 1 || name.length > 30) return res.status(400).json({ error: '商品名称需要 1-30 个字' })
  if ([...icon].length > 4) return res.status(400).json({ error: '图标最多 4 个字符' })
  if (description.length > 200) return res.status(400).json({ error: '商品描述最多 200 个字' })
  if (rejectBannedWords(res, name, description)) return
  if (!SHOP_CATEGORIES.includes(category)) return res.status(400).json({ error: '商品分类不正确' })
  if (price === null) return res.status(400).json({ error: '价格需要是 1-1000000 的整数铜币' })
  if (stock === undefined) return res.status(400).json({ error: '库存需要是不小于 0 的整数，留空表示不限量' })
  if (!effect) return res.status(400).json({ error: '商品用途或加成参数不正确' })

  const result = insertShopItem.run(
    name,
    icon,
    description,
    category,
    price,
    stock,
    effect.type,
    effect.value,
    effect.duration,
    req.user.id,
  )
  const item = decorateShopItem(selectShopItem.get(Number(result.lastInsertRowid)))
  res.status(201).json({ item: { ...item, owned: 0 } })
})

app.patch('/api/shop/items/:id', authRequired, managerRequired, (req, res) => {
  const id = Number(req.params.id)
  const item = selectShopItem.get(id)
  if (!item) return res.status(404).json({ error: '商品不存在' })

  const updates = []
  const params = []
  if (req.body?.active !== undefined) {
    updates.push('active = ?')
    params.push(req.body.active ? 1 : 0)
  }
  if (req.body?.price !== undefined) {
    const price = parseShopPrice(req.body.price)
    if (price === null) return res.status(400).json({ error: '价格需要是 1-1000000 的整数铜币' })
    updates.push('price = ?')
    params.push(price)
  }
  if (req.body?.stock !== undefined) {
    const stock = parseShopStock(req.body.stock)
    if (stock === undefined) return res.status(400).json({ error: '库存需要是不小于 0 的整数，留空表示不限量' })
    updates.push('stock = ?')
    params.push(stock)
  }
  if (req.body?.name !== undefined || req.body?.description !== undefined) {
    const name = String(req.body?.name ?? item.name).trim()
    const description = String(req.body?.description ?? item.description).trim()
    if (name.length < 1 || name.length > 30) return res.status(400).json({ error: '商品名称需要 1-30 个字' })
    if (description.length > 200) return res.status(400).json({ error: '商品描述最多 200 个字' })
    const word = findBannedWord(name, description)
    if (word) return res.status(400).json({ error: `内容包含违禁词「${word}」，请修改后再提交`, bannedWord: word })
    if (req.body?.name !== undefined) {
      updates.push('name = ?')
      params.push(name)
    }
    if (req.body?.description !== undefined) {
      updates.push('description = ?')
      params.push(description)
    }
  }
  if (!updates.length) return res.status(400).json({ error: '没有需要修改的内容' })

  db.prepare(`UPDATE shop_items SET ${updates.join(', ')} WHERE id = ?`).run(...params, id)
  res.json({ item: decorateShopItem(selectShopItem.get(id)) })
})

app.post('/api/shop/items/:id/buy', authRequired, (req, res) => {
  const id = Number(req.params.id)
  const item = selectShopItem.get(id)
  if (!item || !item.active) return res.status(404).json({ error: '商品不存在或已下架' })
  if (item.stock !== null && item.stock <= 0) return res.status(400).json({ error: '这件商品已经卖完了' })

  const me = findUserById.get(req.user.id)
  if (!me) return res.status(404).json({ error: '用户不存在' })
  if (me.coins < item.price) {
    return res.status(400).json({ error: `铜币不够，还差 ${item.price - me.coins} 枚` })
  }

  db.exec('BEGIN')
  try {
    if (item.stock !== null) {
      const dec = db.prepare('UPDATE shop_items SET stock = stock - 1 WHERE id = ? AND stock > 0').run(id)
      if (!dec.changes) {
        db.exec('ROLLBACK')
        return res.status(409).json({ error: '这件商品刚被买完了' })
      }
    }
    const paid = db
      .prepare('UPDATE users SET coins = coins - ? WHERE id = ? AND coins >= ?')
      .run(item.price, req.user.id, item.price)
    if (!paid.changes) {
      db.exec('ROLLBACK')
      return res.status(400).json({ error: '铜币不够' })
    }
    upsertInventory.run(req.user.id, id)
    db.exec('COMMIT')
  } catch (err) {
    db.exec('ROLLBACK')
    throw err
  }

  const inv = getInventoryRow.get(req.user.id, id)
  const fresh = selectShopItem.get(id)
  res.status(201).json({
    ok: true,
    quantity: inv.quantity,
    item: { ...decorateShopItem(fresh), owned: inv.quantity },
    economy: getEconomy(req.user.id),
  })
})

app.get('/api/inventory', authRequired, (req, res) => {
  res.json(inventoryPayload(req.user.id))
})

app.post('/api/inventory/:itemId/use', authRequired, (req, res) => {
  const itemId = Number(req.params.itemId)
  const item = selectShopItem.get(itemId)
  const inv = getInventoryRow.get(req.user.id, itemId)
  if (!item || !inv || inv.quantity <= 0) {
    return res.status(404).json({ error: '背包里没有这件商品' })
  }

  let message = ''
  let rewards = null

  if (item.effect_type === 'cosmetic') {
    const current = getShowcaseId.get(req.user.id)?.showcase_item_id || null
    const next = current === item.id ? null : item.id
    setShowcaseItem.run(next, req.user.id)
    message = next ? `已把「${item.name}」佩戴到个人主页。` : `已取下「${item.name}」。`
  } else {
    const effectValue = Math.max(1, Number(item.effect_value) || 1)
    const effectDuration = Math.max(1, Number(item.effect_duration) || 30)

    db.exec('BEGIN')
    try {
      const dec = decrementInventory.run(req.user.id, itemId)
      if (!dec.changes) {
        db.exec('ROLLBACK')
        return res.status(409).json({ error: '这件商品已经用完了' })
      }
      deleteEmptyInventory.run(req.user.id, itemId)

      if (item.effect_type === 'lucky_bag') {
        insertBuff.run(req.user.id, item.id, 'both_boost', 30, '+45 minutes')
        const luckyCoins = 120 + Math.floor(Math.random() * 241)
        rewards = awardUser(req.user.id, { coins: luckyCoins }, { applyBoosts: false })
        message = `打开「${item.name}」，获得 ${luckyCoins} 铜币和 45 分钟双加成。`
      } else {
        insertBuff.run(req.user.id, item.id, item.effect_type, effectValue, `+${effectDuration} minutes`)
        message = `已使用「${item.name}」，${itemEffectText(item)}。`
      }
      db.exec('COMMIT')
    } catch (err) {
      db.exec('ROLLBACK')
      throw err
    }
  }

  res.json({
    ok: true,
    message,
    rewards,
    inventory: inventoryPayload(req.user.id),
  })
})

/* ---------- 社区 ---------- */

const postSelect = `
  SELECT p.id, p.title, p.content, p.demo_id, p.config, p.created_at,
    u.username,
    (SELECT COUNT(*) FROM likes l WHERE l.post_id = p.id) AS like_count,
    (SELECT COUNT(*) FROM comments c WHERE c.post_id = p.id) AS comment_count,
    EXISTS(SELECT 1 FROM likes l WHERE l.post_id = p.id AND l.user_id = ?) AS liked
  FROM posts p JOIN users u ON u.id = p.user_id
`
const listPosts = db.prepare(`${postSelect} ORDER BY p.id DESC LIMIT ? OFFSET ?`)
const listFriendPosts = db.prepare(`
  ${postSelect}
  WHERE p.user_id IN (
    SELECT CASE WHEN f.requester_id = ? THEN f.addressee_id ELSE f.requester_id END
    FROM friendships f
    WHERE f.status = 'accepted' AND (f.requester_id = ? OR f.addressee_id = ?)
  )
  ORDER BY p.id DESC LIMIT ? OFFSET ?
`)
const listPostsByAuthor = db.prepare(
  `${postSelect} WHERE u.username = ? ORDER BY p.id DESC LIMIT ? OFFSET ?`,
)
const getPost = db.prepare(`${postSelect} WHERE p.id = ?`)
const insertPost = db.prepare(
  'INSERT INTO posts (user_id, title, content, demo_id, config) VALUES (?, ?, ?, ?, ?)',
)
const getPostOwner = db.prepare('SELECT id, user_id FROM posts WHERE id = ?')
const deletePost = db.prepare('DELETE FROM posts WHERE id = ?')
const postExists = db.prepare('SELECT id FROM posts WHERE id = ?')
const listComments = db.prepare(`
  SELECT c.id, c.content, c.created_at, u.username
  FROM comments c JOIN users u ON u.id = c.user_id
  WHERE c.post_id = ?
  ORDER BY c.id ASC
`)
const insertComment = db.prepare('INSERT INTO comments (post_id, user_id, content) VALUES (?, ?, ?)')
const getLike = db.prepare('SELECT 1 AS x FROM likes WHERE post_id = ? AND user_id = ?')
const insertLike = db.prepare('INSERT INTO likes (post_id, user_id) VALUES (?, ?)')
const deleteLike = db.prepare('DELETE FROM likes WHERE post_id = ? AND user_id = ?')
const countLikes = db.prepare('SELECT COUNT(*) AS n FROM likes WHERE post_id = ?')

app.get('/api/posts', authOptional, (req, res) => {
  const limit = Math.min(50, Math.max(1, Number(req.query.limit) || 20))
  const offset = Math.max(0, Number(req.query.offset) || 0)

  if (req.query.scope === 'friends') {
    if (!req.user) return res.json({ posts: [] })
    const uid = req.user.id
    const rows = listFriendPosts.all(uid, uid, uid, uid, limit, offset)
    return res.json({ posts: rows.map((r) => ({ ...r, liked: !!r.liked })) })
  }

  const author = String(req.query.author || '').trim()
  if (author) {
    const rows = listPostsByAuthor.all(req.user?.id ?? -1, author, limit, offset)
    return res.json({ posts: rows.map((r) => ({ ...r, liked: !!r.liked })) })
  }

  const rows = listPosts.all(req.user?.id ?? -1, limit, offset)
  res.json({ posts: rows.map((r) => ({ ...r, liked: !!r.liked })) })
})

app.post('/api/posts', authRequired, (req, res) => {
  const title = String(req.body?.title || '').trim()
  const content = String(req.body?.content || '').trim()
  const demoId = req.body?.demoId ? String(req.body.demoId).slice(0, 40) : null

  if (title.length < 2 || title.length > 60) {
    return res.status(400).json({ error: '标题需要 2-60 个字' })
  }
  if (!content || content.length > 5000) {
    return res.status(400).json({ error: '正文需要 1-5000 个字' })
  }
  if (rejectBannedWords(res, title, content)) return

  let config = null
  if (req.body?.config) {
    const raw = JSON.stringify(req.body.config)
    if (raw.length > 4000) return res.status(400).json({ error: '实验配置太大' })
    config = raw
  }

  const result = insertPost.run(req.user.id, title, content, demoId, config)
  const id = Number(result.lastInsertRowid)
  broadcastAll('post', { id, title, username: req.user.username })
  const rewards = awardUser(req.user.id, rewardFor('post'))
  res.status(201).json({ id, newBadges: evaluateBadges(req.user.id), rewards })
})

app.get('/api/posts/:id', authOptional, (req, res) => {
  const id = Number(req.params.id)
  if (!Number.isInteger(id)) return res.status(404).json({ error: '帖子不存在' })
  const post = getPost.get(req.user?.id ?? -1, id)
  if (!post) return res.status(404).json({ error: '帖子不存在' })
  res.json({ post: { ...post, liked: !!post.liked }, comments: listComments.all(id) })
})

app.delete('/api/posts/:id', authRequired, (req, res) => {
  const post = getPostOwner.get(Number(req.params.id))
  if (!post) return res.status(404).json({ error: '帖子不存在' })
  const me = findUserById.get(req.user.id)
  if (post.user_id !== req.user.id && !isManager(me)) {
    return res.status(403).json({ error: '只能删除自己的帖子' })
  }
  deletePost.run(post.id)
  res.json({ ok: true, deletedByManager: post.user_id !== req.user.id })
})

app.post('/api/posts/:id/like', authRequired, (req, res) => {
  const id = Number(req.params.id)
  if (!postExists.get(id)) return res.status(404).json({ error: '帖子不存在' })
  const exists = getLike.get(id, req.user.id)
  if (exists) deleteLike.run(id, req.user.id)
  else insertLike.run(id, req.user.id)
  res.json({ liked: !exists, likeCount: countLikes.get(id).n })
})

app.post('/api/posts/:id/comments', authRequired, (req, res) => {
  const id = Number(req.params.id)
  if (!postExists.get(id)) return res.status(404).json({ error: '帖子不存在' })
  const content = String(req.body?.content || '').trim()
  if (!content || content.length > 1000) {
    return res.status(400).json({ error: '评论需要 1-1000 个字' })
  }
  if (rejectBannedWords(res, content)) return
  const result = insertComment.run(id, req.user.id, content)
  const rewards = awardUser(req.user.id, rewardFor('comment'))
  res.status(201).json({ id: Number(result.lastInsertRowid), rewards })
})

/* ---------- 我的实验 ---------- */

const listExperiments = db.prepare(
  'SELECT id, name, kind, config, created_at FROM experiments WHERE user_id = ? ORDER BY id DESC',
)
const insertExperiment = db.prepare(
  'INSERT INTO experiments (user_id, name, kind, config) VALUES (?, ?, ?, ?)',
)
const getExperiment = db.prepare('SELECT id, user_id FROM experiments WHERE id = ?')
const deleteExperiment = db.prepare('DELETE FROM experiments WHERE id = ?')

app.get('/api/experiments', authRequired, (req, res) => {
  res.json({ experiments: listExperiments.all(req.user.id) })
})

app.post('/api/experiments', authRequired, (req, res) => {
  const name = String(req.body?.name || '').trim()
  const kind = String(req.body?.kind || 'free-optics').slice(0, 30)
  const config = req.body?.config

  if (name.length < 1 || name.length > 40) {
    return res.status(400).json({ error: '实验名称需要 1-40 个字' })
  }
  if (rejectBannedWords(res, name)) return
  if (!config) return res.status(400).json({ error: '缺少实验配置' })

  const raw = JSON.stringify(config)
  if (raw.length > 4000) return res.status(400).json({ error: '实验配置太大' })

  const result = insertExperiment.run(req.user.id, name, kind, raw)
  const rewards = awardUser(req.user.id, rewardFor('experiment'))
  res.status(201).json({
    id: Number(result.lastInsertRowid),
    newBadges: evaluateBadges(req.user.id),
    rewards,
  })
})

app.delete('/api/experiments/:id', authRequired, (req, res) => {
  const exp = getExperiment.get(Number(req.params.id))
  if (!exp) return res.status(404).json({ error: '实验不存在' })
  if (exp.user_id !== req.user.id) {
    return res.status(403).json({ error: '只能删除自己的实验' })
  }
  deleteExperiment.run(exp.id)
  res.json({ ok: true })
})

/* ---------- 站内信 / 联系站长 ---------- */

const messageSelect = `
  SELECT m.id, m.subject, m.body, m.kind, m.read_at, m.created_at,
    m.sender_id, m.recipient_id, m.sender_name, m.sender_email,
    su.username AS sender_username,
    ru.username AS recipient_username
  FROM messages m
  LEFT JOIN users su ON su.id = m.sender_id
  JOIN users ru ON ru.id = m.recipient_id
`
const listInbox = db.prepare(`${messageSelect} WHERE m.recipient_id = ? ORDER BY m.id DESC LIMIT ?`)
const listSent = db.prepare(`${messageSelect} WHERE m.sender_id = ? ORDER BY m.id DESC LIMIT ?`)
const getMessage = db.prepare(`${messageSelect} WHERE m.id = ?`)
const insertMessage = db.prepare(`
  INSERT INTO messages (sender_id, recipient_id, sender_name, sender_email, subject, body, kind)
  VALUES (?, ?, ?, ?, ?, ?, ?)
`)
const markMessageRead = db.prepare("UPDATE messages SET read_at = datetime('now') WHERE id = ? AND read_at IS NULL")
const deleteMessage = db.prepare('DELETE FROM messages WHERE id = ?')
const unreadMessages = db.prepare('SELECT COUNT(*) AS n FROM messages WHERE recipient_id = ? AND read_at IS NULL')
const findAdminUser = db.prepare('SELECT id, username FROM users WHERE is_admin = 1 ORDER BY id LIMIT 1')
const findFirstUser = db.prepare('SELECT id, username FROM users ORDER BY id LIMIT 1')
const findUserIdByName = db.prepare('SELECT id, username FROM users WHERE username = ?')

function contactRecipient() {
  return findAdminUser.get() || findFirstUser.get()
}

function messageView(row, uid) {
  const inbox = row.recipient_id === uid
  return {
    ...row,
    direction: inbox ? 'in' : 'out',
    unread: inbox && !row.read_at,
    from: row.sender_username || row.sender_name || '访客',
    to: row.recipient_username,
  }
}

app.get('/api/mail/unread', authRequired, (req, res) => {
  res.json({ count: unreadMessages.get(req.user.id).n })
})

app.get('/api/mail', authRequired, (req, res) => {
  const limit = Math.min(100, Math.max(1, Number(req.query.limit) || 50))
  const box = req.query.box === 'sent' ? 'sent' : 'inbox'
  const rows = box === 'sent'
    ? listSent.all(req.user.id, limit)
    : listInbox.all(req.user.id, limit)
  res.json({
    box,
    messages: rows.map((row) => messageView(row, req.user.id)),
    unread: unreadMessages.get(req.user.id).n,
  })
})

app.get('/api/mail/:id', authRequired, (req, res) => {
  const id = Number(req.params.id)
  if (!Number.isInteger(id)) return res.status(404).json({ error: '信件不存在' })
  const row = getMessage.get(id)
  if (!row) return res.status(404).json({ error: '信件不存在' })
  if (row.recipient_id !== req.user.id && row.sender_id !== req.user.id) {
    return res.status(403).json({ error: '不能查看别人的信件' })
  }
  if (row.recipient_id === req.user.id && !row.read_at) {
    markMessageRead.run(id)
    row.read_at = new Date().toISOString()
  }
  res.json({ message: messageView(row, req.user.id) })
})

app.post('/api/mail', authRequired, (req, res) => {
  const subject = String(req.body?.subject || '').trim()
  const body = String(req.body?.body || '').trim()
  const toRaw = String(req.body?.to || '').trim()

  if (subject.length < 1 || subject.length > 80) {
    return res.status(400).json({ error: '主题需要 1-80 个字' })
  }
  if (body.length < 1 || body.length > 3000) {
    return res.status(400).json({ error: '正文需要 1-3000 个字' })
  }
  if (rejectBannedWords(res, subject, body)) return
  if (!toRaw) return res.status(400).json({ error: '请填写收件人用户名' })

  const names = [...new Set(toRaw.split(/[,，;；\s]+/).filter(Boolean))]
  if (names.length > 20) return res.status(400).json({ error: '一次最多发给 20 个人' })

  const recipients = []
  const missing = []
  for (const name of names) {
    const target = findUserIdByName.get(name)
    if (!target) missing.push(name)
    else if (target.id !== req.user.id) recipients.push(target)
  }
  if (missing.length) {
    return res.status(404).json({ error: `找不到用户：${missing.slice(0, 3).join('、')}` })
  }
  if (!recipients.length) {
    return res.status(400).json({ error: '不能只发给自己' })
  }

  for (const target of recipients) {
    insertMessage.run(req.user.id, target.id, null, null, subject, body, 'mail')
    notifyUser(target.id, 'notification', {
      type: 'mail',
      from: req.user.username,
      subject,
    })
  }

  res.status(201).json({ ok: true, count: recipients.length })
})

app.delete('/api/mail/:id', authRequired, (req, res) => {
  const row = getMessage.get(Number(req.params.id))
  if (!row) return res.status(404).json({ error: '信件不存在' })
  if (row.recipient_id !== req.user.id && row.sender_id !== req.user.id) {
    return res.status(403).json({ error: '不能删除别人的信件' })
  }
  deleteMessage.run(row.id)
  res.json({ ok: true })
})

app.post('/api/contact', authOptional, (req, res) => {
  const me = req.user ? findUserById.get(req.user.id) : null
  const name = me ? me.username : String(req.body?.name || '').trim()
  const email = me ? me.email || '' : normalizeEmail(req.body?.email)
  const subject = String(req.body?.subject || '').trim()
  const body = String(req.body?.body || '').trim()

  if (name.length < 2 || name.length > 20) {
    return res.status(400).json({ error: '请填写 2-20 个字的称呼' })
  }
  if (!me && (!EMAIL_RE.test(email) || email.length > 120)) {
    return res.status(400).json({ error: '请填写有效的联系邮箱' })
  }
  if (me && email && (!EMAIL_RE.test(email) || email.length > 120)) {
    return res.status(400).json({ error: '账号邮箱格式不正确，请先到个人主页修改' })
  }
  if (subject.length < 2 || subject.length > 80) {
    return res.status(400).json({ error: '主题需要 2-80 个字' })
  }
  if (body.length < 5 || body.length > 3000) {
    return res.status(400).json({ error: '留言需要 5-3000 个字' })
  }
  if (rejectBannedWords(res, name, subject, body)) return

  const admin = contactRecipient()
  if (!admin) return res.status(503).json({ error: '暂时没有可接收留言的站长账号' })

  insertMessage.run(me?.id || null, admin.id, name, email, subject, body, 'contact')
  notifyUser(admin.id, 'notification', { type: 'contact', from: name, subject })
  res.status(201).json({ ok: true })
})

/* ---------- 好友 ---------- */

const getUserIdByName = db.prepare('SELECT id, username FROM users WHERE username = ? AND is_developer = 0')
const listFriends = db.prepare(`
  SELECT f.id AS relation_id, f.created_at, u.id AS user_id, u.username
  FROM friendships f
  JOIN users u ON u.id = CASE WHEN f.requester_id = ? THEN f.addressee_id ELSE f.requester_id END
  WHERE f.status = 'accepted' AND u.is_developer = 0 AND (f.requester_id = ? OR f.addressee_id = ?)
  ORDER BY u.username COLLATE NOCASE
`)
const listIncoming = db.prepare(`
  SELECT f.id, u.id AS user_id, u.username, f.created_at
  FROM friendships f JOIN users u ON u.id = f.requester_id
  WHERE f.addressee_id = ? AND f.status = 'pending' AND u.is_developer = 0
  ORDER BY f.id DESC
`)
const listOutgoing = db.prepare(`
  SELECT f.id, u.id AS user_id, u.username, f.created_at
  FROM friendships f JOIN users u ON u.id = f.addressee_id
  WHERE f.requester_id = ? AND f.status = 'pending' AND u.is_developer = 0
  ORDER BY f.id DESC
`)
const findFriendship = db.prepare(`
  SELECT id, requester_id, addressee_id, status
  FROM friendships
  WHERE (requester_id = ? AND addressee_id = ?) OR (requester_id = ? AND addressee_id = ?)
`)
const insertFriendship = db.prepare(
  'INSERT INTO friendships (requester_id, addressee_id) VALUES (?, ?)',
)
const getFriendship = db.prepare('SELECT id, requester_id, addressee_id, status FROM friendships WHERE id = ?')
const acceptFriendship = db.prepare(
  "UPDATE friendships SET status = 'accepted', updated_at = datetime('now') WHERE id = ?",
)
const deleteFriendship = db.prepare('DELETE FROM friendships WHERE id = ?')
const deleteFriendByUser = db.prepare(`
  DELETE FROM friendships
  WHERE status = 'accepted' AND (
    (requester_id = ? AND addressee_id = ?) OR (requester_id = ? AND addressee_id = ?)
  )
`)
const searchUsers = db.prepare(
  'SELECT id, username FROM users WHERE username LIKE ? AND id <> ? AND is_developer = 0 ORDER BY username COLLATE NOCASE LIMIT 12',
)

function relationStatus(uid, otherId) {
  const rel = findFriendship.get(uid, otherId, otherId, uid)
  if (rel?.status === 'accepted') return 'friend'
  if (rel?.status === 'pending') return rel.requester_id === uid ? 'outgoing' : 'incoming'
  return 'none'
}

app.get('/api/friends', authRequired, (req, res) => {
  const uid = req.user.id
  res.json({
    friends: listFriends.all(uid, uid, uid),
    incoming: listIncoming.all(uid),
    outgoing: listOutgoing.all(uid),
  })
})

app.get('/api/users/online', authRequired, (req, res) => {
  const uid = req.user.id
  const users = onlineUsers()
    .filter((u) => u.id !== uid)
    .map((u) => ({ ...u, status: relationStatus(uid, u.id) }))
  res.json({ users })
})

/* ---------- 个人主页 / 通讯录 ---------- */

const countUserPosts = db.prepare('SELECT COUNT(*) AS n FROM posts WHERE user_id = ?')
const countUserExperiments = db.prepare('SELECT COUNT(*) AS n FROM experiments WHERE user_id = ?')
const countUserComments = db.prepare('SELECT COUNT(*) AS n FROM comments WHERE user_id = ?')
const countUserLikes = db.prepare(`
  SELECT COUNT(*) AS n FROM likes l JOIN posts p ON p.id = l.post_id WHERE p.user_id = ?
`)
const countUserInventory = db.prepare('SELECT COUNT(*) AS n FROM inventory WHERE user_id = ?')

const adminUserList = db.prepare(`
  SELECT u.id, u.username, u.email, u.bio, u.grade, u.is_admin, u.is_vice_admin, u.is_developer,
    u.is_banned, u.banned_at, u.ban_reason, u.banned_by, u.created_at, u.last_seen_at,
    (SELECT COUNT(*) FROM posts p WHERE p.user_id = u.id) AS post_count,
    (SELECT COUNT(*) FROM experiments e WHERE e.user_id = u.id) AS experiment_count,
    (SELECT COUNT(*) FROM comments c WHERE c.user_id = u.id) AS comment_count
  FROM users u
  ORDER BY u.id
`)

function isUserOnline(id) {
  if (liveClients.has(id)) return true
  return listRecentlySeen.all().some((u) => u.id === id)
}

app.get('/api/users/:username', authOptional, (req, res) => {
  const viewer = req.user ? findUserById.get(req.user.id) : null
  const target = findUserByUsername.get(String(req.params.username || ''))
  if (!target) return res.status(404).json({ error: '用户不存在' })

  const isSelf = req.user?.id === target.id
  const managerView = isManager(viewer)
  if (target.is_developer && !managerView && !isSelf) {
    return res.status(404).json({ error: '用户不存在' })
  }
  const canBan = managerView && !isSelf && !target.is_admin && !target.is_vice_admin && !target.is_developer
  const badges = earnedBadgeList(target.id)
  const badgeStats = buildStats(target.id)
  const showcase = target.showcase_item_id ? selectShowcaseItem.get(target.showcase_item_id) : null
  res.json({
    user: {
      id: target.id,
      username: target.username,
      bio: target.bio || '',
      created_at: target.created_at,
      last_seen_at: target.last_seen_at || null,
      online: isUserOnline(target.id),
      grade: target.grade || '',
      is_admin: !!target.is_admin,
      is_vice_admin: !!target.is_vice_admin,
      is_developer: !!target.is_developer,
      is_banned: !!target.is_banned,
      banned_at: managerView ? target.banned_at || null : null,
      ban_reason: managerView ? target.ban_reason || '' : '',
    },
    can_ban: canBan,
    stats: {
      posts: countUserPosts.get(target.id).n,
      experiments: countUserExperiments.get(target.id).n,
      comments: countUserComments.get(target.id).n,
      likes: countUserLikes.get(target.id).n,
      badges: badges.length,
      practiceAttempts: badgeStats.practiceAttempts,
      practiceQuestions: badgeStats.practiceQuestions,
      practiceCorrect: badgeStats.practiceCorrect,
    },
    badges,
    showcase: showcase
      ? { id: showcase.id, name: showcase.name, icon: showcase.icon, effectType: showcase.effect_type }
      : null,
    level: levelInfo(target.exp),
    economy: isSelf ? getEconomy(target.id) : null,
    inventoryCount: isSelf ? countUserInventory.get(target.id).n : 0,
    relation: req.user ? relationStatus(req.user.id, target.id) : 'guest',
    is_self: isSelf,
  })
})

function adminUnlocked(req) {
  return verifyAdminToken(String(req.headers['x-admin-token'] || ''), req.user.id)
}

function adminRequired(req, res, next) {
  const me = findUserById.get(req.user.id)
  if (!isManager(me)) return res.status(403).json({ error: '只有站长、副站长或开发者可以执行这个操作' })
  if (!adminUnlocked(req)) {
    return res.status(401).json({ error: '后台已锁定，请输入登录密码后重试', adminLocked: true })
  }
  next()
}

function managerRequired(req, res, next) {
  const me = findUserById.get(req.user.id)
  if (!isManager(me)) {
    return res.status(403).json({ error: '只有站长、副站长或开发者可以执行这个操作' })
  }
  next()
}

// 进入后台前用当前账号的登录密码换取短期后台令牌。
app.post('/api/admin/unlock', authRequired, (req, res) => {
  const me = findUserById.get(req.user.id)
  if (!isManager(me)) {
    return res.status(403).json({ error: '只有站长、副站长或开发者可以进入管理后台' })
  }
  const password = String(req.body?.password || '')
  if (!password) return res.status(400).json({ error: '请输入登录密码' })

  let ok = false
  if (me.is_developer) {
    ok = password.trim() === beijingDate()
  } else {
    const stored = findUserByName.get(me.username)
    ok = !!stored?.password_hash && bcrypt.compareSync(password, stored.password_hash)
  }
  if (!ok) return res.status(401).json({ error: '登录密码不正确' })

  res.json({
    adminToken: signAdminToken(me),
    expiresIn: 7200,
    expiresAt: Date.now() + 7200 * 1000,
  })
})

app.get('/api/admin/users', authRequired, adminRequired, (req, res) => {
  const users = adminUserList.all().map((u) => ({
    ...u,
    grade: u.grade || '',
    online: isUserOnline(u.id),
    is_admin: !!u.is_admin,
    is_vice_admin: !!u.is_vice_admin,
    is_developer: !!u.is_developer,
    is_banned: !!u.is_banned,
  }))
  res.json({
    users,
    withEmail: users.filter((u) => u.email).length,
    total: users.length,
  })
})

const setViceAdmin = db.prepare('UPDATE users SET is_vice_admin = ? WHERE id = ?')

app.patch('/api/admin/users/:id/vice-admin', authRequired, adminRequired, (req, res) => {
  const id = Number(req.params.id)
  if (!Number.isInteger(id) || id <= 0) return res.status(404).json({ error: '用户不存在' })

  const me = findUserById.get(req.user.id)
  const target = findUserById.get(id)
  if (!target) return res.status(404).json({ error: '用户不存在' })
  if (target.is_admin) {
    return res.status(400).json({ error: '站长拥有最高权限，不需要设为副站长' })
  }
  if (target.is_developer) {
    return res.status(400).json({ error: '开发者调试账号权限高于站长，不能设置角色' })
  }
  if (target.id === me.id) {
    return res.status(400).json({ error: '不能修改自己的副站长权限' })
  }

  const enabled = req.body?.enabled
  if (typeof enabled !== 'boolean') {
    return res.status(400).json({ error: '请指定要授予还是取消副站长权限' })
  }

  setViceAdmin.run(enabled ? 1 : 0, id)
  notifyUser(id, 'notification', {
    type: enabled ? 'vice-admin-granted' : 'vice-admin-revoked',
    by: me.username,
  })
  res.json({
    ok: true,
    user: {
      id: target.id,
      username: target.username,
      is_admin: false,
      is_vice_admin: enabled,
    },
  })
})

const setBanned = db.prepare(`
  UPDATE users
  SET is_banned = ?, banned_at = CASE WHEN ? = 1 THEN datetime('now') ELSE NULL END,
    ban_reason = ?, banned_by = CASE WHEN ? = 1 THEN ? ELSE NULL END
  WHERE id = ?
`)

app.patch('/api/admin/users/:id/ban', authRequired, adminRequired, (req, res) => {
  const id = Number(req.params.id)
  if (!Number.isInteger(id) || id <= 0) return res.status(404).json({ error: '用户不存在' })

  const me = findUserById.get(req.user.id)
  const target = findUserById.get(id)
  if (!target) return res.status(404).json({ error: '用户不存在' })
  if (target.id === me.id) return res.status(400).json({ error: '不能封禁自己的账号' })
  if (target.is_developer) {
    return res.status(403).json({ error: '开发者调试账号权限高于站长，不能被封禁' })
  }
  if (target.is_admin || target.is_vice_admin) {
    return res.status(403).json({ error: '站长和副站长账号不能相互封禁' })
  }

  const banned = req.body?.banned
  if (typeof banned !== 'boolean') {
    return res.status(400).json({ error: '请指定要封禁还是解除封禁' })
  }
  const reason = String(req.body?.reason || '').trim()
  if (reason.length > 100) return res.status(400).json({ error: '封禁原因最多 100 个字' })

  setBanned.run(banned ? 1 : 0, banned ? 1 : 0, banned ? reason || null : null, banned ? 1 : 0, me.id, id)

  if (banned) {
    closeUserStreams(
      id,
      'notification',
      { type: 'banned', by: me.username, reason: reason || '' },
    )
  } else {
    notifyUser(id, 'notification', { type: 'unbanned', by: me.username })
  }

  const updated = findUserById.get(id)
  res.json({
    ok: true,
    user: {
      id: updated.id,
      username: updated.username,
      is_admin: !!updated.is_admin,
      is_vice_admin: !!updated.is_vice_admin,
      is_developer: !!updated.is_developer,
      is_banned: !!updated.is_banned,
      banned_at: updated.banned_at || null,
      ban_reason: updated.ban_reason || '',
      banned_by: updated.banned_by || null,
    },
  })
})

app.get('/api/friends/search', authRequired, (req, res) => {
  const q = String(req.query.q || '').trim()
  if (!q) return res.json({ users: [] })

  const uid = req.user.id
  const rows = searchUsers.all(`%${q}%`, uid)
  const users = rows.map((u) => ({ ...u, status: relationStatus(uid, u.id) }))
  res.json({ users })
})

app.post('/api/friends/requests', authRequired, (req, res) => {
  const username = String(req.body?.username || '').trim()
  if (!username) return res.status(400).json({ error: '请输入用户名' })

  const target = getUserIdByName.get(username)
  if (!target) return res.status(404).json({ error: '用户不存在' })
  if (target.id === req.user.id) return res.status(400).json({ error: '不能加自己为好友' })

  const rel = findFriendship.get(req.user.id, target.id, target.id, req.user.id)
  if (rel?.status === 'accepted') return res.status(400).json({ error: '你们已经是好友了' })
  if (rel?.status === 'pending') {
    if (rel.requester_id === req.user.id) {
      return res.status(400).json({ error: '请求已发送，等待对方确认' })
    }
    acceptFriendship.run(rel.id)
    awardUser(rel.requester_id, rewardFor('friend'))
    const rewards = awardUser(req.user.id, rewardFor('friend'))
    evaluateBadges(rel.requester_id)
    const newBadges = evaluateBadges(req.user.id)
    notifyUser(target.id, 'notification', { type: 'friend-accepted', by: req.user.username })
    return res.json({
      ok: true,
      autoAccepted: true,
      message: '对方也申请过，已直接成为好友',
      newBadges,
      rewards,
    })
  }

  insertFriendship.run(req.user.id, target.id)
  notifyUser(target.id, 'notification', { type: 'friend-request', from: req.user.username })
  res.status(201).json({ ok: true, autoAccepted: false })
})

app.post('/api/friends/requests/:id/accept', authRequired, (req, res) => {
  const rel = getFriendship.get(Number(req.params.id))
  if (!rel || rel.status !== 'pending') return res.status(404).json({ error: '请求不存在' })
  if (rel.addressee_id !== req.user.id) return res.status(403).json({ error: '只能处理发给自己的请求' })

  acceptFriendship.run(rel.id)
  awardUser(rel.requester_id, rewardFor('friend'))
  const rewards = awardUser(req.user.id, rewardFor('friend'))
  evaluateBadges(rel.requester_id)
  const newBadges = evaluateBadges(req.user.id)
  notifyUser(rel.requester_id, 'notification', { type: 'friend-accepted', by: req.user.username })
  res.json({ ok: true, newBadges, rewards })
})

app.post('/api/friends/requests/:id/decline', authRequired, (req, res) => {
  const rel = getFriendship.get(Number(req.params.id))
  if (!rel || rel.status !== 'pending') return res.status(404).json({ error: '请求不存在' })
  if (rel.addressee_id !== req.user.id) return res.status(403).json({ error: '只能处理发给自己的请求' })

  deleteFriendship.run(rel.id)
  res.json({ ok: true })
})

app.delete('/api/friends/requests/:id', authRequired, (req, res) => {
  const rel = getFriendship.get(Number(req.params.id))
  if (!rel || rel.status !== 'pending') return res.status(404).json({ error: '请求不存在' })
  if (rel.requester_id !== req.user.id) return res.status(403).json({ error: '只能撤回自己发出的请求' })

  deleteFriendship.run(rel.id)
  res.json({ ok: true })
})

app.delete('/api/friends/:userId', authRequired, (req, res) => {
  const other = Number(req.params.userId)
  if (!Number.isInteger(other)) return res.status(404).json({ error: '用户不存在' })
  const info = deleteFriendByUser.run(req.user.id, other, other, req.user.id)
  if (!info.changes) return res.status(404).json({ error: '你们还不是好友' })
  res.json({ ok: true })
})

/* ---------- 好友聊天 ---------- */

const listChatMessages = db.prepare(`
  SELECT c.id, c.sender_id, c.recipient_id, c.body, c.read_at, c.created_at,
    su.username AS sender_name, ru.username AS recipient_name
  FROM chat_messages c
  JOIN users su ON su.id = c.sender_id
  JOIN users ru ON ru.id = c.recipient_id
  WHERE (c.sender_id = ? AND c.recipient_id = ?) OR (c.sender_id = ? AND c.recipient_id = ?)
  ORDER BY c.id ASC
  LIMIT 300
`)
const insertChatMessage = db.prepare(
  'INSERT INTO chat_messages (sender_id, recipient_id, body) VALUES (?, ?, ?)',
)
const getChatMessage = db.prepare(`
  SELECT c.id, c.sender_id, c.recipient_id, c.body, c.read_at, c.created_at,
    su.username AS sender_name, ru.username AS recipient_name
  FROM chat_messages c
  JOIN users su ON su.id = c.sender_id
  JOIN users ru ON ru.id = c.recipient_id
  WHERE c.id = ?
`)
const markChatRead = db.prepare(`
  UPDATE chat_messages SET read_at = datetime('now')
  WHERE recipient_id = ? AND sender_id = ? AND read_at IS NULL
`)
const chatUnreadRows = db.prepare(`
  SELECT sender_id, COUNT(*) AS unread
  FROM chat_messages
  WHERE recipient_id = ? AND read_at IS NULL
  GROUP BY sender_id
`)

function friendshipBetween(a, b) {
  return findFriendship.get(a, b, b, a)
}

app.get('/api/chat/unread', authRequired, (req, res) => {
  const rows = chatUnreadRows.all(req.user.id)
  const total = rows.reduce((sum, row) => sum + row.unread, 0)
  res.json({ total, bySender: rows })
})

app.get('/api/chat/:username', authRequired, (req, res) => {
  const other = getUserIdByName.get(String(req.params.username || ''))
  if (!other) return res.status(404).json({ error: '用户不存在' })
  if (other.id === req.user.id) return res.status(400).json({ error: '不能和自己聊天' })
  const rel = friendshipBetween(req.user.id, other.id)
  if (!rel || rel.status !== 'accepted') {
    return res.status(403).json({ error: '只有好友之间才能聊天' })
  }
  const messages = listChatMessages.all(req.user.id, other.id, other.id, req.user.id)
  markChatRead.run(req.user.id, other.id)
  res.json({ friend: { id: other.id, username: other.username }, messages })
})

app.post('/api/chat/:username', authRequired, (req, res) => {
  const other = getUserIdByName.get(String(req.params.username || ''))
  if (!other) return res.status(404).json({ error: '用户不存在' })
  if (other.id === req.user.id) return res.status(400).json({ error: '不能和自己聊天' })
  const rel = friendshipBetween(req.user.id, other.id)
  if (!rel || rel.status !== 'accepted') {
    return res.status(403).json({ error: '只有好友之间才能聊天' })
  }
  const body = String(req.body?.body || '').trim()
  if (!body) return res.status(400).json({ error: '消息不能为空' })
  if (body.length > 1000) return res.status(400).json({ error: '消息太长了，最多 1000 字' })
  if (rejectBannedWords(res, body)) return

  const result = insertChatMessage.run(req.user.id, other.id, body)
  const message = getChatMessage.get(Number(result.lastInsertRowid))
  notifyUser(other.id, 'chat', {
    id: message.id,
    from: req.user.username,
    fromId: req.user.id,
    body: message.body,
    createdAt: message.created_at,
  })
  res.status(201).json({ message })
})

/* ---------- 站长：奖励配置 ---------- */

// 公开读取当前奖励规则，前端可用于展示「本次可获得」。
app.get('/api/rewards', (_req, res) => {
  res.json({ rewards: getRewardsConfig() })
})

app.get('/api/admin/rewards', authRequired, adminRequired, (_req, res) => {
  res.json({ rewards: getRewardsConfig(), kinds: REWARD_KINDS })
})

app.put('/api/admin/rewards', authRequired, adminRequired, (req, res) => {
  const saved = saveRewardsConfig(req.body?.rewards || req.body || {})
  res.json({ rewards: saved })
})

/* ---------- 站长：自定义勋章 ---------- */

const BADGE_GROUPS = ['学习', '练习', '社区', '工坊', '社交']
const selectCustomBadge = db.prepare('SELECT * FROM custom_badges WHERE id = ?')
const insertCustomBadge = db.prepare(`
  INSERT INTO custom_badges (id, name, description, icon, tier, group_name, metric, goal, active, created_by)
  VALUES (?, ?, ?, ?, ?, ?, ?, ?, 1, ?)
`)
const deleteCustomBadgeRow = db.prepare('DELETE FROM custom_badges WHERE id = ?')
const deleteBadgeRecords = db.prepare('DELETE FROM user_badges WHERE badge_id = ?')

function customBadgeToJson(row) {
  if (!row) return null
  return {
    id: row.id,
    name: row.name,
    desc: row.description,
    icon: row.icon,
    tier: row.tier,
    group: row.group_name,
    metric: row.metric,
    goal: row.goal,
    active: !!row.active,
    custom: true,
    createdAt: row.created_at,
  }
}

app.get('/api/admin/badges', authRequired, adminRequired, (_req, res) => {
  const builtIn = BADGES.map((badge) => ({ ...badge, custom: false, active: true }))
  const custom = db.prepare('SELECT * FROM custom_badges ORDER BY id DESC').all().map(customBadgeToJson)
  res.json({
    badges: [...builtIn, ...custom],
    metrics: BADGE_METRICS,
    tiers: BADGE_TIERS,
    groups: BADGE_GROUPS,
  })
})

app.post('/api/admin/badges', authRequired, adminRequired, (req, res) => {
  const name = String(req.body?.name || '').trim()
  const description = String(req.body?.description || '').trim()
  const icon = String(req.body?.icon || '🏅').trim() || '🏅'
  const tier = String(req.body?.tier || 'bronze')
  const group = String(req.body?.group || '学习')
  const metric = String(req.body?.metric || '')
  const goal = Math.floor(Number(req.body?.goal))

  if (name.length < 2 || name.length > 20) return res.status(400).json({ error: '勋章名称需要 2-20 个字' })
  if (description.length > 80) return res.status(400).json({ error: '勋章描述最多 80 个字' })
  if (rejectBannedWords(res, name, description)) return
  if ([...icon].length > 4) return res.status(400).json({ error: '图标最多 4 个字符' })
  if (!BADGE_TIERS.includes(tier)) return res.status(400).json({ error: '勋章等级不正确' })
  if (!BADGE_GROUPS.includes(group)) return res.status(400).json({ error: '勋章分组不正确' })
  if (!isKnownMetric(metric)) return res.status(400).json({ error: '请选择正确的达成条件' })
  if (!Number.isFinite(goal) || goal < 1 || goal > 100000) {
    return res.status(400).json({ error: '目标值需要是 1-100000 的整数' })
  }

  const id = `custom-${Date.now().toString(36)}${Math.random().toString(36).slice(2, 6)}`
  insertCustomBadge.run(id, name, description, icon, tier, group, metric, goal, req.user.id)
  res.status(201).json({ badge: customBadgeToJson(selectCustomBadge.get(id)) })
})

app.patch('/api/admin/badges/:id', authRequired, adminRequired, (req, res) => {
  const id = String(req.params.id)
  if (!selectCustomBadge.get(id)) return res.status(404).json({ error: '只能修改站长新建的勋章' })

  const updates = []
  const params = []
  if (req.body?.name !== undefined) {
    const name = String(req.body.name || '').trim()
    if (name.length < 2 || name.length > 20) return res.status(400).json({ error: '勋章名称需要 2-20 个字' })
    updates.push('name = ?')
    params.push(name)
  }
  if (req.body?.description !== undefined) {
    const description = String(req.body.description || '').trim()
    if (description.length > 80) return res.status(400).json({ error: '勋章描述最多 80 个字' })
    updates.push('description = ?')
    params.push(description)
  }
  if (req.body?.icon !== undefined) {
    const icon = String(req.body.icon || '🏅').trim() || '🏅'
    if ([...icon].length > 4) return res.status(400).json({ error: '图标最多 4 个字符' })
    updates.push('icon = ?')
    params.push(icon)
  }
  if (req.body?.tier !== undefined) {
    const tier = String(req.body.tier)
    if (!BADGE_TIERS.includes(tier)) return res.status(400).json({ error: '勋章等级不正确' })
    updates.push('tier = ?')
    params.push(tier)
  }
  if (req.body?.group !== undefined) {
    const group = String(req.body.group)
    if (!BADGE_GROUPS.includes(group)) return res.status(400).json({ error: '勋章分组不正确' })
    updates.push('group_name = ?')
    params.push(group)
  }
  if (req.body?.metric !== undefined) {
    const metric = String(req.body.metric)
    if (!isKnownMetric(metric)) return res.status(400).json({ error: '请选择正确的达成条件' })
    updates.push('metric = ?')
    params.push(metric)
  }
  if (req.body?.goal !== undefined) {
    const goal = Math.floor(Number(req.body.goal))
    if (!Number.isFinite(goal) || goal < 1 || goal > 100000) {
      return res.status(400).json({ error: '目标值需要是 1-100000 的整数' })
    }
    updates.push('goal = ?')
    params.push(goal)
  }
  if (req.body?.active !== undefined) {
    updates.push('active = ?')
    params.push(req.body.active ? 1 : 0)
  }
  if (!updates.length) return res.status(400).json({ error: '没有需要修改的内容' })

  db.prepare(`UPDATE custom_badges SET ${updates.join(', ')} WHERE id = ?`).run(...params, id)
  res.json({ badge: customBadgeToJson(selectCustomBadge.get(id)) })
})

app.delete('/api/admin/badges/:id', authRequired, adminRequired, (req, res) => {
  const id = String(req.params.id)
  if (!selectCustomBadge.get(id)) return res.status(404).json({ error: '只能删除站长新建的勋章' })

  db.exec('BEGIN')
  try {
    deleteBadgeRecords.run(id)
    deleteCustomBadgeRow.run(id)
    db.exec('COMMIT')
  } catch (err) {
    db.exec('ROLLBACK')
    throw err
  }
  res.json({ ok: true })
})

/* ---------- 健康检查 ---------- */

/* ---------- 站长：站点封禁 / 禁词 / 帖子管理 ---------- */

app.post('/api/admin/site-lock', authRequired, adminRequired, (req, res) => {
  const locked = req.body?.locked
  if (typeof locked !== 'boolean') return res.status(400).json({ error: '请指定封禁还是解封网站' })
  if (locked) {
    lockSite(req.body?.reason || '')
    broadcastAll('site-lock', { locked: true, reason: siteLockReason() })
  } else {
    unlockSite()
    broadcastAll('site-lock', { locked: false })
  }
  res.json({ ok: true, locked: isSiteLocked(), reason: siteLockReason() })
})

app.get('/api/admin/words', authRequired, adminRequired, (_req, res) => {
  res.json({ words: db.prepare('SELECT id, word, created_at FROM banned_words ORDER BY id').all() })
})

app.post('/api/admin/words', authRequired, adminRequired, (req, res) => {
  const word = String(req.body?.word || '').trim()
  if (word.length < 1 || word.length > 30) return res.status(400).json({ error: '禁词长度需要 1-30 个字符' })
  if (db.prepare('SELECT id FROM banned_words WHERE lower(word) = lower(?)').get(word)) {
    return res.status(409).json({ error: '这个禁词已经存在' })
  }
  const result = db.prepare('INSERT INTO banned_words (word, created_by) VALUES (?, ?)').run(word, req.user.id)
  res.status(201).json({
    word: db.prepare('SELECT id, word, created_at FROM banned_words WHERE id = ?').get(Number(result.lastInsertRowid)),
  })
})

app.delete('/api/admin/words/:id', authRequired, adminRequired, (req, res) => {
  const id = Number(req.params.id)
  const row = db.prepare('SELECT id, word FROM banned_words WHERE id = ?').get(id)
  if (!row) return res.status(404).json({ error: '禁词不存在' })
  db.prepare('DELETE FROM banned_words WHERE id = ?').run(id)
  res.json({ ok: true, word: row.word })
})

app.get('/api/admin/posts', authRequired, managerRequired, (req, res) => {
  const keyword = String(req.query.keyword || '').trim().toLowerCase()
  const rows = db.prepare(`
    SELECT p.id, p.title, p.created_at, u.username, u.id AS user_id
    FROM posts p JOIN users u ON u.id = p.user_id
    ORDER BY p.id DESC LIMIT 100
  `).all().filter((row) => {
    if (!keyword) return true
    return String(row.id) === keyword || row.title.toLowerCase().includes(keyword) || row.username.toLowerCase().includes(keyword)
  })
  res.json({ posts: rows.slice(0, 60) })
})

app.delete('/api/admin/posts/:id', authRequired, managerRequired, (req, res) => {
  const id = Number(req.params.id)
  const post = getPostOwner.get(id)
  if (!post) return res.status(404).json({ error: '帖子不存在' })
  deletePost.run(id)
  res.json({ ok: true, id })
})

/* ---------- 健康检查 ---------- */

app.get('/api/health', (_req, res) => {
  res.json({ ok: true, version: SITE_VERSION, time: new Date().toISOString() })
})

/* ---------- 生产环境：由后端直接托管构建后的前端 ---------- */

app.use('/api', (_req, res) => {
  res.status(404).json({ error: '接口不存在' })
})

const __dirname = path.dirname(fileURLToPath(import.meta.url))
const clientDist = process.env.CLIENT_DIST || path.join(__dirname, '..', '..', 'client', 'dist')
const indexHtml = path.join(clientDist, 'index.html')

if (fs.existsSync(indexHtml)) {
  app.use(
    express.static(clientDist, {
      setHeaders(res, filePath) {
        const normalized = filePath.split(path.sep).join('/')
        if (normalized.includes('/assets/')) {
          // Vite 产物文件名带内容哈希，可长期强缓存。
          res.setHeader('Cache-Control', 'public, max-age=31536000, immutable')
        } else if (normalized.endsWith('/index.html')) {
          res.setHeader('Cache-Control', 'no-cache')
        } else if (
          normalized.endsWith('/sitemap.xml') ||
          normalized.endsWith('/robots.txt') ||
          normalized.endsWith('/og-cover.png')
        ) {
          res.setHeader('Cache-Control', 'public, max-age=3600')
        }
      },
    }),
  )
  app.get('*', (req, res, next) => {
    if (req.path.startsWith('/api/')) return next()
    res.setHeader('Cache-Control', 'no-cache')
    res.sendFile(indexHtml)
  })
  console.log(`[science-lab] serving frontend from ${clientDist}`)
} else {
  console.log('[science-lab] client/dist 不存在，仅启动 API；开发时请另开 Vite')
}

app.use((err, _req, res, _next) => {
  if (err?.type === 'entity.parse.failed') {
    return res.status(400).json({ error: '请求内容不是合法的 JSON' })
  }
  console.error(err)
  res.status(500).json({ error: '服务器内部错误' })
})

app.listen(PORT, () => {
  console.log(`[science-lab] API server running at http://localhost:${PORT}`)
})
