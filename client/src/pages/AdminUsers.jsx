import { useCallback, useEffect, useMemo, useState } from 'react'
import { createPortal } from 'react-dom'
import { Link, useNavigate } from 'react-router-dom'
import { useAuth } from '../auth/AuthContext.jsx'
import { api } from '../api.js'
import { formatTime } from '../utils/time.js'
import { runOnEscape, useScrollLock } from '../utils/compat.js'

function csvCell(value) {
  const text = String(value ?? '')
  return /[",\n]/.test(text) ? `"${text.replace(/"/g, '""')}"` : text
}

function copyText(text) {
  if (navigator.clipboard?.writeText) {
    return navigator.clipboard.writeText(text)
  }
  const area = document.createElement('textarea')
  area.value = text
  area.style.position = 'fixed'
  area.style.opacity = '0'
  document.body.appendChild(area)
  area.select()
  document.execCommand('copy')
  document.body.removeChild(area)
  return Promise.resolve()
}

export default function AdminUsers() {
  const { user, loading: authLoading } = useAuth()
  const navigate = useNavigate()
  const [data, setData] = useState({ users: [], withEmail: 0, total: 0 })
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(true)
  const [q, setQ] = useState('')
  const [selected, setSelected] = useState(() => new Set())
  const [msg, setMsg] = useState('')
  const [roleBusy, setRoleBusy] = useState(0)
  const [banBusy, setBanBusy] = useState(0)
  const [banTarget, setBanTarget] = useState(null)
  const [banReason, setBanReason] = useState('')

  const isManager = !!(user && (user.is_admin || user.is_vice_admin || user.is_developer))
  const canToggleRole = (u) =>
    isManager && !u.is_admin && !u.is_developer && !(user && u.id === user.id)
  const canBanUser = (u) =>
    isManager &&
    !u.is_admin &&
    !u.is_vice_admin &&
    !u.is_developer &&
    !(user && u.id === user.id)

  const load = useCallback(() => {
    if (!user) {
      setLoading(false)
      return
    }
    setLoading(true)
    api('/api/admin/users')
      .then((d) => setData(d))
      .catch((err) => setError(err.message))
      .finally(() => setLoading(false))
  }, [user])

  useEffect(load, [load])

  useScrollLock(!!banTarget)

  useEffect(() => {
    if (!banTarget) return undefined
    const onKeyDown = (event) => {
      runOnEscape(event, () => {
        if (!banBusy) setBanTarget(null)
      })
    }
    window.addEventListener('keydown', onKeyDown)
    return () => window.removeEventListener('keydown', onKeyDown)
  }, [banTarget, banBusy])

  const filtered = useMemo(() => {
    const text = q.trim().toLowerCase()
    if (!text) return data.users
    return data.users.filter(
      (u) =>
        u.username.toLowerCase().includes(text) ||
        (u.email || '').toLowerCase().includes(text) ||
        (u.grade || '').toLowerCase().includes(text),
    )
  }, [data.users, q])

  const withEmailFiltered = filtered.filter((u) => u.email)
  const selectedUsers = data.users.filter((u) => selected.has(u.id))
  const selectedEmails = selectedUsers.map((u) => u.email).filter(Boolean)

  const toggle = (id) => {
    setSelected((prev) => {
      const next = new Set(prev)
      if (next.has(id)) next.delete(id)
      else next.add(id)
      return next
    })
  }

  const toggleAll = () => {
    setSelected((prev) => {
      const all = filtered.filter((u) => u.email)
      if (all.every((u) => prev.has(u.id))) {
        const next = new Set(prev)
        all.forEach((u) => next.delete(u.id))
        return next
      }
      return new Set([...prev, ...all.map((u) => u.id)])
    })
  }

  const notify = (text) => {
    setMsg(text)
    setTimeout(() => setMsg(''), 3000)
  }

  const toggleVice = async (u) => {
    setRoleBusy(u.id)
    try {
      const enabled = !u.is_vice_admin
      await api(`/api/admin/users/${u.id}/vice-admin`, {
        method: 'PATCH',
        body: { enabled },
      })
      setData((prev) => ({
        ...prev,
        users: prev.users.map((x) => (x.id === u.id ? { ...x, is_vice_admin: enabled } : x)),
      }))
      notify(enabled ? `已任命 ${u.username} 为副站长。` : `已取消 ${u.username} 的副站长权限。`)
    } catch (err) {
      notify(err.message)
    } finally {
      setRoleBusy(0)
    }
  }

  const openBanDialog = (u) => {
    if (!canBanUser(u)) {
      if (u.is_developer) notify('开发者调试账号受保护，不能被封禁。')
      else if (u.is_admin || u.is_vice_admin) notify('站长和副站长账号不能相互封禁。')
      return
    }
    if (u.is_banned) {
      applyBan(u, false, '')
      return
    }
    setBanReason('')
    setBanTarget(u)
  }

  const applyBan = async (u, banned, reason) => {
    setBanBusy(u.id)
    try {
      const d = await api(`/api/admin/users/${u.id}/ban`, {
        method: 'PATCH',
        body: { banned, reason },
      })
      setData((prev) => ({
        ...prev,
        users: prev.users.map((x) => (x.id === u.id ? { ...x, ...d.user } : x)),
      }))
      notify(d.user.is_banned ? `已封禁 ${u.username}，对方会立即退出登录。` : `已解除 ${u.username} 的封禁。`)
      setBanTarget(null)
      setBanReason('')
    } catch (err) {
      notify(err.message)
      setBanTarget(null)
    } finally {
      setBanBusy(0)
    }
  }

  const confirmBan = () => {
    if (!banTarget) return
    const reason = banReason.trim()
    if (reason.length > 100) {
      notify('封禁原因最多 100 个字。')
      return
    }
    applyBan(banTarget, true, reason)
  }

  const copyEmails = async (emails) => {
    if (!emails.length) return notify('还没有可复制的邮箱。')
    try {
      await copyText(emails.join(', '))
      notify(`已复制 ${emails.length} 个邮箱。`)
    } catch {
      notify('复制失败，请手动选择文本。')
    }
  }

  const exportCsv = () => {
    const rows = [
      ['用户名', '邮箱', '年级', '注册时间', '最近在线', '帖子数', '实验数', '评论数'],
      ...filtered.map((u) => [
        u.username,
        u.email || '',
        u.grade || '',
        formatTime(u.created_at),
        u.last_seen_at ? formatTime(u.last_seen_at) : '从未上线',
        u.post_count,
        u.experiment_count,
        u.comment_count,
      ]),
    ]
    const csv = '\uFEFF' + rows.map((r) => r.map(csvCell).join(',')).join('\r\n')
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8' })
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = `知理实验室-通讯录-${new Date().toISOString().slice(0, 10)}.csv`
    a.click()
    URL.revokeObjectURL(url)
    notify(`已导出 ${filtered.length} 条记录。`)
  }

  const composeMail = () => {
    const targets = selectedUsers.length ? selectedUsers : filtered
    if (!targets.length) return notify('还没有可发送的对象。')
    const to = targets.map((u) => u.username).join(',')
    const subject = '知理实验室 · 新实验上线了'
    navigate(`/mail?to=${encodeURIComponent(to)}&subject=${encodeURIComponent(subject)}`)
  }

  if (authLoading) {
    return (
      <div className="page">
        <div className="empty-state">正在加载…</div>
      </div>
    )
  }

  if (!user) {
    return (
      <div className="page">
        <div className="empty-state">
          请先 <Link to="/login">登录</Link>。
        </div>
      </div>
    )
  }

  if (error) {
    return (
      <div className="page">
        <div className="empty-state">
          {error}
          <div style={{ marginTop: 14 }}>
            <Link to="/" className="btn ghost small">
              返回首页
            </Link>
          </div>
        </div>
      </div>
    )
  }

  return (
    <div className="page admin-page">
      <section className="page-head">
        <div>
          <span className="eyebrow">管理后台</span>
          <h1>用户与通讯录</h1>
          <p>所有注册用户的邮箱、年级与在线状态都在这里。可以复制、导出 CSV、站内群发、任命副站长，或封禁普通账号（封禁后对方会立即退出登录）。</p>
        </div>
        <div className="page-head-actions">
          <Link to="/admin" className="btn ghost small">
            管理后台
          </Link>
          <Link to="/admin/help" className="btn ghost small">
            帮助文档
          </Link>
          <Link to={`/u/${encodeURIComponent(user.username)}`} className="btn ghost small">
            我的主页
          </Link>
        </div>
      </section>

      <section className="panel admin-summary">
        <div className="admin-summary-item">
          <strong>{data.total}</strong>
          <span>注册用户</span>
        </div>
        <div className="admin-summary-item">
          <strong>{data.withEmail}</strong>
          <span>已留邮箱</span>
        </div>
        <div className="admin-summary-item">
          <strong>{selectedEmails.length}</strong>
          <span>已选中邮箱</span>
        </div>
      </section>

      <div className="admin-toolbar">
        <input
          className="admin-search"
          type="search"
          value={q}
          onChange={(e) => setQ(e.target.value)}
          placeholder="搜索用户名、邮箱或年级"
          enterKeyHint="search"
          autoComplete="off"
          autoCorrect="off"
          autoCapitalize="off"
          spellCheck={false}
          aria-label="搜索用户"
        />
        <div className="admin-actions">
          <button className="btn ghost small" onClick={toggleAll}>
            全选有邮箱的
          </button>
          <button className="btn ghost small" onClick={() => setSelected(new Set())} disabled={!selected.size}>
            清空选择
          </button>
          <button className="btn ghost small" onClick={() => copyEmails(selectedEmails)}>
            复制选中邮箱
          </button>
          <button className="btn ghost small" onClick={() => copyEmails(withEmailFiltered.map((u) => u.email))}>
            复制全部邮箱
          </button>
          <button className="btn ghost small" onClick={exportCsv}>
            导出 CSV
          </button>
          <button className="btn primary small" onClick={composeMail}>
            站内群发
          </button>
        </div>
      </div>

      {msg && <p className="form-hint admin-msg">{msg}</p>}

      {loading ? (
        <div className="empty-state">正在加载通讯录…</div>
      ) : (
        <div className="admin-table-wrap">
          <table className="admin-table">
            <thead>
              <tr>
                <th className="check-col">
                  <input
                    type="checkbox"
                    checked={withEmailFiltered.length > 0 && withEmailFiltered.every((u) => selected.has(u.id))}
                    onChange={toggleAll}
                    aria-label="全选"
                  />
                </th>
                <th>用户</th>
                <th>年级</th>
                <th>邮箱</th>
                <th>注册时间</th>
                <th>最近在线</th>
                <th className="num-col">帖子</th>
                <th className="num-col">实验</th>
                <th>副站长</th>
                <th>封禁</th>
              </tr>
            </thead>
            <tbody>
              {filtered.map((u) => (
                <tr key={u.id} className={selected.has(u.id) ? 'selected' : ''}>
                  <td className="check-col">
                    <input
                      type="checkbox"
                      checked={selected.has(u.id)}
                      onChange={() => toggle(u.id)}
                      disabled={!u.email}
                      aria-label={`选择 ${u.username}`}
                    />
                  </td>
                  <td>
                    <div className="admin-user">
                      <span className="avatar tiny">{u.username.slice(0, 1).toUpperCase()}</span>
                      <Link to={`/u/${encodeURIComponent(u.username)}`}>{u.username}</Link>
                      {u.is_developer && <span className="role-tag dev small">开发者</span>}
                      {!u.is_developer && u.is_admin && <span className="role-tag small">站长</span>}
                      {!u.is_developer && !u.is_admin && u.is_vice_admin && (
                        <span className="role-tag small vice">副站长</span>
                      )}
                      {u.is_banned && <span className="role-tag banned small">已封禁</span>}
                      {u.online && <span className="online-tag">在线</span>}
                    </div>
                  </td>
                  <td>{u.grade || <span className="admin-missing">未设置</span>}</td>
                  <td>
                    {u.email ? (
                      <span className="admin-email">{u.email}</span>
                    ) : (
                      <span className="admin-missing">未填写</span>
                    )}
                  </td>
                  <td>{formatTime(u.created_at)}</td>
                  <td>{u.last_seen_at ? formatTime(u.last_seen_at) : '未上线'}</td>
                  <td className="num-col">{u.post_count}</td>
                  <td className="num-col">{u.experiment_count}</td>
                  <td>
                    {u.is_admin || u.is_developer ? (
                      <span className="admin-missing">
                        {u.is_developer ? '权限高于站长' : '最高权限'}
                      </span>
                    ) : !canToggleRole(u) ? (
                      <span className="admin-missing">当前账号</span>
                    ) : (
                      <button
                        type="button"
                        className="btn ghost small"
                        onClick={() => toggleVice(u)}
                        disabled={roleBusy === u.id}
                      >
                        {roleBusy === u.id ? '处理中…' : u.is_vice_admin ? '取消副站长' : '设为副站长'}
                      </button>
                    )}
                  </td>
                  <td>
                    {canBanUser(u) ? (
                      <button
                        type="button"
                        className={`btn ghost small${u.is_banned ? '' : ' danger'}`}
                        onClick={() => openBanDialog(u)}
                        disabled={banBusy === u.id}
                      >
                        {banBusy === u.id ? '处理中…' : u.is_banned ? '解除封禁' : '封禁账号'}
                      </button>
                    ) : (
                      <span className="admin-missing">
                        {u.is_developer
                          ? '开发者不可封禁'
                          : u.is_admin || u.is_vice_admin
                            ? '站长/副站长受保护'
                            : '不能封禁自己'}
                      </span>
                    )}
                  </td>
                </tr>
              ))}
              {filtered.length === 0 && (
                <tr>
                  <td colSpan={10} className="admin-empty">
                    没有匹配的用户。
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      )}

      <p className="demo-footnote">
        邮箱属于个人资料，只有站长、副站长和开发者调试账号能看到。「站内群发」会打开站内信箱，把选中的用户放进收件人，不会暴露彼此的邮箱地址。站长与副站长不能相互封禁，开发者调试账号也不能被封禁。
      </p>

      {banTarget &&
        createPortal(
        <div
          className="confirm-backdrop"
          role="presentation"
          onClick={() => {
            if (!banBusy) setBanTarget(null)
          }}
        >
          <div
            className="confirm-dialog"
            role="dialog"
            aria-modal="true"
            aria-labelledby="ban-dialog-title"
            onClick={(e) => e.stopPropagation()}
          >
            <h3 id="ban-dialog-title">封禁 {banTarget.username}</h3>
            <p>封禁后对方会立即退出登录，无法继续使用账号；随时可以解除封禁。</p>
            <label className="ban-reason-field">
              封禁原因（可选，最多 100 字）
              <textarea
                value={banReason}
                onChange={(e) => setBanReason(e.target.value)}
                placeholder="例如：多次发布违规内容"
                rows={3}
                maxLength={100}
                enterKeyHint="enter"
                autoFocus
              />
            </label>
            <div className="confirm-actions">
              <button
                type="button"
                className="btn ghost small"
                disabled={banBusy}
                onClick={() => setBanTarget(null)}
              >
                取消
              </button>
              <button
                type="button"
                className="btn danger small"
                disabled={banBusy}
                onClick={confirmBan}
              >
                {banBusy ? '处理中…' : '确认封禁'}
              </button>
            </div>
          </div>
        </div>,
        document.body,
        )}
    </div>
  )
}
