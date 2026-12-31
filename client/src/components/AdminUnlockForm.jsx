import { useEffect, useRef, useState } from 'react'
import { createPortal } from 'react-dom'
import { api } from '../api.js'
import { setAdminSession } from '../adminSession.js'
import NoAutofillInput from './NoAutofillInput.jsx'
import { runOnEscape, useScrollLock } from '../utils/compat.js'

// 共享的后台密码验证表单：进入后台页面与在个人主页执行管理操作时都会用到。
export function AdminUnlockForm({
  user,
  onUnlocked,
  submitLabel = '进入管理后台',
  busyLabel = '验证中…',
}) {
  const [password, setPassword] = useState('')
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)
  const aliveRef = useRef(true)

  useEffect(() => {
    aliveRef.current = true
    return () => {
      aliveRef.current = false
    }
  }, [])

  async function submit(event) {
    event.preventDefault()
    if (busy) return
    if (!password) {
      setError('请输入登录密码')
      return
    }
    setBusy(true)
    setError('')
    try {
      const data = await api('/api/admin/unlock', {
        method: 'POST',
        body: { password },
      })
      // 如果弹窗在请求期间已被取消/关闭，不再写入解锁状态，也不继续原操作。
      if (!aliveRef.current) return
      setAdminSession({
        token: data.adminToken,
        expiresAt: data.expiresAt,
        userId: user.id,
      })
      setPassword('')
      onUnlocked?.()
    } catch (err) {
      if (aliveRef.current) setError(err.message)
    } finally {
      if (aliveRef.current) setBusy(false)
    }
  }

  return (
    <form className="auth-form" autoComplete="off" onSubmit={submit} data-lpignore="true">
      <label>
        登录密码
        <NoAutofillInput
          secret
          value={password}
          onChange={(event) => setPassword(event.target.value)}
          placeholder="请输入当前账号的登录密码"
          enterKeyHint="go"
          required
        />
      </label>
      {!!user?.is_developer && (
        <p className="form-hint">开发者调试账号的密码是北京时间当天日期，格式 YYYY-MM-DD。</p>
      )}
      {error && <p className="form-error">{error}</p>}
      <button type="submit" className="btn primary block" disabled={busy}>
        {busy ? busyLabel : submitLabel}
      </button>
    </form>
  )
}

export function AdminUnlockDialog({
  user,
  title = '请输入管理后台密码',
  description = '',
  submitLabel = '验证并继续',
  onUnlocked,
  onCancel,
}) {
  const cancelledRef = useRef(false)

  useEffect(() => {
    // 弹窗关闭/卸载后，即使验证请求刚刚成功，也不再继续执行原操作。
    return () => {
      cancelledRef.current = true
    }
  }, [])

  useEffect(() => {
    const onKeyDown = (event) => {
      runOnEscape(event, () => onCancel?.())
    }
    window.addEventListener('keydown', onKeyDown)
    return () => window.removeEventListener('keydown', onKeyDown)
  }, [onCancel])

  useScrollLock(!!user)

  if (!user) return null

  return createPortal(
    <div
      className="confirm-backdrop"
      role="presentation"
      onClick={() => onCancel?.()}
    >
      <div
        className="confirm-dialog admin-unlock-dialog"
        role="dialog"
        aria-modal="true"
        aria-labelledby="admin-unlock-dialog-title"
        tabIndex={-1}
        onClick={(event) => event.stopPropagation()}
      >
        <h3 id="admin-unlock-dialog-title">{title}</h3>
        {description && <p>{description}</p>}
        <AdminUnlockForm
          user={user}
          onUnlocked={() => {
            if (!cancelledRef.current) onUnlocked?.()
          }}
          submitLabel={submitLabel}
        />
        <div className="confirm-actions">
          <button type="button" className="btn ghost small" onClick={onCancel}>
            取消
          </button>
        </div>
      </div>
    </div>,
    document.body,
  )
}
