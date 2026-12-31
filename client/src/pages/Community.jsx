import { useCallback, useEffect, useState } from 'react'
import { Link, useNavigate, useSearchParams } from 'react-router-dom'
import { useAuth } from '../auth/AuthContext.jsx'
import { useLive } from '../live/LiveContext.jsx'
import { api } from '../api.js'
import { timeAgo } from '../utils/time.js'
import { notifyNewBadges } from '../utils/badges.js'
import { notifyEconomy } from '../utils/economy.js'

function excerpt(text, n = 120) {
  const clean = text.replace(/\s+/g, ' ').trim()
  return clean.length > n ? `${clean.slice(0, n)}…` : clean
}

export default function Community() {
  const { user } = useAuth()
  const { postEvent } = useLive()
  const navigate = useNavigate()
  const [searchParams, setSearchParams] = useSearchParams()
  const author = searchParams.get('author') || ''

  const [posts, setPosts] = useState([])
  const [loading, setLoading] = useState(true)
  const [scope, setScope] = useState('all')
  const [composerOpen, setComposerOpen] = useState(false)
  const [form, setForm] = useState({ title: '', content: '' })
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)

  const load = useCallback(() => {
    setLoading(true)
    const params = new URLSearchParams({ limit: '50' })
    if (author) params.set('author', author)
    else if (scope === 'friends') params.set('scope', 'friends')
    api(`/api/posts?${params.toString()}`)
      .then((d) => setPosts(d.posts))
      .catch((err) => setError(err.message))
      .finally(() => setLoading(false))
  }, [author, scope])

  useEffect(load, [load])

  const changeScope = (next) => {
    setScope(next)
    if (author) setSearchParams({})
  }

  const [liveNotice, setLiveNotice] = useState(null)
  useEffect(() => {
    if (postEvent) setLiveNotice(postEvent)
  }, [postEvent])

  const toggleLike = async (e, post) => {
    e.preventDefault()
    e.stopPropagation()
    if (!user) {
      navigate('/login')
      return
    }
    try {
      const d = await api(`/api/posts/${post.id}/like`, { method: 'POST' })
      setPosts((list) =>
        list.map((p) => (p.id === post.id ? { ...p, liked: d.liked, like_count: d.likeCount } : p)),
      )
    } catch (err) {
      setError(err.message)
    }
  }

  const publish = async (e) => {
    e.preventDefault()
    setError('')
    setBusy(true)
    try {
      const d = await api('/api/posts', {
        method: 'POST',
        body: { title: form.title.trim(), content: form.content.trim() },
      })
      notifyNewBadges(d.newBadges)
      notifyEconomy(d.rewards)
      navigate(`/community/${d.id}`)
    } catch (err) {
      setError(err.message)
    } finally {
      setBusy(false)
    }
  }

  return (
    <div className="page community-page">
      <section className="page-head community-head">
        <div>
          <span className="eyebrow">社区</span>
          <h1>把实验心得留在桌上</h1>
          <p>分享你的发现、提问卡住的地方，或者直接贴一套能复现的光路配置。</p>
        </div>
        <div className="page-head-actions">
          {user ? (
            <button className="btn primary" onClick={() => setComposerOpen((v) => !v)}>
              {composerOpen ? '收起' : '写一篇'}
            </button>
          ) : (
            <>
              <Link to="/login" className="btn ghost">
                登录
              </Link>
              <Link to="/register" className="btn primary">
                注册后发帖
              </Link>
            </>
          )}
        </div>
      </section>

      {user && composerOpen && (
        <form className="panel composer" onSubmit={publish}>
          <h3>新帖子</h3>
          <input
            value={form.title}
            onChange={(e) => setForm({ ...form, title: e.target.value })}
            placeholder="标题，例如：用两片凸透镜做望远镜"
            maxLength={60}
            enterKeyHint="next"
            required
          />
          <textarea
            value={form.content}
            onChange={(e) => setForm({ ...form, content: e.target.value })}
            placeholder="写下你的实验过程、数据和结论…"
            rows={6}
            maxLength={5000}
            enterKeyHint="enter"
            required
          />
          <div className="panel-actions">
            <button className="btn primary small" disabled={busy}>
              {busy ? '发布中…' : '发布'}
            </button>
            <span className="form-hint">想带上光路配置？去工坊点「分享到社区」。</span>
          </div>
          {error && <p className="form-error">{error}</p>}
        </form>
      )}

      <div className="post-toolbar">
        <div className="post-toolbar-left">
          {user && !author && (
            <div className="segmented small">
              <button className={scope === 'all' ? 'active' : ''} onClick={() => changeScope('all')}>
                全部
              </button>
              <button
                className={scope === 'friends' ? 'active' : ''}
                onClick={() => changeScope('friends')}
              >
                好友动态
              </button>
            </div>
          )}
          {author && (
            <span className="filter-chip">
              只看 {author} 的帖子
              <button onClick={() => setSearchParams({})} title="清除筛选">
                ×
              </button>
            </span>
          )}
          <span>共 {posts.length} 篇</span>
        </div>
        <button className="btn ghost small" onClick={load}>
          刷新
        </button>
      </div>

      {liveNotice && (
        <div className="live-notice">
          <span className="live-notice-dot" />
          <span>
            <strong>{liveNotice.username}</strong> 刚发布了《{liveNotice.title}》
          </span>
          <button
            className="btn primary small"
            onClick={() => {
              setLiveNotice(null)
              load()
            }}
          >
            查看新帖
          </button>
          <button className="btn ghost small" onClick={() => setLiveNotice(null)}>
            收起
          </button>
        </div>
      )}

      {loading ? (
        <div className="empty-state">正在加载帖子…</div>
      ) : posts.length === 0 ? (
        <div className="empty-state">
          <p>
            {author
              ? `${author} 还没有发过帖子。`
              : scope === 'friends'
                ? '好友还没有发帖。去好友页添加几个人，或者自己先发一篇。'
                : `还没有帖子。${user ? '点右上角「写一篇」，' : '登录后'}成为第一个分享的人吧。`}
          </p>
          <div className="empty-actions">
            {user ? (
              <>
                <button type="button" className="btn primary small" onClick={() => setComposerOpen(true)}>
                  写第一篇帖子
                </button>
                <Link to="/workshop" className="btn ghost small">
                  去工坊搭个实验
                </Link>
              </>
            ) : (
              <>
                <Link to="/register" className="btn primary small">
                  注册后发帖
                </Link>
                <Link to="/login" className="btn ghost small">
                  已有账号，登录
                </Link>
              </>
            )}
          </div>
        </div>
      ) : (
        <div className="post-list">
          {posts.map((post) => (
            <Link key={post.id} to={`/community/${post.id}`} className="post-card">
              <div className="post-card-main">
                <div className="post-meta">
                  <span
                    className="post-author clickable"
                    title={`查看 ${post.username} 的主页`}
                    onClick={(e) => {
                      e.preventDefault()
                      e.stopPropagation()
                      navigate(`/u/${encodeURIComponent(post.username)}`)
                    }}
                  >
                    <span className="avatar tiny">{post.username.slice(0, 1).toUpperCase()}</span>
                    {post.username}
                  </span>
                  <span>{timeAgo(post.created_at)}</span>
                  {post.demo_id === 'free-optics' && <span className="tag">含光路配置</span>}
                  {post.demo_id === 'workshop' && <span className="tag">含实验配置</span>}
                </div>
                <h3>{post.title}</h3>
                <p>{excerpt(post.content)}</p>
              </div>
              <div className="post-card-side">
                <button
                  className={`like-btn ${post.liked ? 'liked' : ''}`}
                  onClick={(e) => toggleLike(e, post)}
                  title={post.liked ? '取消点赞' : '点赞'}
                >
                  <span className="like-icon">{post.liked ? '♥' : '♡'}</span>
                  {post.like_count}
                </button>
                <span className="comment-count">💬 {post.comment_count}</span>
              </div>
            </Link>
          ))}
        </div>
      )}
    </div>
  )
}
