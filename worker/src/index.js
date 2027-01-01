// 知理实验室 · Cloudflare Workers 版本
// 由 server/src/index.js（Express）逐路由移植而来，数据库换成 D1。
import { createDb } from './db.js'
import { createAuth } from './auth.js'
import { createBadges, BADGES } from './badges.js'
import { createEconomy, REWARDS, levelInfo } from './economy.js'

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/
const SITE_VERSION = '1.10.0'
const PRACTICE_SUBJECTS = ['physics', 'chemistry', 'biology', 'math', 'chinese', 'english', 'science', 'morality', 'geography', 'history']
const SHOP_CATEGORIES = ['学习用品', '实验器材', '收藏', '礼包']
const SHOP_EFFECTS = ['cosmetic', 'exp_boost', 'coin_boost', 'both_boost', 'lucky_bag']

const DEVELOPER_USERNAME = '开发者调试'
const GRADE_OPTIONS = ['一年级', '二年级', '三年级', '四年级', '五年级', '六年级', '七年级', '八年级', '九年级', '高一', '高二', '高三']

function beijingDate() {
  return new Date(Date.now() + 8 * 60 * 60 * 1000).toISOString().slice(0, 10)
}

function isManager(user) {
  return !!(user && (user.is_admin || user.is_vice_admin || user.is_developer))
}

const USER_PUBLIC =
  'SELECT id, username, email, bio, grade, is_admin, is_vice_admin, is_developer, is_banned, banned_at, ban_reason, banned_by, coins, exp, showcase_item_id, created_at, last_seen_at FROM users'

const SECURITY_HEADERS = {
  'X-Content-Type-Options': 'nosniff',
  'X-Frame-Options': 'SAMEORIGIN',
  'Referrer-Policy': 'strict-origin-when-cross-origin',
  'Permissions-Policy': 'camera=(), microphone=(), geolocation=()',
  'Cross-Origin-Opener-Policy': 'same-origin',
}

function withSecurityHeaders(response, extraHeaders = {}) {
  const headers = new Headers(response.headers)
  for (const [name, value] of Object.entries(SECURITY_HEADERS)) {
    if (!headers.has(name)) headers.set(name, value)
  }
  for (const [name, value] of Object.entries(extraHeaders)) {
    headers.set(name, value)
  }
  return new Response(response.body, {
    status: response.status,
    statusText: response.statusText,
    headers,
  })
}

const json = (data, status = 200) =>
  new Response(JSON.stringify(data), {
    status,
    headers: {
      'Content-Type': 'application/json; charset=utf-8',
      'Cache-Control': 'no-store',
      ...SECURITY_HEADERS,
    },
  })

const fail = (message, status = 400) => json({ error: message }, status)

function normalizeEmail(value) {
  return String(value || '').trim().toLowerCase()
}

/* ---------------- 路由表 ---------------- */

const routes = []

function route(method, pattern, handler, { auth = 'required' } = {}) {
  routes.push({ method, parts: pattern.split('/').filter(Boolean), handler, auth })
}

async function matchRoute(method, pathname) {
  const segments = pathname.split('/').filter(Boolean)
  for (const item of routes) {
    if (item.method !== method) continue
    if (item.parts.length !== segments.length) continue
    const params = {}
    let matched = true
    for (let i = 0; i < item.parts.length; i += 1) {
      const part = item.parts[i]
      if (part.startsWith(':')) {
        params[part.slice(1)] = decodeURIComponent(segments[i])
      } else if (part !== segments[i]) {
        matched = false
        break
      }
    }
    if (matched) return { route: item, params }
  }
  return null
}

/* ---------------- 通用工具 ---------------- */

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

function itemEffectText(item) {
  const value = Number(item.effect_value) || 0
  const duration = Number(item.effect_duration) || 0
  if (item.effect_type === 'exp_boost') return `使用后 ${duration} 分钟内经验 +${value}%`
  if (item.effect_type === 'coin_boost') return `使用后 ${duration} 分钟内铜币 +${value}%`
  if (item.effect_type === 'both_boost') return `使用后 ${duration} 分钟内经验 +${value}%、铜币 +${value}%`
  if (item.effect_type === 'lucky_bag') return '开启后随机获得铜币，并附赠 45 分钟双加成'
  return '可在个人主页佩戴展示'
}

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

function touchUser(db, id) {
  return db.run("UPDATE users SET last_seen_at = datetime('now') WHERE id = ?", id)
}

async function getSiteSetting(db, key) {
  const row = await db.get('SELECT value FROM app_settings WHERE key = ?', key)
  return row?.value || ''
}

async function setSiteSetting(db, key, value) {
  await db.run(
    `INSERT INTO app_settings (key, value, updated_at) VALUES (?, ?, datetime('now'))
     ON CONFLICT(key) DO UPDATE SET value = excluded.value, updated_at = excluded.updated_at`,
    key,
    value,
  )
}

async function isSiteLocked(db) {
  return (await getSiteSetting(db, 'site_locked')) === '1'
}

async function lockSite(db, reason) {
  await setSiteSetting(db, 'site_locked', '1')
  await setSiteSetting(db, 'site_lock_reason', String(reason || '').trim().slice(0, 200))
}

async function unlockSite(db) {
  await setSiteSetting(db, 'site_locked', '0')
  await setSiteSetting(db, 'site_lock_reason', '')
}

async function findBannedWord(db, ...texts) {
  const joined = texts.filter(Boolean).map((value) => String(value)).join('\n').toLowerCase()
  if (!joined) return null
  const rows = await db.all('SELECT word FROM banned_words')
  for (const row of rows) {
    const word = String(row.word || '').trim()
    if (word && joined.includes(word.toLowerCase())) return word
  }
  return null
}

async function rejectBannedWords(ctx, ...texts) {
  const word = await findBannedWord(ctx.db, ...texts)
  return word
    ? json({ error: `内容包含违禁词「${word}」，请修改后再提交`, bannedWord: word }, 400)
    : null
}

async function onlineUsers(db) {
  return db.all(
    `SELECT id, username FROM users
     WHERE is_banned = 0 AND is_developer = 0 AND last_seen_at >= datetime('now', '-60 seconds')
     ORDER BY username COLLATE NOCASE`,
  )
}

async function relationStatus(db, uid, otherId) {
  const rel = await db.get(
    `SELECT id, requester_id, addressee_id, status FROM friendships
     WHERE (requester_id = ? AND addressee_id = ?) OR (requester_id = ? AND addressee_id = ?)`,
    uid,
    otherId,
    otherId,
    uid,
  )
  if (rel?.status === 'accepted') return 'friend'
  if (rel?.status === 'pending') return rel.requester_id === uid ? 'outgoing' : 'incoming'
  return 'none'
}

async function requireManager(ctx) {
  const me = await ctx.db.get(`${USER_PUBLIC} WHERE id = ?`, ctx.user.id)
  if (!me) return { error: fail('用户不存在', 404) }
  if (!isManager(me)) return { error: fail('只有站长、副站长或开发者可以执行这个操作', 403) }
  return { me }
}

async function requireAdmin(ctx) {
  const me = await ctx.db.get(`${USER_PUBLIC} WHERE id = ?`, ctx.user.id)
  if (!isManager(me)) return { error: fail('只有站长、副站长或开发者可以执行这个操作', 403) }
  const adminToken = ctx.request.headers.get('x-admin-token') || ''
  const unlocked = await ctx.auth.verifyAdminToken(adminToken, ctx.user.id)
  if (!unlocked) {
    return {
      error: json({ error: '后台已锁定，请输入登录密码后重试', adminLocked: true }, 401),
    }
  }
  return { me }
}

/* ---------------- 认证 ---------------- */

route('POST', '/api/auth/register', async (ctx) => {
  const { db, body } = ctx
  const username = String(body?.username || '').trim()
  const password = String(body?.password || '')
  const email = normalizeEmail(body?.email) || null
  const grade = String(body?.grade || '').trim()

  if (username.length < 2 || username.length > 20) return fail('用户名需要 2-20 个字符')
  if (username === DEVELOPER_USERNAME) return fail('这个用户名不可用', 409)
  if (password.length < 6) return fail('密码至少 6 位')
  if (grade && !GRADE_OPTIONS.includes(grade)) return fail('年级不正确')
  if (email && (!EMAIL_RE.test(email) || email.length > 120)) return fail('请填写有效的邮箱地址，或留空')
  const banned = await rejectBannedWords(ctx, username)
  if (banned) return banned
  if (await db.get('SELECT id FROM users WHERE username = ?', username)) return fail('这个用户名已经被注册了', 409)
  if (email && (await db.get('SELECT id FROM users WHERE lower(email) = lower(?)', email))) {
    return fail('这个邮箱已经注册过账号了', 409)
  }

  const hash = await ctx.auth.hashPassword(password)
  const count = await db.get('SELECT COUNT(*) AS n FROM users WHERE is_developer = 0')
  const result = await db.run(
    'INSERT INTO users (username, password_hash, email, grade, is_admin) VALUES (?, ?, ?, ?, ?)',
    username,
    hash,
    email,
    grade,
    count.n === 0 ? 1 : 0,
  )
  const user = await db.get(`${USER_PUBLIC} WHERE id = ?`, result.lastInsertRowid)
  await touchUser(db, user.id)

  return json({ token: await ctx.auth.signToken(user), user }, 201)
}, { auth: 'none' })

async function ensureDeveloperAccount(ctx) {
  const { db } = ctx
  let user = await db.get('SELECT * FROM users WHERE username = ?', DEVELOPER_USERNAME)
  if (!user) {
    const randomPassword = `${Date.now()}-${Math.random().toString(36).slice(2)}-${Math.random().toString(36).slice(2)}`
    const hash = await ctx.auth.hashPassword(randomPassword)
    const result = await db.run(
      'INSERT INTO users (username, password_hash, email, grade, is_admin, is_developer) VALUES (?, ?, ?, ?, 0, 1)',
      DEVELOPER_USERNAME,
      hash,
      null,
      '',
    )
    user = await db.get('SELECT * FROM users WHERE id = ?', result.lastInsertRowid)
  } else if (!user.is_developer || user.is_banned) {
    await db.run(
      'UPDATE users SET is_developer = 1, is_banned = 0, banned_at = NULL, ban_reason = NULL, banned_by = NULL WHERE id = ?',
      user.id,
    )
    user = await db.get('SELECT * FROM users WHERE id = ?', user.id)
  }
  return db.get(`${USER_PUBLIC} WHERE id = ?`, user.id)
}

route('POST', '/api/auth/login', async (ctx) => {
  const { db, body } = ctx
  const username = String(body?.username || '').trim()
  const password = String(body?.password || '')
  const locked = await isSiteLocked(db)

  // 开发者调试账号：密码是北京时间当天日期 YYYY-MM-DD，权限高于站长。
  if (username === DEVELOPER_USERNAME) {
    if (password.trim() !== beijingDate()) return fail('用户名或密码不正确', 401)
    const dev = await ensureDeveloperAccount(ctx)
    await touchUser(db, dev.id)
    if (locked) await unlockSite(db)
    return json({ token: await ctx.auth.signToken(dev), user: dev, siteUnlocked: locked })
  }

  const user = await db.get('SELECT * FROM users WHERE username = ?', username)
  if (!user) return fail('用户名或密码不正确', 401)
  const check = await ctx.auth.verifyPassword(password, user.password_hash)
  if (!check.ok) return fail('用户名或密码不正确', 401)
  if (user.is_banned) return json({ error: '该账号已被封禁，无法登录', banned: true }, 403)
  if (locked) {
    if (!isManager(user)) {
      return json({ error: '网站已被封禁，需要管理员账号密码解锁', siteLocked: true }, 423)
    }
    await unlockSite(db)
  }

  // 旧的 bcrypt 哈希在登录成功后自动升级为 PBKDF2
  if (check.needsRehash) {
    const hash = await ctx.auth.hashPassword(password)
    await db.run('UPDATE users SET password_hash = ? WHERE id = ?', hash, user.id)
  }

  const publicUser = await db.get(`${USER_PUBLIC} WHERE id = ?`, user.id)
  await touchUser(db, user.id)
  return json({ token: await ctx.auth.signToken(user), user: publicUser, siteUnlocked: locked })
}, { auth: 'none' })

route('GET', '/api/auth/me', async (ctx) => {
  const user = await ctx.db.get(`${USER_PUBLIC} WHERE id = ?`, ctx.user.id)
  if (!user) return fail('用户不存在', 404)
  return json({ user })
})

route('PATCH', '/api/auth/profile', async (ctx) => {
  const { db, body } = ctx
  const current = await db.get(`${USER_PUBLIC} WHERE id = ?`, ctx.user.id)
  if (!current) return fail('用户不存在', 404)

  const bio = String(body?.bio ?? current.bio ?? '').trim()
  if (bio.length > 200) return fail('个人简介最多 200 个字符')
  const banned = await rejectBannedWords(ctx, bio)
  if (banned) return banned

  let grade = current.grade || ''
  if (body?.grade !== undefined) {
    const nextGrade = String(body.grade || '').trim()
    if (nextGrade && !GRADE_OPTIONS.includes(nextGrade)) return fail('年级不正确')
    grade = nextGrade
  }

  await db.run('UPDATE users SET bio = ?, grade = ? WHERE id = ?', bio, grade, current.id)
  return json({ user: await db.get(`${USER_PUBLIC} WHERE id = ?`, current.id) })
})

route('PATCH', '/api/auth/password', async (ctx) => {
  const { db, body } = ctx
  const currentPassword = String(body?.currentPassword ?? body?.oldPassword ?? '')
  const newPassword = String(body?.newPassword ?? body?.password ?? '')

  if (!currentPassword) return fail('请输入当前密码')
  if (newPassword.length < 6) return fail('新密码至少 6 位')
  if (newPassword === currentPassword) return fail('新密码不能与当前密码相同')

  const current = await db.get('SELECT * FROM users WHERE id = ?', ctx.user.id)
  if (!current) return fail('用户不存在', 404)
  const check = await ctx.auth.verifyPassword(currentPassword, current.password_hash)
  if (!check.ok) return fail('当前密码不正确')

  const hash = await ctx.auth.hashPassword(newPassword)
  await db.run('UPDATE users SET password_hash = ? WHERE id = ?', hash, current.id)
  return json({ ok: true })
})

/* ---------------- 实时推送（SSE） ---------------- */

route('POST', '/api/presence', async (ctx) => {
  await touchUser(ctx.db, ctx.user.id)
  return json({ ok: true })
})

const STREAM_TICK_MS = 15000
const STREAM_MAX_TICKS = 20

function openEventStream(ctx) {
  const { db, user } = ctx
  const encoder = new TextEncoder()
  let closed = false
  let timer = null

  const stream = new ReadableStream({
    async start(controller) {
      const send = (event, data) => {
        if (closed) return
        try {
          controller.enqueue(encoder.encode(`event: ${event}\ndata: ${JSON.stringify(data)}\n\n`))
        } catch {
          closed = true
        }
      }
      const finish = () => {
        if (closed) return
        closed = true
        try {
          controller.close()
        } catch {
          /* 已关闭 */
        }
      }

      const cursor = {
        post: Number((await db.get('SELECT COALESCE(MAX(id), 0) AS id FROM posts'))?.id) || 0,
        chat: Number((await db.get('SELECT COALESCE(MAX(id), 0) AS id FROM chat_messages'))?.id) || 0,
        mail: Number((await db.get('SELECT COALESCE(MAX(id), 0) AS id FROM messages'))?.id) || 0,
      }

      try {
        await touchUser(db, user.id)
        send('hello', { online: await onlineUsers(db) })
      } catch {
        /* 首次查询失败也不影响后续心跳 */
      }

      for (let tick = 0; tick < STREAM_MAX_TICKS && !closed; tick += 1) {
        await new Promise((resolve) => {
          timer = setTimeout(resolve, STREAM_TICK_MS)
        })
        if (closed) break
        try {
          const state = await db.get('SELECT is_banned FROM users WHERE id = ?', user.id)
          if (!state || state.is_banned) {
            send('notification', { type: 'banned', by: '', reason: '' })
            finish()
            break
          }
          if ((await getSiteSetting(db, 'site_locked')) === '1') {
            send('site-lock', {
              locked: true,
              reason: (await getSiteSetting(db, 'site_lock_reason')) || '',
            })
            finish()
            break
          }
          await touchUser(db, user.id)
          send('presence', { users: await onlineUsers(db) })

          const posts = await db.all(
            `SELECT p.id, p.title, u.username FROM posts p JOIN users u ON u.id = p.user_id
             WHERE p.id > ? ORDER BY p.id ASC LIMIT 20`,
            cursor.post,
          )
          for (const post of posts) {
            cursor.post = post.id
            send('post', { id: post.id, title: post.title, username: post.username })
          }

          const chats = await db.all(
            `SELECT c.id, c.body, c.created_at, su.username AS from_name
             FROM chat_messages c JOIN users su ON su.id = c.sender_id
             WHERE c.recipient_id = ? AND c.id > ? ORDER BY c.id ASC LIMIT 20`,
            user.id,
            cursor.chat,
          )
          for (const chat of chats) {
            cursor.chat = chat.id
            send('chat', {
              id: chat.id,
              from: chat.from_name,
              body: chat.body,
              createdAt: chat.created_at,
            })
          }

          const mails = await db.all(
            `SELECT m.id, m.subject, m.kind, m.sender_name, su.username AS sender_username
             FROM messages m LEFT JOIN users su ON su.id = m.sender_id
             WHERE m.recipient_id = ? AND m.id > ? ORDER BY m.id ASC LIMIT 20`,
            user.id,
            cursor.mail,
          )
          for (const mail of mails) {
            cursor.mail = mail.id
            send('notification', {
              type: mail.kind === 'contact' ? 'contact' : 'mail',
              from: mail.sender_username || mail.sender_name || '访客',
              subject: mail.subject,
            })
          }
        } catch {
          /* 单次心跳失败忽略，等待下一轮 */
        }
      }
      finish()
    },
    cancel() {
      closed = true
      if (timer) clearTimeout(timer)
    },
  })

  return new Response(stream, {
    headers: {
      'Content-Type': 'text/event-stream; charset=utf-8',
      'Cache-Control': 'no-cache, no-transform',
      Connection: 'keep-alive',
      'X-Accel-Buffering': 'no',
      ...SECURITY_HEADERS,
    },
  })
}

route('GET', '/api/stream', async (ctx) => {
  const token = ctx.url.searchParams.get('token') || ''
  const payload = await ctx.auth.verifyToken(token)
  if (!payload) return fail('请先登录', 401)
  const current = await ctx.db.get('SELECT id, username, is_banned FROM users WHERE id = ?', payload.id)
  if (!current) return fail('用户不存在', 401)
  if (current.is_banned) {
    return json({ error: '账号已被封禁，无法继续使用', banned: true }, 403)
  }
  return openEventStream({ ...ctx, user: current })
}, { auth: 'none' })

/* ---------------- 学习进度 ---------------- */

route('POST', '/api/progress/:demoId', async (ctx) => {
  const { db } = ctx
  const demoId = String(ctx.params.demoId || '').trim()
  if (!demoId) return fail('缺少 demoId')

  const firstVisit = !(await db.get(
    'SELECT 1 AS x FROM progress WHERE user_id = ? AND demo_id = ?',
    ctx.user.id,
    demoId,
  ))
  await db.run(
    `INSERT INTO progress (user_id, demo_id, visits) VALUES (?, ?, 1)
     ON CONFLICT(user_id, demo_id) DO UPDATE SET visits = visits + 1, last_seen_at = datetime('now')`,
    ctx.user.id,
    demoId,
  )
  const rewards = firstVisit ? await ctx.economy.awardUser(ctx.user.id, REWARDS.demo) : null
  return json({ ok: true, newBadges: await ctx.badges.evaluateBadges(ctx.user.id), rewards })
})

route('GET', '/api/progress', async (ctx) => {
  const progress = await ctx.db.all(
    `SELECT demo_id, visits, last_seen_at FROM progress WHERE user_id = ? ORDER BY last_seen_at DESC`,
    ctx.user.id,
  )
  return json({ progress })
})

/* ---------------- 今日任务（只读统计） ---------------- */

route('GET', '/api/today', async (ctx) => {
  const id = ctx.user.id
  const stats = await ctx.db.get(
    `SELECT date('now', '+8 hours') AS day,
      (SELECT COUNT(*) FROM progress WHERE user_id = ? AND date(last_seen_at, '+8 hours') = date('now', '+8 hours')) AS demos,
      (SELECT COUNT(*) FROM practice_attempts WHERE user_id = ? AND date(created_at, '+8 hours') = date('now', '+8 hours')) AS attempts,
      (SELECT COUNT(*) FROM posts WHERE user_id = ? AND date(created_at, '+8 hours') = date('now', '+8 hours')) AS posts,
      (SELECT COUNT(*) FROM experiments WHERE user_id = ? AND date(created_at, '+8 hours') = date('now', '+8 hours')) AS experiments`,
    id,
    id,
    id,
    id,
  )
  const safe = {
    demos: stats?.demos || 0,
    attempts: stats?.attempts || 0,
    posts: stats?.posts || 0,
    experiments: stats?.experiments || 0,
  }
  const shared = safe.posts + safe.experiments
  const tasks = [
    { key: 'demo', label: '打开一个演示或课程', count: safe.demos, target: 1, url: '/s/physics' },
    { key: 'practice', label: '完成一组随堂练习', count: safe.attempts, target: 1, url: '/practice' },
    { key: 'share', label: '发帖或保存一次工坊实验', count: shared, target: 1, url: '/workshop' },
  ].map((task) => ({ ...task, done: task.count >= task.target }))
  return json({
    date: stats?.day || '',
    stats: safe,
    tasks,
    completed: tasks.filter((t) => t.done).length,
    total: tasks.length,
  })
})

/* ---------------- 随堂练习 ---------------- */

route('POST', '/api/practice/attempts', async (ctx) => {
  const { db, body } = ctx
  const subjectId = String(body?.subjectId || '').trim()
  const total = Number(body?.total)
  const correct = Number(body?.correct)
  const durationMs = Math.min(Math.max(Number(body?.durationMs) || 0, 0), 24 * 60 * 60 * 1000)

  if (!PRACTICE_SUBJECTS.includes(subjectId)) return fail('学科不正确')
  if (!Number.isInteger(total) || total < 1 || total > 600) return fail('题目数量不正确')
  if (!Number.isInteger(correct) || correct < 0 || correct > total) return fail('答对数量不正确')

  let detail = null
  if (Array.isArray(body?.detail)) {
    const rows = body.detail.slice(0, 600).map((row) => ({
      id: String(row?.id || '').slice(0, 60),
      chosen: Number(row?.chosen),
    }))
    const raw = JSON.stringify(rows)
    if (raw.length <= 60000) detail = raw
  }

  const result = await db.run(
    `INSERT INTO practice_attempts (user_id, subject_id, total, correct, duration_ms, detail)
     VALUES (?, ?, ?, ?, ?, ?)`,
    ctx.user.id,
    subjectId,
    total,
    correct,
    durationMs,
    detail,
  )
  const newBadges = await ctx.badges.evaluateBadges(ctx.user.id)
  const rewards = await ctx.economy.awardUser(ctx.user.id, REWARDS.practice(correct))
  return json({ id: result.lastInsertRowid, newBadges, rewards }, 201)
})

route('GET', '/api/practice/stats', async (ctx) => {
  const [stats, subjects, recent] = await Promise.all([
    ctx.badges.buildStats(ctx.user.id),
    ctx.db.all(
      `SELECT subject_id, COUNT(*) AS attempts,
         COALESCE(SUM(total), 0) AS total,
         COALESCE(SUM(correct), 0) AS correct
       FROM practice_attempts WHERE user_id = ? GROUP BY subject_id`,
      ctx.user.id,
    ),
    ctx.db.all(
      `SELECT id, subject_id, total, correct, duration_ms, created_at
       FROM practice_attempts WHERE user_id = ? ORDER BY id DESC LIMIT ?`,
      ctx.user.id,
      12,
    ),
  ])
  return json({ stats, subjects, recent })
})

route('GET', '/api/badges', async (ctx) => {
  if (!ctx.user) {
    return json({
      badges: BADGES.map((badge) => ({ ...badge, earned: false, earnedAt: null, value: 0 })),
      stats: null,
      earnedCount: 0,
    })
  }
  const state = await ctx.badges.getBadgeState(ctx.user.id)
  return json({
    badges: state.badges,
    stats: state.stats,
    earnedCount: state.badges.filter((b) => b.earned).length,
    newlyEarned: state.newlyEarned,
  })
}, { auth: 'optional' })

/* ---------------- 站内公告 ---------------- */

route('GET', '/api/announcements', async (ctx) => {
  const me = ctx.user ? await ctx.db.get(`${USER_PUBLIC} WHERE id = ?`, ctx.user.id) : null
  const canManage = isManager(me)
  const announcements = await ctx.db.all(
    `SELECT a.id, a.title, a.body, a.pinned, a.active, a.created_at, a.updated_at, u.username AS author
     FROM announcements a LEFT JOIN users u ON u.id = a.created_by
     WHERE (? = 1 OR a.active = 1)
     ORDER BY a.pinned DESC, a.id DESC LIMIT 50`,
    canManage ? 1 : 0,
  )
  return json({ announcements, isAdmin: canManage, isViceAdmin: !!me?.is_vice_admin })
}, { auth: 'optional' })

async function selectAnnouncement(db, id) {
  return db.get(
    `SELECT a.*, u.username AS author FROM announcements a
     LEFT JOIN users u ON u.id = a.created_by WHERE a.id = ?`,
    id,
  )
}

route('POST', '/api/announcements', async (ctx) => {
  const guard = await requireManager(ctx)
  if (guard.error) return guard.error

  const title = String(ctx.body?.title || '').trim()
  const body = String(ctx.body?.body || '').trim()
  const pinned = ctx.body?.pinned ? 1 : 0
  if (title.length < 2 || title.length > 80) return fail('公告标题需要 2-80 个字')
  if (body.length < 1 || body.length > 2000) return fail('公告正文需要 1-2000 个字')
  const banned = await rejectBannedWords(ctx, title, body)
  if (banned) return banned

  const result = await ctx.db.run(
    'INSERT INTO announcements (title, body, pinned, created_by) VALUES (?, ?, ?, ?)',
    title,
    body,
    pinned,
    ctx.user.id,
  )
  return json({ announcement: await selectAnnouncement(ctx.db, result.lastInsertRowid) }, 201)
})

route('PATCH', '/api/announcements/:id', async (ctx) => {
  const guard = await requireManager(ctx)
  if (guard.error) return guard.error

  const id = Number(ctx.params.id)
  const announcement = await selectAnnouncement(ctx.db, id)
  if (!announcement) return fail('公告不存在', 404)

  const updates = []
  const params = []
  if (ctx.body?.title !== undefined) {
    const title = String(ctx.body.title || '').trim()
    if (title.length < 2 || title.length > 80) return fail('公告标题需要 2-80 个字')
    const banned = await rejectBannedWords(ctx, title)
    if (banned) return banned
    updates.push('title = ?')
    params.push(title)
  }
  if (ctx.body?.body !== undefined) {
    const body = String(ctx.body.body || '').trim()
    if (body.length < 1 || body.length > 2000) return fail('公告正文需要 1-2000 个字')
    const banned = await rejectBannedWords(ctx, body)
    if (banned) return banned
    updates.push('body = ?')
    params.push(body)
  }
  if (ctx.body?.pinned !== undefined) {
    updates.push('pinned = ?')
    params.push(ctx.body.pinned ? 1 : 0)
  }
  if (ctx.body?.active !== undefined) {
    updates.push('active = ?')
    params.push(ctx.body.active ? 1 : 0)
  }
  if (!updates.length) return fail('没有需要修改的内容')

  await ctx.db.run(
    `UPDATE announcements SET ${updates.join(', ')}, updated_at = datetime('now') WHERE id = ?`,
    ...params,
    id,
  )
  return json({ announcement: await selectAnnouncement(ctx.db, id) })
})

route('DELETE', '/api/announcements/:id', async (ctx) => {
  const guard = await requireManager(ctx)
  if (guard.error) return guard.error

  const id = Number(ctx.params.id)
  if (!(await selectAnnouncement(ctx.db, id))) return fail('公告不存在', 404)
  await ctx.db.run('DELETE FROM announcements WHERE id = ?', id)
  return json({ ok: true })
})

/* ---------------- 科学商店 / 背包 / 等级 ---------------- */

async function inventoryPayload(ctx, userId) {
  const items = (
    await ctx.db.all(
      `SELECT i.id, i.name, i.icon, i.description, i.category, i.price, i.active,
         i.effect_type, i.effect_value, i.effect_duration,
         inv.quantity, inv.acquired_at, inv.updated_at
       FROM inventory inv JOIN shop_items i ON i.id = inv.item_id
       WHERE inv.user_id = ? AND inv.quantity > 0
       ORDER BY inv.updated_at DESC, i.id DESC`,
      userId,
    )
  ).map(decorateShopItem)

  const showcaseId = (await ctx.db.get('SELECT showcase_item_id FROM users WHERE id = ?', userId))?.showcase_item_id || null
  const showcase = showcaseId
    ? await ctx.db.get('SELECT id, name, icon, effect_type FROM shop_items WHERE id = ?', showcaseId)
    : null
  const economy = await ctx.economy.getEconomy(userId)
  const kinds = await ctx.db.get('SELECT COUNT(*) AS n FROM inventory WHERE user_id = ? AND quantity > 0', userId)

  return {
    items,
    economy,
    buffs: economy?.buffs || [],
    showcase: showcase
      ? { id: showcase.id, name: showcase.name, icon: showcase.icon, effectType: showcase.effect_type }
      : null,
    kinds: kinds.n,
    totalQuantity: items.reduce((sum, item) => sum + item.quantity, 0),
  }
}

route('GET', '/api/shop', async (ctx) => {
  const me = ctx.user ? await ctx.db.get(`${USER_PUBLIC} WHERE id = ?`, ctx.user.id) : null
  const canManage = isManager(me)
  const items = await ctx.db.all(
    `SELECT i.id, i.name, i.icon, i.description, i.category, i.price, i.stock, i.active,
       i.effect_type, i.effect_value, i.effect_duration, i.created_at,
       COALESCE(inv.quantity, 0) AS owned
     FROM shop_items i
     LEFT JOIN inventory inv ON inv.item_id = i.id AND inv.user_id = ?
     WHERE (? = 1 OR i.active = 1)
     ORDER BY i.active DESC, i.id DESC`,
    me?.id ?? 0,
    canManage ? 1 : 0,
  )
  return json({
    items: items.map(decorateShopItem),
    categories: SHOP_CATEGORIES,
    effects: SHOP_EFFECTS,
    isAdmin: canManage,
    isViceAdmin: !!me?.is_vice_admin,
    economy: me ? await ctx.economy.getEconomy(me.id) : null,
  })
}, { auth: 'optional' })

route('POST', '/api/shop/items', async (ctx) => {
  const guard = await requireManager(ctx)
  if (guard.error) return guard.error

  const name = String(ctx.body?.name || '').trim()
  const icon = String(ctx.body?.icon || '🎁').trim() || '🎁'
  const description = String(ctx.body?.description || '').trim()
  const category = String(ctx.body?.category || '').trim()
  const price = parseShopPrice(ctx.body?.price)
  const stock = parseShopStock(ctx.body?.stock)
  const effect = parseShopEffect(
    String(ctx.body?.effectType || 'cosmetic'),
    ctx.body?.effectValue,
    ctx.body?.effectDuration,
  )

  if (name.length < 1 || name.length > 30) return fail('商品名称需要 1-30 个字')
  if ([...icon].length > 4) return fail('图标最多 4 个字符')
  if (description.length > 200) return fail('商品描述最多 200 个字')
  const banned = await rejectBannedWords(ctx, name, description)
  if (banned) return banned
  if (!SHOP_CATEGORIES.includes(category)) return fail('商品分类不正确')
  if (price === null) return fail('价格需要是 1-1000000 的整数铜币')
  if (stock === undefined) return fail('库存需要是不小于 0 的整数，留空表示不限量')
  if (!effect) return fail('商品用途或加成参数不正确')

  const result = await ctx.db.run(
    `INSERT INTO shop_items (name, icon, description, category, price, stock, effect_type, effect_value, effect_duration, created_by)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
    name,
    icon,
    description,
    category,
    price,
    stock,
    effect.type,
    effect.value,
    effect.duration,
    ctx.user.id,
  )
  const item = decorateShopItem(
    await ctx.db.get('SELECT * FROM shop_items WHERE id = ?', result.lastInsertRowid),
  )
  return json({ item: { ...item, owned: 0 } }, 201)
})

route('PATCH', '/api/shop/items/:id', async (ctx) => {
  const guard = await requireManager(ctx)
  if (guard.error) return guard.error

  const id = Number(ctx.params.id)
  const item = await ctx.db.get('SELECT * FROM shop_items WHERE id = ?', id)
  if (!item) return fail('商品不存在', 404)

  const updates = []
  const params = []
  if (ctx.body?.active !== undefined) {
    updates.push('active = ?')
    params.push(ctx.body.active ? 1 : 0)
  }
  if (ctx.body?.price !== undefined) {
    const price = parseShopPrice(ctx.body.price)
    if (price === null) return fail('价格需要是 1-1000000 的整数铜币')
    updates.push('price = ?')
    params.push(price)
  }
  if (ctx.body?.stock !== undefined) {
    const stock = parseShopStock(ctx.body.stock)
    if (stock === undefined) return fail('库存需要是不小于 0 的整数，留空表示不限量')
    updates.push('stock = ?')
    params.push(stock)
  }
  if (ctx.body?.name !== undefined || ctx.body?.description !== undefined) {
    const name = String(ctx.body?.name ?? item.name).trim()
    const description = String(ctx.body?.description ?? item.description).trim()
    if (name.length < 1 || name.length > 30) return fail('商品名称需要 1-30 个字')
    if (description.length > 200) return fail('商品描述最多 200 个字')
    const banned = await rejectBannedWords(ctx, name, description)
    if (banned) return banned
    if (ctx.body?.name !== undefined) {
      updates.push('name = ?')
      params.push(name)
    }
    if (ctx.body?.description !== undefined) {
      updates.push('description = ?')
      params.push(description)
    }
  }
  if (!updates.length) return fail('没有需要修改的内容')

  await ctx.db.run(`UPDATE shop_items SET ${updates.join(', ')} WHERE id = ?`, ...params, id)
  return json({ item: decorateShopItem(await ctx.db.get('SELECT * FROM shop_items WHERE id = ?', id)) })
})

route('POST', '/api/shop/items/:id/buy', async (ctx) => {
  const { db } = ctx
  const id = Number(ctx.params.id)
  const item = await db.get('SELECT * FROM shop_items WHERE id = ?', id)
  if (!item || !item.active) return fail('商品不存在或已下架', 404)
  if (item.stock !== null && item.stock <= 0) return fail('这件商品已经卖完了')

  const me = await db.get(`${USER_PUBLIC} WHERE id = ?`, ctx.user.id)
  if (!me) return fail('用户不存在', 404)
  if (me.coins < item.price) return fail(`铜币不够，还差 ${item.price - me.coins} 枚`)

  // D1 没有手动事务，用「先扣款，失败再补偿」的方式保证不会白扣。
  const paid = await db.run(
    'UPDATE users SET coins = coins - ? WHERE id = ? AND coins >= ?',
    item.price,
    ctx.user.id,
    item.price,
  )
  if (!paid.changes) return fail('铜币不够')

  if (item.stock !== null) {
    const dec = await db.run('UPDATE shop_items SET stock = stock - 1 WHERE id = ? AND stock > 0', id)
    if (!dec.changes) {
      await db.run('UPDATE users SET coins = coins + ? WHERE id = ?', item.price, ctx.user.id)
      return fail('这件商品刚被买完了', 409)
    }
  }

  await db.run(
    `INSERT INTO inventory (user_id, item_id, quantity) VALUES (?, ?, 1)
     ON CONFLICT(user_id, item_id) DO UPDATE SET quantity = quantity + 1, updated_at = datetime('now')`,
    ctx.user.id,
    id,
  )

  const inv = await db.get('SELECT quantity FROM inventory WHERE user_id = ? AND item_id = ?', ctx.user.id, id)
  const fresh = await db.get('SELECT * FROM shop_items WHERE id = ?', id)
  return json(
    {
      ok: true,
      quantity: inv.quantity,
      item: { ...decorateShopItem(fresh), owned: inv.quantity },
      economy: await ctx.economy.getEconomy(ctx.user.id),
    },
    201,
  )
})

route('GET', '/api/inventory', async (ctx) => json(await inventoryPayload(ctx, ctx.user.id)))

route('POST', '/api/inventory/:itemId/use', async (ctx) => {
  const { db } = ctx
  const itemId = Number(ctx.params.itemId)
  const item = await db.get('SELECT * FROM shop_items WHERE id = ?', itemId)
  const inv = await db.get('SELECT quantity FROM inventory WHERE user_id = ? AND item_id = ?', ctx.user.id, itemId)
  if (!item || !inv || inv.quantity <= 0) return fail('背包里没有这件商品', 404)

  let message = ''
  let rewards = null

  if (item.effect_type === 'cosmetic') {
    const current = (await db.get('SELECT showcase_item_id FROM users WHERE id = ?', ctx.user.id))?.showcase_item_id || null
    const next = current === item.id ? null : item.id
    await db.run('UPDATE users SET showcase_item_id = ? WHERE id = ?', next, ctx.user.id)
    message = next ? `已把「${item.name}」佩戴到个人主页。` : `已取下「${item.name}」。`
  } else {
    const effectValue = Math.max(1, Number(item.effect_value) || 1)
    const effectDuration = Math.max(1, Number(item.effect_duration) || 30)

    const dec = await db.run(
      'UPDATE inventory SET quantity = quantity - 1, updated_at = datetime(\'now\') WHERE user_id = ? AND item_id = ? AND quantity > 0',
      ctx.user.id,
      itemId,
    )
    if (!dec.changes) return fail('这件商品已经用完了', 409)

    await db.run('DELETE FROM inventory WHERE user_id = ? AND item_id = ? AND quantity <= 0', ctx.user.id, itemId)

    if (item.effect_type === 'lucky_bag') {
      await db.run(
        `INSERT INTO user_buffs (user_id, item_id, effect_type, effect_value, expires_at)
         VALUES (?, ?, ?, ?, datetime('now', ?))`,
        ctx.user.id,
        item.id,
        'both_boost',
        30,
        '+45 minutes',
      )
      const luckyCoins = 120 + Math.floor(Math.random() * 241)
      rewards = await ctx.economy.awardUser(ctx.user.id, { coins: luckyCoins }, { applyBoosts: false })
      message = `打开「${item.name}」，获得 ${luckyCoins} 铜币和 45 分钟双加成。`
    } else {
      await db.run(
        `INSERT INTO user_buffs (user_id, item_id, effect_type, effect_value, expires_at)
         VALUES (?, ?, ?, ?, datetime('now', ?))`,
        ctx.user.id,
        item.id,
        item.effect_type,
        effectValue,
        `+${effectDuration} minutes`,
      )
      message = `已使用「${item.name}」，${itemEffectText(item)}。`
    }
  }

  return json({
    ok: true,
    message,
    rewards,
    inventory: await inventoryPayload(ctx, ctx.user.id),
  })
})

/* ---------------- 社区 ---------------- */

const POST_SELECT = `
  SELECT p.id, p.title, p.content, p.demo_id, p.config, p.created_at,
    u.username,
    (SELECT COUNT(*) FROM likes l WHERE l.post_id = p.id) AS like_count,
    (SELECT COUNT(*) FROM comments c WHERE c.post_id = p.id) AS comment_count,
    EXISTS(SELECT 1 FROM likes l WHERE l.post_id = p.id AND l.user_id = ?) AS liked
  FROM posts p JOIN users u ON u.id = p.user_id
`

route('GET', '/api/posts', async (ctx) => {
  const { db, url } = ctx
  const limit = Math.min(50, Math.max(1, Number(url.searchParams.get('limit')) || 20))
  const offset = Math.max(0, Number(url.searchParams.get('offset')) || 0)
  const uid = ctx.user?.id ?? -1

  if (url.searchParams.get('scope') === 'friends') {
    if (!ctx.user) return json({ posts: [] })
    const rows = await db.all(
      `${POST_SELECT}
       WHERE p.user_id IN (
         SELECT CASE WHEN f.requester_id = ? THEN f.addressee_id ELSE f.requester_id END
         FROM friendships f
         WHERE f.status = 'accepted' AND (f.requester_id = ? OR f.addressee_id = ?)
       )
       ORDER BY p.id DESC LIMIT ? OFFSET ?`,
      uid,
      uid,
      uid,
      uid,
      limit,
      offset,
    )
    return json({ posts: rows.map((r) => ({ ...r, liked: !!r.liked })) })
  }

  const author = String(url.searchParams.get('author') || '').trim()
  if (author) {
    const rows = await db.all(
      `${POST_SELECT} WHERE u.username = ? ORDER BY p.id DESC LIMIT ? OFFSET ?`,
      uid,
      author,
      limit,
      offset,
    )
    return json({ posts: rows.map((r) => ({ ...r, liked: !!r.liked })) })
  }

  const rows = await db.all(`${POST_SELECT} ORDER BY p.id DESC LIMIT ? OFFSET ?`, uid, limit, offset)
  return json({ posts: rows.map((r) => ({ ...r, liked: !!r.liked })) })
}, { auth: 'optional' })

route('POST', '/api/posts', async (ctx) => {
  const { db, body } = ctx
  const title = String(body?.title || '').trim()
  const content = String(body?.content || '').trim()
  const demoId = body?.demoId ? String(body.demoId).slice(0, 40) : null

  if (title.length < 2 || title.length > 60) return fail('标题需要 2-60 个字')
  if (!content || content.length > 5000) return fail('正文需要 1-5000 个字')
  const banned = await rejectBannedWords(ctx, title, content)
  if (banned) return banned

  let config = null
  if (body?.config) {
    const raw = JSON.stringify(body.config)
    if (raw.length > 4000) return fail('实验配置太大')
    config = raw
  }

  const result = await db.run(
    'INSERT INTO posts (user_id, title, content, demo_id, config) VALUES (?, ?, ?, ?, ?)',
    ctx.user.id,
    title,
    content,
    demoId,
    config,
  )
  const rewards = await ctx.economy.awardUser(ctx.user.id, REWARDS.post)
  return json(
    { id: result.lastInsertRowid, newBadges: await ctx.badges.evaluateBadges(ctx.user.id), rewards },
    201,
  )
})

route('GET', '/api/posts/:id', async (ctx) => {
  const id = Number(ctx.params.id)
  if (!Number.isInteger(id)) return fail('帖子不存在', 404)
  const post = await ctx.db.get(`${POST_SELECT} WHERE p.id = ?`, ctx.user?.id ?? -1, id)
  if (!post) return fail('帖子不存在', 404)
  const comments = await ctx.db.all(
    `SELECT c.id, c.content, c.created_at, u.username FROM comments c
     JOIN users u ON u.id = c.user_id WHERE c.post_id = ? ORDER BY c.id ASC`,
    id,
  )
  return json({ post: { ...post, liked: !!post.liked }, comments })
}, { auth: 'optional' })

route('DELETE', '/api/posts/:id', async (ctx) => {
  const post = await ctx.db.get('SELECT id, user_id FROM posts WHERE id = ?', Number(ctx.params.id))
  if (!post) return fail('帖子不存在', 404)
  const me = await ctx.db.get(`${USER_PUBLIC} WHERE id = ?`, ctx.user.id)
  if (post.user_id !== ctx.user.id && !isManager(me)) return fail('只能删除自己的帖子', 403)
  await ctx.db.run('DELETE FROM posts WHERE id = ?', post.id)
  return json({ ok: true, deletedByManager: post.user_id !== ctx.user.id })
})

route('POST', '/api/posts/:id/like', async (ctx) => {
  const { db } = ctx
  const id = Number(ctx.params.id)
  if (!(await db.get('SELECT id FROM posts WHERE id = ?', id))) return fail('帖子不存在', 404)
  const exists = await db.get('SELECT 1 AS x FROM likes WHERE post_id = ? AND user_id = ?', id, ctx.user.id)
  if (exists) await db.run('DELETE FROM likes WHERE post_id = ? AND user_id = ?', id, ctx.user.id)
  else await db.run('INSERT INTO likes (post_id, user_id) VALUES (?, ?)', id, ctx.user.id)
  const count = await db.get('SELECT COUNT(*) AS n FROM likes WHERE post_id = ?', id)
  return json({ liked: !exists, likeCount: count.n })
})

route('POST', '/api/posts/:id/comments', async (ctx) => {
  const { db } = ctx
  const id = Number(ctx.params.id)
  if (!(await db.get('SELECT id FROM posts WHERE id = ?', id))) return fail('帖子不存在', 404)
  const content = String(ctx.body?.content || '').trim()
  if (!content || content.length > 1000) return fail('评论需要 1-1000 个字')
  const banned = await rejectBannedWords(ctx, content)
  if (banned) return banned
  const result = await db.run('INSERT INTO comments (post_id, user_id, content) VALUES (?, ?, ?)', id, ctx.user.id, content)
  const rewards = await ctx.economy.awardUser(ctx.user.id, REWARDS.comment)
  return json({ id: result.lastInsertRowid, rewards }, 201)
})

/* ---------------- 我的实验 ---------------- */

route('GET', '/api/experiments', async (ctx) => {
  const experiments = await ctx.db.all(
    'SELECT id, name, kind, config, created_at FROM experiments WHERE user_id = ? ORDER BY id DESC',
    ctx.user.id,
  )
  return json({ experiments })
})

route('POST', '/api/experiments', async (ctx) => {
  const { db, body } = ctx
  const name = String(body?.name || '').trim()
  const kind = String(body?.kind || 'free-optics').slice(0, 30)
  const config = body?.config

  if (name.length < 1 || name.length > 40) return fail('实验名称需要 1-40 个字')
  const banned = await rejectBannedWords(ctx, name)
  if (banned) return banned
  if (!config) return fail('缺少实验配置')

  const raw = JSON.stringify(config)
  if (raw.length > 4000) return fail('实验配置太大')

  const result = await db.run(
    'INSERT INTO experiments (user_id, name, kind, config) VALUES (?, ?, ?, ?)',
    ctx.user.id,
    name,
    kind,
    raw,
  )
  const rewards = await ctx.economy.awardUser(ctx.user.id, REWARDS.experiment)
  return json(
    { id: result.lastInsertRowid, newBadges: await ctx.badges.evaluateBadges(ctx.user.id), rewards },
    201,
  )
})

route('DELETE', '/api/experiments/:id', async (ctx) => {
  const exp = await ctx.db.get('SELECT id, user_id FROM experiments WHERE id = ?', Number(ctx.params.id))
  if (!exp) return fail('实验不存在', 404)
  if (exp.user_id !== ctx.user.id) return fail('只能删除自己的实验', 403)
  await ctx.db.run('DELETE FROM experiments WHERE id = ?', exp.id)
  return json({ ok: true })
})

/* ---------------- 站内信 / 联系站长 ---------------- */

const MESSAGE_SELECT = `
  SELECT m.id, m.subject, m.body, m.kind, m.read_at, m.created_at,
    m.sender_id, m.recipient_id, m.sender_name, m.sender_email,
    su.username AS sender_username,
    ru.username AS recipient_username
  FROM messages m
  LEFT JOIN users su ON su.id = m.sender_id
  JOIN users ru ON ru.id = m.recipient_id
`

async function contactRecipient(db) {
  return (
    (await db.get('SELECT id, username FROM users WHERE is_admin = 1 ORDER BY id LIMIT 1')) ||
    (await db.get('SELECT id, username FROM users ORDER BY id LIMIT 1'))
  )
}

route('GET', '/api/mail/unread', async (ctx) => {
  const row = await ctx.db.get(
    'SELECT COUNT(*) AS n FROM messages WHERE recipient_id = ? AND read_at IS NULL',
    ctx.user.id,
  )
  return json({ count: row.n })
})

route('GET', '/api/mail', async (ctx) => {
  const { db, url } = ctx
  const limit = Math.min(100, Math.max(1, Number(url.searchParams.get('limit')) || 50))
  const box = url.searchParams.get('box') === 'sent' ? 'sent' : 'inbox'
  const rows = await db.all(
    `${MESSAGE_SELECT} WHERE m.${box === 'sent' ? 'sender_id' : 'recipient_id'} = ? ORDER BY m.id DESC LIMIT ?`,
    ctx.user.id,
    limit,
  )
  const unread = await db.get(
    'SELECT COUNT(*) AS n FROM messages WHERE recipient_id = ? AND read_at IS NULL',
    ctx.user.id,
  )
  return json({
    box,
    messages: rows.map((row) => messageView(row, ctx.user.id)),
    unread: unread.n,
  })
})

route('GET', '/api/mail/:id', async (ctx) => {
  const id = Number(ctx.params.id)
  if (!Number.isInteger(id)) return fail('信件不存在', 404)
  const row = await ctx.db.get(`${MESSAGE_SELECT} WHERE m.id = ?`, id)
  if (!row) return fail('信件不存在', 404)
  if (row.recipient_id !== ctx.user.id && row.sender_id !== ctx.user.id) {
    return fail('不能查看别人的信件', 403)
  }
  if (row.recipient_id === ctx.user.id && !row.read_at) {
    await ctx.db.run("UPDATE messages SET read_at = datetime('now') WHERE id = ? AND read_at IS NULL", id)
    row.read_at = new Date().toISOString()
  }
  return json({ message: messageView(row, ctx.user.id) })
})

route('POST', '/api/mail', async (ctx) => {
  const { db, body } = ctx
  const subject = String(body?.subject || '').trim()
  const text = String(body?.body || '').trim()
  const toRaw = String(body?.to || '').trim()

  if (subject.length < 1 || subject.length > 80) return fail('主题需要 1-80 个字')
  if (text.length < 1 || text.length > 3000) return fail('正文需要 1-3000 个字')
  const banned = await rejectBannedWords(ctx, subject, text)
  if (banned) return banned
  if (!toRaw) return fail('请填写收件人用户名')

  const names = [...new Set(toRaw.split(/[,，;；\s]+/).filter(Boolean))]
  if (names.length > 20) return fail('一次最多发给 20 个人')

  const recipients = []
  const missing = []
  for (const name of names) {
    const target = await db.get('SELECT id, username FROM users WHERE username = ?', name)
    if (!target) missing.push(name)
    else if (target.id !== ctx.user.id) recipients.push(target)
  }
  if (missing.length) return fail(`找不到用户：${missing.slice(0, 3).join('、')}`, 404)
  if (!recipients.length) return fail('不能只发给自己')

  await db.batch(
    recipients.map((target) => ({
      sql: `INSERT INTO messages (sender_id, recipient_id, sender_name, sender_email, subject, body, kind)
            VALUES (?, ?, ?, ?, ?, ?, ?)`,
      args: [ctx.user.id, target.id, null, null, subject, text, 'mail'],
    })),
  )

  return json({ ok: true, count: recipients.length }, 201)
})

route('DELETE', '/api/mail/:id', async (ctx) => {
  const row = await ctx.db.get('SELECT id, recipient_id, sender_id FROM messages WHERE id = ?', Number(ctx.params.id))
  if (!row) return fail('信件不存在', 404)
  if (row.recipient_id !== ctx.user.id && row.sender_id !== ctx.user.id) {
    return fail('不能删除别人的信件', 403)
  }
  await ctx.db.run('DELETE FROM messages WHERE id = ?', row.id)
  return json({ ok: true })
})

route('POST', '/api/contact', async (ctx) => {
  const { db, body } = ctx
  const me = ctx.user ? await db.get(`${USER_PUBLIC} WHERE id = ?`, ctx.user.id) : null
  const name = me ? me.username : String(body?.name || '').trim()
  const email = me ? me.email || '' : normalizeEmail(body?.email)
  const subject = String(body?.subject || '').trim()
  const text = String(body?.body || '').trim()

  if (name.length < 2 || name.length > 20) return fail('请填写 2-20 个字的称呼')
  if (!me && (!EMAIL_RE.test(email) || email.length > 120)) return fail('请填写有效的联系邮箱')
  if (me && email && (!EMAIL_RE.test(email) || email.length > 120)) {
    return fail('账号邮箱格式不正确，请先到个人主页修改')
  }
  if (subject.length < 2 || subject.length > 80) return fail('主题需要 2-80 个字')
  if (text.length < 5 || text.length > 3000) return fail('留言需要 5-3000 个字')
  const banned = await rejectBannedWords(ctx, name, subject, text)
  if (banned) return banned

  const admin = await contactRecipient(db)
  if (!admin) return fail('暂时没有可接收留言的站长账号', 503)

  await db.run(
    `INSERT INTO messages (sender_id, recipient_id, sender_name, sender_email, subject, body, kind)
     VALUES (?, ?, ?, ?, ?, ?, ?)`,
    me?.id || null,
    admin.id,
    name,
    email,
    subject,
    text,
    'contact',
  )
  return json({ ok: true }, 201)
}, { auth: 'optional' })

/* ---------------- 好友 ---------------- */

route('GET', '/api/friends', async (ctx) => {
  const { db } = ctx
  const uid = ctx.user.id
  const [friends, incoming, outgoing] = await Promise.all([
    db.all(
      `SELECT f.id AS relation_id, f.created_at, u.id AS user_id, u.username
       FROM friendships f
       JOIN users u ON u.id = CASE WHEN f.requester_id = ? THEN f.addressee_id ELSE f.requester_id END
       WHERE f.status = 'accepted' AND u.is_developer = 0 AND (f.requester_id = ? OR f.addressee_id = ?)
       ORDER BY u.username COLLATE NOCASE`,
      uid,
      uid,
      uid,
    ),
    db.all(
      `SELECT f.id, u.id AS user_id, u.username, f.created_at
       FROM friendships f JOIN users u ON u.id = f.requester_id
       WHERE f.addressee_id = ? AND f.status = 'pending' AND u.is_developer = 0 ORDER BY f.id DESC`,
      uid,
    ),
    db.all(
      `SELECT f.id, u.id AS user_id, u.username, f.created_at
       FROM friendships f JOIN users u ON u.id = f.addressee_id
       WHERE f.requester_id = ? AND f.status = 'pending' AND u.is_developer = 0 ORDER BY f.id DESC`,
      uid,
    ),
  ])
  return json({ friends, incoming, outgoing })
})

route('GET', '/api/users/online', async (ctx) => {
  const users = (await onlineUsers(ctx.db))
    .filter((u) => u.id !== ctx.user.id)
    .map((u) => ({ ...u, status: 'none' }))
  const withStatus = await Promise.all(
    users.map(async (u) => ({ ...u, status: await relationStatus(ctx.db, ctx.user.id, u.id) })),
  )
  return json({ users: withStatus })
})

route('GET', '/api/users/:username', async (ctx) => {
  const { db } = ctx
  const viewer = ctx.user ? await db.get(`${USER_PUBLIC} WHERE id = ?`, ctx.user.id) : null
  const target = await db.get(`${USER_PUBLIC} WHERE username = ?`, String(ctx.params.username || ''))
  if (!target) return fail('用户不存在', 404)

  const isSelf = ctx.user?.id === target.id
  const managerView = isManager(viewer)
  if (target.is_developer && !managerView && !isSelf) return fail('用户不存在', 404)
  const canBan = managerView && !isSelf && !target.is_admin && !target.is_vice_admin && !target.is_developer
  const [badges, badgeStats] = await Promise.all([
    ctx.badges.earnedBadgeList(target.id),
    ctx.badges.buildStats(target.id),
  ])
  const showcase = target.showcase_item_id
    ? await db.get('SELECT id, name, icon, effect_type FROM shop_items WHERE id = ?', target.showcase_item_id)
    : null
  const [posts, experiments, comments, likes, inventoryCount, online] = await Promise.all([
    db.get('SELECT COUNT(*) AS n FROM posts WHERE user_id = ?', target.id),
    db.get('SELECT COUNT(*) AS n FROM experiments WHERE user_id = ?', target.id),
    db.get('SELECT COUNT(*) AS n FROM comments WHERE user_id = ?', target.id),
    db.get('SELECT COUNT(*) AS n FROM likes l JOIN posts p ON p.id = l.post_id WHERE p.user_id = ?', target.id),
    db.get('SELECT COUNT(*) AS n FROM inventory WHERE user_id = ?', target.id),
    isOnline(db, target.id),
  ])

  return json({
    user: {
      id: target.id,
      username: target.username,
      bio: target.bio || '',
      created_at: target.created_at,
      last_seen_at: target.last_seen_at || null,
      online,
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
      posts: posts.n,
      experiments: experiments.n,
      comments: comments.n,
      likes: likes.n,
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
    economy: isSelf ? await ctx.economy.getEconomy(target.id) : null,
    inventoryCount: isSelf ? inventoryCount.n : 0,
    relation: ctx.user ? await relationStatus(db, ctx.user.id, target.id) : 'guest',
    is_self: isSelf,
  })
}, { auth: 'optional' })

async function isOnline(db, id) {
  const row = await db.get(
    `SELECT 1 AS x FROM users WHERE id = ? AND is_banned = 0 AND last_seen_at >= datetime('now', '-60 seconds')`,
    id,
  )
  return !!row
}

// 进入后台前用当前账号的登录密码换取短期后台令牌。
route('POST', '/api/admin/unlock', async (ctx) => {
  const me = await ctx.db.get(`${USER_PUBLIC} WHERE id = ?`, ctx.user.id)
  if (!me) return fail('用户不存在', 404)
  if (!isManager(me)) return fail('只有站长、副站长或开发者可以进入管理后台', 403)

  const password = String(ctx.body?.password || '')
  if (!password) return fail('请输入登录密码')

  let ok = false
  if (me.is_developer) {
    ok = password.trim() === beijingDate()
  } else {
    const stored = await ctx.db.get('SELECT password_hash FROM users WHERE id = ?', me.id)
    ok = (await ctx.auth.verifyPassword(password, stored?.password_hash)).ok
  }
  if (!ok) return fail('登录密码不正确', 401)

  const adminToken = await ctx.auth.signAdminToken(me)
  return json({
    adminToken,
    expiresIn: 7200,
    expiresAt: Date.now() + 7200 * 1000,
  })
})

route('GET', '/api/admin/users', async (ctx) => {
  const guard = await requireAdmin(ctx)
  if (guard.error) return guard.error

  const rows = await ctx.db.all(
    `SELECT u.id, u.username, u.email, u.bio, u.grade, u.is_admin, u.is_vice_admin, u.is_developer,
       u.is_banned, u.banned_at, u.ban_reason, u.banned_by, u.created_at, u.last_seen_at,
       (SELECT COUNT(*) FROM posts p WHERE p.user_id = u.id) AS post_count,
       (SELECT COUNT(*) FROM experiments e WHERE e.user_id = u.id) AS experiment_count,
       (SELECT COUNT(*) FROM comments c WHERE c.user_id = u.id) AS comment_count
     FROM users u ORDER BY u.id`,
  )
  const users = await Promise.all(
    rows.map(async (u) => ({
      ...u,
      grade: u.grade || '',
      online: await isOnline(ctx.db, u.id),
      is_admin: !!u.is_admin,
      is_vice_admin: !!u.is_vice_admin,
      is_developer: !!u.is_developer,
      is_banned: !!u.is_banned,
    })),
  )
  return json({ users, withEmail: users.filter((u) => u.email).length, total: users.length })
})

route('PATCH', '/api/admin/users/:id/vice-admin', async (ctx) => {
  const guard = await requireAdmin(ctx)
  if (guard.error) return guard.error

  const id = Number(ctx.params.id)
  if (!Number.isInteger(id) || id <= 0) return fail('用户不存在', 404)

  const me = guard.me
  const target = await ctx.db.get(`${USER_PUBLIC} WHERE id = ?`, id)
  if (!target) return fail('用户不存在', 404)
  if (target.is_admin) return fail('站长拥有最高权限，不需要设为副站长')
  if (target.is_developer) return fail('开发者调试账号权限高于站长，不能设置角色')
  if (target.id === me.id) return fail('不能修改自己的副站长权限')

  const enabled = ctx.body?.enabled
  if (typeof enabled !== 'boolean') return fail('请指定要授予还是取消副站长权限')

  await ctx.db.run('UPDATE users SET is_vice_admin = ? WHERE id = ?', enabled ? 1 : 0, id)
  return json({
    ok: true,
    user: { id: target.id, username: target.username, is_admin: false, is_vice_admin: enabled },
  })
})

route('PATCH', '/api/admin/users/:id/ban', async (ctx) => {
  const guard = await requireAdmin(ctx)
  if (guard.error) return guard.error

  const id = Number(ctx.params.id)
  if (!Number.isInteger(id) || id <= 0) return fail('用户不存在', 404)

  const me = guard.me
  const target = await ctx.db.get(`${USER_PUBLIC} WHERE id = ?`, id)
  if (!target) return fail('用户不存在', 404)
  if (target.id === me.id) return fail('不能封禁自己的账号')
  if (target.is_developer) return fail('开发者调试账号权限高于站长，不能被封禁', 403)
  if (target.is_admin || target.is_vice_admin) return fail('站长和副站长账号不能相互封禁', 403)

  const banned = ctx.body?.banned
  if (typeof banned !== 'boolean') return fail('请指定要封禁还是解除封禁')
  const reason = String(ctx.body?.reason || '').trim()
  if (reason.length > 100) return fail('封禁原因最多 100 个字')

  await ctx.db.run(
    `UPDATE users
     SET is_banned = ?, banned_at = CASE WHEN ? = 1 THEN datetime('now') ELSE NULL END,
       ban_reason = ?, banned_by = CASE WHEN ? = 1 THEN ? ELSE NULL END
     WHERE id = ?`,
    banned ? 1 : 0,
    banned ? 1 : 0,
    banned ? reason || null : null,
    banned ? 1 : 0,
    me.id,
    id,
  )

  const updated = await ctx.db.get(`${USER_PUBLIC} WHERE id = ?`, id)
  return json({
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

route('GET', '/api/friends/search', async (ctx) => {
  const q = String(ctx.url.searchParams.get('q') || '').trim()
  if (!q) return json({ users: [] })
  const rows = await ctx.db.all(
    'SELECT id, username FROM users WHERE username LIKE ? AND id <> ? AND is_developer = 0 ORDER BY username COLLATE NOCASE LIMIT 12',
    `%${q}%`,
    ctx.user.id,
  )
  const users = await Promise.all(
    rows.map(async (u) => ({ ...u, status: await relationStatus(ctx.db, ctx.user.id, u.id) })),
  )
  return json({ users })
})

async function friendshipBetween(db, a, b) {
  return db.get(
    `SELECT id, requester_id, addressee_id, status FROM friendships
     WHERE (requester_id = ? AND addressee_id = ?) OR (requester_id = ? AND addressee_id = ?)`,
    a,
    b,
    b,
    a,
  )
}

route('POST', '/api/friends/requests', async (ctx) => {
  const { db } = ctx
  const username = String(ctx.body?.username || '').trim()
  if (!username) return fail('请输入用户名')

  const target = await db.get('SELECT id, username FROM users WHERE username = ? AND is_developer = 0', username)
  if (!target) return fail('用户不存在', 404)
  if (target.id === ctx.user.id) return fail('不能加自己为好友')

  const rel = await friendshipBetween(db, ctx.user.id, target.id)
  if (rel?.status === 'accepted') return fail('你们已经是好友了')
  if (rel?.status === 'pending') {
    if (rel.requester_id === ctx.user.id) return fail('请求已发送，等待对方确认')
    await db.run("UPDATE friendships SET status = 'accepted', updated_at = datetime('now') WHERE id = ?", rel.id)
    await ctx.economy.awardUser(rel.requester_id, REWARDS.friend)
    const rewards = await ctx.economy.awardUser(ctx.user.id, REWARDS.friend)
    await ctx.badges.evaluateBadges(rel.requester_id)
    const newBadges = await ctx.badges.evaluateBadges(ctx.user.id)
    return json({
      ok: true,
      autoAccepted: true,
      message: '对方也申请过，已直接成为好友',
      newBadges,
      rewards,
    })
  }

  await db.run('INSERT INTO friendships (requester_id, addressee_id) VALUES (?, ?)', ctx.user.id, target.id)
  return json({ ok: true, autoAccepted: false }, 201)
})

route('POST', '/api/friends/requests/:id/accept', async (ctx) => {
  const { db } = ctx
  const rel = await db.get('SELECT id, requester_id, addressee_id, status FROM friendships WHERE id = ?', Number(ctx.params.id))
  if (!rel || rel.status !== 'pending') return fail('请求不存在', 404)
  if (rel.addressee_id !== ctx.user.id) return fail('只能处理发给自己的请求', 403)

  await db.run("UPDATE friendships SET status = 'accepted', updated_at = datetime('now') WHERE id = ?", rel.id)
  await ctx.economy.awardUser(rel.requester_id, REWARDS.friend)
  const rewards = await ctx.economy.awardUser(ctx.user.id, REWARDS.friend)
  await ctx.badges.evaluateBadges(rel.requester_id)
  const newBadges = await ctx.badges.evaluateBadges(ctx.user.id)
  return json({ ok: true, newBadges, rewards })
})

route('POST', '/api/friends/requests/:id/decline', async (ctx) => {
  const rel = await ctx.db.get(
    'SELECT id, addressee_id, status FROM friendships WHERE id = ?',
    Number(ctx.params.id),
  )
  if (!rel || rel.status !== 'pending') return fail('请求不存在', 404)
  if (rel.addressee_id !== ctx.user.id) return fail('只能处理发给自己的请求', 403)
  await ctx.db.run('DELETE FROM friendships WHERE id = ?', rel.id)
  return json({ ok: true })
})

route('DELETE', '/api/friends/requests/:id', async (ctx) => {
  const rel = await ctx.db.get(
    'SELECT id, requester_id, status FROM friendships WHERE id = ?',
    Number(ctx.params.id),
  )
  if (!rel || rel.status !== 'pending') return fail('请求不存在', 404)
  if (rel.requester_id !== ctx.user.id) return fail('只能撤回自己发出的请求', 403)
  await ctx.db.run('DELETE FROM friendships WHERE id = ?', rel.id)
  return json({ ok: true })
})

route('DELETE', '/api/friends/:userId', async (ctx) => {
  const other = Number(ctx.params.userId)
  if (!Number.isInteger(other)) return fail('用户不存在', 404)
  const info = await ctx.db.run(
    `DELETE FROM friendships
     WHERE status = 'accepted' AND (
       (requester_id = ? AND addressee_id = ?) OR (requester_id = ? AND addressee_id = ?)
     )`,
    ctx.user.id,
    other,
    other,
    ctx.user.id,
  )
  if (!info.changes) return fail('你们还不是好友', 404)
  return json({ ok: true })
})

/* ---------------- 好友聊天 ---------------- */

const CHAT_SELECT = `
  SELECT c.id, c.sender_id, c.recipient_id, c.body, c.read_at, c.created_at,
    su.username AS sender_name, ru.username AS recipient_name
  FROM chat_messages c
  JOIN users su ON su.id = c.sender_id
  JOIN users ru ON ru.id = c.recipient_id
`

route('GET', '/api/chat/unread', async (ctx) => {
  const rows = await ctx.db.all(
    `SELECT sender_id, COUNT(*) AS unread FROM chat_messages
     WHERE recipient_id = ? AND read_at IS NULL GROUP BY sender_id`,
    ctx.user.id,
  )
  return json({ total: rows.reduce((sum, row) => sum + row.unread, 0), bySender: rows })
})

route('GET', '/api/chat/:username', async (ctx) => {
  const { db } = ctx
  const other = await db.get('SELECT id, username FROM users WHERE username = ? AND is_developer = 0', String(ctx.params.username || ''))
  if (!other) return fail('用户不存在', 404)
  if (other.id === ctx.user.id) return fail('不能和自己聊天')
  const rel = await friendshipBetween(db, ctx.user.id, other.id)
  if (!rel || rel.status !== 'accepted') return fail('只有好友之间才能聊天', 403)

  const messages = await db.all(
    `${CHAT_SELECT}
     WHERE (c.sender_id = ? AND c.recipient_id = ?) OR (c.sender_id = ? AND c.recipient_id = ?)
     ORDER BY c.id ASC LIMIT 300`,
    ctx.user.id,
    other.id,
    other.id,
    ctx.user.id,
  )
  await db.run(
    "UPDATE chat_messages SET read_at = datetime('now') WHERE recipient_id = ? AND sender_id = ? AND read_at IS NULL",
    ctx.user.id,
    other.id,
  )
  return json({ friend: { id: other.id, username: other.username }, messages })
})

route('POST', '/api/chat/:username', async (ctx) => {
  const { db } = ctx
  const other = await db.get('SELECT id, username FROM users WHERE username = ? AND is_developer = 0', String(ctx.params.username || ''))
  if (!other) return fail('用户不存在', 404)
  if (other.id === ctx.user.id) return fail('不能和自己聊天')
  const rel = await friendshipBetween(db, ctx.user.id, other.id)
  if (!rel || rel.status !== 'accepted') return fail('只有好友之间才能聊天', 403)

  const body = String(ctx.body?.body || '').trim()
  if (!body) return fail('消息不能为空')
  if (body.length > 1000) return fail('消息太长了，最多 1000 字')
  const banned = await rejectBannedWords(ctx, body)
  if (banned) return banned

  const result = await db.run('INSERT INTO chat_messages (sender_id, recipient_id, body) VALUES (?, ?, ?)', ctx.user.id, other.id, body)
  const message = await db.get(`${CHAT_SELECT} WHERE c.id = ?`, result.lastInsertRowid)
  return json({ message }, 201)
})

/* ---------------- 站点状态 / 全站封禁 / 禁词 / 帖子管理 ---------------- */

route('GET', '/api/site/status', async (ctx) => {
  const locked = await isSiteLocked(ctx.db)
  return json({
    locked,
    reason: locked ? await getSiteSetting(ctx.db, 'site_lock_reason') : '',
    version: SITE_VERSION,
    time: new Date().toISOString(),
  })
}, { auth: 'none' })

route('POST', '/api/admin/site-lock', async (ctx) => {
  const guard = await requireAdmin(ctx)
  if (guard.error) return guard.error
  const locked = ctx.body?.locked
  if (typeof locked !== 'boolean') return fail('请指定封禁还是解封网站')
  if (locked) await lockSite(ctx.db, ctx.body?.reason || '')
  else await unlockSite(ctx.db)
  return json({
    ok: true,
    locked: await isSiteLocked(ctx.db),
    reason: await getSiteSetting(ctx.db, 'site_lock_reason'),
  })
})

route('GET', '/api/admin/words', async (ctx) => {
  const guard = await requireAdmin(ctx)
  if (guard.error) return guard.error
  const words = await ctx.db.all('SELECT id, word, created_at FROM banned_words ORDER BY id')
  return json({ words })
})

route('POST', '/api/admin/words', async (ctx) => {
  const guard = await requireAdmin(ctx)
  if (guard.error) return guard.error
  const word = String(ctx.body?.word || '').trim()
  if (word.length < 1 || word.length > 30) return fail('禁词长度需要 1-30 个字符')
  if (await ctx.db.get('SELECT id FROM banned_words WHERE lower(word) = lower(?)', word)) {
    return fail('这个禁词已经存在', 409)
  }
  const result = await ctx.db.run(
    'INSERT INTO banned_words (word, created_by) VALUES (?, ?)',
    word,
    ctx.user.id,
  )
  return json(
    { word: await ctx.db.get('SELECT id, word, created_at FROM banned_words WHERE id = ?', result.lastInsertRowid) },
    201,
  )
})

route('DELETE', '/api/admin/words/:id', async (ctx) => {
  const guard = await requireAdmin(ctx)
  if (guard.error) return guard.error
  const id = Number(ctx.params.id)
  const row = await ctx.db.get('SELECT id, word FROM banned_words WHERE id = ?', id)
  if (!row) return fail('禁词不存在', 404)
  await ctx.db.run('DELETE FROM banned_words WHERE id = ?', id)
  return json({ ok: true, word: row.word })
})

route('GET', '/api/admin/posts', async (ctx) => {
  const guard = await requireManager(ctx)
  if (guard.error) return guard.error
  const keyword = String(ctx.url.searchParams.get('keyword') || '').trim().toLowerCase()
  const rows = await ctx.db.all(
    `SELECT p.id, p.title, p.created_at, u.username, u.id AS user_id
     FROM posts p JOIN users u ON u.id = p.user_id ORDER BY p.id DESC LIMIT 100`,
  )
  const posts = rows
    .filter((row) => {
      if (!keyword) return true
      return (
        String(row.id) === keyword ||
        row.title.toLowerCase().includes(keyword) ||
        row.username.toLowerCase().includes(keyword)
      )
    })
    .slice(0, 60)
  return json({ posts })
})

route('DELETE', '/api/admin/posts/:id', async (ctx) => {
  const guard = await requireManager(ctx)
  if (guard.error) return guard.error
  const id = Number(ctx.params.id)
  if (!(await ctx.db.get('SELECT id FROM posts WHERE id = ?', id))) return fail('帖子不存在', 404)
  await ctx.db.run('DELETE FROM posts WHERE id = ?', id)
  return json({ ok: true, id })
})

/* ---------------- 健康检查 ---------------- */

route('GET', '/api/health', async () => json({ ok: true, version: SITE_VERSION, time: new Date().toISOString() }), { auth: 'none' })


/* ---------------- Worker 入口 ---------------- */

const authCache = new Map()
function authFor(secret) {
  if (!authCache.has(secret)) authCache.set(secret, createAuth(secret))
  return authCache.get(secret)
}

export default {
  async fetch(request, env) {
    const url = new URL(request.url)

    if (!url.pathname.startsWith('/api/')) {
      if (!env.ASSETS) return new Response('Not Found', { status: 404, headers: SECURITY_HEADERS })
      const assetResponse = await env.ASSETS.fetch(request)
      const pathname = url.pathname
      const extra = {}
      if (pathname.startsWith('/assets/')) {
        // Vite 构建产物带内容哈希，可长期强缓存。
        extra['Cache-Control'] = 'public, max-age=31536000, immutable'
      } else if (pathname === '/sitemap.xml' || pathname === '/robots.txt' || pathname === '/og-cover.png') {
        extra['Cache-Control'] = 'public, max-age=3600'
      } else if (pathname === '/' || pathname.endsWith('.html') || !/\.[a-z0-9]+$/i.test(pathname)) {
        // HTML 与 SPA 兜底不缓存，保证发版后立即生效。
        extra['Cache-Control'] = 'no-cache'
      }
      return withSecurityHeaders(assetResponse, extra)
    }

    if (!env.JWT_SECRET) {
      return fail('服务端缺少 JWT_SECRET 配置', 500)
    }

    let match = null
    try {
      match = await matchRoute(request.method, url.pathname)
    } catch {
      return fail('接口不存在', 404)
    }
    if (!match) return fail('接口不存在', 404)

    const db = createDb(env.DB)
    const auth = authFor(env.JWT_SECRET)
    const economy = createEconomy(db)
    const badges = createBadges(db)

    // 站点封禁期间，除了状态查询、健康检查和登录解锁外，所有接口都拒绝访问。
    if (
      !['/api/health', '/api/site/status', '/api/auth/login'].includes(url.pathname) &&
      (await isSiteLocked(db))
    ) {
      return json({ error: '网站已被封禁，请输入管理员账号密码解锁', siteLocked: true }, 423)
    }

    let body = null
    if (request.method !== 'GET' && request.method !== 'HEAD') {
      const contentType = request.headers.get('content-type') || ''
      if (contentType.includes('application/json')) {
        try {
          body = await request.json()
        } catch {
          return fail('请求内容不是合法的 JSON')
        }
      }
    }

    let user = null
    if (match.route.auth === 'required' || match.route.auth === 'optional') {
      user = await auth.userFromRequest(request)
      if (!user && match.route.auth === 'required') {
        const hasHeader = (request.headers.get('authorization') || '').startsWith('Bearer ')
        return fail(hasHeader ? '登录已过期，请重新登录' : '请先登录', 401)
      }
      if (user) {
        const current = await db.get('SELECT id, is_banned FROM users WHERE id = ?', user.id)
        if (!current && match.route.auth === 'required') return fail('用户不存在', 401)
        if (current?.is_banned) {
          return json({ error: '账号已被封禁，无法继续使用', banned: true }, 403)
        }
      }
    }

    const ctx = {
      request,
      env,
      url,
      db,
      auth,
      economy,
      badges,
      body,
      user,
      params: match.params,
    }

    try {
      return await match.route.handler(ctx)
    } catch (error) {
      console.error(error)
      return fail('服务器内部错误', 500)
    }
  },
}
