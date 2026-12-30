import jwt from 'jsonwebtoken'

const SECRET = process.env.JWT_SECRET || 'science-lab-local-dev-secret-change-me'
const EXPIRES_IN = '7d'

export function signToken(user) {
  return jwt.sign({ id: user.id, username: user.username }, SECRET, { expiresIn: EXPIRES_IN })
}

// 管理后台二次验证令牌：进入后台前必须输入当前账号密码换取，有效期较短。
export function signAdminToken(user) {
  return jwt.sign(
    { id: user.id, username: user.username, adminUnlock: true },
    SECRET,
    { expiresIn: '2h' },
  )
}

export function verifyAdminToken(token, userId) {
  if (!token) return false
  try {
    const payload = jwt.verify(token, SECRET)
    return payload.adminUnlock === true && payload.id === userId
  } catch {
    return false
  }
}

export function authRequired(req, res, next) {
  const header = req.headers.authorization || ''
  const token = header.startsWith('Bearer ') ? header.slice(7) : null
  if (!token) return res.status(401).json({ error: '请先登录' })
  try {
    req.user = jwt.verify(token, SECRET)
    next()
  } catch {
    return res.status(401).json({ error: '登录已过期，请重新登录' })
  }
}

export function authOptional(req, _res, next) {
  const header = req.headers.authorization || ''
  const token = header.startsWith('Bearer ') ? header.slice(7) : null
  if (token) {
    try {
      req.user = jwt.verify(token, SECRET)
    } catch {
      /* 无效 token 按未登录处理 */
    }
  }
  next()
}

export function verifyToken(token) {
  try {
    return jwt.verify(token, SECRET)
  } catch {
    return null
  }
}
