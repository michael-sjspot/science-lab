# 部署到腾讯云（轻量应用服务器 + Docker + Caddy）

这套部署方式和 Cloudflare 版本无关，直接跑仓库里原有的 Express 后端（`server/`）和 Vite 前端（`client/`），
由 `Dockerfile` 一次性构建成单容器，Caddy 负责 HTTPS 和反向代理。

```
浏览器 → https://你的域名  → Caddy(443) → app 容器(Node, 7860) → client/dist + /api/*
```

## 一、买服务器

1. 打开 [腾讯云轻量应用服务器](https://console.cloud.tencent.com/lighthouse)
2. 地域选 **香港** 或 **新加坡**（不需要 ICP 备案，买完即可用域名访问）
3. 镜像选 **Ubuntu 24.04 LTS**，套餐 **2 核 2G / 40GB** 起
4. 购买后在控制台「防火墙」里放行：
   - `22`（SSH，通常默认已放行）
   - `80`（HTTP，Caddy 申请证书需要）
   - `443`（HTTPS）

> 如果一定要选上海/北京/广州，域名必须完成 ICP 备案后才能用 80/443 访问，没备案会被拦截。

## 二、解析域名

在 [DNSPod 控制台](https://console.dnspod.cn/) → 你的域名 → 记录管理，添加两条 A 记录：

| 主机记录 | 记录类型 | 记录值 |
| --- | --- | --- |
| `@` | A | 服务器公网 IP |
| `www` | A | 服务器公网 IP |

## 三、上传代码

在服务器上执行（推荐，后续更新方便）：

```bash
sudo mkdir -p /opt && cd /opt
# 如果有 Git 仓库地址：
git clone <你的仓库地址> science-lab
# 没有仓库就把本地目录用 scp 上传到 /opt/science-lab
```

本地用 scp 上传的方式：

```powershell
# 在本地项目根目录执行
scp -r . root@服务器IP:/opt/science-lab
```

> 上传时不需要带 `node_modules`，Docker 构建时会重新安装。

## 四、启动

```bash
cd /opt/science-lab/deploy/tencent-cloud
cp .env.example .env
vim .env          # 填写 DOMAIN 和 JWT_SECRET（随机 48 位以上）

# 安装 Docker（如果还没有）
curl -fsSL https://get.docker.com | sh

chmod +x deploy.sh
./deploy.sh
```

Caddy 会在 1–2 分钟内自动申请 Let's Encrypt 证书，然后访问 `https://你的域名` 即可。

> **关于裸域（不带 www）的 HTTPS 证书**：`Caddyfile` 默认让 `http://裸域` 只做 301 跳转到 `https://www`，不单独申请证书。这是因为在部分网络环境下 Let's Encrypt 的 http-01 多视角验证会读到异常响应，反复失败会触发 CA 限流（HTTP 429）。如果希望 `https://裸域` 也能直接访问，请改用 DNS-01 验证：用 DNSPod API Token 配合 acme.sh 或带 dnspod 插件的 Caddy 申请包含裸域与 www 的证书，再把 Caddyfile 的裸域块改为 `https://{$BARE_DOMAIN}` 并反代到 `app:7860`。

## 五、迁移现有数据（可选）

应用首次启动会自动建表并写入默认商品/公告。要保留现有账号和内容，
把本地已经 checkpoint 过的数据库上传到 `data/data.db`：

```bash
# 本地执行：先确保 WAL 内容合并回主库
node -e "const {DatabaseSync}=require('node:sqlite');const db=new DatabaseSync('server/data.db');db.prepare('PRAGMA wal_checkpoint(TRUNCATE)').all();db.close()"

scp server/data.db root@服务器IP:/opt/science-lab/deploy/tencent-cloud/data/data.db

# 服务器上重启一次
cd /opt/science-lab/deploy/tencent-cloud && docker compose restart app
```

## 六、日常更新

```bash
cd /opt/science-lab
git pull            # 或者重新 scp 覆盖
cd deploy/tencent-cloud && docker compose up -d --build
```

## 常见问题

- **证书申请失败**：确认域名 A 记录已生效（`dig 你的域名`）、防火墙已放行 80/443、服务器能访问外网；若只有裸域失败，可先保留默认的 301 跳转，或改用上文 DNS-01 验证。
- **SSE 不实时**：`Caddyfile` 里已经加了 `flush_interval -1`，不要删掉。
- **数据丢失**：`./data` 目录是挂载出来的，只要不删这个目录，容器重建数据都在；建议定期备份 `data/data.db`。
- **大陆访问慢**：香港/新加坡机器到大陆约 30–80ms，静态资源已经 gzip，正常使用没问题；如果要求极低延迟，只能备案后换大陆地域。
