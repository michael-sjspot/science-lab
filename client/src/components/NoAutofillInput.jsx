import { useEffect, useRef } from 'react'

// 在支持 -webkit-text-security 的浏览器里，用普通文本框 + 圆点遮罩代替 type=password，
// 这样浏览器不会把它识别成登录密码框，也就不会自动填充或弹出保存密码提示；
// 不支持的浏览器回退到 type=password + new-password + data-* 忽略自动填充。
const CAN_MASK_TEXT =
  typeof CSS !== 'undefined' &&
  typeof CSS.supports === 'function' &&
  CSS.supports('-webkit-text-security', 'disc')

const TEXT_TYPES = new Set(['text', 'search', 'email', 'url', 'tel', 'number'])

let fieldSeed = 0

export default function NoAutofillInput({
  secret = false,
  type = 'text',
  value,
  onChange,
  className = '',
  name,
  onFocus,
  onBlur,
  onCompositionStart,
  onCompositionEnd,
  onKeyDown,
  inputMode,
  enterKeyHint,
  ...rest
}) {
  const inputRef = useRef(null)
  const nameRef = useRef(null)
  const onChangeRef = useRef(onChange)
  onChangeRef.current = onChange
  const armedRef = useRef(false)
  const composingRef = useRef(false)
  if (!nameRef.current) {
    fieldSeed += 1
    nameRef.current = name || `sl-${secret ? 'secret' : 'field'}-${fieldSeed}`
  }
  const masked = secret && CAN_MASK_TEXT
  const resolvedType = secret ? (masked ? 'text' : 'password') : type

  // 未聚焦时清理浏览器在挂载阶段误自动填充的值；用户聚焦后不再拦截输入，
  // 避免移动端因 readOnly 导致首次点击不弹软键盘或吞掉第一个字符。
  useEffect(() => {
    const el = inputRef.current
    if (!el) return undefined
    const clearIdleValue = () => {
      const current = inputRef.current
      if (!current || armedRef.current) return
      if (current.value) {
        current.value = ''
        onChangeRef.current?.({ target: { value: '' } })
      }
    }
    clearIdleValue()
    const timers = [60, 250, 700, 1200].map((ms) => setTimeout(clearIdleValue, ms))
    return () => {
      timers.forEach((timer) => clearTimeout(timer))
    }
  }, [])

  const resolvedInputMode =
    inputMode ||
    (resolvedType === 'email' ? 'email' : resolvedType === 'url' ? 'url' : resolvedType === 'tel' ? 'tel' : resolvedType === 'number' ? 'decimal' : TEXT_TYPES.has(resolvedType) ? 'text' : undefined)

  return (
    <input
      {...rest}
      ref={inputRef}
      type={resolvedType}
      className={`${className}${masked ? ' secret-masked' : ''}`.trim()}
      name={nameRef.current}
      value={value}
      autoComplete={secret && !masked ? 'new-password' : 'off'}
      autoCorrect="off"
      autoCapitalize="off"
      spellCheck={false}
      inputMode={resolvedInputMode}
      enterKeyHint={enterKeyHint || (secret ? 'done' : undefined)}
      data-lpignore="true"
      data-1p-ignore="true"
      data-bwignore="true"
      data-form-type="other"
      onCompositionStart={(event) => {
        composingRef.current = true
        onCompositionStart?.(event)
      }}
      onCompositionEnd={(event) => {
        composingRef.current = false
        onCompositionEnd?.(event)
      }}
      onKeyDown={(event) => {
        // 输入法组合期间不响应额外回车提交逻辑，交由浏览器输入法处理。
        if (composingRef.current) {
          event.stopPropagation?.()
        }
        onKeyDown?.(event)
      }}
      onFocus={(event) => {
        armedRef.current = true
        onFocus?.(event)
      }}
      onBlur={(event) => {
        onBlur?.(event)
      }}
      onChange={(event) => {
        // 浏览器密码管理器可能在未聚焦时直接写入值；用户开始输入之后一律接受。
        const focused = document.activeElement === inputRef.current
        if (!armedRef.current && !focused) {
          event.currentTarget.value = value ?? ''
          return
        }
        armedRef.current = true
        onChange?.(event)
      }}
    />
  )
}
