// 线上冒烟测试：只跑不会留下垃圾数据的关键路径（结束后由调用方清理测试账号）
const BASE = 'https://science-lab.zhililab.workers.dev'
let failures = 0
function check(name, ok, extra = '') {
  console.log(`${ok ? 'ok  ' : 'FAIL'}  ${name}${extra ? `  ${extra}` : ''}`)
  if (!ok) failures += 1
}

async function call(path, { method = 'GET', token, body } = {}) {
  const headers = {}
  if (token) headers.Authorization = `Bearer ${token}`
  if (body !== undefined) headers['Content-Type'] = 'application/json'
  const res = await fetch(BASE + path, { method, headers, body: body === undefined ? undefined : JSON.stringify(body) })
  const data = await res.json().catch(() => ({}))
  return { status: res.status, data }
}

for (let i = 0; i < 40; i += 1) {
  try {
    if ((await fetch(`${BASE}/api/health`)).ok) break
  } catch {
    /* DNS 还没生效 */
  }
  await new Promise((r) => setTimeout(r, 1000))
}

const health = await call('/api/health')
check('GET /api/health', health.status === 200 && health.data.ok === true)

const healthRes = await fetch(`${BASE}/api/health`)
check('安全头 X-Content-Type-Options', healthRes.headers.get('x-content-type-options') === 'nosniff')
check('不暴露 X-Powered-By', !healthRes.headers.get('x-powered-by'))

const robots = await fetch(`${BASE}/robots.txt`)
const robotsText = await robots.text()
check('GET /robots.txt', robots.status === 200 && robotsText.includes('Sitemap:'))

const sitemap = await fetch(`${BASE}/sitemap.xml`)
const sitemapText = await sitemap.text()
check('GET /sitemap.xml', sitemap.status === 200 && sitemapText.includes('<urlset'))

const shop = await call('/api/shop')
check('商店已上架商品', shop.status === 200 && shop.data.items.filter((i) => i.active).length >= 12, `active=${shop.data.items?.filter((i) => i.active).length}`)

const ann = await call('/api/announcements')
check('GET /api/announcements（含迁移数据）', ann.status === 200 && ann.data.announcements.length >= 1, ann.data.announcements?.[0]?.title)

const home = await fetch(BASE + '/')
const html = await home.text()
check('GET /（前端首页）', home.status === 200 && html.includes('<div id="root">'))

const spa = await fetch(BASE + '/workshop/some-route')
check('SPA 路由回退', spa.status === 200 && (await spa.text()).includes('<div id="root">'))

const username = `prod${Date.now().toString(36)}`
const reg = await call('/api/auth/register', { method: 'POST', body: { username, password: 'test123456' } })
check('POST /api/auth/register', reg.status === 201 && !!reg.data.token)
const token = reg.data.token

const me = await call('/api/auth/me', { token })
check('GET /api/auth/me', me.status === 200 && me.data.user.username === username)

const badges = await call('/api/badges', { token })
check('GET /api/badges', badges.status === 200 && badges.data.badges.length > 0)

const progress = await call('/api/progress', { token })
check('GET /api/progress', progress.status === 200)

const posts = await call('/api/posts')
check('GET /api/posts', posts.status === 200 && Array.isArray(posts.data.posts))

const post = await call('/api/posts', { method: 'POST', token, body: { title: '线上自检', content: '部署验证帖，稍后删除。' } })
check('POST /api/posts', post.status === 201)
const del = post.data.id ? await call(`/api/posts/${post.data.id}`, { method: 'DELETE', token }) : { status: 0 }
check('DELETE /api/posts/:id', del.status === 200)

const login = await call('/api/auth/login', { method: 'POST', body: { username, password: 'test123456' } })
check('POST /api/auth/login', login.status === 200 && !!login.data.token)

const sseAbort = new AbortController()
const sseRes = await fetch(`${BASE}/api/stream?token=${encodeURIComponent(token)}`, { signal: sseAbort.signal })
const reader = sseRes.body.getReader()
const first = await reader.read()
check('GET /api/stream', new TextDecoder().decode(first.value).includes('event: hello'))
sseAbort.abort()

console.log(`TEST_USER=${username}`)
console.log(failures ? `${failures} 项失败` : '全部通过')
process.exit(failures ? 1 : 0)
