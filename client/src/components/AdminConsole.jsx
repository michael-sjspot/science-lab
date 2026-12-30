import { useEffect, useRef, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { api } from '../api.js'

const COMMANDS = [
  { cmd: 'help', usage: 'help', desc: '查看这份指令列表' },
  { cmd: 'clear', usage: 'clear', desc: '清空指令台屏幕（别名 cls）' },
  { cmd: 'me', usage: 'me', desc: '查看当前登录账号与身份（别名 whoami）' },
  { cmd: 'users', usage: 'users [关键词]', desc: '列出注册用户，可按用户名、年级、邮箱或编号筛选' },
  { cmd: 'online', usage: 'online [关键词]', desc: '列出当前在线用户' },
  { cmd: 'stats', usage: 'stats', desc: '统计注册、在线、封禁与邮箱情况' },
  { cmd: 'ban', usage: 'ban <用户名> [原因]', desc: '封禁普通用户并立即将其踢下线' },
  { cmd: 'unban', usage: 'unban <用户名>', desc: '解除普通用户的封禁' },
  { cmd: 'vice', usage: 'vice <用户名>', desc: '任命副站长' },
  { cmd: 'unvice', usage: 'unvice <用户名>', desc: '取消副站长' },
  { cmd: 'open', usage: 'open <页面>', desc: '打开后台页面：users / rewards / badges / help / announcements / shop' },
  { cmd: 'date', usage: 'date', desc: '显示当前北京时间' },
  { cmd: 'echo', usage: 'echo <文字>', desc: '原样输出文字' },
]

const ALIASES = {
  '?': 'help',
  cls: 'clear',
  whoami: 'me',
  list: 'users',
  ls: 'users',
  find: 'users',
}

const ALIAS_MAP = {
  ...Object.fromEntries(COMMANDS.map((item) => [item.cmd, item.cmd])),
  ...ALIASES,
}

const OPEN_PAGES = {
  users: '/admin/users',
  rewards: '/admin/rewards',
  badges: '/admin/badges',
  help: '/admin/help',
  announcements: '/announcements',
  shop: '/shop',
}

const HELP_TEXT = [
  '指令台常用指令（不区分大小写，按 Enter 执行）：',
  ...COMMANDS.map((item) => `  ${item.usage.padEnd(28, ' ')} ${item.desc}`),
  '',
  '提示：',
  '  · ↑ / ↓ 查看历史指令，Tab 自动补全指令名称',
  '  · 所有操作仍然经过后台二次密码验证和服务器权限校验',
  '  · 站长与副站长不能互相封禁，开发者调试账号不能被封禁或任命',
].join('\n')

function roleLabel(user) {
  if (user?.is_developer) return '开发者调试'
  if (user?.is_admin) return '站长'
  if (user?.is_vice_admin) return '副站长'
  return '普通用户'
}

function formatBeijingNow() {
  const shifted = new Date(Date.now() + 8 * 60 * 60 * 1000)
  return `${shifted.toISOString().replace('T', ' ').slice(0, 19)}（北京时间）`
}

function userLine(u) {
  const role = u.is_developer
    ? '开发者'
    : u.is_admin
      ? '站长'
      : u.is_vice_admin
        ? '副站长'
        : '普通用户'
  const parts = [
    role,
    u.grade || '未设年级',
    u.is_banned ? '已封禁' : '正常',
    u.online ? '在线' : '离线',
  ]
  return `#${String(u.id).padEnd(3, ' ')} ${u.username}  [${parts.join(' · ')}]`
}

export default function AdminConsole({ user }) {
  const navigate = useNavigate()
  const idRef = useRef(0)
  const outputRef = useRef(null)
  const inputRef = useRef(null)
  const [entries, setEntries] = useState(() => [
    {
      id: 0,
      type: 'system',
      text: `知理实验室 · 管理指令台已连接\n当前身份：${roleLabel(user)}（${user?.username || ''}）\n输入 help 查看常用指令。`,
    },
  ])
  const [value, setValue] = useState('')
  const [busy, setBusy] = useState(false)
  const [history, setHistory] = useState([])
  const [historyIndex, setHistoryIndex] = useState(-1)

  useEffect(() => {
    const el = outputRef.current
    if (el) el.scrollTop = el.scrollHeight
  }, [entries, busy])

  function nextId() {
    idRef.current += 1
    return idRef.current
  }

  function push(type, text) {
    setEntries((prev) => [...prev, { id: nextId(), type, text }])
  }

  async function fetchUsers() {
    const data = await api('/api/admin/users')
    return data.users || []
  }

  function findUser(users, username) {
    const target = String(username || '').trim().toLowerCase()
    if (!target) return null
    return users.find((u) => u.username.toLowerCase() === target) || null
  }

  async function showUsers(keyword, onlyOnline) {
    const users = await fetchUsers()
    const text = keyword.trim().toLowerCase()
    const list = users.filter((u) => {
      if (onlyOnline && !u.online) return false
      if (!text) return true
      return (
        String(u.id) === text ||
        u.username.toLowerCase().includes(text) ||
        (u.email || '').toLowerCase().includes(text) ||
        (u.grade || '').toLowerCase().includes(text)
      )
    })
    if (!list.length) {
      push('muted', onlyOnline ? '当前没有匹配的在线用户。' : `没有找到匹配「${keyword}」的用户。`)
      return
    }
    const scope = onlyOnline ? '在线用户' : '用户列表'
    const shown = list.slice(0, 60)
    const lines = shown.map((u) => userLine(u))
    if (list.length > shown.length) {
      lines.push(`……还有 ${list.length - shown.length} 个用户，请使用关键词筛选。`)
    }
    push('output', `${scope}（${list.length}）\n${lines.join('\n')}`)
  }

  async function showStats() {
    const users = await fetchUsers()
    const online = users.filter((u) => u.online).length
    const banned = users.filter((u) => u.is_banned).length
    const managers = users.filter((u) => u.is_admin || u.is_vice_admin || u.is_developer).length
    const withEmail = users.filter((u) => u.email).length
    push(
      'output',
      [
        `注册用户：${users.length}`,
        `当前在线：${online}`,
        `已封禁：${banned}`,
        `管理账号：${managers}`,
        `留有邮箱：${withEmail}`,
      ].join('\n'),
    )
  }

  async function handleBan(args, banned) {
    const trimmed = args.trim()
    if (!trimmed) {
      push('error', `用法：${banned ? 'ban <用户名> [原因]' : 'unban <用户名>'}`)
      return
    }
    const space = trimmed.search(/\s/)
    const username = space === -1 ? trimmed : trimmed.slice(0, space)
    const reason = banned && space !== -1 ? trimmed.slice(space + 1).trim() : ''
    const users = await fetchUsers()
    const target = findUser(users, username)
    if (!target) {
      push('error', `找不到用户：${username}`)
      return
    }
    await api(`/api/admin/users/${target.id}/ban`, {
      method: 'PATCH',
      body: banned ? { banned: true, reason } : { banned: false },
    })
    push(
      'success',
      banned
        ? `已封禁 ${target.username} 并强制其立即下线。${reason ? `原因：${reason}` : ''}`
        : `已解除 ${target.username} 的封禁，对方可以重新登录。`,
    )
  }

  async function handleVice(args, enabled) {
    const username = args.trim().split(/\s+/)[0]
    if (!username) {
      push('error', `用法：${enabled ? 'vice' : 'unvice'} <用户名>`)
      return
    }
    const users = await fetchUsers()
    const target = findUser(users, username)
    if (!target) {
      push('error', `找不到用户：${username}`)
      return
    }
    await api(`/api/admin/users/${target.id}/vice-admin`, {
      method: 'PATCH',
      body: { enabled },
    })
    push('success', enabled ? `已任命 ${target.username} 为副站长。` : `已取消 ${target.username} 的副站长权限。`)
  }

  async function run(rawInput) {
    const raw = String(rawInput ?? '').trim()
    if (!raw || busy) return
    setValue('')
    setHistory((prev) => (prev[prev.length - 1] === raw ? prev : [...prev, raw]).slice(-80))
    setHistoryIndex(-1)

    const match = raw.match(/^(\S+)(?:\s+([\s\S]*))?$/)
    const rawCommand = match?.[1] || raw
    const args = (match?.[2] || '').trim()
    const cmd = ALIASES[rawCommand.toLowerCase()] || rawCommand.toLowerCase()

    if (cmd === 'clear') {
      setEntries([])
      return
    }

    push('input', `> ${raw}`)
    setBusy(true)
    try {
      if (cmd === 'help') {
        push('help', HELP_TEXT)
      } else if (cmd === 'me') {
        push(
          'output',
          [
            `账号：${user?.username || ''}（#${user?.id ?? '-'}）`,
            `身份：${roleLabel(user)}`,
            `年级：${user?.grade || '未设置'}`,
            '后台验证：已通过登录密码验证（当前标签页 2 小时内有效）',
          ].join('\n'),
        )
      } else if (cmd === 'echo') {
        push('output', args || '（空）')
      } else if (cmd === 'date') {
        push('output', formatBeijingNow())
      } else if (cmd === 'open') {
        const key = args.trim().toLowerCase()
        if (!key) {
          push('muted', `用法：open <页面>\n可用页面：${Object.keys(OPEN_PAGES).join(' / ')}`)
        } else if (!OPEN_PAGES[key]) {
          push('error', `未知页面：${args}。可用页面：${Object.keys(OPEN_PAGES).join(' / ')}`)
        } else {
          push('system', `正在打开 ${OPEN_PAGES[key]} …`)
          navigate(OPEN_PAGES[key])
        }
      } else if (cmd === 'users') {
        await showUsers(args, false)
      } else if (cmd === 'online') {
        await showUsers(args, true)
      } else if (cmd === 'stats') {
        await showStats()
      } else if (cmd === 'ban') {
        await handleBan(args, true)
      } else if (cmd === 'unban') {
        await handleBan(args, false)
      } else if (cmd === 'vice' || cmd === 'unvice') {
        await handleVice(args, cmd === 'vice')
      } else {
        push('error', `未知指令：${rawCommand}。输入 help 查看常用指令。`)
      }
    } catch (err) {
      push('error', `执行失败：${err.message}`)
    } finally {
      setBusy(false)
      requestAnimationFrame(() => inputRef.current?.focus())
    }
  }

  function onKeyDown(event) {
    if (event.key === 'ArrowUp') {
      if (!history.length) return
      event.preventDefault()
      const next = historyIndex < 0 ? history.length - 1 : Math.max(0, historyIndex - 1)
      setHistoryIndex(next)
      setValue(history[next])
    } else if (event.key === 'ArrowDown') {
      if (historyIndex < 0) return
      event.preventDefault()
      const next = historyIndex + 1
      if (next >= history.length) {
        setHistoryIndex(-1)
        setValue('')
      } else {
        setHistoryIndex(next)
        setValue(history[next])
      }
    } else if (event.key === 'Tab') {
      event.preventDefault()
      if (value.includes(' ')) return
      const prefix = value.trim().toLowerCase()
      const names = Object.keys(ALIAS_MAP).filter((name) => name.startsWith(prefix))
      if (names.length === 1) {
        setValue(`${names[0]} `)
      } else if (names.length > 1) {
        push('muted', `可补全：${names.join(' / ')}`)
      }
    }
  }

  return (
    <section className="admin-console" aria-label="管理指令台">
      <div className="admin-console-bar">
        <div className="admin-console-title">
          <span className="admin-console-dot" aria-hidden="true" />
          管理指令台
          <span className="admin-console-sub">Admin Command Console</span>
        </div>
        <div className="admin-console-quick">
          {['help', 'users', 'online', 'stats'].map((cmd) => (
            <button
              key={cmd}
              type="button"
              onClick={() => run(cmd)}
              disabled={busy}
            >
              {cmd}
            </button>
          ))}
        </div>
      </div>
      <div className="admin-console-output" ref={outputRef} role="log" aria-live="polite">
        {entries.map((entry) => (
          <div key={entry.id} className={`admin-console-line ${entry.type}`}>
            {entry.text}
          </div>
        ))}
        {busy && <div className="admin-console-line muted">正在执行…</div>}
      </div>
      <form
        className="admin-console-form"
        onSubmit={(event) => {
          event.preventDefault()
          run(value)
        }}
      >
        <span className="admin-console-prompt" aria-hidden="true">
          &gt;
        </span>
        <input
          ref={inputRef}
          className="admin-console-input"
          value={value}
          onChange={(event) => setValue(event.target.value)}
          onKeyDown={onKeyDown}
          placeholder="输入指令，例如 help"
          autoComplete="off"
          autoCorrect="off"
          autoCapitalize="off"
          spellCheck={false}
          aria-label="指令输入框"
        />
        <button type="submit" className="btn primary small" disabled={busy || !value.trim()}>
          执行
        </button>
      </form>
    </section>
  )
}
