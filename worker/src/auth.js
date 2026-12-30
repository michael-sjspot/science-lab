import bcrypt from 'bcryptjs'

// 老旧账号仍使用 bcrypt（由原 Express 版本写入），登录成功后会换成 PBKDF2。
// PBKDF2 迭代次数需要在 Workers 免费套餐的 CPU 限制（10ms）内完成，故取值偏小。
const PBKDF2_ITERATIONS = Number(globalThis.__PBKDF2_ITERATIONS || 10000)
const PBKDF2_PREFIX = 'pbkdf2-sha256'
const TOKEN_TTL_SECONDS = 7 * 24 * 60 * 60

const encoder = new TextEncoder()

function toBase64Url(bytes) {
  const input = bytes instanceof Uint8Array ? bytes : new Uint8Array(bytes)
  let binary = ''
  for (let i = 0; i < input.length; i += 1) binary += String.fromCharCode(input[i])
  return btoa(binary).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '')
}

function fromBase64Url(value) {
  const normalized = value.replace(/-/g, '+').replace(/_/g, '/')
  const padded = normalized + '='.repeat((4 - (normalized.length % 4)) % 4)
  const binary = atob(padded)
  const bytes = new Uint8Array(binary.length)
  for (let i = 0; i < binary.length; i += 1) bytes[i] = binary.charCodeAt(i)
  return bytes
}

function timingSafeEqual(a, b) {
  if (a.length !== b.length) return false
  let diff = 0
  for (let i = 0; i < a.length; i += 1) diff |= a[i] ^ b[i]
  return diff === 0
}

export function createAuth(secret) {
  if (!secret) throw new Error('缺少 JWT_SECRET')

  const keyPromise = crypto.subtle.importKey(
    'raw',
    encoder.encode(secret),
    { name: 'HMAC', hash: 'SHA-256' },
    false,
    ['sign', 'verify'],
  )

  async function signClaims(claims, ttlSeconds) {
    const now = Math.floor(Date.now() / 1000)
    const header = toBase64Url(encoder.encode(JSON.stringify({ alg: 'HS256', typ: 'JWT' })))
    const payload = toBase64Url(
      encoder.encode(
        JSON.stringify({
          ...claims,
          iat: now,
          exp: now + ttlSeconds,
        }),
      ),
    )
    const data = `${header}.${payload}`
    const signature = await crypto.subtle.sign('HMAC', await keyPromise, encoder.encode(data))
    return `${data}.${toBase64Url(new Uint8Array(signature))}`
  }

  async function signToken(user) {
    return signClaims({ id: user.id, username: user.username }, TOKEN_TTL_SECONDS)
  }

  // 管理后台二次验证令牌：使用当前账号登录密码换取，有效期 2 小时。
  async function signAdminToken(user) {
    return signClaims(
      { id: user.id, username: user.username, adminUnlock: true },
      2 * 60 * 60,
    )
  }

  async function verifyAdminToken(token, userId) {
    const claims = await verifyToken(token)
    return !!(claims && claims.adminUnlock === true && claims.id === userId)
  }

  async function verifyToken(token) {
    if (!token || typeof token !== 'string') return null
    const parts = token.split('.')
    if (parts.length !== 3) return null
    const [header, payload, signature] = parts
    try {
      const ok = await crypto.subtle.verify(
        'HMAC',
        await keyPromise,
        fromBase64Url(signature),
        encoder.encode(`${header}.${payload}`),
      )
      if (!ok) return null
      const claims = JSON.parse(new TextDecoder().decode(fromBase64Url(payload)))
      if (!claims?.id) return null
      if (claims.exp && claims.exp * 1000 <= Date.now()) return null
      return claims
    } catch {
      return null
    }
  }

  async function hashPassword(password) {
    const salt = crypto.getRandomValues(new Uint8Array(16))
    const bits = await crypto.subtle.deriveBits(
      { name: 'PBKDF2', hash: 'SHA-256', salt, iterations: PBKDF2_ITERATIONS },
      await crypto.subtle.importKey('raw', encoder.encode(password), 'PBKDF2', false, ['deriveBits']),
      256,
    )
    return [
      PBKDF2_PREFIX,
      PBKDF2_ITERATIONS,
      toBase64Url(salt),
      toBase64Url(new Uint8Array(bits)),
    ].join('$')
  }

  async function verifyPassword(password, stored) {
    if (!stored) return { ok: false, needsRehash: false }

    // 原 Express 版本写入的 bcrypt 哈希
    if (stored.startsWith('$2a$') || stored.startsWith('$2b$') || stored.startsWith('$2y$')) {
      const ok = await bcrypt.compare(password, stored)
      return { ok, needsRehash: ok }
    }

    const [prefix, iterations, salt, hash] = stored.split('$')
    if (prefix !== PBKDF2_PREFIX) return { ok: false, needsRehash: false }
    const bits = await crypto.subtle.deriveBits(
      {
        name: 'PBKDF2',
        hash: 'SHA-256',
        salt: fromBase64Url(salt),
        iterations: Number(iterations) || PBKDF2_ITERATIONS,
      },
      await crypto.subtle.importKey('raw', encoder.encode(password), 'PBKDF2', false, ['deriveBits']),
      256,
    )
    return { ok: timingSafeEqual(new Uint8Array(bits), fromBase64Url(hash)), needsRehash: false }
  }

  function bearerToken(request) {
    const header = request.headers.get('authorization') || ''
    return header.startsWith('Bearer ') ? header.slice(7) : null
  }

  async function userFromRequest(request) {
    return verifyToken(bearerToken(request))
  }

  return {
    signToken,
    signAdminToken,
    verifyAdminToken,
    verifyToken,
    hashPassword,
    verifyPassword,
    userFromRequest,
  }
}
