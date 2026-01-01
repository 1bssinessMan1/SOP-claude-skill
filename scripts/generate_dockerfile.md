---
description: 生成 Dockerfile 和 docker-compose 配置
---

# generate_dockerfile 执行脚本

## 输入参数收集

| 参数 | 必填 | 说明 |
|------|------|------|
| language | ✅ | 编程语言 |
| framework | ❌ | 框架 |
| base_image_preferences | ❌ | 基础镜像偏好 (alpine/slim/distroless) |
| build_args | ❌ | 构建参数 |

---

## 执行步骤

### 步骤 1：选择基础镜像

| 语言 | Alpine | Slim | Distroless |
|------|--------|------|------------|
| Node.js | node:20-alpine | node:20-slim | gcr.io/distroless/nodejs20 |
| Python | python:3.11-alpine | python:3.11-slim | gcr.io/distroless/python3 |
| Go | golang:1.21-alpine | golang:1.21 | gcr.io/distroless/static |

### 步骤 2：生成多阶段 Dockerfile

**Node.js (Express/NestJS):**
```dockerfile
# ============ Build Stage ============
FROM node:20-alpine AS builder

WORKDIR /app

# 安装依赖
COPY package*.json ./
RUN npm ci --only=production && npm cache clean --force

# 复制源码并构建
COPY . .
RUN npm run build

# ============ Production Stage ============
FROM node:20-alpine AS production

# 安全：创建非 root 用户
RUN addgroup -g 1001 -S nodejs && \
    adduser -S nodejs -u 1001

WORKDIR /app

# 复制构建产物
COPY --from=builder --chown=nodejs:nodejs /app/dist ./dist
COPY --from=builder --chown=nodejs:nodejs /app/node_modules ./node_modules
COPY --from=builder --chown=nodejs:nodejs /app/package.json ./

# 设置环境变量
ENV NODE_ENV=production
ENV PORT=3000

# 切换到非 root 用户
USER nodejs

# 健康检查
HEALTHCHECK --interval=30s --timeout=3s --start-period=5s --retries=3 \
  CMD node -e "require('http').get('http://localhost:3000/health', (r) => r.statusCode === 200 ? process.exit(0) : process.exit(1))"

EXPOSE 3000

CMD ["node", "dist/main.js"]
```

**Python (FastAPI/Django):**
```dockerfile
# ============ Build Stage ============
FROM python:3.11-slim AS builder

WORKDIR /app

# 安装构建依赖
RUN apt-get update && apt-get install -y --no-install-recommends \
    build-essential \
    && rm -rf /var/lib/apt/lists/*

# 创建虚拟环境
RUN python -m venv /opt/venv
ENV PATH="/opt/venv/bin:$PATH"

# 安装 Python 依赖
COPY requirements.txt .
RUN pip install --no-cache-dir -r requirements.txt

# ============ Production Stage ============
FROM python:3.11-slim AS production

# 安全：创建非 root 用户
RUN groupadd -r appuser && useradd -r -g appuser appuser

WORKDIR /app

# 复制虚拟环境
COPY --from=builder /opt/venv /opt/venv
ENV PATH="/opt/venv/bin:$PATH"

# 复制应用代码
COPY --chown=appuser:appuser . .

# 切换到非 root 用户
USER appuser

# 健康检查
HEALTHCHECK --interval=30s --timeout=3s --start-period=5s --retries=3 \
  CMD curl -f http://localhost:8000/health || exit 1

EXPOSE 8000

CMD ["uvicorn", "main:app", "--host", "0.0.0.0", "--port", "8000"]
```

**Go:**
```dockerfile
# ============ Build Stage ============
FROM golang:1.21-alpine AS builder

WORKDIR /app

# 安装 CA 证书（用于 HTTPS 请求）
RUN apk add --no-cache ca-certificates tzdata

# 下载依赖
COPY go.mod go.sum ./
RUN go mod download

# 构建
COPY . .
RUN CGO_ENABLED=0 GOOS=linux go build -ldflags="-w -s" -o /app/server ./cmd/server

# ============ Production Stage ============
FROM scratch AS production

# 复制 CA 证书和时区数据
COPY --from=builder /etc/ssl/certs/ca-certificates.crt /etc/ssl/certs/
COPY --from=builder /usr/share/zoneinfo /usr/share/zoneinfo

# 复制二进制
COPY --from=builder /app/server /server

# 健康检查（需要在应用中实现 /health 端点）
# 注意：scratch 镜像没有 shell，无法使用 HEALTHCHECK

EXPOSE 8080

ENTRYPOINT ["/server"]
```

### 步骤 3：生成 docker-compose.yml

```yaml
version: '3.8'

services:
  app:
    build:
      context: .
      dockerfile: Dockerfile
      args:
        - NODE_ENV=development
    ports:
      - "3000:3000"
    environment:
      - DATABASE_URL=postgresql://postgres:password@db:5432/appdb
      - REDIS_URL=redis://redis:6379
      - NODE_ENV=development
    depends_on:
      db:
        condition: service_healthy
      redis:
        condition: service_started
    volumes:
      - .:/app
      - /app/node_modules
    networks:
      - app-network
    restart: unless-stopped

  db:
    image: postgres:15-alpine
    environment:
      - POSTGRES_USER=postgres
      - POSTGRES_PASSWORD=password
      - POSTGRES_DB=appdb
    volumes:
      - postgres_data:/var/lib/postgresql/data
    ports:
      - "5432:5432"
    healthcheck:
      test: ["CMD-SHELL", "pg_isready -U postgres"]
      interval: 5s
      timeout: 5s
      retries: 5
    networks:
      - app-network

  redis:
    image: redis:7-alpine
    ports:
      - "6379:6379"
    volumes:
      - redis_data:/data
    networks:
      - app-network

volumes:
  postgres_data:
  redis_data:

networks:
  app-network:
    driver: bridge
```

### 步骤 4：生成 docker-compose.override.yml

```yaml
# docker-compose.override.yml - 开发环境配置
version: '3.8'

services:
  app:
    build:
      target: builder  # 使用构建阶段，支持热重载
    volumes:
      - .:/app
      - /app/node_modules
    environment:
      - DEBUG=true
      - LOG_LEVEL=debug
    command: npm run dev
```

### 步骤 5：生成 .dockerignore

```
# Git
.git
.gitignore

# Dependencies
node_modules
__pycache__
*.pyc
.venv
vendor

# Build outputs
dist
build
*.egg-info

# IDE
.idea
.vscode
*.swp

# Testing
coverage
.coverage
.pytest_cache

# Docker
Dockerfile*
docker-compose*
.docker

# Misc
.env*
*.log
*.md
!README.md
```

---

## 最佳实践提示

```markdown
## Dockerfile 最佳实践

1. **多阶段构建**：减小最终镜像体积
2. **非 root 用户**：提高安全性
3. **健康检查**：支持容器编排健康管理
4. **最小化层数**：合并 RUN 命令
5. **使用 .dockerignore**：排除不必要文件
6. **固定版本**：避免使用 `latest` 标签
7. **清理缓存**：减小镜像体积
```

---

## 输出格式

```json
{
  "status": "success",
  "files": [
    {"path": "Dockerfile", "content": "..."},
    {"path": "docker-compose.yml", "content": "..."},
    {"path": "docker-compose.override.yml", "content": "..."},
    {"path": ".dockerignore", "content": "..."}
  ],
  "metadata": {
    "base_image": "node:20-alpine",
    "final_image_size": "~150MB",
    "stages": ["builder", "production"]
  }
}
```
