// D1 访问层：把 node:sqlite 的同步用法改成等价的 async 调用。
// 用法：const db = createDb(env.DB)
//   await db.all(sql, ...args)  -> 行数组
//   await db.get(sql, ...args)  -> 第一行或 null
//   await db.run(sql, ...args)  -> { changes, lastInsertRowid }
//   await db.batch([{ sql, args }, ...]) -> 按顺序原子执行

function normalize(value) {
  if (value === undefined) return null
  if (typeof value === 'boolean') return value ? 1 : 0
  return value
}

function bind(stmt, args) {
  const values = args.map(normalize)
  return values.length ? stmt.bind(...values) : stmt
}

function metaOf(result) {
  const meta = result?.meta || {}
  return {
    changes: Number(meta.changes ?? 0),
    lastInsertRowid: Number(meta.last_row_id ?? 0),
  }
}

export function createDb(d1) {
  return {
    async all(sql, ...args) {
      const result = await bind(d1.prepare(sql), args).all()
      return result.results || []
    },

    async get(sql, ...args) {
      return (await bind(d1.prepare(sql), args).first()) ?? null
    },

    async run(sql, ...args) {
      return metaOf(await bind(d1.prepare(sql), args).run())
    },

    async batch(statements) {
      const prepared = statements.map(({ sql, args = [] }) => bind(d1.prepare(sql), args))
      const results = await d1.batch(prepared)
      return results.map(metaOf)
    },
  }
}
