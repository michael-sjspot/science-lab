import { db } from './db.js'

// 货币最小单位是铜币：10 铜 = 1 银，10 银 = 1 金。
export const COPPER_PER_SILVER = 10
export const SILVER_PER_GOLD = 10
export const COPPER_PER_GOLD = COPPER_PER_SILVER * SILVER_PER_GOLD

const LEVEL_TITLES = [
  [1, '见习研究员'],
  [5, '初级研究员'],
  [10, '中级研究员'],
  [15, '高级研究员'],
  [20, '首席研究员'],
  [30, '传奇学者'],
]

export function levelTitle(level) {
  let title = LEVEL_TITLES[0][1]
  for (const [from, name] of LEVEL_TITLES) {
    if (level >= from) title = name
  }
  return title
}

// 每级所需经验：Lv.1 → 2 需要 60，之后每级多 40。
export function expToNext(level) {
  return 60 + (Math.max(1, level) - 1) * 40
}

export function levelInfo(rawExp) {
  const exp = Math.max(0, Math.floor(Number(rawExp) || 0))
  let level = 1
  let rest = exp
  while (level < 99 && rest >= expToNext(level)) {
    rest -= expToNext(level)
    level += 1
  }
  const need = expToNext(level)
  return {
    level,
    title: levelTitle(level),
    exp,
    current: rest,
    need,
    remaining: Math.max(0, need - rest),
    progress: Math.min(100, Math.round((rest / need) * 100)),
  }
}

export function splitCoins(rawCoins) {
  const total = Math.max(0, Math.floor(Number(rawCoins) || 0))
  const gold = Math.floor(total / COPPER_PER_GOLD)
  const silver = Math.floor((total % COPPER_PER_GOLD) / COPPER_PER_SILVER)
  const copper = total % COPPER_PER_SILVER
  return { total, gold, silver, copper }
}

export function walletOf(coins) {
  return splitCoins(coins)
}

const selectUserEconomy = db.prepare('SELECT coins, exp FROM users WHERE id = ?')
const updateUserEconomy = db.prepare(
  'UPDATE users SET coins = MAX(0, coins + ?), exp = MAX(0, exp + ?) WHERE id = ?',
)
const activeBuffRows = db.prepare(`
  SELECT b.id, b.effect_type, b.effect_value, b.expires_at,
    i.name AS item_name, i.icon AS item_icon,
    MAX(0, CAST(strftime('%s', b.expires_at) AS INTEGER) - CAST(strftime('%s', 'now') AS INTEGER)) AS remaining_seconds
  FROM user_buffs b
  LEFT JOIN shop_items i ON i.id = b.item_id
  WHERE b.user_id = ? AND b.expires_at > datetime('now')
  ORDER BY b.expires_at ASC
`)
const activeBuffTotals = db.prepare(`
  SELECT effect_type, SUM(effect_value) AS total
  FROM user_buffs
  WHERE user_id = ? AND expires_at > datetime('now')
  GROUP BY effect_type
`)

export function buffLabel(effectType, value) {
  if (effectType === 'exp_boost') return `经验 +${value}%`
  if (effectType === 'coin_boost') return `铜币 +${value}%`
  if (effectType === 'both_boost') return `经验 +${value}% · 铜币 +${value}%`
  return ''
}

export function activeBoostPercents(userId) {
  let exp = 0
  let coins = 0
  for (const row of activeBuffTotals.all(userId)) {
    const value = Math.max(0, Number(row.total) || 0)
    if (row.effect_type === 'exp_boost') exp += value
    if (row.effect_type === 'coin_boost') coins += value
    if (row.effect_type === 'both_boost') {
      exp += value
      coins += value
    }
  }
  return { exp: Math.min(300, exp), coins: Math.min(300, coins) }
}

export function listActiveBuffs(userId) {
  return activeBuffRows.all(userId).map((row) => ({
    id: row.id,
    effectType: row.effect_type,
    value: row.effect_value,
    label: buffLabel(row.effect_type, row.effect_value),
    itemName: row.item_name || '学习道具',
    itemIcon: row.item_icon || '⏳',
    expiresAt: row.expires_at,
    remainingSeconds: Number(row.remaining_seconds) || 0,
  }))
}

export function getEconomy(userId) {
  const row = selectUserEconomy.get(userId)
  if (!row) return null
  return {
    coins: row.coins,
    wallet: walletOf(row.coins),
    level: levelInfo(row.exp),
    boost: activeBoostPercents(userId),
    buffs: listActiveBuffs(userId),
  }
}

// 统一发放经验与铜币；返回本次增量、升级信息和最新余额。
// applyBoosts=false 用于礼包等不希望再叠乘加成的奖励。
export function awardUser(userId, { exp = 0, coins = 0 } = {}, { applyBoosts = true } = {}) {
  const before = selectUserEconomy.get(userId)
  if (!before) return null
  const addExp = Math.max(0, Math.floor(Number(exp) || 0))
  const addCoins = Math.max(0, Math.floor(Number(coins) || 0))
  if (!addExp && !addCoins) return null

  const boost = applyBoosts ? activeBoostPercents(userId) : { exp: 0, coins: 0 }
  const boostedExp = addExp + Math.round((addExp * boost.exp) / 100)
  const boostedCoins = addCoins + Math.round((addCoins * boost.coins) / 100)

  updateUserEconomy.run(boostedCoins, boostedExp, userId)
  const after = selectUserEconomy.get(userId)
  const beforeLevel = levelInfo(before.exp).level
  const level = levelInfo(after.exp)

  return {
    exp: boostedExp,
    coins: boostedCoins,
    baseExp: addExp,
    baseCoins: addCoins,
    bonusExp: boostedExp - addExp,
    bonusCoins: boostedCoins - addCoins,
    boost,
    totalExp: after.exp,
    totalCoins: after.coins,
    level: level.level,
    levelUp: level.level > beforeLevel,
    levelInfo: level,
    wallet: walletOf(after.coins),
  }
}

/* ---------- 站长可调的奖励配置 ---------- */

export const REWARD_KINDS = ['demo', 'practice', 'post', 'comment', 'experiment', 'friend']

export const DEFAULT_REWARDS = Object.freeze({
  demo: Object.freeze({ exp: 10, coins: 8 }),
  practice: Object.freeze({ baseExp: 6, expPerCorrect: 1, baseCoins: 4, coinsPerCorrect: 1 }),
  post: Object.freeze({ exp: 20, coins: 15 }),
  comment: Object.freeze({ exp: 5, coins: 3 }),
  experiment: Object.freeze({ exp: 15, coins: 12 }),
  friend: Object.freeze({ exp: 25, coins: 20 }),
})

const REWARD_MAX = 1000
let rewardsCache = null

const selectSetting = db.prepare('SELECT value FROM app_settings WHERE key = ?')
const upsertSetting = db.prepare(`
  INSERT INTO app_settings (key, value) VALUES (?, ?)
  ON CONFLICT(key) DO UPDATE SET value = excluded.value, updated_at = datetime('now')
`)

function clampReward(value, fallback) {
  const n = Math.floor(Number(value))
  if (!Number.isFinite(n)) return fallback
  return Math.min(REWARD_MAX, Math.max(0, n))
}

// 读取奖励配置：数据库里没有时回落到默认值，字段缺失或非法时也逐项回落。
export function getRewardsConfig() {
  if (rewardsCache) return rewardsCache
  let saved = {}
  try {
    const row = selectSetting.get('rewards')
    if (row?.value) saved = JSON.parse(row.value)
  } catch {
    saved = {}
  }
  const config = {}
  for (const kind of REWARD_KINDS) {
    config[kind] = {}
    for (const [field, fallback] of Object.entries(DEFAULT_REWARDS[kind])) {
      config[kind][field] = clampReward(saved?.[kind]?.[field], fallback)
    }
  }
  rewardsCache = config
  return config
}

// 保存奖励配置：只接受已知字段，范围 0-1000，返回保存后的完整配置。
export function saveRewardsConfig(input) {
  const current = getRewardsConfig()
  const next = {}
  for (const kind of REWARD_KINDS) {
    next[kind] = {}
    for (const field of Object.keys(DEFAULT_REWARDS[kind])) {
      next[kind][field] = clampReward(input?.[kind]?.[field], current[kind][field])
    }
  }
  upsertSetting.run('rewards', JSON.stringify(next))
  rewardsCache = next
  return next
}

// 按当前奖励配置算出某次行为应得的经验与铜币。
export function rewardFor(kind, params = {}) {
  const config = getRewardsConfig()
  const row = config[kind]
  if (!row) return { exp: 0, coins: 0 }
  if (kind === 'practice') {
    const correct = Math.max(0, Math.floor(Number(params.correct) || 0))
    return {
      exp: row.baseExp + correct * row.expPerCorrect,
      coins: row.baseCoins + correct * row.coinsPerCorrect,
    }
  }
  return { exp: row.exp, coins: row.coins }
}
