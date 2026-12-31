import { useState } from 'react'
import { useAuth } from '../auth/AuthContext.jsx'
import AuthShell from '../components/AuthShell.jsx'
import NoAutofillInput from '../components/NoAutofillInput.jsx'
import { SITE_VERSION } from '../version.js'
import Icon from '../components/ui/Icon.jsx'

export default function SiteLocked() {
  const { site, login } = useAuth()
  const [form, setForm] = useState({ username: '', password: '' })
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)

  async function onSubmit(e) {
    e.preventDefault()
    if (busy) return
    setError('')
    setBusy(true)
    try {
      await login(form.username.trim(), form.password)
      // 登录成功后 site.locked 会变为 false，App 会自动放行进入网站。
    } catch (err) {
      setError(err.message || '登录失败，请检查账号和密码')
    } finally {
      setBusy(false)
    }
  }

  return (
    <div className="site-locked-page">
      <AuthShell
        title="网站暂时封禁"
        subtitle="网站已被封禁，需要管理员账号密码解锁后才能进入。请使用站长、副站长或开发者调试账号登录。"
        footer={
          <span className="site-locked-version">
            知理实验室 v{site.version || SITE_VERSION} · 仅管理员可解锁
          </span>
        }
      >
        <div className="site-locked-banner" role="alert">
          <span className="site-locked-icon" aria-hidden="true">
            <Icon name="lock" size={20} />
          </span>
          <div>
            <strong>全站访问已暂停</strong>
            <p>
              {site.reason
                ? `封禁原因：${site.reason}`
                : '普通账号和访客暂时无法进入网站，输入管理员账号密码后立即解锁。'}
            </p>
          </div>
        </div>

        <form className="auth-form" onSubmit={onSubmit} autoComplete="off" data-lpignore="true">
          <label>
            管理员用户名
            <NoAutofillInput
              value={form.username}
              onChange={(e) => setForm({ ...form, username: e.target.value })}
              placeholder="请输入管理员用户名"
              enterKeyHint="next"
              required
            />
          </label>
          <label>
            管理员密码
            <NoAutofillInput
              secret
              value={form.password}
              onChange={(e) => setForm({ ...form, password: e.target.value })}
              placeholder="请输入密码"
              enterKeyHint="go"
              required
            />
          </label>
          {error && <p className="form-error">{error}</p>}
          <button type="submit" className="btn primary block" disabled={busy}>
            {busy ? '正在验证并解锁…' : '验证并解锁网站'}
          </button>
        </form>
        <p className="site-locked-note">
          只有站长、副站长或开发者调试账号可以解锁网站；解锁后网站立即恢复正常访问。
        </p>
      </AuthShell>
    </div>
  )
}
