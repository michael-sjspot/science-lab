import { Children, Fragment, isValidElement, useCallback, useEffect, useId, useMemo, useRef, useState } from 'react'
import { createPortal } from 'react-dom'
import Icon from './ui/Icon.jsx'
import { runOnEscape, useScrollLock } from '../utils/compat.js'

// 自研下拉选择器：替代浏览器原生 <select>。
// 部分平板/国产浏览器点击原生 select 只获得焦点、不弹出选项列表，
// 这里统一用 Portal 弹层渲染，触屏设备显示为底部选择面板，任何浏览器都能正常选择。
// 用法与原生 select 保持一致：<Select value onChange><option value="...">...</option></Select>

function optionText(node) {
  if (node === null || node === undefined || typeof node === 'boolean') return ''
  if (typeof node === 'string' || typeof node === 'number') return String(node)
  if (Array.isArray(node)) return node.map(optionText).join('')
  return ''
}

function collectOptions(children, out = []) {
  Children.forEach(children, (child) => {
    if (!isValidElement(child)) return
    if (child.type === Fragment) {
      collectOptions(child.props.children, out)
      return
    }
    if (child.type === 'option') {
      const label = optionText(child.props.children)
      const value = child.props.value !== undefined && child.props.value !== null
        ? String(child.props.value)
        : label
      out.push({ value, label, disabled: !!child.props.disabled })
    }
  })
  return out
}

export default function Select({
  value,
  onChange,
  children,
  id,
  className = '',
  disabled = false,
  name,
  placeholder = '请选择',
  'aria-label': ariaLabel,
  sheetTitle,
}) {
  const [open, setOpen] = useState(false)
  const [activeIndex, setActiveIndex] = useState(-1)
  const triggerRef = useRef(null)
  const listRef = useRef(null)
  const optionRefs = useRef([])
  const wasOpenRef = useRef(false)
  const listId = useId()

  const options = useMemo(() => collectOptions(children), [children])
  const currentValue = value === undefined || value === null ? options[0]?.value ?? '' : String(value)
  const selectedIndex = options.findIndex((option) => option.value === currentValue)
  const selected = selectedIndex >= 0 ? options[selectedIndex] : options[0]

  useScrollLock(open)

  const close = useCallback(() => setOpen(false), [])

  const choose = useCallback(
    (option) => {
      if (!option || option.disabled) return
      setOpen(false)
      if (option.value !== currentValue) {
        onChange?.({ target: { value: option.value, name } })
      }
    },
    [currentValue, name, onChange],
  )

  // 打开后把焦点放到当前选中项，并把列表滚动到它附近。
  useEffect(() => {
    if (!open) {
      if (wasOpenRef.current) {
        wasOpenRef.current = false
        const trigger = triggerRef.current
        if (trigger && typeof trigger.focus === 'function' && document.contains(trigger)) {
          trigger.focus({ preventScroll: true })
        }
      }
      return undefined
    }
    wasOpenRef.current = true
    const initial = selectedIndex >= 0 ? selectedIndex : 0
    setActiveIndex(initial)
    const frame = window.requestAnimationFrame(() => {
      const list = listRef.current
      const target = optionRefs.current[initial]
      if (list && target) {
        const top = target.offsetTop - list.clientHeight / 2 + target.clientHeight / 2
        list.scrollTop = Math.max(0, top)
        if (typeof target.focus === 'function') target.focus({ preventScroll: true })
      }
    })
    return () => window.cancelAnimationFrame(frame)
  }, [open, selectedIndex])

  useEffect(() => {
    if (!open) return undefined
    const onKeyDown = (event) => {
      if (runOnEscape(event, close)) {
        event.preventDefault()
        return
      }
      if (event.key === 'ArrowDown' || event.key === 'ArrowUp' || event.key === 'Home' || event.key === 'End') {
        event.preventDefault()
        if (!options.length) return
        let next = activeIndex
        if (event.key === 'Home') next = 0
        else if (event.key === 'End') next = options.length - 1
        else if (event.key === 'ArrowDown') next = (Math.max(activeIndex, -1) + 1) % options.length
        else next = (activeIndex <= 0 ? options.length : activeIndex) - 1
        setActiveIndex(next)
        const node = optionRefs.current[next]
        if (node && typeof node.focus === 'function') node.focus({ preventScroll: true })
      }
    }
    window.addEventListener('keydown', onKeyDown)
    return () => window.removeEventListener('keydown', onKeyDown)
  }, [open, options, activeIndex, close])

  const triggerClass = `ui-select${className ? ` ${className}` : ''}`
  const title = sheetTitle || ariaLabel || placeholder

  return (
    <>
      <button
        ref={triggerRef}
        type="button"
        id={id}
        className={triggerClass}
        disabled={disabled}
        aria-haspopup="listbox"
        aria-expanded={open}
        aria-controls={open ? listId : undefined}
        aria-label={ariaLabel}
        onClick={(event) => {
          // 阻止冒泡：避免触发父级菜单（如「更多」菜单）的点击关闭逻辑。
          event.stopPropagation()
          if (disabled) return
          setOpen((value) => !value)
        }}
      >
        <span className="ui-select-value">{selected ? selected.label : placeholder}</span>
        <Icon name="chevronDown" size={16} className="ui-select-caret" />
      </button>
      {open &&
        typeof document !== 'undefined' &&
        createPortal(
          <div
            className="ui-select-backdrop"
            role="presentation"
            onClick={(event) => {
              // Portal 事件仍会沿 React 树冒泡，这里一并拦截。
              event.stopPropagation()
              close()
            }}
          >
            <div
              className="ui-select-sheet"
              role="dialog"
              aria-modal="true"
              aria-label={title}
              onClick={(event) => event.stopPropagation()}
            >
              <div className="ui-select-sheet-head">
                <strong>{title}</strong>
                <button type="button" className="ui-select-close" aria-label="关闭" onClick={close}>
                  <Icon name="close" size={18} />
                </button>
              </div>
              <div className="ui-select-list" id={listId} role="listbox" aria-label={ariaLabel || title} ref={listRef}>
                {options.map((option, index) => {
                  const isSelected = option.value === currentValue
                  return (
                    <button
                      key={`${option.value}-${index}`}
                      ref={(node) => {
                        optionRefs.current[index] = node
                      }}
                      type="button"
                      role="option"
                      aria-selected={isSelected}
                      disabled={option.disabled}
                      className={`ui-select-option${isSelected ? ' is-selected' : ''}${
                        index === activeIndex ? ' is-active' : ''
                      }`}
                      onClick={() => choose(option)}
                      onMouseEnter={() => setActiveIndex(index)}
                    >
                      <span className="ui-select-option-label">{option.label}</span>
                      {isSelected && <Icon name="check" size={18} className="ui-select-check" />}
                    </button>
                  )
                })}
              </div>
            </div>
          </div>,
          document.body,
        )}
    </>
  )
}
