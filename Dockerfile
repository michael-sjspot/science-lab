# 知理实验室 · 单容器镜像（前端构建 + 后端同源托管）
FROM node:24-bookworm-slim

WORKDIR /app

# 国内部署可换成官方源：--build-arg NPM_REGISTRY=https://registry.npmjs.org
ARG NPM_REGISTRY=https://registry.npmmirror.com
RUN npm config set registry "$NPM_REGISTRY"

# 先装依赖，利用镜像层缓存
COPY client/package.json client/package-lock.json ./client/
COPY server/package.json server/package-lock.json ./server/
RUN cd client && npm ci --include=dev --no-audit --no-fund \
 && cd ../server && npm ci --no-audit --no-fund

# 再拷源码并构建前端
COPY client ./client
COPY server ./server
COPY scripts ./scripts

RUN cd client && npm run build

ENV NODE_ENV=production
ENV PORT=7860
EXPOSE 7860

CMD ["node", "server/src/index.js"]
