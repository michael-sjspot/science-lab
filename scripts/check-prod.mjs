const BASE = 'https://science-lab.zhililab.workers.dev'
const t0 = Date.now()
const log = (...args) => console.log(`[+${Date.now() - t0}ms]`, ...args)

async function call(path, { method = 'GET', token, body, timeout = 15000 } = {}) {
  const headers = {}
  if (token) headers.Authorization = `Bearer ${token}`
  if (body !== undefined) headers['Content-Type'] = 'application/json'
  const res = await fetch(BASE + path, {
    method,
    headers,
    body: body === undefined ? undefined : JSON.stringify(body),
    signal: AbortSignal.timeout(timeout),
  })
  const text = await res.text()
  let data = {}
  try {
    data = JSON.parse(text)
  } catch {
    data = { raw: text.slice(0, 200) }
  }
  return { status: res.status, data }
}

let step = ''
try {
  step = 'health'
  const health = await call('/api/health')
  log('health', health.status, JSON.stringify(health.data))

  step = 'announcements'
  const ann = await call('/api/announcements')
  log('announcements', ann.status, ann.data.announcements?.[0]?.title)

  step = 'home'
  const home = await fetch(BASE + '/')
  const html = await home.text()
  log('home', home.status, html.includes('<div id="root">'))

  step = 'register'
  const username = `prod${Date.now().toString(36)}`
  const reg = await call('/api/auth/register', { method: 'POST', body: { username, password: 'test123456' }, timeout: 30000 })
  log('register', reg.status, JSON.stringify(reg.data).slice(0, 160), 'username=', username)
  console.log(`TEST_USER=${username}`)

  if (reg.data.token) {
    step = 'me'
    const me = await call('/api/auth/me', { token: reg.data.token })
    log('me', me.status, me.data.user?.username)

    step = 'shop'
    const shop = await call('/api/shop', { token: reg.data.token })
    log('shop', shop.status, `items=${shop.data.items?.length}`)

    step = 'posts'
    const posts = await call('/api/posts')
    log('posts', posts.status, `count=${posts.data.posts?.length}`)
  }
} catch (error) {
  log(`失败于 ${step}:`, error.name, error.message)
  process.exit(1)
}
