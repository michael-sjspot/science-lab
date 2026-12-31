import { useEffect, useRef, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { api } from '../api.js'
import { SITE_VERSION, SITE_RELEASE_NAME } from '../version.js'

const COMMANDS = [
  { cmd: 'help', usage: 'help', desc: '查看这份指令列表' },
  { cmd: 'clear', usage: 'clear', desc: '清空指令台屏幕（别名 cls）' },
  { cmd: 'me', usage: 'me', desc: '查看当前登录账号与身份（别名 whoami）' },
  { cmd: 'version', usage: 'version', desc: '查看网站当前版本号（别名 ver）' },
  { cmd: 'siteban', usage: 'siteban [原因]', desc: '封禁整个网站：所有用户只能停在锁站登录页，需管理员密码解锁' },
  { cmd: 'siteunlock', usage: 'siteunlock', desc: '解除整站封禁（也可以管理员重新登录自动解锁）' },
  { cmd: 'sitestatus', usage: 'sitestatus', desc: '查看网站封禁状态与原因' },
  { cmd: 'users', usage: 'users [关键词]', desc: '列出注册用户，可按用户名、年级、邮箱或编号筛选' },
  { cmd: 'online', usage: 'online [关键词]', desc: '列出当前在线用户' },
  { cmd: 'stats', usage: 'stats', desc: '统计注册、在线、封禁、禁词与帖子情况' },
  { cmd: 'ban', usage: 'ban <用户名> [原因]', desc: '封禁普通用户并立即将其踢下线' },
  { cmd: 'unban', usage: 'unban <用户名>', desc: '解除普通用户的封禁' },
  { cmd: 'vice', usage: 'vice <用户名>', desc: '任命副站长' },
  { cmd: 'unvice', usage: 'unvice <用户名>', desc: '取消副站长' },
  { cmd: 'words', usage: 'words [关键词]', desc: '列出禁词词库，可按关键词或编号筛选' },
  { cmd: 'addword', usage: 'addword <禁词>', desc: '向禁词库添加一个禁词，立即对所有内容生效' },
  { cmd: 'delword', usage: 'delword <编号|禁词>', desc: '按编号或词面删除一个禁词' },
  { cmd: 'posts', usage: 'posts [关键词]', desc: '列出社区帖子，可按编号、标题或作者筛选' },
  { cmd: 'delpost', usage: 'delpost <帖子编号>', desc: '删除任意一篇帖子（站长、副站长与开发者可用）' },
  { cmd: 'open', usage: 'open <页面>', desc: '打开后台页面：users / rewards / badges / help / announcements / shop' },
  { cmd: 'date', usage: 'date', desc: '显示当前北京时间' },
  { cmd: 'echo', usage: 'echo <文字>', desc: '原样输出文字' },
]

const ALIASES = {
  '?': 'help',
  cls: 'clear',
  whoami: 'me',
  ver: 'version',
  list: 'users',
  ls: 'users',
  find: 'users',
  site: 'sitestatus',
  lock: 'siteban',
  unlock: 'siteunlock',
  word: 'words',
  post: 'posts',
  rm: 'delpost',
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
  ...COMMANDS.map((item) => `  ${item.usage.padEnd(30, ' ')} ${item.desc}`),
  '',
  '提示：',
  '  · ↑ / ↓ 查看历史指令，Tab 自动补全指令名称',
  '  · 所有操作仍然经过后台二次密码验证和服务器权限校验',
  '  · 封禁网站后所有用户停在锁站登录页，管理员重新登录会自动解锁',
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
      text: `知理实验室 v${SITE_VERSION} · 管理指令台已连接\n当前身份：${roleLabel(user)}（${user?.username || ''}）\n输入 help 查看常用指令。`,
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
    const [wordData, postData, statusData] = await Promise.all([
      api('/api/admin/words').catch(() => ({ words: [] })),
      api('/api/admin/posts').catch(() => ({ posts: [] })),
      api('/api/site/status').catch(() => ({})),
    ])
    push(
      'output',
      [
        `网站版本：v${SITE_VERSION}（${SITE_RELEASE_NAME}）`,
        `网站封禁：${statusData.locked ? `已封禁（${statusData.reason || '无原因'}）` : '正常'}`,
        `注册用户：${users.length}`,
        `当前在线：${online}`,
        `已封禁账号：${banned}`,
        `管理账号：${managers}`,
        `留有邮箱：${withEmail}`,
        `禁词数量：${(wordData.words || []).length}`,
        `社区帖子：${(postData.posts || []).length}（最近 100 篇）`,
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

  async function handleSiteBan(reason) {
    const res = await api('/api/admin/site-lock', {
      method: 'POST',
      body: { locked: true, reason },
    })
    push(
      'success',
      `已封禁网站。所有用户只能停在锁站登录页，需要管理员账号密码解锁。${res.reason ? `\n原因：${res.reason}` : ''}`,
    )
    // 本机也会立刻进入锁站页；管理员重新输入账号密码即可解锁进入。
    window.dispatchEvent(new CustomEvent('site-lock-command', { detail: res.reason || reason || '' }))
  }

  async function handleSiteUnlock() {
    await api('/api/admin/site-lock', { method: 'POST', body: { locked: false } })
    push('success', '已解除整站封禁，网站恢复正常访问。')
  }

  async function showSiteStatus() {
    const data = await api('/api/site/status')
    push(
      'output',
      [
        `网站状态：${data.locked ? '已封禁' : '正常'}`,
        `封禁原因：${data.reason || '（无）'}`,
        `网站版本：v${data.version || SITE_VERSION}`,
      ].join('\n'),
    )
  }

  async function showWords(keyword) {
    const { words = [] } = await api('/api/admin/words')
    const text = keyword.trim().toLowerCase()
    const list = words.filter((w) => {
      if (!text) return true
      return String(w.id) === text || String(w.word).toLowerCase().includes(text)
    })
    if (!list.length) {
      push('muted', text ? `没有找到匹配「${keyword}」的禁词。` : '禁词库为空。')
      return
    }
    const lines = list.map((w) => `#${String(w.id).padEnd(3, ' ')} ${w.word}`)
    push('output', `禁词库（${list.length}）\n${lines.join('\n')}`)
  }

  async function addWord(word) {
    const text = word.trim()
    if (!text) {
      push('error', '用法：addword <禁词>')
      return
    }
    const res = await api('/api/admin/words', { method: 'POST', body: { word: text } })
    push('success', `已添加禁词「${res.word?.word || text}」（编号 #${res.word?.id ?? '?'}），立即生效。`)
  }

  async function delWord(targetInput) {
    const target = targetInput.trim()
    if (!target) {
      push('error', '用法：delword <编号|禁词>')
      return
    }
    const { words = [] } = await api('/api/admin/words')
    const found =
      words.find((w) => String(w.id) === target) ||
      words.find((w) => String(w.word).toLowerCase() === target.toLowerCase())
    if (!found) {
      push('error', `找不到禁词：${target}`)
      return
    }
    await api(`/api/admin/words/${found.id}`, { method: 'DELETE' })
    push('success', `已删除禁词「${found.word}」（编号 #${found.id}）。`)
  }

  async function showPosts(keyword) {
    const text = keyword.trim()
    const row = await api(`/api/admin/posts${text ? `?keyword=${encodeURIComponent(text)}` : ''}`)
    const posts = row.posts || []
    if (!posts.length) {
      push('muted', text ? `没有找到匹配「${keyword}」的帖子。` : '社区还没有帖子。')
      return
    }
    const lines = posts.map(
      (p) => `#${String(p.id).padEnd(4, ' ')} ${p.title}  —— @${p.username}  ${p.created_at || ''}`,
    )
    push('output', `社区帖子（${posts.length}）\n${lines.join('\n')}`)
  }

  async function deletePost(targetInput) {
    const raw = targetInput.trim().replace(/^#/, '')
    const id = Number(raw.split(/\s+/)[0])
    if (!Number.isInteger(id) || id <= 0) {
      push('error', '用法：delpost <帖子编号>（可先用 posts 查看编号）')
      return
    }
    await api(`/api/admin/posts/${id}`, { method: 'DELETE' })
    push('success', `已删除帖子 #${id}，相关评论和点赞也一并删除。`)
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
            `网站版本：v${SITE_VERSION}`,
            '后台验证：已通过登录密码验证（当前标签页 2 小时内有效）',
          ].join('\n'),
        )
      } else if (cmd === 'version') {
        push('output', `知理实验室 v${SITE_VERSION}\n${SITE_RELEASE_NAME}`)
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
      } else if (cmd === 'siteban') {
        await handleSiteBan(args)
      } else if (cmd === 'siteunlock') {
        await handleSiteUnlock()
      } else if (cmd === 'sitestatus') {
        await showSiteStatus()
      } else if (cmd === 'words') {
        await showWords(args)
      } else if (cmd === 'addword') {
        await addWord(args)
      } else if (cmd === 'delword') {
        await delWord(args)
      } else if (cmd === 'posts') {
        await showPosts(args)
      } else if (cmd === 'delpost') {
        await deletePost(args)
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
    // 输入法组合期间方向键、Tab 属于输入法操作，不触发指令历史和补全。
    if (event.isComposing || event.keyCode === 229 || event.which === 229) return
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
          <span className="admin-console-sub">Admin Command Console · v{SITE_VERSION}</span>
        </div>
        <div className="admin-console-quick">
          {['help', 'users', 'online', 'stats', 'words', 'posts', 'version'].map((cmd) => (
            <button key={cmd} type="button" onClick={() => run(cmd)} disabled={busy}>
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
          placeholder="输入指令，例如 help / siteban / addword / posts"
          autoComplete="off"
          autoCorrect="off"
          autoCapitalize="off"
          spellCheck={false}
          enterKeyHint="send"
          inputMode="text"
          aria-label="指令输入框"
        />
        <button type="submit" className="btn primary small" disabled={busy || !value.trim()}>
          执行
        </button>
      </form>
    </section>
  )
}
