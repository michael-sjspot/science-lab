import { useCallback, useEffect, useMemo, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { useAuth } from '../auth/AuthContext.jsx'
import { api } from '../api.js'
import LevelMeter from '../components/LevelMeter.jsx'
import Select from '../components/Select.jsx'
import WalletChips from '../components/WalletChips.jsx'
import { formatCoins } from '../utils/economy.js'

const EMPTY_FORM = {
  name: '',
  icon: '🎁',
  category: '收藏',
  price: '',
  stock: '',
  description: '',
  effectType: 'cosmetic',
  effectValue: 20,
  effectDuration: 30,
}

const EFFECT_OPTIONS = [
  { id: 'cosmetic', label: '主页展示（不消耗）' },
  { id: 'exp_boost', label: '经验加成' },
  { id: 'coin_boost', label: '铜币加成' },
  { id: 'both_boost', label: '经验 + 铜币加成' },
  { id: 'lucky_bag', label: '随机铜币礼包' },
]

export default function Shop() {
  const { user, updateUser } = useAuth()
  const navigate = useNavigate()

  const [data, setData] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [msg, setMsg] = useState('')
  const [filter, setFilter] = useState('全部')
  const [busyId, setBusyId] = useState(null)
  const [creating, setCreating] = useState(false)
  const [form, setForm] = useState(EMPTY_FORM)
  const [editId, setEditId] = useState(null)
  const [editForm, setEditForm] = useState({ price: '', stock: '' })

  const load = useCallback(() => {
    setError('')
    return api('/api/shop')
      .then((d) => setData(d))
      .catch((err) => setError(err.message))
      .finally(() => setLoading(false))
  }, [])

  useEffect(() => {
    load()
  }, [load])

  const items = useMemo(() => {
    if (!data) return []
    return data.items.filter((item) => filter === '全部' || item.category === filter)
  }, [data, filter])

  const buy = async (item) => {
    if (!user) {
      navigate('/login')
      return
    }
    setBusyId(item.id)
    setMsg('')
    try {
      const d = await api(`/api/shop/items/${item.id}/buy`, { method: 'POST' })
      setData((prev) => ({
        ...prev,
        economy: d.economy,
        items: prev.items.map((row) => (row.id === item.id ? { ...row, ...d.item } : row)),
      }))
      updateUser({ coins: d.economy.coins, exp: d.economy.level.exp })
      setMsg(`已买下「${item.name}」，背包里现在有 ${d.quantity} 件。`)
    } catch (err) {
      setMsg(err.message)
    } finally {
      setBusyId(null)
    }
  }

  const submitNewItem = async (e) => {
    e.preventDefault()
    setCreating(true)
    setMsg('')
    try {
      const d = await api('/api/shop/items', {
        method: 'POST',
        body: {
          name: form.name.trim(),
          icon: form.icon.trim() || '🎁',
          category: form.category,
          price: Number(form.price),
          stock: form.stock === '' ? null : Number(form.stock),
          description: form.description.trim(),
          effectType: form.effectType,
          effectValue: Number(form.effectValue) || 0,
          effectDuration: Number(form.effectDuration) || 0,
        },
      })
      setForm(EMPTY_FORM)
      setMsg(`「${d.item.name}」已上架。`)
      await load()
    } catch (err) {
      setMsg(err.message)
    } finally {
      setCreating(false)
    }
  }

  const saveItem = async (item) => {
    setBusyId(item.id)
    setMsg('')
    try {
      await api(`/api/shop/items/${item.id}`, {
        method: 'PATCH',
        body: {
          price: Number(editForm.price),
          stock: editForm.stock === '' ? null : Number(editForm.stock),
        },
      })
      setEditId(null)
      setMsg(`「${item.name}」已更新。`)
      await load()
    } catch (err) {
      setMsg(err.message)
    } finally {
      setBusyId(null)
    }
  }

  const toggleActive = async (item) => {
    setBusyId(item.id)
    setMsg('')
    try {
      await api(`/api/shop/items/${item.id}`, {
        method: 'PATCH',
        body: { active: !item.active },
      })
      setMsg(item.active ? `「${item.name}」已下架。` : `「${item.name}」已重新上架。`)
      await load()
    } catch (err) {
      setMsg(err.message)
    } finally {
      setBusyId(null)
    }
  }

  if (loading && !data) {
    return (
      <div className="page">
        <div className="empty-state">正在打开商店…</div>
      </div>
    )
  }

  if (error && !data) {
    return (
      <div className="page">
        <div className="empty-state">
          {error}
          <div style={{ marginTop: 14 }}>
            <button className="btn ghost small" onClick={load}>
              重试
            </button>
          </div>
        </div>
      </div>
    )
  }

  const economy = data.economy
  const categories = ['全部', ...data.categories]

  return (
    <div className="page shop-page">
      <section className="shop-hero">
        <div>
          <span className="eyebrow">科学商店</span>
          <h1>
            把实验灵感，
            <br />
            带<span className="grad-text">回书桌</span>。
          </h1>
          <p>
            打开新演示、完成练习、发帖、保存实验和结交好友都会获得经验与铜币。攒够铜币，来换一件喜欢的实验小物。
          </p>
          <p className="shop-rate">
            兑换规则：<strong>10 铜币 = 1 银币</strong> · <strong>10 银币 = 1 金币</strong>
          </p>
        </div>

        <div className="shop-hero-side">
          {economy && user ? (
            <>
              <LevelMeter level={economy.level} compact />
              <div className="shop-wallet">
                <span className="shop-wallet-label">我的钱包</span>
                <WalletChips coins={economy.coins} showTotal />
              </div>
              <div className="shop-hero-actions">
                <Link to="/inventory" className="btn ghost small">
                  我的背包
                </Link>
                <Link to={`/u/${encodeURIComponent(user.username)}`} className="btn ghost small">
                  个人中心
                </Link>
              </div>
            </>
          ) : (
            <div className="shop-guest">
              <span className="shop-guest-icon">🪙</span>
              <h3>登录后查看钱包</h3>
              <p>注册即送 200 铜币，做实验、练题、发帖都能继续赚。</p>
              <Link to="/login" className="btn primary small">
                去登录
              </Link>
            </div>
          )}
        </div>
      </section>

      {msg && <p className="form-hint shop-msg">{msg}</p>}

      {data.isAdmin && (
        <section className="panel shop-admin">
          <div className="section-head">
            <h2>上新商品</h2>
            <p>新商品会立刻出现在商店里，价格以铜币为单位。</p>
          </div>
          <form className="shop-new-form" onSubmit={submitNewItem}>
            <label>
              名称
              <input
                value={form.name}
                onChange={(e) => setForm({ ...form, name: e.target.value })}
                placeholder="例如：黄铜书签"
                maxLength={30}
                required
              />
            </label>
            <label>
              图标
              <input
                className="shop-icon-input"
                value={form.icon}
                onChange={(e) => setForm({ ...form, icon: e.target.value })}
                maxLength={8}
                placeholder="🎁"
              />
            </label>
            <label>
              分类
              <Select
                value={form.category}
                onChange={(e) => setForm({ ...form, category: e.target.value })}
                sheetTitle="选择分类"
              >
                {data.categories.map((category) => (
                  <option key={category} value={category}>
                    {category}
                  </option>
                ))}
              </Select>
            </label>
            <label>
              价格（铜币）
              <input
                type="number"
                inputMode="numeric"
                min="1"
                max="1000000"
                value={form.price}
                onChange={(e) => setForm({ ...form, price: e.target.value })}
                placeholder="120"
                required
              />
              {Number(form.price) > 0 && <span className="form-hint">约 {formatCoins(Number(form.price))}</span>}
            </label>
            <label>
              库存
              <input
                type="number"
                inputMode="numeric"
                min="0"
                max="999999"
                value={form.stock}
                onChange={(e) => setForm({ ...form, stock: e.target.value })}
                placeholder="留空表示不限量"
              />
            </label>
            <label>
              用途
              <Select
                value={form.effectType}
                onChange={(e) => setForm({ ...form, effectType: e.target.value })}
                sheetTitle="选择用途"
              >
                {EFFECT_OPTIONS.map((opt) => (
                  <option key={opt.id} value={opt.id}>
                    {opt.label}
                  </option>
                ))}
              </Select>
            </label>
            {form.effectType !== 'cosmetic' && (
              <>
                <label>
                  加成幅度（%）
                  <input
                    type="number"
                    inputMode="numeric"
                    min="1"
                    max="200"
                    value={form.effectValue}
                    onChange={(e) => setForm({ ...form, effectValue: e.target.value })}
                  />
                </label>
                <label>
                  持续分钟
                  <input
                    type="number"
                    inputMode="numeric"
                    min="1"
                    max="10080"
                    value={form.effectDuration}
                    onChange={(e) => setForm({ ...form, effectDuration: e.target.value })}
                  />
                </label>
              </>
            )}
            <label className="shop-new-desc">
              描述
              <textarea
                value={form.description}
                onChange={(e) => setForm({ ...form, description: e.target.value })}
                placeholder="写一句让同学想带走它的理由。"
                rows={2}
                maxLength={200}
              />
            </label>
            <div className="shop-new-actions">
              <button className="btn primary small" disabled={creating}>
                {creating ? '上架中…' : '上架商品'}
              </button>
              <span className="form-hint">下架的商品不会在普通用户商店中出现，但已购买记录会保留。</span>
            </div>
          </form>
        </section>
      )}

      <section className="section shop-list-section">
        <div className="section-head">
          <h2>{data.isAdmin ? '全部商品' : '货架上的实验小物'}</h2>
          <p>{data.isAdmin ? '管理员可以调整价格、库存，也可以临时下架商品。' : '每买一件，背包里就会多一件收藏。'}</p>
        </div>

        <div className="shop-filters">
          {categories.map((category) => (
            <button
              key={category}
              type="button"
              className={`shop-filter ${filter === category ? 'active' : ''}`}
              onClick={() => setFilter(category)}
            >
              {category}
            </button>
          ))}
        </div>

        {items.length === 0 ? (
          <div className="empty-state">
            <p>这个分类还没有商品，换个分类看看。</p>
            <div className="empty-actions">
              <button type="button" className="btn primary small" onClick={() => setFilter('全部')}>
                查看全部商品
              </button>
            </div>
          </div>
        ) : (
          <div className="shop-grid">
            {items.map((item) => {
              const soldOut = item.stock !== null && item.stock <= 0
              const tooPoor = economy && economy.coins < item.price
              const canBuy = !!user && item.active && !soldOut && !tooPoor
              return (
                <article key={item.id} className={`shop-item ${item.active ? '' : 'is-inactive'}`}>
                  <div className="shop-item-top">
                    <span className="shop-item-icon">{item.icon}</span>
                    <div className="shop-item-title">
                      <h3>{item.name}</h3>
                      <span className="shop-item-tag">{item.category}</span>
                    </div>
                    {item.owned > 0 && <span className="shop-owned">已有 {item.owned}</span>}
                  </div>

                  <p className="shop-item-desc">{item.description || '这件商品还没有描述。'}</p>
                  {item.effectText && <p className="shop-item-effect">{item.effectText}</p>}

                  <div className="shop-item-meta">
                    <span className="shop-price">{formatCoins(item.price)}</span>
                    <span className="shop-stock">
                      {item.stock === null ? '不限量' : soldOut ? '已售罄' : `剩 ${item.stock} 件`}
                    </span>
                  </div>

                  {editId === item.id ? (
                    <div className="shop-admin-edit">
                      <label>
                        价格（铜币）
                        <input
                          type="number"
                          inputMode="numeric"
                          min="1"
                          value={editForm.price}
                          onChange={(e) => setEditForm({ ...editForm, price: e.target.value })}
                        />
                      </label>
                      <label>
                        库存
                        <input
                          type="number"
                          inputMode="numeric"
                          min="0"
                          value={editForm.stock}
                          onChange={(e) => setEditForm({ ...editForm, stock: e.target.value })}
                          placeholder="留空不限量"
                        />
                      </label>
                      <div className="shop-admin-edit-actions">
                        <button
                          type="button"
                          className="btn primary small"
                          onClick={() => saveItem(item)}
                          disabled={busyId === item.id}
                        >
                          保存
                        </button>
                        <button type="button" className="btn ghost small" onClick={() => setEditId(null)}>
                          取消
                        </button>
                      </div>
                    </div>
                  ) : (
                    <div className="shop-item-actions">
                      {!item.active ? (
                        <span className="shop-inactive-note">已下架</span>
                      ) : !user ? (
                        <Link to="/login" className="btn primary small">
                          登录后购买
                        </Link>
                      ) : (
                        <button
                          type="button"
                          className={`btn small ${canBuy ? 'primary' : 'ghost'}`}
                          onClick={() => buy(item)}
                          disabled={!canBuy || busyId === item.id}
                          title={soldOut ? '已售罄' : tooPoor ? '铜币不足' : ''}
                        >
                          {busyId === item.id
                            ? '购买中…'
                            : soldOut
                              ? '已售罄'
                              : tooPoor
                                ? '铜币不足'
                                : '购买'}
                        </button>
                      )}

                      {data.isAdmin && (
                        <div className="shop-admin-buttons">
                          <button
                            type="button"
                            className="btn ghost small"
                            onClick={() => {
                              setEditId(item.id)
                              setEditForm({ price: String(item.price), stock: item.stock === null ? '' : String(item.stock) })
                            }}
                          >
                            编辑
                          </button>
                          <button
                            type="button"
                            className="btn ghost small"
                            onClick={() => toggleActive(item)}
                            disabled={busyId === item.id}
                          >
                            {item.active ? '下架' : '上架'}
                          </button>
                        </div>
                      )}
                    </div>
                  )}
                </article>
              )
            })}
          </div>
        )}
      </section>

      <p className="demo-footnote">
        购买会立即扣除铜币并加入背包。铜币余额、等级和背包只有你自己能看到，其他同学只会看到你的等级。
      </p>
    </div>
  )
}
