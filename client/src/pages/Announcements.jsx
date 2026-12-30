import { useCallback, useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { useAuth } from '../auth/AuthContext.jsx'
import { api } from '../api.js'
import { formatTime } from '../utils/time.js'
import ConfirmDialog from '../components/ConfirmDialog.jsx'

const EMPTY_FORM = { title: '', body: '', pinned: false }

export default function Announcements() {
  const { user } = useAuth()
  const [data, setData] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [msg, setMsg] = useState('')
  const [busy, setBusy] = useState(false)

  const [form, setForm] = useState(EMPTY_FORM)
  const [editId, setEditId] = useState(null)
  const [editForm, setEditForm] = useState(EMPTY_FORM)
  const [pendingDelete, setPendingDelete] = useState(null)

  const load = useCallback(() => {
    setLoading(true)
    api('/api/announcements')
      .then((d) => {
        setData(d)
        setError('')
      })
      .catch((err) => setError(err.message))
      .finally(() => setLoading(false))
  }, [])

  useEffect(load, [load])

  async function create(e) {
    e.preventDefault()
    setMsg('')
    setError('')
    setBusy(true)
    try {
      const d = await api('/api/announcements', {
        method: 'POST',
        body: { title: form.title.trim(), body: form.body.trim(), pinned: form.pinned },
      })
      setForm(EMPTY_FORM)
      setData((prev) => ({ ...prev, announcements: [d.announcement, ...(prev?.announcements || [])] }))
      setMsg('公告已发布')
      load()
    } catch (err) {
      setError(err.message)
    } finally {
      setBusy(false)
    }
  }

  function startEdit(a) {
    setEditId(a.id)
    setEditForm({ title: a.title, body: a.body, pinned: !!a.pinned })
    setMsg('')
    setError('')
  }

  async function saveEdit(id) {
    setMsg('')
    setError('')
    setBusy(true)
    try {
      const d = await api(`/api/announcements/${id}`, {
        method: 'PATCH',
        body: {
          title: editForm.title.trim(),
          body: editForm.body.trim(),
          pinned: editForm.pinned,
        },
      })
      setData((prev) => ({
        ...prev,
        announcements: prev.announcements.map((a) => (a.id === id ? d.announcement : a)),
      }))
      setEditId(null)
      setMsg('公告已更新')
      load()
    } catch (err) {
      setError(err.message)
    } finally {
      setBusy(false)
    }
  }

  async function toggle(id, patch) {
    setMsg('')
    setError('')
    setBusy(true)
    try {
      const d = await api(`/api/announcements/${id}`, { method: 'PATCH', body: patch })
      setData((prev) => ({
        ...prev,
        announcements: prev.announcements.map((a) => (a.id === id ? d.announcement : a)),
      }))
      load()
    } catch (err) {
      setError(err.message)
    } finally {
      setBusy(false)
    }
  }

  async function confirmRemove() {
    const target = pendingDelete
    if (!target) return
    setMsg('')
    setError('')
    setBusy(true)
    try {
      await api(`/api/announcements/${target.id}`, { method: 'DELETE' })
      setData((prev) => ({
        ...prev,
        announcements: prev.announcements.filter((a) => a.id !== target.id),
      }))
      setMsg('公告已删除')
      setPendingDelete(null)
    } catch (err) {
      setError(err.message)
    } finally {
      setBusy(false)
    }
  }

  const isAdmin = !!data?.isAdmin
  const announcements = data?.announcements || []

  return (
    <div className="page announcements-page">
      <header className="page-head">
        <div>
          <span className="eyebrow">站内公告</span>
          <h1>实验室公告板</h1>
          <p>新功能、活动和维护安排都会写在这里。置顶公告会出现在首页。</p>
        </div>
        {user && isAdmin && (
          <span className="announcement-admin-tag">公告管理</span>
        )}
      </header>

      {error && <div className="alert error">{error}</div>}
      {msg && <div className="alert ok">{msg}</div>}

      {isAdmin && (
        <form className="panel announcement-editor" onSubmit={create}>
          <h2>发布新公告</h2>
          <label>
            标题
            <input
              value={form.title}
              onChange={(e) => setForm({ ...form, title: e.target.value })}
              placeholder="例如：本周新增三组光学演示"
              maxLength={80}
              required
            />
          </label>
          <label>
            正文
            <textarea
              value={form.body}
              onChange={(e) => setForm({ ...form, body: e.target.value })}
              placeholder="写清楚时间、变化和需要大家注意的事项。"
              rows={5}
              maxLength={2000}
              required
            />
          </label>
          <div className="panel-actions">
            <label className="checkbox-line">
              <input
                type="checkbox"
                checked={form.pinned}
                onChange={(e) => setForm({ ...form, pinned: e.target.checked })}
              />
              置顶并在首页展示
            </label>
            <button type="submit" className="btn primary small" disabled={busy}>
              {busy ? '发布中…' : '发布公告'}
            </button>
          </div>
        </form>
      )}

      {loading && !data ? (
        <div className="empty-state">正在读取公告…</div>
      ) : announcements.length === 0 ? (
        <div className="empty-state">
          <p>还没有公告，先去看看演示吧。</p>
          <div className="empty-actions">
            <Link to="/s/optics" className="btn primary small">
              去看光学实验
            </Link>
            <Link to="/contact" className="btn ghost small">
              联系站长
            </Link>
          </div>
        </div>
      ) : (
        <div className="announcement-list">
          {announcements.map((a) => (
            <article
              key={a.id}
              className={`announcement-card${a.pinned ? ' pinned' : ''}${a.active ? '' : ' inactive'}`}
            >
              {editId === a.id ? (
                <div className="announcement-edit">
                  <label>
                    标题
                    <input
                      value={editForm.title}
                      onChange={(e) => setEditForm({ ...editForm, title: e.target.value })}
                      maxLength={80}
                    />
                  </label>
                  <label>
                    正文
                    <textarea
                      value={editForm.body}
                      onChange={(e) => setEditForm({ ...editForm, body: e.target.value })}
                      rows={5}
                      maxLength={2000}
                    />
                  </label>
                  <label className="checkbox-line">
                    <input
                      type="checkbox"
                      checked={editForm.pinned}
                      onChange={(e) => setEditForm({ ...editForm, pinned: e.target.checked })}
                    />
                    置顶
                  </label>
                  <div className="panel-actions">
                    <button
                      type="button"
                      className="btn primary small"
                      onClick={() => saveEdit(a.id)}
                      disabled={busy}
                    >
                      保存
                    </button>
                    <button type="button" className="btn ghost small" onClick={() => setEditId(null)}>
                      取消
                    </button>
                  </div>
                </div>
              ) : (
                <>
                  <div className="announcement-head">
                    <h2>
                      {a.pinned && <span className="pin-tag">置顶</span>}
                      {a.title}
                      {!a.active && <span className="draft-tag">已隐藏</span>}
                    </h2>
                    <span className="announcement-time">{formatTime(a.updated_at || a.created_at)}</span>
                  </div>
                  <p className="announcement-body">{a.body}</p>
                  <div className="announcement-meta">
                    <span>{a.author ? `发布者：${a.author}` : '发布者：站长'}</span>
                    {isAdmin && (
                      <div className="announcement-actions">
                        <button type="button" className="btn ghost small" onClick={() => startEdit(a)}>
                          编辑
                        </button>
                        <button
                          type="button"
                          className="btn ghost small"
                          onClick={() => toggle(a.id, { pinned: !a.pinned })}
                          disabled={busy}
                        >
                          {a.pinned ? '取消置顶' : '置顶'}
                        </button>
                        <button
                          type="button"
                          className="btn ghost small"
                          onClick={() => toggle(a.id, { active: !a.active })}
                          disabled={busy}
                        >
                          {a.active ? '隐藏' : '重新展示'}
                        </button>
                        <button
                          type="button"
                          className="btn ghost small danger"
                          onClick={() => setPendingDelete(a)}
                          disabled={busy}
                        >
                          删除
                        </button>
                      </div>
                    )}
                  </div>
                </>
              )}
            </article>
          ))}
        </div>
      )}

      <ConfirmDialog
        open={!!pendingDelete}
        title="删除公告"
        message={pendingDelete ? `确定删除公告「${pendingDelete.title}」吗？删除后无法恢复。` : ''}
        confirmText="删除"
        danger
        busy={busy}
        onConfirm={confirmRemove}
        onCancel={() => {
          if (!busy) setPendingDelete(null)
        }}
      />
    </div>
  )
}
