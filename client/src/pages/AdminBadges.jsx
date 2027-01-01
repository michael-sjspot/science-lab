import { useEffect, useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import { useAuth } from '../auth/AuthContext.jsx'
import { api } from '../api.js'
import ConfirmDialog from '../components/ConfirmDialog.jsx'
import Select from '../components/Select.jsx'

const TIER_NAME = { bronze: '铜', silver: '银', gold: '金' }

const EMPTY_FORM = {
  name: '',
  icon: '🏅',
  tier: 'bronze',
  group: '学习',
  metric: 'demoCount',
  goal: 1,
  description: '',
}

export default function AdminBadges() {
  const { user } = useAuth()
  const [data, setData] = useState(null)
  const [form, setForm] = useState(EMPTY_FORM)
  const [loading, setLoading] = useState(true)
  const [creating, setCreating] = useState(false)
  const [busyId, setBusyId] = useState(null)
  const [error, setError] = useState('')
  const [msg, setMsg] = useState('')
  const [pendingDelete, setPendingDelete] = useState(null)

  const isAdmin = !!(user && (user.is_admin || user.is_vice_admin || user.is_developer))

  useEffect(() => {
    if (!isAdmin) {
      setLoading(false)
      return
    }
    setLoading(true)
    api('/api/admin/badges')
      .then((d) => {
        setData(d)
        if (d.metrics?.length) {
          setForm((prev) => ({ ...prev, metric: d.metrics[0].id }))
        }
      })
      .catch((err) => setError(err.message))
      .finally(() => setLoading(false))
  }, [isAdmin])

  const metricLabels = useMemo(() => {
    const map = {}
    for (const m of data?.metrics || []) map[m.id] = m.label
    return map
  }, [data])

  function update(field, value) {
    setForm((prev) => ({ ...prev, [field]: value }))
    setMsg('')
  }

  async function submit(event) {
    event.preventDefault()
    setCreating(true)
    setError('')
    try {
      const result = await api('/api/admin/badges', {
        method: 'POST',
        body: {
          name: form.name.trim(),
          icon: form.icon.trim() || '🏅',
          description: form.description.trim(),
          tier: form.tier,
          group: form.group,
          metric: form.metric,
          goal: Number(form.goal),
        },
      })
      setData((prev) => ({ ...prev, badges: [result.badge, ...(prev?.badges || [])] }))
      setForm((prev) => ({ ...prev, name: '', description: '', goal: 1 }))
      setMsg(`勋章「${result.badge.name}」已发布，满足条件的用户会自动点亮。`)
    } catch (err) {
      setError(err.message)
    } finally {
      setCreating(false)
    }
  }

  async function toggleActive(badge) {
    setBusyId(badge.id)
    setError('')
    try {
      const result = await api(`/api/admin/badges/${encodeURIComponent(badge.id)}`, {
        method: 'PATCH',
        body: { active: !badge.active },
      })
      setData((prev) => ({
        ...prev,
        badges: prev.badges.map((b) => (b.id === badge.id ? result.badge : b)),
      }))
      setMsg(result.badge.active ? `「${badge.name}」已重新上架。` : `「${badge.name}」已下架，新用户不会再获得。`)
    } catch (err) {
      setError(err.message)
    } finally {
      setBusyId(null)
    }
  }

  async function confirmRemove() {
    const badge = pendingDelete
    if (!badge) return
    setBusyId(badge.id)
    setError('')
    try {
      await api(`/api/admin/badges/${encodeURIComponent(badge.id)}`, { method: 'DELETE' })
      setData((prev) => ({ ...prev, badges: prev.badges.filter((b) => b.id !== badge.id) }))
      setMsg(`「${badge.name}」已删除。`)
      setPendingDelete(null)
    } catch (err) {
      setError(err.message)
    } finally {
      setBusyId(null)
    }
  }

  if (!isAdmin) {
    return (
      <div className="page">
        <nav className="breadcrumb">
          <Link to="/">首页</Link>
          <span>/</span>
          <span>勋章管理</span>
        </nav>
        <div className="panel">
          <strong>只有管理员可以发布勋章</strong>
          <p>登录站长、副站长或开发者调试账号后，即可在这里新建、下架和删除自定义勋章。</p>
          <div className="panel-actions">
            <Link to="/login" className="btn primary small">
              去登录
            </Link>
          </div>
        </div>
      </div>
    )
  }

  return (
    <div className="page">
      <nav className="breadcrumb">
        <Link to="/">首页</Link>
        <span>/</span>
        <span>勋章管理</span>
      </nav>

      <header className="badges-hero">
        <div className="badges-hero-copy">
          <span className="eyebrow">站长工具</span>
          <h1>
            给同学们
            <br />
            发布新的<span className="grad-text">勋章</span>。
          </h1>
          <p>自定义勋章会和内置勋章一起自动评定：达到目标值就点亮，每枚只获得一次。</p>
          <div className="hero-actions">
            <Link to="/admin/rewards" className="btn ghost small">
              调整奖励数值
            </Link>
            <Link to="/badges" className="btn ghost small">
              查看勋章墙
            </Link>
          </div>
        </div>
      </header>

      {loading && <div className="empty-state">正在加载勋章列表…</div>}
      {error && <p className="form-hint">{error}</p>}
      {msg && <p className="form-hint shop-msg">{msg}</p>}

      {data && (
        <>
          <section className="panel">
            <div className="section-head">
              <h2>发布新勋章</h2>
              <p>达成条件从现有统计数据里选，目标值填正整数。</p>
            </div>
            <form className="shop-new-form" onSubmit={submit}>
              <label>
                名称
                <input
                  value={form.name}
                  onChange={(e) => update('name', e.target.value)}
                  placeholder="例如：实验达人"
                  maxLength={20}
                  required
                />
              </label>
              <label>
                图标
                <input
                  className="shop-icon-input"
                  value={form.icon}
                  onChange={(e) => update('icon', e.target.value)}
                  maxLength={8}
                  placeholder="🏅"
                />
              </label>
              <label>
                分组
                <Select
                  value={form.group}
                  onChange={(e) => update('group', e.target.value)}
                  sheetTitle="选择分组"
                >
                  {data.groups.map((group) => (
                    <option key={group} value={group}>
                      {group}
                    </option>
                  ))}
                </Select>
              </label>
              <label>
                等级
                <Select
                  value={form.tier}
                  onChange={(e) => update('tier', e.target.value)}
                  sheetTitle="选择等级"
                >
                  {data.tiers.map((tier) => (
                    <option key={tier} value={tier}>
                      {TIER_NAME[tier]}
                    </option>
                  ))}
                </Select>
              </label>
              <label>
                达成条件
                <Select
                  value={form.metric}
                  onChange={(e) => update('metric', e.target.value)}
                  sheetTitle="选择达成条件"
                >
                  {data.metrics.map((metric) => (
                    <option key={metric.id} value={metric.id}>
                      {metric.label}
                    </option>
                  ))}
                </Select>
              </label>
              <label>
                目标值
                <input
                  type="number"
                  inputMode="numeric"
                  pattern="[0-9]*"
                  min="1"
                  max="100000"
                  value={form.goal}
                  onChange={(e) => update('goal', e.target.value)}
                  required
                />
              </label>
              <label className="shop-new-desc">
                描述
                <textarea
                  value={form.description}
                  onChange={(e) => update('description', e.target.value)}
                  placeholder="一句话说明这枚勋章代表什么。"
                  rows={2}
                  maxLength={80}
                />
              </label>
              <div className="shop-new-actions">
                <button className="btn primary small" disabled={creating}>
                  {creating ? '发布中…' : '发布勋章'}
                </button>
                <span className="form-hint">下架的自定义勋章不再参与评定，已获得的记录保留。</span>
              </div>
            </form>
          </section>

          <section className="panel">
            <div className="section-head">
              <h2>全部勋章（{data.badges.length}）</h2>
              <p>内置勋章由系统维护，不能修改；管理后台发布的勋章可以下架或删除。</p>
            </div>
            <div className="admin-badge-list">
              {data.badges.map((badge) => (
                <div key={badge.id} className={`admin-badge-row tier-${badge.tier}`}>
                  <span className="admin-badge-icon">{badge.icon}</span>
                  <div className="admin-badge-main">
                    <div className="admin-badge-title">
                      <strong>{badge.name}</strong>
                      <span className={`badge-tier tier-${badge.tier}`}>{TIER_NAME[badge.tier]}</span>
                      {!badge.active && <span className="role-tag">已下架</span>}
                      {badge.custom ? (
                        <span className="role-tag">自定义</span>
                      ) : (
                        <span className="role-tag">内置</span>
                      )}
                    </div>
                    <p className="form-hint">{badge.desc || '（没有填写描述）'}</p>
                    <p className="form-hint">
                      {badge.group} · {metricLabels[badge.metric] || badge.metric} ≥ {badge.goal}
                    </p>
                  </div>
                  <div className="admin-badge-actions">
                    {badge.custom && (
                      <>
                        <button
                          type="button"
                          className="btn ghost small"
                          disabled={busyId === badge.id}
                          onClick={() => toggleActive(badge)}
                        >
                          {badge.active ? '下架' : '上架'}
                        </button>
                        <button
                          type="button"
                          className="btn ghost small danger"
                          disabled={busyId === badge.id}
                          onClick={() => setPendingDelete(badge)}
                        >
                          删除
                        </button>
                      </>
                    )}
                  </div>
                </div>
              ))}
            </div>
          </section>
        </>
      )}

      <ConfirmDialog
        open={!!pendingDelete}
        title="删除勋章"
        message={
          pendingDelete
            ? `确定删除勋章「${pendingDelete.name}」吗？已获得的记录也会一并移除。`
            : ''
        }
        confirmText="删除"
        danger
        busy={!!busyId}
        onConfirm={confirmRemove}
        onCancel={() => {
          if (!busyId) setPendingDelete(null)
        }}
      />
    </div>
  )
}
