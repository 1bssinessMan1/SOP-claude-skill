---
description: 生成 CI/CD Pipeline 配置
---

# create_ci_pipeline 执行脚本

## 输入参数收集

| 参数 | 必填 | 说明 |
|------|------|------|
| language | ✅ | 编程语言 |
| test_command | ❌ | 测试命令，默认根据语言推断 |
| build_command | ❌ | 构建命令 |
| deploy_command | ❌ | 部署命令 |
| container_registry | ❌ | 镜像仓库 (docker.io/gcr.io/ecr) |

---

## 执行步骤

### 步骤 1：确定 CI 平台

默认生成 GitHub Actions，同时提供其他平台模板。

### 步骤 2：生成 GitHub Actions Workflow

```yaml
# .github/workflows/ci.yml
name: CI/CD Pipeline

on:
  push:
    branches: [main, develop]
  pull_request:
    branches: [main]

env:
  NODE_VERSION: '20'  # 或 PYTHON_VERSION / GO_VERSION
  REGISTRY: {container_registry}
  IMAGE_NAME: ${{ github.repository }}

jobs:
  # ============ 构建与测试 ============
  build-and-test:
    runs-on: ubuntu-latest
    steps:
      - name: Checkout
        uses: actions/checkout@v4
      
      - name: Setup Node.js
        uses: actions/setup-node@v4
        with:
          node-version: ${{ env.NODE_VERSION }}
          cache: 'npm'
      
      - name: Install dependencies
        run: npm ci
      
      - name: Run linter
        run: npm run lint
      
      - name: Run tests
        run: {test_command}
      
      - name: Upload coverage
        uses: codecov/codecov-action@v3
        with:
          token: ${{ secrets.CODECOV_TOKEN }}

  # ============ 安全扫描 ============
  security-scan:
    runs-on: ubuntu-latest
    needs: build-and-test
    steps:
      - name: Checkout
        uses: actions/checkout@v4
      
      - name: Run SAST (CodeQL)
        uses: github/codeql-action/analyze@v2
        with:
          languages: javascript  # 或 python, go
      
      - name: Run dependency scan
        uses: snyk/actions/node@master  # 或 python, golang
        env:
          SNYK_TOKEN: ${{ secrets.SNYK_TOKEN }}
        with:
          args: --severity-threshold=high

  # ============ 构建镜像 ============
  build-image:
    runs-on: ubuntu-latest
    needs: [build-and-test, security-scan]
    if: github.event_name == 'push' && github.ref == 'refs/heads/main'
    permissions:
      contents: read
      packages: write
    steps:
      - name: Checkout
        uses: actions/checkout@v4
      
      - name: Set up Docker Buildx
        uses: docker/setup-buildx-action@v3
      
      - name: Login to Container Registry
        uses: docker/login-action@v3
        with:
          registry: ${{ env.REGISTRY }}
          username: ${{ github.actor }}
          password: ${{ secrets.GITHUB_TOKEN }}
      
      - name: Extract metadata
        id: meta
        uses: docker/metadata-action@v5
        with:
          images: ${{ env.REGISTRY }}/${{ env.IMAGE_NAME }}
          tags: |
            type=sha
            type=ref,event=branch
            type=semver,pattern={{version}}
      
      - name: Build and push
        uses: docker/build-push-action@v5
        with:
          context: .
          push: true
          tags: ${{ steps.meta.outputs.tags }}
          labels: ${{ steps.meta.outputs.labels }}
          cache-from: type=gha
          cache-to: type=gha,mode=max

  # ============ 部署 ============
  deploy:
    runs-on: ubuntu-latest
    needs: build-image
    environment: production
    steps:
      - name: Checkout
        uses: actions/checkout@v4
      
      - name: Deploy to Kubernetes
        run: |
          # 配置 kubectl
          echo "${{ secrets.KUBECONFIG }}" | base64 -d > kubeconfig
          export KUBECONFIG=kubeconfig
          
          # 更新镜像
          kubectl set image deployment/{app-name} {app-name}=${{ env.REGISTRY }}/${{ env.IMAGE_NAME }}:sha-${{ github.sha }}
          
          # 等待部署完成
          kubectl rollout status deployment/{app-name}
```

### 步骤 3：语言特定配置

**Node.js:**
```yaml
- name: Setup Node.js
  uses: actions/setup-node@v4
  with:
    node-version: '20'
    cache: 'npm'
- run: npm ci
- run: npm test
- run: npm run build
```

**Python:**
```yaml
- name: Setup Python
  uses: actions/setup-python@v5
  with:
    python-version: '3.11'
    cache: 'pip'
- run: pip install -r requirements.txt
- run: pytest --cov
- run: python -m build
```

**Go:**
```yaml
- name: Setup Go
  uses: actions/setup-go@v5
  with:
    go-version: '1.21'
    cache: true
- run: go mod download
- run: go test -v -race -coverprofile=coverage.out ./...
- run: go build -o app ./cmd/server
```

### 步骤 4：添加 Quality Gates

```yaml
  quality-gate:
    runs-on: ubuntu-latest
    needs: build-and-test
    steps:
      - name: Check coverage threshold
        run: |
          COVERAGE=$(cat coverage/coverage-summary.json | jq '.total.lines.pct')
          if (( $(echo "$COVERAGE < 80" | bc -l) )); then
            echo "Coverage $COVERAGE% is below 80% threshold"
            exit 1
          fi
      
      - name: Check for critical vulnerabilities
        run: |
          CRITICAL=$(snyk test --json | jq '.vulnerabilities | map(select(.severity == "critical")) | length')
          if [ "$CRITICAL" -gt 0 ]; then
            echo "Found $CRITICAL critical vulnerabilities"
            exit 1
          fi
```

---

## 输出格式

```json
{
  "status": "success",
  "files": [
    {
      "path": ".github/workflows/ci.yml",
      "content": "..."
    },
    {
      "path": ".github/workflows/codeql.yml",
      "content": "..."
    }
  ],
  "metadata": {
    "ci_provider": "github-actions",
    "stages": ["build", "test", "scan", "publish", "deploy"],
    "quality_gates": ["coverage", "security"]
  }
}
```
