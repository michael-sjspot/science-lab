// 本地 Worker 冒烟测试：覆盖注册/登录/学习/商店/社区/聊天等主要接口。
const BASE = process.env.BASE || 'http://127.0.0.1:8787'

let failures = 0
function check(name, ok, extra = '') {
  console.log(`${ok ? 'ok  ' : 'FAIL'}  ${name}${extra ? `  ${extra}` : ''}`)
  if (!ok) failures += 1
}

async function call(path, { method = 'GET', token, body } = {}) {
  const headers = {}
  if (token) headers.Authorization = `Bearer ${token}`
  if (body !== undefined) headers['Content-Type'] = 'application/json'
  const res = await fetch(BASE + path, {
    method,
    headers,
    body: body === undefined ? undefined : JSON.stringify(body),
  })
  const data = await res.json().catch(() => ({}))
  return { status: res.status, data }
}

async function waitForServer() {
  for (let i = 0; i < 80; i += 1) {
    try {
      const res = await fetch(`${BASE}/api/health`)
      if (res.ok) return
    } catch {
      /* 服务还没起来 */
    }
    await new Promise((r) => setTimeout(r, 500))
  }
  throw new Error('Worker 没有在预期时间内启动')
}

await waitForServer()

const health = await call('/api/health')
check('GET /api/health', health.status === 200 && health.data.ok)

const healthRes = await fetch(`${BASE}/api/health`)
check('安全头 X-Content-Type-Options', healthRes.headers.get('x-content-type-options') === 'nosniff')
check('不暴露 X-Powered-By', !healthRes.headers.get('x-powered-by'))

const robots = await fetch(`${BASE}/robots.txt`)
const robotsText = await robots.text()
check('GET /robots.txt', robots.status === 200 && robotsText.includes('Sitemap:') && robotsText.includes('Disallow: /api/'))

const sitemap = await fetch(`${BASE}/sitemap.xml`)
const sitemapText = await sitemap.text()
check('GET /sitemap.xml', sitemap.status === 200 && sitemapText.includes('<urlset') && sitemapText.includes('/s/optics/lens'))

const ann = await call('/api/announcements')
check('GET /api/announcements', ann.status === 200 && Array.isArray(ann.data.announcements))

const username = `smoke_${Date.now().toString(36)}`
const reg = await call('/api/auth/register', {
  method: 'POST',
  body: { username, password: 'test123456' },
})
check('POST /api/auth/register', reg.status === 201 && !!reg.data.token, JSON.stringify(reg.data).slice(0, 120))
const token = reg.data.token

const me = await call('/api/auth/me', { token })
check('GET /api/auth/me', me.status === 200 && me.data.user.username === username)

const profile = await call('/api/auth/profile', { method: 'PATCH', token, body: { bio: '冒烟测试账号' } })
check('PATCH /api/auth/profile', profile.status === 200 && profile.data.user.bio === '冒烟测试账号')

const badges = await call('/api/badges', { token })
check('GET /api/badges', badges.status === 200 && badges.data.badges.length > 0)

const shop = await call('/api/shop', { token })
check('GET /api/shop', shop.status === 200 && shop.data.items.length >= 1 && !!shop.data.economy)
check('商店商品充足', shop.data.items.filter((i) => i.active).length >= 12, `active=${shop.data.items.filter((i) => i.active).length}`)

const demo = await call('/api/progress/lens', { method: 'POST', token })
check('POST /api/progress/:demoId', demo.status === 200 && !!demo.data.rewards)

const progress = await call('/api/progress', { token })
check('GET /api/progress', progress.status === 200 && progress.data.progress.length === 1)

const today = await call('/api/today', { token })
check(
  'GET /api/today',
  today.status === 200 &&
    today.data.tasks.length === 3 &&
    today.data.stats.demos === 1 &&
    today.data.tasks.find((t) => t.key === 'demo')?.done === true,
)

const purchase = await call(`/api/shop/items/${shop.data.items.find((i) => i.active)?.id}/buy`, {
  method: 'POST',
  token,
})
check('POST /api/shop/items/:id/buy', purchase.status === 201 && purchase.data.quantity === 1)

const inv = await call('/api/inventory', { token })
check('GET /api/inventory', inv.status === 200 && inv.data.items.length === 1 && inv.data.kinds === 1)

const used = await call(`/api/inventory/${inv.data.items[0]?.id}/use`, { method: 'POST', token })
check('POST /api/inventory/:itemId/use', used.status === 200 && used.data.ok === true)

const post = await call('/api/posts', { method: 'POST', token, body: { title: '冒烟测试帖', content: '这是一条测试内容。' } })
check('POST /api/posts', post.status === 201 && post.data.id > 0)

const posts = await call('/api/posts', { token })
check('GET /api/posts', posts.status === 200 && posts.data.posts.length >= 1)

const like = await call(`/api/posts/${post.data.id}/like`, { method: 'POST', token })
check('POST /api/posts/:id/like', like.status === 200 && like.data.liked === true)

const comment = await call(`/api/posts/${post.data.id}/comments`, { method: 'POST', token, body: { content: '测试评论' } })
check('POST /api/posts/:id/comments', comment.status === 201 && comment.data.id > 0)

const detail = await call(`/api/posts/${post.data.id}`, { token })
check('GET /api/posts/:id', detail.status === 200 && detail.data.comments.length === 1)

const attempt = await call('/api/practice/attempts', {
  method: 'POST',
  token,
  body: { subjectId: 'physics', total: 10, correct: 8, durationMs: 30000 },
})
check('POST /api/practice/attempts', attempt.status === 201 && attempt.data.id > 0)

const stats = await call('/api/practice/stats', { token })
check('GET /api/practice/stats', stats.status === 200 && stats.data.recent.length === 1)

const exp = await call('/api/experiments', { method: 'POST', token, body: { name: '测试实验', kind: 'free-optics', config: { a: 1 } } })
check('POST /api/experiments', exp.status === 201 && exp.data.id > 0)

const expList = await call('/api/experiments', { token })
check('GET /api/experiments', expList.status === 200 && expList.data.experiments.length === 1)

const mail = await call('/api/mail', { method: 'POST', token, body: { to: username, subject: 'hi', body: 'hello' } })
check('POST /api/mail (发给自己应被拒绝)', mail.status === 400)

const contact = await call('/api/contact', { method: 'POST', token, body: { subject: '测试留言', body: '这是一条测试留言内容。' } })
check('POST /api/contact', contact.status === 201)

const sendMail = await call('/api/mail', { method: 'POST', token, body: { to: '蜃景', subject: '冒烟测试', body: '测试站内信正文' } })
check('POST /api/mail (发给站长)', sendMail.status === 201 && sendMail.data.count === 1)

const friend = await call('/api/friends/requests', { method: 'POST', token, body: { username: '蜃景' } })
check('POST /api/friends/requests', friend.status === 201)

const friends = await call('/api/friends', { token })
check('GET /api/friends', friends.status === 200 && friends.data.outgoing.length === 1)

const search = await call('/api/friends/search?q=蜃', { token })
check('GET /api/friends/search', search.status === 200 && search.data.users.length >= 1)

const online = await call('/api/users/online', { token })
check('GET /api/users/online', online.status === 200 && Array.isArray(online.data.users))

const userPage = await call(`/api/users/${encodeURIComponent(username)}`, { token })
check('GET /api/users/:username', userPage.status === 200 && userPage.data.is_self === true)

const admin = await call('/api/admin/users', { token })
check('GET /api/admin/users (普通用户应 403)', admin.status === 403)

const chatUnread = await call('/api/chat/unread', { token })
check('GET /api/chat/unread', chatUnread.status === 200 && typeof chatUnread.data.total === 'number')

const chat = await call(`/api/chat/${encodeURIComponent(username)}`, { token })
check('GET /api/chat/:username (不能和自己聊天)', chat.status === 400)

const delPost = await call(`/api/posts/${post.data.id}`, { method: 'DELETE', token })
check('DELETE /api/posts/:id', delPost.status === 200)

const noAuth = await call('/api/auth/me')
check('GET /api/auth/me (未登录应 401)', noAuth.status === 401)

const notFound = await call('/api/nope')
check('GET /api/nope (应 404)', notFound.status === 404)

const home = await fetch(`${BASE}/some/spa/route`)
const homeText = await home.text()
check('SPA 回退到 index.html', home.status === 200 && homeText.includes('<div id="root">'))

// SSE：连接后应立刻收到 hello 事件
const sseAbort = new AbortController()
const sseRes = await fetch(`${BASE}/api/stream?token=${encodeURIComponent(token)}`, { signal: sseAbort.signal })
const reader = sseRes.body.getReader()
const first = await reader.read()
const chunk = new TextDecoder().decode(first.value)
check('GET /api/stream 首帧 hello', chunk.includes('event: hello') && chunk.includes('online'))
sseAbort.abort()

console.log(failures ? `\n${failures} 项失败` : '\n全部通过')
process.exit(failures ? 1 : 0)
