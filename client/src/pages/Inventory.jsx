import { useCallback, useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { useAuth } from '../auth/AuthContext.jsx'
import { api } from '../api.js'
import LevelMeter from '../components/LevelMeter.jsx'
import WalletChips from '../components/WalletChips.jsx'
import { formatTime } from '../utils/time.js'
import { formatCoins, notifyEconomy } from '../utils/economy.js'

export default function Inventory() {
  const { user } = useAuth()
  const [data, setData] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [busyId, setBusyId] = useState(null)
  const [msg, setMsg] = useState('')

  const load = useCallback(() => {
    setLoading(true)
    setError('')
    api('/api/inventory')
      .then((d) => setData(d))
      .catch((err) => setError(err.message))
      .finally(() => setLoading(false))
  }, [])

  useEffect(load, [load])

  async function useItem(item) {
    setBusyId(item.id)
    setMsg('')
    setError('')
    try {
      const d = await api(`/api/inventory/${item.id}/use`, { method: 'POST' })
      setData(d.inventory)
      setMsg(d.message)
      if (d.rewards) notifyEconomy(d.rewards)
      window.dispatchEvent(new Event('inventory-changed'))
    } catch (err) {
      setError(err.message)
    } finally {
      setBusyId(null)
    }
  }

  if (loading && !data) {
    return (
      <div className="page">
        <div className="empty-state">正在打开背包…</div>
      </div>
    )
  }

  if (error && !data) {
    return (
      <div className="page">
        <div className="empty-state">
          {error}
          <div style={{ marginTop: 14 }}>
            {user ? (
              <button className="btn ghost small" onClick={load}>
                重试
              </button>
            ) : (
              <Link to="/login" className="btn primary small">
                去登录
              </Link>
            )}
          </div>
        </div>
      </div>
    )
  }

  const economy = data.economy

  return (
    <div className="page inventory-page">
      <section className="inventory-hero">
        <div>
          <span className="eyebrow">我的背包</span>
          <h1>
            把每一次好奇，
            <br />
            收进<span className="grad-text">收藏夹</span>。
          </h1>
          <p>从商店买来的实验小物都会放在这里。点「使用」即可获得学习加成，或把收藏佩戴到个人主页。</p>
          <div className="inventory-hero-actions">
            <Link to="/shop" className="btn primary small">
              去商店逛逛
            </Link>
            {user && (
              <Link to={`/u/${encodeURIComponent(user.username)}`} className="btn ghost small">
                返回个人中心
              </Link>
            )}
          </div>
        </div>

        <div className="inventory-hero-side">
          <LevelMeter level={economy.level} compact />
          <div className="shop-wallet">
            <span className="shop-wallet-label">我的钱包</span>
            <WalletChips coins={economy.coins} showTotal />
          </div>
          {data.showcase && (
            <div className="inventory-showcase">
              主页展示：{data.showcase.icon} {data.showcase.name}
            </div>
          )}
        </div>
      </section>

      {(error || msg) && (
        <div className={`alert ${error ? 'error' : 'ok'}`}>{error || msg}</div>
      )}

      {data.buffs?.length > 0 && (
        <section className="inventory-buffs">
          <span className="inventory-buffs-label">生效中的加成</span>
          {data.buffs.map((buff) => (
            <span key={buff.id} className="buff-chip">
              {buff.itemIcon} {buff.label} · 剩 {Math.max(1, Math.ceil(buff.remainingSeconds / 60))} 分钟
            </span>
          ))}
        </section>
      )}

      <section className="inventory-stats">
        <div className="inventory-stat">
          <strong>{data.kinds}</strong>
          <span>种收藏</span>
        </div>
        <div className="inventory-stat">
          <strong>{data.totalQuantity}</strong>
          <span>件物品</span>
        </div>
        <div className="inventory-stat">
          <strong>{economy.wallet.gold}</strong>
          <span>金币</span>
        </div>
        <div className="inventory-stat">
          <strong>{economy.wallet.silver}</strong>
          <span>银币</span>
        </div>
        <div className="inventory-stat">
          <strong>{economy.wallet.copper}</strong>
          <span>铜币</span>
        </div>
      </section>

      <section className="section">
        <div className="section-head">
          <h2>背包里的东西</h2>
          <p>买重复的商品会叠加数量，不会覆盖之前的收藏。</p>
        </div>

        {data.items.length === 0 ? (
          <div className="empty-state">
            背包还是空的。去商店看看，第一件实验小物正在等你。
            <div style={{ marginTop: 14 }}>
              <Link to="/shop" className="btn primary small">
                去商店
              </Link>
            </div>
          </div>
        ) : (
          <div className="inventory-grid">
            {data.items.map((item) => (
              <article key={item.id} className={`inventory-item ${item.active ? '' : 'is-inactive'}`}>
                <div className="inventory-item-top">
                  <span className="inventory-item-icon">{item.icon}</span>
                  <div>
                    <h3>{item.name}</h3>
                    <span className="shop-item-tag">{item.category}</span>
                  </div>
                  <span className="inventory-quantity">×{item.quantity}</span>
                </div>
                <p className="inventory-desc">{item.description || '这件商品还没有描述。'}</p>
                <p className="inventory-effect">{item.effectText}</p>
                <div className="inventory-meta">
                  <span>原价 {formatCoins(item.price)}</span>
                  <span>{formatTime(item.acquired_at)}</span>
                </div>
                <div className="inventory-item-actions">
                  <button
                    className="btn primary small"
                    onClick={() => useItem(item)}
                    disabled={busyId === item.id}
                  >
                    {busyId === item.id
                      ? '处理中…'
                      : item.effectType === 'cosmetic'
                        ? data.showcase?.id === item.id
                          ? '取消佩戴'
                          : '佩戴展示'
                        : '使用'}
                  </button>
                  {item.quantity > 1 && <span className="inventory-stack-note">剩余 {item.quantity} 件</span>}
                </div>
                {!item.active && <span className="shop-inactive-note">该商品已下架，但收藏仍会保留</span>}
              </article>
            ))}
          </div>
        )}
      </section>

      <p className="demo-footnote">
        背包和钱包只有本人可见。完成练习、打开新演示、发帖、保存实验、加好友都能继续赚经验和铜币。
      </p>
    </div>
  )
}
