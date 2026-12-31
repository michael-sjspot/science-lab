import { useEffect, useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import { useAuth } from '../auth/AuthContext.jsx'
import { api } from '../api.js'
import { formatTime } from '../utils/time.js'
import { notifyEconomy } from '../utils/economy.js'
import ConfirmDialog from '../components/ConfirmDialog.jsx'

const SANDBOX_SUBJECT = {
  optics: '光学',
  electric: '电学',
  mechanics: '力学',
  chemistry: '化学',
  biology: '生物',
}

function configSummary(raw) {
  try {
    const c = typeof raw === 'string' ? JSON.parse(raw) : raw
    if (!c) return null
    if (Array.isArray(c.items)) {
      const name = SANDBOX_SUBJECT[c.subject] || '自由'
      const linkText = c.links?.length ? ` · ${c.links.length} 条连接` : ''
      return `自由实验台 · ${name} · ${c.items.length} 件器材${linkText}`
    }
    const mod = c.module || 'optics'
    if (mod === 'electric') {
      return `物理 · 电学台 · ${c.batteries} 节电池 · ${c.bulbs} 只灯泡 · R=${c.resistance} Ω`
    }
    if (mod === 'mechanics') {
      return `物理 · 力学台 · 倾角 ${c.angle}° · ${c.mass} kg · μ=${Number(c.mu).toFixed(2)}`
    }
    if (mod === 'chemistry') {
      return `化学 · 滴定工坊 · ${c.conc} mol/L · 已滴 ${Number(c.added).toFixed(1)} mL`
    }
    if (mod === 'biology') {
      return `生物 · 显微镜 · ${c.magnification}× · 焦距 ${c.focus}`
    }
    const lensText = (c.lenses || []).map((l) => `f=${l.f}cm`).join(' + ')
    return [
      '光学 · 光学台',
      `${(c.lenses || []).length} 片透镜`,
      lensText,
      Number.isFinite(c.sourceX) ? `蜡烛在 ${c.sourceX} cm` : '',
      Number.isFinite(c.screenX) ? `光屏在 ${c.screenX} cm` : '',
    ]
      .filter(Boolean)
      .join(' · ')
  } catch {
    return null
  }
}

function parseConfig(raw) {
  try {
    return typeof raw === 'string' ? JSON.parse(raw) : raw
  } catch {
    return null
  }
}

export default function PostDetail() {
  const { id } = useParams()
  const { user } = useAuth()
  const navigate = useNavigate()

  const [post, setPost] = useState(null)
  const [comments, setComments] = useState([])
  const [error, setError] = useState('')
  const [comment, setComment] = useState('')
  const [busy, setBusy] = useState(false)
  const [deleteOpen, setDeleteOpen] = useState(false)

  const load = () => {
    api(`/api/posts/${id}`)
      .then((d) => {
        setPost(d.post)
        setComments(d.comments)
      })
      .catch((err) => setError(err.message))
  }

  useEffect(load, [id])

  const toggleLike = async () => {
    if (!user) {
      navigate('/login')
      return
    }
    try {
      const d = await api(`/api/posts/${id}/like`, { method: 'POST' })
      setPost((p) => ({ ...p, liked: d.liked, like_count: d.likeCount }))
    } catch (err) {
      setError(err.message)
    }
  }

  const submitComment = async (e) => {
    e.preventDefault()
    if (!user) {
      navigate('/login')
      return
    }
    const text = comment.trim()
    if (!text) return
    setBusy(true)
    try {
      const d = await api(`/api/posts/${id}/comments`, { method: 'POST', body: { content: text } })
      notifyEconomy(d.rewards)
      setComment('')
      load()
    } catch (err) {
      setError(err.message)
    } finally {
      setBusy(false)
    }
  }

  const removePost = async () => {
    setBusy(true)
    setError('')
    try {
      await api(`/api/posts/${id}`, { method: 'DELETE' })
      setDeleteOpen(false)
      navigate('/community')
    } catch (err) {
      setError(err.message)
      setDeleteOpen(false)
    } finally {
      setBusy(false)
    }
  }

  const reproduce = () => {
    const cfg = parseConfig(post.config)
    if (!cfg) return
    navigate('/workshop', { state: { config: cfg } })
  }

  if (error) {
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

  if (!post) {
    return (
      <div className="page">
        <div className="empty-state">正在加载…</div>
      </div>
    )
  }

  return (
    <div className="page post-page">
      <Link to="/community" className="back-link">
        ← 返回社区
      </Link>

      <article className="post-article">
        <div className="post-meta">
          <Link to={`/u/${encodeURIComponent(post.username)}`} className="post-author">
            <span className="avatar tiny">{post.username.slice(0, 1).toUpperCase()}</span>
            {post.username}
          </Link>
          <span>{formatTime(post.created_at)}</span>
          {post.demo_id === 'free-optics' && <span className="tag">含光路配置</span>}
          {post.demo_id === 'workshop' && <span className="tag">含实验配置</span>}
        </div>

        <h1>{post.title}</h1>
        <div className="post-body">{post.content}</div>

        {post.config && (
          <div className="config-card">
            <div>
              <strong>附带的实验配置</strong>
              <span>{configSummary(post.config)}</span>
            </div>
            <button type="button" className="btn primary small" onClick={reproduce}>
              在工坊复现
            </button>
          </div>
        )}

        <div className="post-actions">
          <button type="button" className={`like-btn large ${post.liked ? 'liked' : ''}`} onClick={toggleLike}>
            <span className="like-icon">{post.liked ? '♥' : '♡'}</span>
            {post.like_count} 赞
          </button>
          <span className="comment-count">💬 {comments.length} 条评论</span>
          {user &&
            (user.username === post.username ||
              user.is_admin ||
              user.is_vice_admin ||
              user.is_developer) && (
              <button
                type="button"
                className="btn ghost small danger"
                onClick={() => setDeleteOpen(true)}
              >
                删除帖子
                {user.username !== post.username ? '（管理）' : ''}
              </button>
            )}
        </div>
      </article>

      <section className="comments">
        <h3>评论</h3>

        {comments.length === 0 ? (
          <p className="empty-mini">还没有评论，来说点有用的。</p>
        ) : (
          <div className="comment-list">
            {comments.map((c) => (
              <div key={c.id} className="comment">
                <div className="comment-head">
                  <Link to={`/u/${encodeURIComponent(c.username)}`} className="comment-author">
                    <span className="avatar tiny">{c.username.slice(0, 1).toUpperCase()}</span>
                    <strong>{c.username}</strong>
                  </Link>
                  <span className="comment-time">{formatTime(c.created_at)}</span>
                </div>
                <p>{c.content}</p>
              </div>
            ))}
          </div>
        )}

        {user ? (
          <form className="comment-form" onSubmit={submitComment}>
            <textarea
              value={comment}
              onChange={(e) => setComment(e.target.value)}
              placeholder="写下你的评论…"
              rows={3}
              maxLength={1000}
              enterKeyHint="enter"
            />
            <button type="submit" className="btn primary small" disabled={busy || !comment.trim()}>
              发表评论
            </button>
          </form>
        ) : (
          <p className="panel-note">
            <Link to="/login">登录</Link> 后可以参与讨论。
          </p>
        )}
      </section>

      <ConfirmDialog
        open={deleteOpen}
        title="删除帖子"
        message={
          user?.username !== post.username
            ? `你正在以管理员身份删除 @${post.username} 的帖子，评论和点赞也会一起删除。确定继续吗？`
            : '确定删除这篇帖子吗？评论和点赞也会一起删除。'
        }
        confirmText="删除"
        danger
        busy={busy}
        onConfirm={removePost}
        onCancel={() => {
          if (!busy) setDeleteOpen(false)
        }}
      />
    </div>
  )
}
