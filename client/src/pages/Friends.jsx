import { useCallback, useEffect, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { useAuth } from '../auth/AuthContext.jsx'
import { useLive } from '../live/LiveContext.jsx'
import { api } from '../api.js'
import { formatTime } from '../utils/time.js'
import { notifyNewBadges } from '../utils/badges.js'
import { notifyEconomy } from '../utils/economy.js'
import FriendChat from '../components/FriendChat.jsx'
import ConfirmDialog from '../components/ConfirmDialog.jsx'

function Avatar({ name, size = 'normal' }) {
  return <span className={`avatar ${size}`}>{name.slice(0, 1).toUpperCase()}</span>
}

export default function Friends() {
  const { user } = useAuth()
  const navigate = useNavigate()
  const { online, notification } = useLive()

  const [data, setData] = useState({ friends: [], incoming: [], outgoing: [] })
  const [loading, setLoading] = useState(true)
  const [q, setQ] = useState('')
  const [results, setResults] = useState(null)
  const [searched, setSearched] = useState(false)
  const [msg, setMsg] = useState('')
  const [busy, setBusy] = useState(false)
  const [chatFriend, setChatFriend] = useState(null)
  const [unfriendTarget, setUnfriendTarget] = useState(null)

  const load = useCallback(() => {
    if (!user) {
      setLoading(false)
      return
    }
    setLoading(true)
    api('/api/friends')
      .then((d) => setData(d))
      .catch((err) => setMsg(err.message))
      .finally(() => setLoading(false))
  }, [user])

  useEffect(load, [load])

  useEffect(() => {
    if (!notification) return
    load()
    if (searched && q.trim()) {
      api(`/api/friends/search?q=${encodeURIComponent(q.trim())}`)
        .then((d) => setResults(d.users))
        .catch(() => {})
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [notification])

  const doSearch = async (e) => {
    e?.preventDefault()
    const text = q.trim()
    if (!text) {
      setResults(null)
      setSearched(false)
      return
    }
    setBusy(true)
    setMsg('')
    try {
      const d = await api(`/api/friends/search?q=${encodeURIComponent(text)}`)
      setResults(d.users)
      setSearched(true)
    } catch (err) {
      setMsg(err.message)
    } finally {
      setBusy(false)
    }
  }

  const refreshAll = async () => {
    window.dispatchEvent(new Event('friends-changed'))
    load()
    if (searched && q.trim()) {
      try {
        const d = await api(`/api/friends/search?q=${encodeURIComponent(q.trim())}`)
        setResults(d.users)
      } catch {
        /* 搜索刷新失败不覆盖列表 */
      }
    }
  }

  const sendRequest = async (username) => {
    setBusy(true)
    setMsg('')
    try {
      const d = await api('/api/friends/requests', {
        method: 'POST',
        body: { username },
      })
      notifyEconomy(d.rewards)
      setMsg(d.autoAccepted ? `你和 ${username} 互相申请过，已直接成为好友。` : `已向 ${username} 发送好友申请。`)
      await refreshAll()
    } catch (err) {
      setMsg(err.message)
    } finally {
      setBusy(false)
    }
  }

  const accept = async (id) => {
    setBusy(true)
    try {
      const d = await api(`/api/friends/requests/${id}/accept`, { method: 'POST' })
      notifyNewBadges(d.newBadges)
      notifyEconomy(d.rewards)
      setMsg('已同意好友申请。')
      await refreshAll()
    } catch (err) {
      setMsg(err.message)
    } finally {
      setBusy(false)
    }
  }

  const decline = async (id) => {
    setBusy(true)
    try {
      await api(`/api/friends/requests/${id}/decline`, { method: 'POST' })
      await refreshAll()
    } catch (err) {
      setMsg(err.message)
    } finally {
      setBusy(false)
    }
  }

  const withdraw = async (id) => {
    setBusy(true)
    try {
      await api(`/api/friends/requests/${id}`, { method: 'DELETE' })
      setMsg('已撤回申请。')
      await refreshAll()
    } catch (err) {
      setMsg(err.message)
    } finally {
      setBusy(false)
    }
  }

  const confirmUnfriend = async () => {
    const friend = unfriendTarget
    if (!friend) return
    setBusy(true)
    setMsg('')
    try {
      await api(`/api/friends/${friend.user_id}`, { method: 'DELETE' })
      setMsg(`已解除与 ${friend.username} 的好友关系。`)
      setUnfriendTarget(null)
      await refreshAll()
    } catch (err) {
      setMsg(err.message)
      setUnfriendTarget(null)
    } finally {
      setBusy(false)
    }
  }

  const onlineOthers = online.filter((u) => u.id !== user?.id)
  const isOnline = (id) => online.some((u) => u.id === id)
  const onlineStatus = (id) => {
    if (data.friends.some((f) => f.user_id === id)) return 'friend'
    if (data.outgoing.some((r) => r.user_id === id)) return 'outgoing'
    if (data.incoming.some((r) => r.user_id === id)) return 'incoming'
    return 'none'
  }

  if (!user) {
    return (
      <div className="page">
        <section className="page-head">
          <div>
            <span className="eyebrow">好友</span>
            <h1>登录后添加好友</h1>
            <p>加好友后，可以在社区里只看好友的帖子，互相交流实验心得。</p>
          </div>
          <div className="page-head-actions">
            <button type="button" className="btn primary" onClick={() => navigate('/login')}>
              去登录
            </button>
          </div>
        </section>
        <div className="empty-state">
          还没有登录。<Link to="/login">登录</Link> 或 <Link to="/register">注册</Link> 后就能添加好友。
        </div>
      </div>
    )
  }

  return (
    <div className="page friends-page">
      <section className="page-head">
        <div>
          <span className="eyebrow">好友</span>
          <h1>一起做实验的人</h1>
          <p>搜索用户名发送申请，对方同意后就能在「好友动态」里看到彼此的帖子。</p>
        </div>
        <div className="page-head-actions">
          <Link to="/community" className="btn ghost">
            去社区
          </Link>
        </div>
      </section>

      {msg && <p className="form-hint friends-msg">{msg}</p>}

      <section className="panel friend-list-panel">
        <h3>
          我的好友
          <span className="count-badge soft">{data.friends.length}</span>
        </h3>
        {loading ? (
          <p className="empty-mini">加载中…</p>
        ) : data.friends.length === 0 ? (
          <div className="empty-state">
            <p>还没有好友。在下面搜索用户名，发个申请试试。</p>
            <div className="empty-actions">
              <Link to="/community" className="btn primary small">
                去社区认识同学
              </Link>
              <Link to="/contact" className="btn ghost small">
                邀请同学来站里
              </Link>
            </div>
          </div>
        ) : (
          <div className="friend-grid">
            {data.friends.map((f) => (
              <div key={f.relation_id} className="friend-card">
                <Link
                  to={`/u/${encodeURIComponent(f.username)}`}
                  className="avatar-wrap"
                  title="查看主页"
                >
                  <Avatar name={f.username} size="large" />
                  {isOnline(f.user_id) && <span className="online-dot" />}
                </Link>
                <div className="friend-info">
                  <Link to={`/u/${encodeURIComponent(f.username)}`}>
                    <strong>{f.username}</strong>
                  </Link>
                  <span>
                    {isOnline(f.user_id) ? '在线 · ' : ''}成为好友于 {formatTime(f.created_at)}
                  </span>
                </div>
                <div className="friend-actions">
                  <button
                    type="button"
                    className="btn primary small"
                    onClick={() => setChatFriend({ user_id: f.user_id, username: f.username })}
                  >
                    聊天
                  </button>
                  <Link to={`/u/${encodeURIComponent(f.username)}`} className="btn ghost small">
                    主页
                  </Link>
                  <Link to={`/community?author=${encodeURIComponent(f.username)}`} className="btn ghost small">
                    看帖子
                  </Link>
                  <button
                    type="button"
                    className="btn ghost small danger"
                    onClick={() => setUnfriendTarget(f)}
                    disabled={busy}
                  >
                    解除
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </section>

      <section className="panel online-panel">
        <h3>
          现在在线
          <span className="count-badge online">{onlineOthers.length}</span>
        </h3>
        <p className="panel-note">打开网站的同学会实时出现在这里，可以直接加好友，不用先搜用户名。</p>
        {onlineOthers.length === 0 ? (
          <p className="empty-mini">现在只有你在线。把网址发给同学，他们打开后就会出现在这里。</p>
        ) : (
          <div className="online-list">
            {onlineOthers.map((u) => {
              const status = onlineStatus(u.id)
              return (
                <div key={u.id} className="person-row online-row">
                  <Link
                    to={`/u/${encodeURIComponent(u.username)}`}
                    className="avatar-wrap"
                    title="查看主页"
                  >
                    <Avatar name={u.username} />
                    <span className="online-dot" />
                  </Link>
                  <Link to={`/u/${encodeURIComponent(u.username)}`} className="person-name">
                    {u.username}
                  </Link>
                  {status === 'friend' && <span className="relation-tag">在线好友</span>}
                  {status === 'friend' && (
                    <button
                      type="button"
                      className="btn primary small"
                      onClick={() => setChatFriend({ user_id: u.id, username: u.username })}
                    >
                      聊天
                    </button>
                  )}
                  {status === 'outgoing' && <span className="relation-tag">申请已发送</span>}
                  {status !== 'friend' && status !== 'outgoing' && (
                    <button
                      type="button"
                      className="btn primary small"
                      onClick={() => sendRequest(u.username)}
                      disabled={busy}
                    >
                      {status === 'incoming' ? '接受申请' : '加好友'}
                    </button>
                  )}
                </div>
              )
            })}
          </div>
        )}
      </section>

      <section className="panel friend-search">
        <h3>添加好友</h3>
        <form className="search-form" onSubmit={doSearch}>
          <input
            value={q}
            onChange={(e) => setQ(e.target.value)}
            placeholder="输入对方的用户名，例如：蜃景"
            maxLength={30}
          />
          <button type="submit" className="btn primary small" disabled={busy}>
            搜索
          </button>
        </form>

        {searched && results && (
          <div className="search-results">
            {results.length === 0 ? (
              <p className="empty-mini">没有找到匹配的用户，试试输入用户名的一部分，不用写全名。</p>
            ) : (
              results.map((u) => (
                <div key={u.id} className="person-row">
                  <Link to={`/u/${encodeURIComponent(u.username)}`} title="查看主页">
                    <Avatar name={u.username} />
                  </Link>
                  <Link to={`/u/${encodeURIComponent(u.username)}`} className="person-name">
                    {u.username}
                  </Link>
                  {u.status === 'friend' && <span className="relation-tag">已是好友</span>}
                  {u.status === 'outgoing' && <span className="relation-tag">申请已发送</span>}
                  {u.status === 'incoming' && (
                    <span className="relation-tag pending">对方已申请，直接同意即可</span>
                  )}
                  {u.status === 'none' && (
                    <button
                      type="button"
                      className="btn primary small"
                      onClick={() => sendRequest(u.username)}
                      disabled={busy}
                    >
                      加好友
                    </button>
                  )}
                  {u.status === 'incoming' && (
                    <button
                      type="button"
                      className="btn primary small"
                      onClick={() => sendRequest(u.username)}
                      disabled={busy}
                    >
                      互加好友
                    </button>
                  )}
                </div>
              ))
            )}
          </div>
        )}
      </section>

      <div className="friends-grid">
        <section className="panel">
          <h3>
            收到的申请
            {data.incoming.length > 0 && <span className="count-badge">{data.incoming.length}</span>}
          </h3>
          {loading ? (
            <p className="empty-mini">加载中…</p>
          ) : data.incoming.length === 0 ? (
            <p className="empty-mini">暂时没有新的好友申请。</p>
          ) : (
            <div className="request-list">
              {data.incoming.map((r) => (
                <div key={r.id} className="request-row">
                  <Link to={`/u/${encodeURIComponent(r.username)}`} title="查看主页">
                    <Avatar name={r.username} />
                  </Link>
                  <div className="request-info">
                    <Link to={`/u/${encodeURIComponent(r.username)}`}>
                      <strong>{r.username}</strong>
                    </Link>
                    <span>{formatTime(r.created_at)}</span>
                  </div>
                  <div className="request-actions">
                    <button
                      type="button"
                      className="btn primary small"
                      onClick={() => accept(r.id)}
                      disabled={busy}
                    >
                      同意
                    </button>
                    <button
                      type="button"
                      className="btn ghost small"
                      onClick={() => decline(r.id)}
                      disabled={busy}
                    >
                      拒绝
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </section>

        <section className="panel">
          <h3>我发出的申请</h3>
          {loading ? (
            <p className="empty-mini">加载中…</p>
          ) : data.outgoing.length === 0 ? (
            <p className="empty-mini">没有等待确认的申请。</p>
          ) : (
            <div className="request-list">
              {data.outgoing.map((r) => (
                <div key={r.id} className="request-row">
                  <Link to={`/u/${encodeURIComponent(r.username)}`} title="查看主页">
                    <Avatar name={r.username} />
                  </Link>
                  <div className="request-info">
                    <Link to={`/u/${encodeURIComponent(r.username)}`}>
                      <strong>{r.username}</strong>
                    </Link>
                    <span>等待对方确认 · {formatTime(r.created_at)}</span>
                  </div>
                  <button
                    type="button"
                    className="btn ghost small"
                    onClick={() => withdraw(r.id)}
                    disabled={busy}
                  >
                    撤回
                  </button>
                </div>
              ))}
            </div>
          )}
        </section>
      </div>

      <p className="demo-footnote">
        好友只能看到你公开发布的帖子；学习记录和实验配置不会自动共享。
      </p>

      {chatFriend && (
        <FriendChat
          friend={chatFriend}
          online={online}
          onClose={() => setChatFriend(null)}
        />
      )}

      <ConfirmDialog
        open={!!unfriendTarget}
        title="解除好友关系"
        message={unfriendTarget ? `确定解除与 ${unfriendTarget.username} 的好友关系吗？` : ''}
        confirmText="解除"
        danger
        busy={busy}
        onConfirm={confirmUnfriend}
        onCancel={() => {
          if (!busy) setUnfriendTarget(null)
        }}
      />
    </div>
  )
}
