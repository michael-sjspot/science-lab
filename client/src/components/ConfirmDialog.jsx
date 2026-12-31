import { useEffect, useRef } from 'react'
import { createPortal } from 'react-dom'
import { isImeComposing, runOnEscape, useScrollLock } from '../utils/compat.js'

// 站内确认弹窗：替代浏览器原生 window.confirm，所有屏幕尺寸下都能正常点击。
export default function ConfirmDialog({
  open,
  title = '请确认操作',
  message = '',
  confirmText = '确定',
  cancelText = '取消',
  danger = false,
  busy = false,
  onConfirm,
  onCancel,
}) {
  const dialogRef = useRef(null)

  useScrollLock(open)

  useEffect(() => {
    if (!open) return undefined
    const previous = document.activeElement
    const dialog = dialogRef.current
    if (dialog && typeof dialog.focus === 'function') dialog.focus()
    const onKeyDown = (event) => {
      if (isImeComposing(event)) return
      runOnEscape(event, () => {
        if (!busy) onCancel?.()
      })
    }
    window.addEventListener('keydown', onKeyDown)
    return () => {
      window.removeEventListener('keydown', onKeyDown)
      if (previous && typeof previous.focus === 'function' && document.contains(previous)) {
        previous.focus()
      }
    }
  }, [open, busy, onCancel])

  if (!open) return null

  // Portal 到 body：避免页面动画/变换产生的包含块让 fixed 遮罩层偏移到页面顶部。
  return createPortal(
    <div
      className="confirm-backdrop"
      role="presentation"
      onClick={() => {
        if (!busy) onCancel?.()
      }}
    >
      <div
        ref={dialogRef}
        className="confirm-dialog"
        role="alertdialog"
        aria-modal="true"
        aria-labelledby="confirm-dialog-title"
        aria-describedby="confirm-dialog-message"
        tabIndex={-1}
        onClick={(event) => event.stopPropagation()}
      >
        <h3 id="confirm-dialog-title">{title}</h3>
        {message && <p id="confirm-dialog-message">{message}</p>}
        <div className="confirm-actions">
          <button type="button" className="btn ghost small" onClick={onCancel} disabled={busy}>
            {cancelText}
          </button>
          <button
            type="button"
            className={`btn small ${danger ? 'danger' : 'primary'}`}
            onClick={onConfirm}
            disabled={busy}
          >
            {busy ? '处理中…' : confirmText}
          </button>
        </div>
      </div>
    </div>,
    document.body,
  )
}
