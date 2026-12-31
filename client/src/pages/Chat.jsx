import { useCallback, useEffect, useRef, useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import { api } from '../api.js'
import { useAuth } from '../auth/AuthContext.jsx'
import { useLive } from '../live/LiveContext.jsx'
import { formatTime } from '../utils/time.js'
import Icon from '../components/ui/Icon.jsx'
import { isImeComposing } from '../utils/compat.js'

export default function Chat() {
  const { username } = useParams()
  const friendName = String(username || '')
  const { user, loading: authLoading } = useAuth()
  const { online, chatEvent } = useLive()
  const [friend, setFriend] = useState(null)
  const [messages, setMessages] = useState([])
  const [text, setText] = useState('')
  const [loading, setLoading] = useState(true)
  const [sending, setSending] = useState(false)
  const [error, setError] = useState('')
  const [sendError, setSendError] = useState('')
  const listRef = useRef(null)
  const composingRef = useRef(false)

  useEffect(() => {
    if (!user?.id || !friendName) {
      setLoading(false)
      return undefined
    }
    let alive = true
    setLoading(true)
    setError('')
    setSendError('')
    setText('')
    setMessages([])
    setFriend(null)
    api(`/api/chat/${encodeURIComponent(friendName)}`)
      .then((data) => {
        if (!alive) return
        setFriend(data.friend || { username: friendName })
        setMessages(data.messages || [])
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
  }, [user?.id, friendName])

  useEffect(() => {
    if (!chatEvent || chatEvent.from !== friendName) return
    setMessages((prev) => {
      if (prev.some((m) => m.id === chatEvent.id)) return prev
      return [
        ...prev,
        {
          id: chatEvent.id,
          // Worker 端推送的 chat 事件没有 fromId，此时发送者一定是当前好友。
          sender_id: chatEvent.fromId ?? friend?.id ?? null,
          recipient_id: user?.id,
          body: chatEvent.body,
          created_at: chatEvent.createdAt,
        },
      ]
    })
    api(`/api/chat/${encodeURIComponent(friendName)}`)
      .catch(() => {})
      .finally(() => {
        window.dispatchEvent(new Event('chat-changed'))
      })
  }, [chatEvent, friendName, user?.id, friend?.id])

  useEffect(() => {
    const el = listRef.current
    if (el) el.scrollTop = el.scrollHeight
  }, [messages, loading])

  // 软键盘弹出/收起会改变可视高度，保持最新消息始终在输入栏上方可见。
  useEffect(() => {
    const vv = window.visualViewport
    if (!vv) return undefined
    const keepBottom = () => {
      const el = listRef.current
      if (el) el.scrollTop = el.scrollHeight
    }
    vv.addEventListener('resize', keepBottom)
    return () => vv.removeEventListener('resize', keepBottom)
  }, [])

  const send = useCallback(
    async (event) => {
      event.preventDefault()
      // 中文输入法选词回车不应发送未完成的消息。
      if (composingRef.current) return
      const body = text.trim()
      if (!body || sending) return
      setSending(true)
      setSendError('')
      try {
        const data = await api(`/api/chat/${encodeURIComponent(friendName)}`, {
          method: 'POST',
          body: { body },
        })
        setMessages((prev) =>
          prev.some((message) => message.id === data.message.id) ? prev : [...prev, data.message],
        )
        setText('')
        window.dispatchEvent(new Event('chat-changed'))
      } catch (err) {
        setSendError(err.message)
      } finally {
        setSending(false)
      }
    },
    [text, sending, friendName],
  )

  const isOnline = online.some((u) => u.username === friendName || (friend && u.id === friend.id))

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
        <div className="panel">
          <strong>登录后才能查看私聊</strong>
          <p>请先登录账号，再从好友列表点击「私聊」进入。</p>
          <div className="panel-actions">
            <Link to="/login" className="btn primary small">
              去登录
            </Link>
            <Link to="/friends" className="btn ghost small">
              返回好友
            </Link>
          </div>
        </div>
      </div>
    )
  }

  if (error) {
    return (
      <div className="page">
        <div className="panel">
          <strong>无法打开与 {friendName} 的私聊</strong>
          <p>{error}。只有互为好友的账号才能私聊。</p>
          <div className="panel-actions">
            <Link to="/friends" className="btn primary small">
              返回好友列表
            </Link>
            <Link to={`/u/${encodeURIComponent(friendName)}`} className="btn ghost small">
              查看主页
            </Link>
          </div>
        </div>
      </div>
    )
  }

  return (
    <div className="chat-page" aria-label={`与 ${friendName} 的私聊`}>
      <header className="chat-page-head">
        <Link to="/friends" className="btn ghost small chat-back">
          ← 返回好友
        </Link>
        <Link to={`/u/${encodeURIComponent(friendName)}`} className="chat-person">
          <span className={`avatar chat-avatar${isOnline ? ' is-online' : ''}`}>
            {friendName.slice(0, 1).toUpperCase()}
            {isOnline && <span className="online-dot" />}
          </span>
          <span className="chat-head-info">
            <strong>{friendName}</strong>
            <span>{isOnline ? '在线 · 消息实时送达' : '离线 · 上线后可以看到消息'}</span>
          </span>
        </Link>
        <span className="chat-page-tag">私聊</span>
      </header>

      <div className="chat-messages chat-page-messages" ref={listRef}>
        {loading ? (
          <p className="empty-mini">正在载入聊天记录…</p>
        ) : messages.length === 0 ? (
          <div className="chat-empty">
            <strong>还没有聊过天</strong>
            <p>打个招呼，约个时间一起做实验或联机练习。</p>
          </div>
        ) : (
          messages.map((m) => {
            const mine = m.sender_id === user.id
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
        {sendError && <p className="chat-error">{sendError}</p>}
      </div>

      <form className="chat-form chat-page-form" onSubmit={send}>
        <input
          value={text}
          onChange={(event) => setText(event.target.value)}
          onCompositionStart={() => {
            composingRef.current = true
          }}
          onCompositionEnd={() => {
            composingRef.current = false
          }}
          onKeyDown={(event) => {
            if (event.key !== 'Enter' || event.shiftKey) return
            // 输入法选词回车交给系统处理，不发送未完成内容。
            if (isImeComposing(event) || composingRef.current) return
            event.preventDefault()
            send(event)
          }}
          placeholder={`给 ${friendName} 发消息…`}
          maxLength={1000}
          autoFocus
          name="chat-message"
          autoComplete="off"
          autoCorrect="off"
          autoCapitalize="off"
          enterKeyHint="send"
          inputMode="text"
          aria-label="输入聊天消息"
        />
        <button type="submit" className="btn primary small" disabled={sending || !text.trim()}>
          <Icon name="send" size={15} />
          {sending ? '发送中…' : '发送'}
        </button>
      </form>
    </div>
  )
}
