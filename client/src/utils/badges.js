// 服务端在获得新勋章时会随响应返回 newBadges，这里统一转成页面提示事件。
export function notifyNewBadges(newBadges) {
  if (!Array.isArray(newBadges) || !newBadges.length) return
  window.dispatchEvent(new CustomEvent('badges-earned', { detail: newBadges }))
}
