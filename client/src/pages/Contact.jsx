import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { useAuth } from '../auth/AuthContext.jsx'
import { api } from '../api.js'

const PRESETS = [
  { subject: '我想反馈一个使用问题', body: '我在使用……时遇到了这样的问题：' },
  { subject: '我希望增加一个实验', body: '我希望增加一个关于……的实验，因为……' },
  { subject: '我想联系站长', body: '你好，我想和你聊聊……' },
]

export default function Contact() {
  const { user } = useAuth()
  const [name, setName] = useState('')
  const [email, setEmail] = useState('')
  const [subject, setSubject] = useState('')
  const [body, setBody] = useState('')
  const [sending, setSending] = useState(false)
  const [done, setDone] = useState(false)
  const [error, setError] = useState('')

  useEffect(() => {
    if (!user) return
    setName(user.username)
    setEmail(user.email || '')
  }, [user])

  const submit = async (e) => {
    e.preventDefault()
    setSending(true)
    setError('')
    try {
      await api('/api/contact', {
        method: 'POST',
        body: user ? { subject, body } : { name, email, subject, body },
      })
      setDone(true)
      setSubject('')
      setBody('')
    } catch (err) {
      setError(err.message)
    } finally {
      setSending(false)
    }
  }

  return (
    <div className="page contact-page">
      <section className="page-head">
        <div>
          <span className="eyebrow">联系模块</span>
          <h1>给站长留言</h1>
          <p>反馈问题、建议新实验，或者只是想说句话。留言会直接进入站长信箱，不需要打开邮箱客户端。</p>
        </div>
        <div className="page-head-actions">
          {user ? (
            <Link to="/mail" className="btn ghost small">
              我的信箱
            </Link>
          ) : (
            <Link to="/login" className="btn ghost small">
              登录后收回复
            </Link>
          )}
        </div>
      </section>

      <div className="contact-layout">
        <section className="panel contact-card">
          <h3>留言内容</h3>
          {done ? (
            <div className="contact-done">
              <span className="contact-done-icon">✓</span>
              <div>
                <strong>留言已经送到站长信箱。</strong>
                <p className="panel-note">
                  站长会尽快查看。{user ? '如果收到回复，会出现在你的站内信箱里。' : '如果你留了邮箱，站长也能通过邮箱联系你。'}
                </p>
                <div className="panel-actions">
                  <button
                    className="btn ghost small"
                    onClick={() => {
                      setDone(false)
                      setSubject('')
                      setBody('')
                    }}
                  >
                    再写一条
                  </button>
                  {user && (
                    <Link to="/mail" className="btn primary small">
                      去信箱看看
                    </Link>
                  )}
                </div>
              </div>
            </div>
          ) : (
            <form className="contact-form" onSubmit={submit}>
              {!user && (
                <div className="contact-row">
                  <label className="mail-field">
                    <span>称呼</span>
                    <input
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                      placeholder="怎么称呼你？"
                      maxLength={20}
                      enterKeyHint="next"
                      required
                    />
                  </label>
                  <label className="mail-field">
                    <span>联系邮箱</span>
                    <input
                      type="email"
                      inputMode="email"
                      autoComplete="off"
                      autoCorrect="off"
                      autoCapitalize="off"
                      spellCheck={false}
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      placeholder="方便站长回复你"
                      maxLength={120}
                      enterKeyHint="next"
                      required
                    />
                  </label>
                </div>
              )}
              {user && (
                <p className="contact-identity">
                  以 <strong>{user.username}</strong> 的身份发送
                  {user.email ? `（${user.email}）` : ''}
                </p>
              )}
              <label className="mail-field">
                <span>主题</span>
                <input
                  value={subject}
                  onChange={(e) => setSubject(e.target.value)}
                  placeholder="一句话说明来意"
                  maxLength={80}
                  enterKeyHint="next"
                  required
                />
              </label>
              <label className="mail-field">
                <span>留言</span>
                <textarea
                  value={body}
                  onChange={(e) => setBody(e.target.value)}
                  placeholder="写下你想说的话…"
                  rows={8}
                  maxLength={3000}
                  enterKeyHint="enter"
                  required
                />
              </label>
              {error && <p className="form-hint error-hint">{error}</p>}
              <div className="panel-actions">
                <button className="btn primary" type="submit" disabled={sending}>
                  {sending ? '发送中…' : '发送留言'}
                </button>
                <span className="panel-note">共 {body.length}/3000 字</span>
              </div>
            </form>
          )}
        </section>

        <aside className="panel contact-side">
          <h3>可以聊什么</h3>
          <ul className="contact-tips">
            <li>页面打不开、按钮没反应、动画卡住</li>
            <li>想要的新实验、新的器材或新的学科内容</li>
            <li>社区、好友、信箱使用中的问题</li>
            <li>合作、建议，或者单纯想打个招呼</li>
          </ul>
          <div className="contact-presets">
            {PRESETS.map((p) => (
              <button
                key={p.subject}
                type="button"
                className="contact-preset"
                onClick={() => {
                  setDone(false)
                  setSubject(p.subject)
                  setBody(p.body)
                }}
              >
                {p.subject}
              </button>
            ))}
          </div>
          <p className="panel-note">
            留言只有站长能看到。不要在留言里填写密码、身份证号等敏感信息。
          </p>
        </aside>
      </div>
    </div>
  )
}
