import { useEffect, useRef, useState } from 'react'

// 在支持 -webkit-text-security 的浏览器里，用普通文本框 + 圆点遮罩代替 type=password，
// 这样浏览器不会把它识别成登录密码框，也就不会自动填充或弹出保存密码提示；
// 不支持的浏览器回退到 type=password + new-password + 只读直到聚焦。
const CAN_MASK_TEXT =
  typeof CSS !== 'undefined' &&
  typeof CSS.supports === 'function' &&
  CSS.supports('-webkit-text-security', 'disc')

let fieldSeed = 0

export default function NoAutofillInput({
  secret = false,
  type = 'text',
  value,
  onChange,
  className = '',
  name,
  onFocus,
  ...rest
}) {
  const [armed, setArmed] = useState(false)
  const armedRef = useRef(false)
  const inputRef = useRef(null)
  const nameRef = useRef(null)
  const onChangeRef = useRef(onChange)
  onChangeRef.current = onChange
  if (!nameRef.current) {
    fieldSeed += 1
    nameRef.current = name || `sl-${secret ? 'secret' : 'field'}-${fieldSeed}`
  }
  const masked = secret && CAN_MASK_TEXT

  const arm = () => {
    if (armedRef.current) return
    armedRef.current = true
    const el = inputRef.current
    if (el && el.value) {
      el.value = ''
      onChangeRef.current?.({ target: { value: '' } })
    }
    setArmed(true)
  }

  useEffect(() => {
    const el = inputRef.current
    if (!el) return undefined

    // 原生 focus 监听兜底：某些情况下（例如脚本聚焦或浏览器恢复焦点）
    // 聚焦可能发生在 React 的 onFocus 之前或不触发 onFocus，这里保证聚焦后一定解除只读。
    const onNativeFocus = () => arm()
    el.addEventListener('focus', onNativeFocus)
    if (document.activeElement === el) arm()

    // 浏览器可能在挂载后延迟自动填充；用户聚焦之前清掉这些值，并且不接受任何输入。
    const clear = () => {
      const current = inputRef.current
      if (!current || armedRef.current) return
      if (current.value) {
        current.value = ''
        onChangeRef.current?.({ target: { value: '' } })
      }
    }
    clear()
    const timers = [60, 250, 700].map((ms) => setTimeout(clear, ms))
    return () => {
      el.removeEventListener('focus', onNativeFocus)
      timers.forEach((timer) => clearTimeout(timer))
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  return (
    <input
      {...rest}
      ref={inputRef}
      type={secret ? (masked ? 'text' : 'password') : type}
      className={`${className}${masked ? ' secret-masked' : ''}`.trim()}
      name={nameRef.current}
      value={value}
      autoComplete={secret && !masked ? 'new-password' : 'off'}
      autoCorrect="off"
      autoCapitalize="off"
      spellCheck={false}
      readOnly={!armed}
      data-lpignore="true"
      data-1p-ignore="true"
      data-bwignore="true"
      onFocus={(event) => {
        arm()
        onFocus?.(event)
      }}
      onChange={(event) => {
        // 浏览器密码管理器可能在未聚焦时直接写入值；用户聚焦之前不接受任何改动。
        if (!armedRef.current) {
          event.currentTarget.value = ''
          return
        }
        onChange?.(event)
      }}
    />
  )
}
