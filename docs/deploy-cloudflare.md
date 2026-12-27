# 部署到 Cloudflare（Workers + D1）

后端已经移植为 Cloudflare Worker，前端仍由原来的 Vite 项目构建，构建产物作为 Workers 静态资源一起发布。
线上结构：

```
https://<worker 域名>/            → client/dist 静态文件（前端）
https://<worker 域名>/api/*       → Worker（原来的 Express 接口，数据库换成 D1）
```

## 目录说明

| 路径 | 作用 |
| --- | --- |
| `worker/src/index.js` | Worker 入口，包含全部 `/api/*` 路由 |
| `worker/src/auth.js` | JWT（WebCrypto HS256）与密码哈希（PBKDF2，兼容旧 bcrypt） |
| `worker/src/db.js` | 把 D1 包装成 `all/get/run/batch` 异步查询 |
| `worker/src/badges.js` / `economy.js` | 徽章、经验、铜币、加成逻辑 |
| `worker/migrations/` | D1 建表与初始种子数据 |
| `wrangler.jsonc` | Workers 配置（静态资源、D1 绑定、`nodejs_compat`） |
| `scripts/export-d1.mjs` | 把本地 `server/data.db` 导出成可导入 D1 的 SQL |
| `scripts/smoke-test.mjs` | 针对 Worker 的接口冒烟测试 |

## 首次部署

1. 安装 Worker 依赖并登录 Cloudflare：

   ```bash
   npm --prefix worker install
   npx wrangler login
   ```

2. 创建 D1 数据库，把输出的 `database_id` 填进 `wrangler.jsonc`：

   ```bash
   npx wrangler d1 create science-lab
   ```

3. 建表并写入初始数据：

   ```bash
   npx wrangler d1 migrations apply science-lab --remote
   ```

4. 迁移本地旧数据（可选，会先清空上面几张表的种子数据再写入真实数据）：

   ```bash
   node scripts/export-d1.mjs
   npx wrangler d1 execute science-lab --remote --file=worker/data/import.sql
   ```

5. 设置 JWT 密钥（生产环境务必换成长随机串）：

   ```bash
   npx wrangler secret put JWT_SECRET
   ```

6. 构建前端并发布：

   ```bash
   npm --prefix client run build
   npx wrangler deploy
   ```

发布成功后会输出一个 `https://science-lab.<你的子域>.workers.dev` 地址。

## 日常更新

```bash
npm --prefix client run build
npx wrangler d1 migrations apply science-lab --remote   # 有新迁移时执行，幂等可重复
npx wrangler deploy
```

只改后端时，直接 `npx wrangler deploy` 即可。

发版后可用 `node scripts/smoke-test-prod.mjs` 检查线上健康状态、robots / sitemap、安全头与商店商品数量。静态资源缓存与安全响应头由 `client/public/_headers` 控制（构建时复制到 `client/dist/_headers`），Worker 只对 `/api/*` 在代码中补充安全头与 `Cache-Control: no-store`。

## 本地开发

```bash
npm --prefix client run build        # Worker 需要 client/dist 作为静态资源
npx wrangler dev --local
```

首次本地运行需要先建本地 D1：

```bash
npx wrangler d1 migrations apply science-lab --local
node scripts/export-d1.mjs
npx wrangler d1 execute science-lab --local --file=worker/data/import.sql
```

本地密钥放在 `.dev.vars`（已加入 `.gitignore`）：

```
JWT_SECRET=science-lab-local-dev-secret-change-me
```

冒烟测试：

```bash
node scripts/smoke-test.mjs
```

原来的 Express 版本（`server/`）仍然保留，可以继续用 `npm start` 跑本地 Node 环境。

## 注意事项

- **实时推送**：原来的 SSE 依赖进程内内存，Worker 是无状态多实例，`/api/stream` 改为定时轮询 D1（约 15 秒一次心跳，单连接最长约 5 分钟后由浏览器自动重连），在线状态、新帖、新私信、新站内信依然能推送到前端。
- **密码哈希**：新注册账号使用 PBKDF2-SHA256（10000 轮，为了适配 Workers 免费套餐 10ms CPU 限制）。旧账号的 bcrypt 哈希在登录成功时会自动升级为 PBKDF2。
  - bcrypt 校验大约需要几百毫秒 CPU，**在 Workers 免费套餐上大概率会超时**。如果旧账号登录报 500/CPU 超限，可升级到 Workers Paid（$5/月），或让这些账号用新密码重新注册。
- **事务**：D1 不支持 `BEGIN/COMMIT`，购买商品、使用道具等操作改成了「先扣款、失败再补偿」的写法。
- **数据量**：D1 免费套餐足够这个站点的规模；`/api/admin/users` 会为每个用户额外查询一次在线状态，用户数很多时可以再优化。
