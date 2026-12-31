import { useEffect } from 'react'

// 输入法组合状态判断：中文/日文等 IME 选词时按 Enter、方向键或 Esc 不应该触发站内快捷键或提交。
export function isImeComposing(event) {
  if (!event) return false
  return !!(event.isComposing || event.keyCode === 229 || event.which === 229)
}

// matchMedia 兼容：旧版 Safari 只有 addListener/removeListener。
export function subscribeMedia(query, handler) {
  if (typeof window === 'undefined' || typeof window.matchMedia !== 'function') return () => {}
  const mql = window.matchMedia(query)
  handler(mql.matches)
  const listener = (event) => handler(event.matches)
  if (typeof mql.addEventListener === 'function') {
    mql.addEventListener('change', listener)
    return () => mql.removeEventListener('change', listener)
  }
  if (typeof mql.addListener === 'function') {
    mql.addListener(listener)
    return () => mql.removeListener(listener)
  }
  return () => {}
}

// iOS 专用软键盘/视口兜底：body 固定定位锁滚动，同时保留原滚动位置，避免关闭弹窗后跳回顶部。
let scrollLockCount = 0
let savedScrollY = 0
let savedBodyStyle = null

export function lockBodyScroll() {
  if (typeof document === 'undefined' || typeof window === 'undefined') return
  scrollLockCount += 1
  if (scrollLockCount > 1) return
  const body = document.body
  savedScrollY = window.scrollY || window.pageYOffset || 0
  savedBodyStyle = {
    position: body.style.position,
    top: body.style.top,
    left: body.style.left,
    right: body.style.right,
    width: body.style.width,
    overflow: body.style.overflow,
    paddingRight: body.style.paddingRight,
  }
  const scrollbar = window.innerWidth - document.documentElement.clientWidth
  if (scrollbar > 0) body.style.paddingRight = `${scrollbar}px`
  body.style.position = 'fixed'
  body.style.top = `-${savedScrollY}px`
  body.style.left = '0'
  body.style.right = '0'
  body.style.width = '100%'
  body.style.overflow = 'hidden'
}

export function unlockBodyScroll() {
  if (typeof document === 'undefined' || typeof window === 'undefined') return
  if (scrollLockCount === 0) return
  scrollLockCount -= 1
  if (scrollLockCount > 0) return
  const body = document.body
  const styles = savedBodyStyle || {}
  body.style.position = styles.position || ''
  body.style.top = styles.top || ''
  body.style.left = styles.left || ''
  body.style.right = styles.right || ''
  body.style.width = styles.width || ''
  body.style.overflow = styles.overflow || ''
  body.style.paddingRight = styles.paddingRight || ''
  savedBodyStyle = null
  window.scrollTo(0, savedScrollY)
}

export function useScrollLock(active) {
  useEffect(() => {
    if (!active) return undefined
    lockBodyScroll()
    return () => unlockBodyScroll()
  }, [active])
}

const TEXT_INPUT_TYPES = new Set([
  '',
  'text',
  'search',
  'email',
  'url',
  'tel',
  'password',
  'number',
  'date',
  'datetime-local',
  'month',
  'time',
  'week',
])

function isTextControl(el) {
  if (!el || el.nodeType !== 1) return false
  if (el.isContentEditable) return true
  if (el.tagName === 'TEXTAREA' || el.tagName === 'SELECT') return true
  if (el.tagName !== 'INPUT') return false
  const type = (el.getAttribute('type') || 'text').toLowerCase()
  return TEXT_INPUT_TYPES.has(type)
}

function isOverlay(el) {
  return !!(el && typeof el.closest === 'function' && el.closest('.confirm-backdrop, .reward-modal-backdrop, .knowledge-modal-backdrop'))
}

// 让当前聚焦的输入框在软键盘弹出后仍然可见：
// - 普通页面滚动窗口，把输入框放进可视区域中间；
// - 弹窗内滚动遮罩层自身；
// - 私聊页输入栏已贴住可视区域底部，只需要把消息列表滚到底。
function ensureControlVisible(el) {
  if (!el || document.activeElement !== el) return
  if (typeof el.closest === 'function' && el.closest('.chat-route')) {
    const list = el.closest('.chat-page')?.querySelector('.chat-messages')
    if (list) list.scrollTop = list.scrollHeight
    return
  }
  const vv = window.visualViewport
  const visibleTop = vv ? vv.offsetTop : 0
  const visibleHeight = vv ? vv.height : window.innerHeight
  const visibleBottom = visibleTop + visibleHeight
  const margin = 24
  const rect = el.getBoundingClientRect()
  const outsideTop = rect.top < visibleTop + margin
  const outsideBottom = rect.bottom > visibleBottom - margin
  if (!outsideTop && !outsideBottom) return
  const delta = outsideBottom ? rect.bottom - (visibleBottom - margin) : rect.top - (visibleTop + margin)
  const overlay = typeof el.closest === 'function'
    ? el.closest('.confirm-backdrop, .reward-modal-backdrop, .knowledge-modal-backdrop')
    : null
  if (overlay) {
    overlay.scrollTop += delta + (outsideBottom ? 14 : -14)
    return
  }
  window.scrollBy(0, delta)
}

let compatInstalled = false

// 全局输入/键盘/视口兼容层：只安装一次。
export function installCompat() {
  if (compatInstalled || typeof window === 'undefined' || typeof document === 'undefined') return
  compatInstalled = true
  const root = document.documentElement

  // 1. 可视视口变量：iOS Safari 软键盘弹出时 visualViewport 高度缩小，
  //    用它约束私聊页、弹窗等固定高度区域，避免输入栏被键盘盖住。
  let rafId = 0
  const applyViewport = () => {
    rafId = 0
    const vv = window.visualViewport
    const layoutHeight = window.innerHeight || (vv ? vv.height : 0)
    const height = vv ? vv.height : layoutHeight
    const offsetTop = vv ? Math.max(0, vv.offsetTop) : 0
    const keyboard = Math.max(0, Math.round(layoutHeight - height))
    root.style.setProperty('--vvh', `${Math.round(height)}px`)
    root.style.setProperty('--vv-top', `${Math.round(offsetTop)}px`)
    root.style.setProperty('--kb-height', `${keyboard}px`)
    if (keyboard > 120) root.dataset.keyboard = 'open'
    else delete root.dataset.keyboard
  }
  const scheduleViewport = () => {
    if (rafId) return
    rafId = window.requestAnimationFrame ? window.requestAnimationFrame(applyViewport) : window.setTimeout(applyViewport, 16)
  }
  applyViewport()
  window.addEventListener('resize', scheduleViewport, { passive: true })
  window.addEventListener('orientationchange', scheduleViewport, { passive: true })
  window.addEventListener('pageshow', scheduleViewport, { passive: true })
  if (window.visualViewport) {
    window.visualViewport.addEventListener('resize', scheduleViewport, { passive: true })
    window.visualViewport.addEventListener('scroll', scheduleViewport, { passive: true })
  }

  // 2. 输入框聚焦：记录状态并在软键盘弹出动画结束后把输入框滚到可见位置。
  let focusTimer = 0
  const clearFocusTimer = () => {
    if (focusTimer) {
      window.clearTimeout(focusTimer)
      focusTimer = 0
    }
  }
  const onFocusIn = (event) => {
    const el = event.target
    if (!isTextControl(el)) return
    root.dataset.inputFocus = 'text'
    clearFocusTimer()
    focusTimer = window.setTimeout(() => {
      focusTimer = 0
      ensureControlVisible(el)
      if (document.activeElement === el) ensureControlVisible(el)
    }, 320)
    window.setTimeout(() => ensureControlVisible(el), 90)
    window.setTimeout(() => ensureControlVisible(el), 560)
  }
  const onFocusOut = (event) => {
    const el = event.target
    if (!isTextControl(el)) return
    clearFocusTimer()
    window.setTimeout(() => {
      if (!isTextControl(document.activeElement)) {
        delete root.dataset.inputFocus
      }
    }, 0)
  }
  document.addEventListener('focusin', onFocusIn, true)
  document.addEventListener('focusout', onFocusOut, true)

  // 3. 中文/日文输入法组合状态：给样式和调试提供标记，不拦截输入法自身行为。
  let imeTimer = 0
  document.addEventListener(
    'compositionstart',
    () => {
      if (imeTimer) window.clearTimeout(imeTimer)
      root.dataset.ime = '1'
    },
    true,
  )
  const endComposition = () => {
    if (imeTimer) window.clearTimeout(imeTimer)
    imeTimer = window.setTimeout(() => {
      delete root.dataset.ime
    }, 80)
  }
  document.addEventListener('compositionend', endComposition, true)
  window.addEventListener(
    'blur',
    () => {
      delete root.dataset.ime
      delete root.dataset.inputFocus
    },
    false,
  )
}

// 弹窗/遮罩层键盘事件：Esc 关闭时忽略输入法组合状态。
export function runOnEscape(event, callback) {
  if (!event || event.key !== 'Escape' || isImeComposing(event)) return false
  callback?.()
  return true
}

// 判断元素是否位于弹窗遮罩层内（供需要时使用）。
export { isOverlay, isTextControl, ensureControlVisible }
