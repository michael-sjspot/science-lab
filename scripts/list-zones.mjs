import fs from 'node:fs'
import os from 'node:os'
import path from 'node:path'

const ACCOUNT_ID = '2c9a8ee694f22cb014966d5b77e9afb8'
const configPath = path.join(
  process.env.APPDATA || path.join(os.homedir(), 'AppData', 'Roaming'),
  'xdg.config',
  '.wrangler',
  'config',
  'default.toml',
)
const token = fs.readFileSync(configPath, 'utf8').match(/oauth_token\s*=\s*"([^"]+)"/)?.[1]
const headers = { Authorization: `Bearer ${token}` }

const endpoints = [
  `/accounts/${ACCOUNT_ID}/workers/subdomain`,
  `/accounts/${ACCOUNT_ID}/workers/scripts`,
  `/accounts/${ACCOUNT_ID}/workers/scripts/science-lab/subdomain`,
]

for (const endpoint of endpoints) {
  const res = await fetch('https://api.cloudflare.com/client/v4' + endpoint, { headers })
  const data = await res.json()
  const summary = Array.isArray(data.result)
    ? data.result.map((r) => r.id).slice(0, 10)
    : data.result
  console.log(endpoint, res.status, data.success, JSON.stringify(summary)?.slice(0, 500))
}
