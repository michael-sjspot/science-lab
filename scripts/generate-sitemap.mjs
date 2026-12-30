// 根据课程数据生成 sitemap.xml 与 robots.txt，构建前自动运行。
import fs from 'node:fs/promises'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import { SUBJECTS, DEMO_LIST } from '../client/src/data/subjects.js'

const __dirname = path.dirname(fileURLToPath(import.meta.url))
const root = path.join(__dirname, '..')
const publicDir = path.join(root, 'client', 'public')
const SITE = (process.env.SITE_URL || 'https://www.science-lab.cn').replace(/\/+$/, '')

await fs.mkdir(publicDir, { recursive: true })

const today = new Date().toISOString().slice(0, 10)

const entries = [
  { loc: `${SITE}/`, changefreq: 'daily', priority: '1.0' },
  { loc: `${SITE}/workshop`, changefreq: 'weekly', priority: '0.9' },
  { loc: `${SITE}/practice`, changefreq: 'weekly', priority: '0.8' },
  { loc: `${SITE}/textbooks`, changefreq: 'weekly', priority: '0.8' },
  { loc: `${SITE}/exams`, changefreq: 'weekly', priority: '0.8' },
  { loc: `${SITE}/game`, changefreq: 'weekly', priority: '0.8' },
  { loc: `${SITE}/chinese-words`, changefreq: 'weekly', priority: '0.8' },
  { loc: `${SITE}/community`, changefreq: 'daily', priority: '0.8' },
  { loc: `${SITE}/announcements`, changefreq: 'weekly', priority: '0.6' },
  { loc: `${SITE}/badges`, changefreq: 'monthly', priority: '0.6' },
  ...SUBJECTS.map((s) => ({
    loc: `${SITE}/s/${s.id}`,
    changefreq: 'weekly',
    priority: '0.9',
  })),
  ...DEMO_LIST.map((demo) => ({
    loc: `${SITE}/s/${demo.subjectId}/${demo.id}`,
    changefreq: 'monthly',
    priority: demo.kind === 'lesson' ? '0.6' : '0.7',
  })),
]

const urls = entries
  .map(
    (entry) =>
      `  <url>\n    <loc>${entry.loc}</loc>\n    <lastmod>${today}</lastmod>\n    <changefreq>${entry.changefreq}</changefreq>\n    <priority>${entry.priority}</priority>\n  </url>`,
  )
  .join('\n')

const xml = `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls}\n</urlset>\n`

await fs.writeFile(path.join(publicDir, 'sitemap.xml'), xml, 'utf8')

const robots = `User-agent: *\nAllow: /\nDisallow: /admin/\nDisallow: /api/\n\nSitemap: ${SITE}/sitemap.xml\n`
await fs.writeFile(path.join(publicDir, 'robots.txt'), robots, 'utf8')

console.log(`[sitemap] 已生成 ${entries.length} 条 URL → client/public/sitemap.xml`)
