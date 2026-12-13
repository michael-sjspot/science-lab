// 货币与经验：和 server/src/economy.js 的计算规则保持一致，只是数据库访问改成 async。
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

export function buffLabel(effectType, value) {
  if (effectType === 'exp_boost') return `经验 +${value}%`
  if (effectType === 'coin_boost') return `铜币 +${value}%`
  if (effectType === 'both_boost') return `经验 +${value}% · 铜币 +${value}%`
  return ''
}

export const REWARDS = {
  demo: Object.freeze({ exp: 10, coins: 8 }),
  practice: (correct) => ({ exp: 6 + Math.max(0, correct), coins: 4 + Math.max(0, correct) }),
  post: Object.freeze({ exp: 20, coins: 15 }),
  comment: Object.freeze({ exp: 5, coins: 3 }),
  experiment: Object.freeze({ exp: 15, coins: 12 }),
  friend: Object.freeze({ exp: 25, coins: 20 }),
}

export function createEconomy(db) {
  async function activeBoostPercents(userId) {
    let exp = 0
    let coins = 0
    const rows = await db.all(
      `SELECT effect_type, SUM(effect_value) AS total
       FROM user_buffs
       WHERE user_id = ? AND expires_at > datetime('now')
       GROUP BY effect_type`,
      userId,
    )
    for (const row of rows) {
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

  async function listActiveBuffs(userId) {
    const rows = await db.all(
      `SELECT b.id, b.effect_type, b.effect_value, b.expires_at,
         i.name AS item_name, i.icon AS item_icon,
         MAX(0, CAST(strftime('%s', b.expires_at) AS INTEGER) - CAST(strftime('%s', 'now') AS INTEGER)) AS remaining_seconds
       FROM user_buffs b
       LEFT JOIN shop_items i ON i.id = b.item_id
       WHERE b.user_id = ? AND b.expires_at > datetime('now')
       ORDER BY b.expires_at ASC`,
      userId,
    )
    return rows.map((row) => ({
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

  async function getEconomy(userId) {
    const row = await db.get('SELECT coins, exp FROM users WHERE id = ?', userId)
    if (!row) return null
    return {
      coins: row.coins,
      wallet: walletOf(row.coins),
      level: levelInfo(row.exp),
      boost: await activeBoostPercents(userId),
      buffs: await listActiveBuffs(userId),
    }
  }

  // 统一发放经验与铜币；返回本次增量、升级信息和最新余额。
  async function awardUser(userId, { exp = 0, coins = 0 } = {}, { applyBoosts = true } = {}) {
    const before = await db.get('SELECT coins, exp FROM users WHERE id = ?', userId)
    if (!before) return null
    const addExp = Math.max(0, Math.floor(Number(exp) || 0))
    const addCoins = Math.max(0, Math.floor(Number(coins) || 0))
    if (!addExp && !addCoins) return null

    const boost = applyBoosts ? await activeBoostPercents(userId) : { exp: 0, coins: 0 }
    const boostedExp = addExp + Math.round((addExp * boost.exp) / 100)
    const boostedCoins = addCoins + Math.round((addCoins * boost.coins) / 100)

    await db.run(
      'UPDATE users SET coins = MAX(0, coins + ?), exp = MAX(0, exp + ?) WHERE id = ?',
      boostedCoins,
      boostedExp,
      userId,
    )
    const after = await db.get('SELECT coins, exp FROM users WHERE id = ?', userId)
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

  return { activeBoostPercents, listActiveBuffs, getEconomy, awardUser }
}
