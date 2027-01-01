import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { useAuth } from '../auth/AuthContext.jsx'
import { api } from '../api.js'

// 每个行为对应的可调字段，与 server/src/economy.js 的 DEFAULT_REWARDS 保持一致。
const KINDS = [
  {
    id: 'demo',
    title: '打开新演示 / 课程',
    hint: '同一个演示或课程只有第一次打开会发奖励。',
    fields: [
      ['exp', '经验'],
      ['coins', '铜币'],
    ],
  },
  {
    id: 'practice',
    title: '完成随堂练习',
    hint: '基础部分每次都给，其余按答对题数累加。',
    fields: [
      ['baseExp', '基础经验'],
      ['expPerCorrect', '每题经验'],
      ['baseCoins', '基础铜币'],
      ['coinsPerCorrect', '每题铜币'],
    ],
  },
  {
    id: 'post',
    title: '社区发帖',
    hint: '发布一篇新帖子。',
    fields: [
      ['exp', '经验'],
      ['coins', '铜币'],
    ],
  },
  {
    id: 'comment',
    title: '发表评论',
    hint: '在帖子下回复一条评论。',
    fields: [
      ['exp', '经验'],
      ['coins', '铜币'],
    ],
  },
  {
    id: 'experiment',
    title: '保存自由实验',
    hint: '在工坊保存一个实验配置。',
    fields: [
      ['exp', '经验'],
      ['coins', '铜币'],
    ],
  },
  {
    id: 'friend',
    title: '结交好友',
    hint: '好友请求通过时，双方都会获得。',
    fields: [
      ['exp', '经验'],
      ['coins', '铜币'],
    ],
  },
]

export default function AdminRewards() {
  const { user } = useAuth()
  const isManager = !!(user && (user.is_admin || user.is_vice_admin || user.is_developer))
  const [form, setForm] = useState(null)
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState('')
  const [msg, setMsg] = useState('')

  useEffect(() => {
    if (!isManager) {
      setLoading(false)
      return
    }
    setLoading(true)
    api('/api/admin/rewards')
      .then((data) => setForm(data.rewards))
      .catch((err) => setError(err.message))
      .finally(() => setLoading(false))
  }, [user])

  function updateField(kindId, field, value) {
    setForm((prev) => ({
      ...prev,
      [kindId]: { ...prev[kindId], [field]: value },
    }))
    setMsg('')
  }

  async function submit(event) {
    event.preventDefault()
    const payload = {}
    for (const kind of KINDS) {
      payload[kind.id] = {}
      for (const [field] of kind.fields) {
        payload[kind.id][field] = Number(form[kind.id]?.[field]) || 0
      }
    }
    setSaving(true)
    setError('')
    try {
      const data = await api('/api/admin/rewards', { method: 'PUT', body: { rewards: payload } })
      setForm(data.rewards)
      setMsg('奖励规则已保存，之后的所有奖励都会按新数值发放。')
    } catch (err) {
      setError(err.message)
    } finally {
      setSaving(false)
    }
  }

  if (!isManager) {
    return (
      <div className="page">
        <nav className="breadcrumb">
          <Link to="/">首页</Link>
          <span>/</span>
          <span>奖励设置</span>
        </nav>
        <div className="panel">
          <strong>只有站长、副站长和开发者可以调整奖励数值</strong>
          <p>请使用有管理权限的账号登录后，在这里设置学习和练习获得的经验与铜币。</p>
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
        <span>奖励设置</span>
      </nav>

      <header className="badges-hero">
        <div className="badges-hero-copy">
          <span className="eyebrow">站长工具</span>
          <h1>
            调整学习和练习
            <br />
            获得的<span className="grad-text">经验与铜币</span>。
          </h1>
          <p>修改后立即生效，所有用户之后的奖励都按新数值计算。已发放的奖励不会被追溯修改。</p>
          <div className="hero-actions">
            <Link to="/admin/badges" className="btn ghost small">
              去发布勋章
            </Link>
            <Link to="/admin/users" className="btn ghost small">
              用户管理
            </Link>
          </div>
        </div>
      </header>

      {loading && <div className="empty-state">正在读取当前规则…</div>}
      {error && <p className="form-hint">{error}</p>}
      {msg && <p className="form-hint shop-msg">{msg}</p>}

      {form && (
        <form className="panel" onSubmit={submit}>
          <div className="section-head">
            <h2>奖励数值</h2>
            <p>每项范围 0-1000，填 0 表示该项不发奖励。</p>
          </div>

          <div className="shop-new-form">
            {KINDS.map((kind) => (
              <fieldset key={kind.id} className="reward-kind">
                <legend>{kind.title}</legend>
                {kind.hint && <p className="form-hint">{kind.hint}</p>}
                <div className="reward-fields">
                  {kind.fields.map(([field, label]) => (
                    <label key={field}>
                      {label}
                      <input
                        type="number"
                        inputMode="numeric"
                        min="0"
                        max="1000"
                        value={form[kind.id]?.[field] ?? 0}
                        onChange={(e) => updateField(kind.id, field, e.target.value)}
                      />
                    </label>
                  ))}
                </div>
              </fieldset>
            ))}
          </div>

          <div className="shop-new-actions">
            <button className="btn primary small" disabled={saving}>
              {saving ? '保存中…' : '保存奖励规则'}
            </button>
            <span className="form-hint">练习奖励 = 基础值 + 答对题数 × 每题奖励。</span>
          </div>
        </form>
      )}
    </div>
  )
}
