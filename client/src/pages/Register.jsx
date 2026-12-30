import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { useAuth } from '../auth/AuthContext.jsx'
import AuthShell from '../components/AuthShell.jsx'
import { GRADE_ORDER } from '../data/grades.js'

export default function Register() {
  const { register } = useAuth()
  const navigate = useNavigate()
  const [form, setForm] = useState({ username: '', email: '', password: '', confirm: '', grade: '' })
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)

  async function onSubmit(e) {
    e.preventDefault()
    setError('')
    if (form.password !== form.confirm) {
      setError('两次输入的密码不一致')
      return
    }
    setBusy(true)
    try {
      await register(form.username.trim(), form.password, form.email.trim(), form.grade)
      navigate('/')
    } catch (err) {
      setError(err.message)
    } finally {
      setBusy(false)
    }
  }

  return (
    <AuthShell
      title="创建账号"
      subtitle="免费注册，保存你的学习进度与足迹。"
      footer={
        <>
          已经有账号？<Link to="/login">去登录</Link>
        </>
      }
    >
      <form className="auth-form" onSubmit={onSubmit}>
        <label>
          用户名
          <input
            value={form.username}
            onChange={(e) => setForm({ ...form, username: e.target.value })}
            placeholder="2-20 个字符"
            autoComplete="username"
            minLength={2}
            maxLength={20}
            required
          />
        </label>
        <label>
          邮箱（选填）
          <input
            type="email"
            value={form.email}
            onChange={(e) => setForm({ ...form, email: e.target.value })}
            placeholder="没有邮箱可以留空"
            autoComplete="email"
            maxLength={120}
          />
        </label>
        <label>
          年级（选填，可随时修改）
          <select
            value={form.grade}
            onChange={(e) => setForm({ ...form, grade: e.target.value })}
            autoComplete="off"
          >
            <option value="">暂不选择</option>
            {GRADE_ORDER.map((g) => (
              <option key={g} value={g}>
                {g}
              </option>
            ))}
          </select>
        </label>
        <label>
          密码
          <input
            type="password"
            value={form.password}
            onChange={(e) => setForm({ ...form, password: e.target.value })}
            placeholder="至少 6 位"
            autoComplete="new-password"
            minLength={6}
            required
          />
        </label>
        <label>
          确认密码
          <input
            type="password"
            value={form.confirm}
            onChange={(e) => setForm({ ...form, confirm: e.target.value })}
            placeholder="再输入一次"
            autoComplete="new-password"
            required
          />
        </label>
        {error && <p className="form-error">{error}</p>}
        <button className="btn primary block" disabled={busy}>
          {busy ? '注册中…' : '注册并登录'}
        </button>
      </form>
    </AuthShell>
  )
}
