export const COPPER_PER_SILVER = 10
export const SILVER_PER_GOLD = 10
export const COPPER_PER_GOLD = COPPER_PER_SILVER * SILVER_PER_GOLD

export function splitCoins(rawCoins) {
  const total = Math.max(0, Math.floor(Number(rawCoins) || 0))
  return {
    total,
    gold: Math.floor(total / COPPER_PER_GOLD),
    silver: Math.floor((total % COPPER_PER_GOLD) / COPPER_PER_SILVER),
    copper: total % COPPER_PER_SILVER,
  }
}

export function formatCoins(rawCoins) {
  const { gold, silver, copper } = splitCoins(rawCoins)
  const parts = []
  if (gold) parts.push(`${gold} 金`)
  if (silver) parts.push(`${silver} 银`)
  if (copper || !parts.length) parts.push(`${copper} 铜`)
  return parts.join(' ')
}

export function describeRewards(rewards) {
  if (!rewards) return ''
  const parts = []
  if (rewards.exp) parts.push(`+${rewards.exp} 经验`)
  if (rewards.coins) parts.push(`+${rewards.coins} 铜币`)
  return parts.join(' · ')
}

// 统一把服务端返回的 rewards 转成全站提示事件。
export function notifyEconomy(rewards) {
  if (!rewards) return
  window.dispatchEvent(new CustomEvent('economy-changed', { detail: rewards }))
}
