import { useEffect, useRef, useState } from 'react'
import { api } from '../api.js'
import { useLive } from '../live/LiveContext.jsx'
import { formatTime } from '../utils/time.js'

export default function FriendChat({ friend, online, onClose }) {
  const { chatEvent } = useLive()
  const [messages, setMessages] = useState([])
  const [text, setText] = useState('')
  const [loading, setLoading] = useState(true)
  const [sending, setSending] = useState(false)
  const [error, setError] = useState('')
  const listRef = useRef(null)
  const isOnline = online.some((u) => u.id === friend.user_id)

  useEffect(() => {
    let alive = true
    setLoading(true)
    setError('')
    setMessages([])
    api(`/api/chat/${encodeURIComponent(friend.username)}`)
      .then((d) => {
        if (!alive) return
        setMessages(d.messages || [])
        window.dispatchEvent(new Event('chat-changed'))
      })
      .catch((err) => {
        if (alive) setError(err.message)
      })
      .finally(() => {
        if (alive) setLoading(false)
      })
    return () => {
      alive = false
    }
  }, [friend.username])

  useEffect(() => {
    if (!chatEvent || chatEvent.from !== friend.username) return
    setMessages((prev) => {
      if (prev.some((m) => m.id === chatEvent.id)) return prev
      return [
        ...prev,
        {
          id: chatEvent.id,
          sender_id: chatEvent.fromId,
          recipient_id: friend.user_id,
          body: chatEvent.body,
          created_at: chatEvent.createdAt,
        },
      ]
    })
    api(`/api/chat/${encodeURIComponent(friend.username)}`).catch(() => {})
    window.dispatchEvent(new Event('chat-changed'))
  }, [chatEvent, friend.username, friend.user_id])

  useEffect(() => {
    const el = listRef.current
    if (el) el.scrollTop = el.scrollHeight
  }, [messages, loading])

  async function send(e) {
    e.preventDefault()
    const body = text.trim()
    if (!body || sending) return
    setSending(true)
    setError('')
    try {
      const d = await api(`/api/chat/${encodeURIComponent(friend.username)}`, {
        method: 'POST',
        body: { body },
      })
      setMessages((prev) => [...prev, d.message])
      setText('')
    } catch (err) {
      setError(err.message)
    } finally {
      setSending(false)
    }
  }

  return (
    <aside className="chat-drawer" aria-label={`与 ${friend.username} 聊天`}>
      <header className="chat-head">
        <span className={`avatar chat-avatar${isOnline ? ' is-online' : ''}`}>
          {friend.username.slice(0, 1).toUpperCase()}
          {isOnline && <span className="online-dot" />}
        </span>
        <div className="chat-head-info">
          <strong>{friend.username}</strong>
          <span>{isOnline ? '在线 · 消息实时送达' : '离线 · 上线后可以看到消息'}</span>
        </div>
        <button type="button" className="chat-close" onClick={onClose} aria-label="关闭聊天">
          ×
        </button>
      </header>

      <div className="chat-messages" ref={listRef}>
        {loading ? (
          <p className="empty-mini">正在载入聊天记录…</p>
        ) : messages.length === 0 ? (
          <div className="chat-empty">
            <strong>还没有聊过天</strong>
            <p>打个招呼，约个时间一起做实验或联机练习。</p>
          </div>
        ) : (
          messages.map((m) => {
            const mine = m.sender_id !== friend.user_id
            return (
              <div key={m.id} className={`chat-bubble-row${mine ? ' mine' : ''}`}>
                <div className="chat-bubble">
                  <p>{m.body}</p>
                  <span>{formatTime(m.created_at)}</span>
                </div>
              </div>
            )
          })
        )}
        {error && <p className="chat-error">{error}</p>}
      </div>

      <form className="chat-form" onSubmit={send}>
        <input
          value={text}
          onChange={(e) => setText(e.target.value)}
          placeholder={`给 ${friend.username} 发消息…`}
          maxLength={1000}
        />
        <button className="btn primary small" disabled={sending || !text.trim()}>
          {sending ? '发送中' : '发送'}
        </button>
      </form>
    </aside>
  )
}
