import { useCallback, useEffect, useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import { useAuth } from '../auth/AuthContext.jsx'
import { api } from '../api.js'
import { formatTime, timeAgo } from '../utils/time.js'
import LevelMeter from '../components/LevelMeter.jsx'
import WalletChips from '../components/WalletChips.jsx'
import { notifyEconomy } from '../utils/economy.js'

function excerpt(text, n = 110) {
  const clean = String(text || '').replace(/\s+/g, ' ').trim()
  return clean.length > n ? `${clean.slice(0, n)}…` : clean
}

export default function Profile() {
  const { username } = useParams()
  const { user, updateUser } = useAuth()

  const [data, setData] = useState(null)
  const [posts, setPosts] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [msg, setMsg] = useState('')
  const [busy, setBusy] = useState(false)

  const [editing, setEditing] = useState(false)
  const [form, setForm] = useState({ bio: '' })
  const [redeemCode, setRedeemCode] = useState('')
  const [redeemMsg, setRedeemMsg] = useState('')
  const [roleBusy, setRoleBusy] = useState(false)

  const load = useCallback(() => {
    setLoading(true)
    setError('')
    Promise.all([
      api(`/api/users/${encodeURIComponent(username)}`),
      api(`/api/posts?author=${encodeURIComponent(username)}&limit=20`),
    ])
      .then(([profile, list]) => {
        setData(profile)
        setPosts(list.posts)
        setForm({ bio: profile.user.bio || '' })
      })
      .catch((err) => setError(err.message))
      .finally(() => setLoading(false))
  }, [username])

  useEffect(load, [load])

  const addFriend = async () => {
    setBusy(true)
    setMsg('')
    try {
      const d = await api('/api/friends/requests', {
        method: 'POST',
        body: { username: data.user.username },
      })
      notifyEconomy(d.rewards)
      setMsg(d.autoAccepted ? '你们互相申请过，已直接成为好友。' : '好友申请已发送，等待对方确认。')
      await load()
    } catch (err) {
      setMsg(err.message)
    } finally {
      setBusy(false)
    }
  }

  const saveProfile = async (e) => {
    e.preventDefault()
    setBusy(true)
    setMsg('')
    try {
      const d = await api('/api/auth/profile', {
        method: 'PATCH',
        body: { bio: form.bio.trim() },
      })
      updateUser(d.user)
      setEditing(false)
      setMsg('资料已更新。')
      await load()
    } catch (err) {
      setMsg(err.message)
    } finally {
      setBusy(false)
    }
  }

  const toggleViceAdmin = async () => {
    if (!data?.user) return
    const target = data.user
    setRoleBusy(true)
    setMsg('')
    try {
      const enabled = !target.is_vice_admin
      await api(`/api/admin/users/${target.id}/vice-admin`, {
        method: 'PATCH',
        body: { enabled },
      })
      setMsg(enabled ? `已任命 ${target.username} 为副站长。` : `已取消 ${target.username} 的副站长权限。`)
      await load()
    } catch (err) {
      setMsg(err.message)
    } finally {
      setRoleBusy(false)
    }
  }

  const submitRedeem = (e) => {
    e.preventDefault()
    setRedeemMsg('兑换码功能正在准备中，先预留入口，暂时还不能使用。')
  }

  if (loading && !data) {
    return (
      <div className="page">
        <div className="empty-state">正在加载主页…</div>
      </div>
    )
  }

  if (error && !data) {
    return (
      <div className="page">
        <div className="empty-state">
          {error}
          <div style={{ marginTop: 14 }}>
            <Link to="/community" className="btn ghost small">
              返回社区
            </Link>
          </div>
        </div>
      </div>
    )
  }

  const profile = data.user
  const stats = data.stats
  const relation = data.relation

  return (
    <div className="page profile-page">
      <section className="profile-hero">
        <div className="profile-avatar-wrap">
          <span className="avatar profile-avatar">{profile.username.slice(0, 1).toUpperCase()}</span>
          {profile.online && <span className="online-dot large" title="在线" />}
        </div>

        <div className="profile-main">
          <div className="profile-name-row">
            <h1>{profile.username}</h1>
            {profile.is_admin && <span className="role-tag">站长</span>}
            {!profile.is_admin && profile.is_vice_admin && <span className="role-tag vice">副站长</span>}
            {profile.online && <span className="online-tag">在线</span>}
            <span className="level-pill">
              Lv.{data.level.level} · {data.level.title}
            </span>
            {data.showcase && (
              <span className="profile-showcase" title="个人主页展示">
                {data.showcase.icon} {data.showcase.name}
              </span>
            )}
          </div>
          <p className="profile-bio">{profile.bio || '这个人还没有写简介。'}</p>
          <div className="profile-meta">
            <span>加入于 {formatTime(profile.created_at)}</span>
          </div>
        </div>

        <div className="profile-actions">
          {data.is_self ? (
            <>
              <Link to="/workshop" className="btn ghost small">
                我的实验
              </Link>
              <Link to="/shop" className="btn ghost small">
                商店
              </Link>
              <Link to="/inventory" className="btn ghost small">
                背包
              </Link>
              <button className="btn primary small" onClick={() => setEditing((v) => !v)}>
                {editing ? '收起编辑' : '编辑资料'}
              </button>
              {profile.is_admin && (
                <>
                  <Link to="/announcements" className="btn ghost small">
                    公告管理
                  </Link>
                  <Link to="/admin/users" className="btn ghost small">
                    通讯录
                  </Link>
                </>
              )}
              {!profile.is_admin && profile.is_vice_admin && (
                <Link to="/announcements" className="btn ghost small">
                  公告管理
                </Link>
              )}
            </>
          ) : !user ? (
            <Link to="/login" className="btn primary small">
              登录后私信或加好友
            </Link>
          ) : (
            <>
              <Link
                to={`/mail?to=${encodeURIComponent(profile.username)}&subject=${encodeURIComponent('打个招呼')}`}
                className="btn primary small"
              >
                私信
              </Link>
              {relation === 'friend' ? (
                <Link to="/friends" className="btn ghost small">
                  已是好友
                </Link>
              ) : relation === 'outgoing' ? (
                <button className="btn ghost small" disabled>
                  申请已发送
                </button>
              ) : relation === 'incoming' ? (
                <Link to="/friends" className="btn primary small">
                  去同意好友申请
                </Link>
              ) : (
                <button className="btn ghost small" onClick={addFriend} disabled={busy}>
                  加好友
                </button>
              )}
              {user.is_admin && !profile.is_admin && (
                <button className="btn ghost small" onClick={toggleViceAdmin} disabled={roleBusy}>
                  {roleBusy ? '处理中…' : profile.is_vice_admin ? '取消副站长' : '设为副站长'}
                </button>
              )}
            </>
          )}
        </div>
      </section>

      {msg && <p className="form-hint profile-msg">{msg}</p>}

      {editing && data.is_self && (
        <form className="panel profile-edit" onSubmit={saveProfile}>
          <h3>编辑资料</h3>
          <label>
            一句话简介
            <textarea
              value={form.bio}
              onChange={(e) => setForm({ ...form, bio: e.target.value })}
              placeholder="例如：喜欢光学，正在攒一套自己的实验台。"
              rows={3}
              maxLength={200}
            />
          </label>
          <div className="panel-actions">
            <button className="btn primary small" disabled={busy}>
              {busy ? '保存中…' : '保存'}
            </button>
            <button type="button" className="btn ghost small" onClick={() => setEditing(false)}>
              取消
            </button>
            <span className="form-hint">简介会展示在你的个人主页上，最多 200 个字。</span>
          </div>
        </form>
      )}

      {data.is_self && (
        <section className="panel profile-redeem">
          <div className="section-head">
            <h2>兑换码</h2>
            <p>活动奖励、礼包和补偿会通过兑换码发放。这里先预留入口，功能即将开放。</p>
          </div>
          <form className="redeem-form" onSubmit={submitRedeem}>
            <input
              value={redeemCode}
              onChange={(e) => setRedeemCode(e.target.value)}
              placeholder="输入兑换码"
              maxLength={32}
              aria-label="兑换码"
            />
            <button className="btn primary small" type="submit">
              兑换
            </button>
          </form>
          {redeemMsg && <p className="form-hint">{redeemMsg}</p>}
        </section>
      )}

      <section className="profile-growth">
        <div className="profile-level-card">
          <div className="section-head">
            <h2>{data.is_self ? '我的等级' : `${profile.username} 的等级`}</h2>
            <p>打开演示、完成练习、发帖、保存实验和加好友都会获得经验。</p>
          </div>
          <LevelMeter level={data.level} />
        </div>

        {data.is_self && data.economy && (
          <div className="profile-wallet-card">
            <div className="section-head">
              <h2>我的钱包</h2>
              <p>10 铜币 = 1 银币 · 10 银币 = 1 金币</p>
            </div>
            <WalletChips coins={data.economy.coins} showTotal />
            {data.economy.buffs?.length > 0 && (
              <div className="buff-row">
                {data.economy.buffs.map((buff) => (
                  <span key={buff.id} className="buff-chip" title={`剩余 ${Math.ceil(buff.remainingSeconds / 60)} 分钟`}>
                    {buff.itemIcon} {buff.label}
                  </span>
                ))}
              </div>
            )}
            <div className="profile-wallet-actions">
              <Link to="/shop" className="btn primary small">
                进入商店
              </Link>
              <Link to="/inventory" className="btn ghost small">
                我的背包（{data.inventoryCount} 种）
              </Link>
            </div>
          </div>
        )}
      </section>

      <section className="profile-stats">
        <div className="profile-stat">
          <strong>{stats.posts}</strong>
          <span>篇帖子</span>
        </div>
        <div className="profile-stat">
          <strong>{stats.likes}</strong>
          <span>收到赞</span>
        </div>
        <div className="profile-stat">
          <strong>{stats.comments}</strong>
          <span>条评论</span>
        </div>
        <div className="profile-stat">
          <strong>{stats.experiments}</strong>
          <span>个实验</span>
        </div>
        <div className="profile-stat">
          <strong>{stats.badges}</strong>
          <span>枚勋章</span>
        </div>
        <div className="profile-stat">
          <strong>{stats.practiceAttempts}</strong>
          <span>次练习</span>
        </div>
      </section>

      <section className="section profile-badges">
        <div className="section-head">
          <h2>{data.is_self ? '我的勋章' : `${profile.username} 的勋章`}</h2>
          <p>已点亮 {data.badges?.length || 0} 枚。勋章来自演示足迹、练习成绩、社区和工坊记录。</p>
        </div>

        {!data.badges?.length ? (
          <div className="empty-state">
            {data.is_self ? '还没有勋章。去打开一个演示或做一组练习，第一枚勋章就在那里。' : '这个用户还没有获得勋章。'}
          </div>
        ) : (
          <div className="badge-mini-row">
            {data.badges.map((badge) => (
              <span key={badge.id} className={`badge-mini tier-${badge.tier}`} title={badge.desc}>
                <span>{badge.icon}</span>
                <strong>{badge.name}</strong>
              </span>
            ))}
          </div>
        )}

        {data.is_self && (
          <div className="profile-badge-actions">
            <Link to="/badges" className="btn ghost small">
              查看全部勋章与进度
            </Link>
          </div>
        )}
      </section>

      <section className="section profile-posts">
        <div className="section-head">
          <h2>{data.is_self ? '我的帖子' : `${profile.username} 的帖子`}</h2>
          <p>共 {posts.length} 篇公开分享。</p>
        </div>

        {posts.length === 0 ? (
          <div className="empty-state">
            {data.is_self ? '还没有发过帖子。去社区写一篇，记录你的实验。' : '这个人还没有发过帖子。'}
          </div>
        ) : (
          <div className="post-list">
            {posts.map((post) => (
              <Link key={post.id} to={`/community/${post.id}`} className="post-card">
                <div className="post-card-main">
                  <div className="post-meta">
                    <span>{timeAgo(post.created_at)}</span>
                    {post.demo_id === 'free-optics' && <span className="tag">含光路配置</span>}
                  </div>
                  <h3>{post.title}</h3>
                  <p>{excerpt(post.content)}</p>
                </div>
                <div className="post-card-side">
                  <span className="like-count">♥ {post.like_count}</span>
                  <span className="comment-count">💬 {post.comment_count}</span>
                </div>
              </Link>
            ))}
          </div>
        )}
      </section>

      <p className="demo-footnote">
        主页只展示公开发布的帖子和统计数量；学习记录和保存的实验配置不会被别人看到。
      </p>
    </div>
  )
}
