import { useCallback, useEffect, useMemo, useState } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import { useAuth } from '../auth/AuthContext.jsx'
import { api } from '../api.js'
import { formatTime } from '../utils/time.js'
import ConfirmDialog from '../components/ConfirmDialog.jsx'

const BOXES = [
  { id: 'inbox', label: '收件箱' },
  { id: 'sent', label: '发件箱' },
  { id: 'compose', label: '写邮件' },
]

function notifyMailChanged() {
  window.dispatchEvent(new Event('mail-changed'))
}

export default function Mailbox() {
  const { user, loading: authLoading } = useAuth()
  const [params] = useSearchParams()
  const [box, setBox] = useState(params.get('to') ? 'compose' : 'inbox')
  const [messages, setMessages] = useState([])
  const [unread, setUnread] = useState(0)
  const [active, setActive] = useState(null)
  const [pendingDelete, setPendingDelete] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [notice, setNotice] = useState('')

  const [to, setTo] = useState(params.get('to') || '')
  const [subject, setSubject] = useState(params.get('subject') || '')
  const [body, setBody] = useState('')
  const [sending, setSending] = useState(false)

  const initialTo = useMemo(() => params.get('to') || '', [params])

  const load = useCallback(
    (targetBox) => {
      if (!user) {
        setLoading(false)
        return
      }
      if (targetBox === 'compose') return
      setLoading(true)
      setError('')
      api(`/api/mail?box=${targetBox}`)
        .then((d) => {
          setMessages(d.messages)
          setUnread(d.unread)
        })
        .catch((e) => setError(e.message))
        .finally(() => setLoading(false))
    },
    [user],
  )

  useEffect(() => {
    if (box !== 'compose') load(box)
  }, [box, load])

  useEffect(() => {
    if (!initialTo) return
    setBox('compose')
    setTo(initialTo)
    if (params.get('subject')) setSubject(params.get('subject'))
  }, [initialTo, params])

  const openMessage = async (message) => {
    setError('')
    try {
      const d = await api(`/api/mail/${message.id}`)
      setActive(d.message)
      setMessages((prev) =>
        prev.map((m) => (m.id === message.id ? { ...m, read_at: m.read_at || '1', unread: false } : m)),
      )
      if (message.unread) {
        setUnread((n) => Math.max(0, n - 1))
        notifyMailChanged()
      }
    } catch (e) {
      setError(e.message)
    }
  }

  const send = async () => {
    setSending(true)
    setError('')
    setNotice('')
    try {
      const d = await api('/api/mail', { method: 'POST', body: { to, subject, body } })
      setNotice(`已发送给 ${d.count} 位用户。`)
      setSubject('')
      setBody('')
      setActive(null)
      setBox('sent')
      notifyMailChanged()
    } catch (e) {
      setError(e.message)
    } finally {
      setSending(false)
    }
  }

  const confirmRemove = async () => {
    const message = pendingDelete
    if (!message) return
    try {
      await api(`/api/mail/${message.id}`, { method: 'DELETE' })
      if (active?.id === message.id) setActive(null)
      setMessages((prev) => prev.filter((m) => m.id !== message.id))
      setPendingDelete(null)
      notifyMailChanged()
    } catch (e) {
      setError(e.message)
      setPendingDelete(null)
    }
  }

  const reply = (message) => {
    const target = message.sender_username
    if (!target) return
    setBox('compose')
    setTo(target)
    setSubject(message.subject.startsWith('回复：') ? message.subject : `回复：${message.subject}`)
    setBody('')
    setNotice('')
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
          请先 <Link to="/login">登录</Link> 后使用站内信箱。
        </div>
      </div>
    )
  }

  return (
    <div className="page mail-page">
      <section className="page-head">
        <div>
          <span className="eyebrow">站内联系</span>
          <h1>信箱</h1>
          <p>不离开网站，直接给站内用户写私信；在「联系」页提交的留言也会进入站长信箱。</p>
        </div>
        <div className="page-head-actions">
          <Link to="/contact" className="btn ghost small">
            联系站长
          </Link>
        </div>
      </section>

      <div className="mail-tabs">
        {BOXES.map((b) => (
          <button
            key={b.id}
            type="button"
            className={`mail-tab ${box === b.id ? 'active' : ''}`}
            onClick={() => {
              setBox(b.id)
              setActive(null)
              setNotice('')
            }}
          >
            {b.label}
            {b.id === 'inbox' && unread > 0 && <span className="nav-badge">{unread}</span>}
          </button>
        ))}
      </div>

      {error && <p className="form-hint error-hint">{error}</p>}
      {notice && <p className="form-hint">{notice}</p>}

      {box === 'compose' ? (
        <section className="panel mail-compose">
          <h3>写一封站内信</h3>
          <p className="panel-note">收件人填用户名；多人用逗号分隔，一次最多 20 人。</p>
          <label className="mail-field">
            <span>收件人</span>
            <input
              value={to}
              onChange={(e) => setTo(e.target.value)}
              placeholder="例如：蜃景，或 蜃景,alice"
              maxLength={300}
              autoComplete="off"
              autoCorrect="off"
              autoCapitalize="off"
              spellCheck={false}
              enterKeyHint="next"
            />
          </label>
          <label className="mail-field">
            <span>主题</span>
            <input
              value={subject}
              onChange={(e) => setSubject(e.target.value)}
              placeholder="这封信是关于什么的？"
              maxLength={80}
              enterKeyHint="next"
            />
          </label>
          <label className="mail-field">
            <span>正文</span>
            <textarea
              value={body}
              onChange={(e) => setBody(e.target.value)}
              placeholder="写下你想说的话…"
              rows={8}
              maxLength={3000}
              enterKeyHint="enter"
            />
          </label>
          <div className="panel-actions">
            <button type="button" className="btn primary small" onClick={send} disabled={sending}>
              {sending ? '发送中…' : '发送'}
            </button>
            <span className="panel-note">共 {body.length}/3000 字</span>
          </div>
        </section>
      ) : (
        <div className="mail-layout">
          <section className="panel mail-list">
            <div className="mail-list-head">
              <h3>{box === 'inbox' ? '收到的信' : '寄出的信'}</h3>
              <span className="panel-note">{messages.length} 封</span>
            </div>
            {loading ? (
              <div className="empty-mini">正在加载…</div>
            ) : messages.length === 0 ? (
              <div className="empty-state">
                <p>{box === 'inbox' ? '还没有收到信。' : '还没有寄出过信。'}</p>
                <div className="empty-actions">
                  <button type="button" className="btn primary small" onClick={() => setBox('compose')}>
                    写一封信
                  </button>
                  <Link to="/contact" className="btn ghost small">
                    联系站长
                  </Link>
                </div>
              </div>
            ) : (
              messages.map((m) => (
                <button
                  key={m.id}
                  type="button"
                  className={`mail-row ${active?.id === m.id ? 'active' : ''} ${m.unread ? 'unread' : ''}`}
                  onClick={() => openMessage(m)}
                >
                  <span className="mail-row-main">
                    <strong>{m.subject}</strong>
                    <span className="mail-row-sub">
                      {m.kind === 'contact' && <span className="tag">联系站长</span>}
                      {box === 'inbox' ? `来自 ${m.from}` : `发给 ${m.to}`}
                    </span>
                  </span>
                  <span className="mail-row-time">{formatTime(m.created_at)}</span>
                  {m.unread && <span className="mail-unread-dot" />}
                </button>
              ))
            )}
          </section>

          <section className="panel mail-detail">
            {active ? (
              <>
                <div className="mail-detail-head">
                  <div>
                    <span className="eyebrow">{active.kind === 'contact' ? '访客留言' : active.direction === 'in' ? '收到的信' : '寄出的信'}</span>
                    <h2>{active.subject}</h2>
                    <p className="panel-note">
                      {active.direction === 'in' ? `来自 ${active.from}` : `发给 ${active.to}`}
                      {' · '}
                      {formatTime(active.created_at)}
                      {active.sender_email ? ` · ${active.sender_email}` : ''}
                    </p>
                  </div>
                  <div className="mail-detail-actions">
                    {active.direction === 'in' && active.sender_username && (
                      <button type="button" className="btn ghost small" onClick={() => reply(active)}>
                        回复
                      </button>
                    )}
                    <button
                      type="button"
                      className="btn ghost small danger"
                      onClick={() => setPendingDelete(active)}
                    >
                      删除
                    </button>
                  </div>
                </div>
                <p className="mail-body">{active.body}</p>
              </>
            ) : (
              <div className="empty-state">选择左边的一封信查看内容。</div>
            )}
          </section>
        </div>
      )}

      <ConfirmDialog
        open={!!pendingDelete}
        title="删除信件"
        message={pendingDelete ? `确定删除「${pendingDelete.subject}」这封信吗？删除后无法恢复。` : ''}
        confirmText="删除"
        danger
        onConfirm={confirmRemove}
        onCancel={() => setPendingDelete(null)}
      />
    </div>
  )
}
