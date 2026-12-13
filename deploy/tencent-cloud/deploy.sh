#!/usr/bin/env bash
# 在服务器上运行：一键构建并启动（需要已安装 Docker）
set -euo pipefail
cd "$(dirname "$0")"

if [ ! -f .env ]; then
  echo "缺少 .env，请先执行：cp .env.example .env 并填写 DOMAIN / JWT_SECRET"
  exit 1
fi

if ! command -v docker >/dev/null 2>&1; then
  echo "没有检测到 Docker，请先安装："
  echo "  curl -fsSL https://get.docker.com | sh"
  exit 1
fi

mkdir -p data

echo "==> 构建并启动容器"
docker compose up -d --build

echo "==> 当前状态"
docker compose ps
echo
echo "稍等 1-2 分钟，Caddy 申请证书成功后访问：https://$(grep -E '^DOMAIN=' .env | cut -d= -f2-)"
