// 把本地 server/data.db 导出成可导入 Cloudflare D1 的 SQL 文件。
// 用法：node scripts/export-d1.mjs [输出文件]
import { DatabaseSync } from 'node:sqlite'
import fs from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'

const root = path.dirname(path.dirname(fileURLToPath(import.meta.url)))
const source = path.join(root, 'server', 'data.db')
const target = process.argv[2] || path.join(root, 'worker', 'data', 'import.sql')

if (!fs.existsSync(source)) {
  console.error(`找不到数据库：${source}`)
  process.exit(1)
}

const db = new DatabaseSync(source)
// 先把 WAL 里的数据合并回主库，保证导出的是最新状态
db.prepare('PRAGMA wal_checkpoint(TRUNCATE)').all()

const tables = db
  .prepare("SELECT name FROM sqlite_master WHERE type = 'table' AND name NOT LIKE 'sqlite_%'")
  .all()
  .map((row) => row.name)

// 按外键依赖排序：先父表后子表
const preferred = [
  'users',
  'posts',
  'comments',
  'likes',
  'progress',
  'experiments',
  'messages',
  'chat_messages',
  'friendships',
  'practice_attempts',
  'user_badges',
  'shop_items',
  'inventory',
  'user_buffs',
  'announcements',
]
const ordered = [
  ...preferred.filter((name) => tables.includes(name)),
  ...tables.filter((name) => !preferred.includes(name)).sort(),
]

function quoteIdent(name) {
  return `"${name.replace(/"/g, '""')}"`
}

function literal(value) {
  if (value === null || value === undefined) return 'NULL'
  if (typeof value === 'number' || typeof value === 'bigint') return String(value)
  if (value instanceof Uint8Array) {
    return `X'${Array.from(value, (b) => b.toString(16).padStart(2, '0')).join('')}'`
  }
  return `'${String(value).replace(/'/g, "''")}'`
}

const out = []
out.push('-- 由 scripts/export-d1.mjs 生成，把本地 data.db 的数据导入 D1')
out.push('')

for (const table of [...ordered].reverse()) {
  out.push(`DELETE FROM ${quoteIdent(table)};`)
}

let rowsTotal = 0
for (const table of ordered) {
  const rows = db.prepare(`SELECT * FROM ${quoteIdent(table)} ORDER BY rowid`).all()
  if (!rows.length) continue
  const columns = Object.keys(rows[0])
  out.push('')
  out.push(`-- ${table}：${rows.length} 行`)
  for (const row of rows) {
    const values = columns.map((column) => literal(row[column])).join(', ')
    out.push(
      `INSERT INTO ${quoteIdent(table)} (${columns.map(quoteIdent).join(', ')}) VALUES (${values});`,
    )
  }
  rowsTotal += rows.length
}

out.push('')

fs.mkdirSync(path.dirname(target), { recursive: true })
fs.writeFileSync(target, out.join('\n'), 'utf8')

console.log(`已导出 ${rowsTotal} 行数据 → ${target}`)
