---
description: 初始化仓库配置文件
---

# init_repository 执行脚本

## 输入参数收集

| 参数 | 必填 | 说明 |
|------|------|------|
| repo_name | ✅ | 仓库名称 |
| license_type | ❌ | 许可证类型 (MIT/Apache-2.0/GPL-3.0) |
| branch_strategy | ❌ | 分支策略 (gitflow/github-flow/trunk-based) |
| ci_provider | ❌ | CI 提供商 (github-actions/gitlab-ci/jenkins) |

---

## 执行步骤

### 步骤 1：生成 .gitignore

根据语言自动选择模板：

**Node.js:**
```gitignore
# Dependencies
node_modules/
package-lock.json
yarn.lock

# Build
dist/
build/
*.tsbuildinfo

# IDE
.idea/
.vscode/
*.swp

# Environment
.env
.env.local
.env.*.local

# Logs
logs/
*.log
npm-debug.log*

# Testing
coverage/
.nyc_output/

# OS
.DS_Store
Thumbs.db
```

### 步骤 2：生成 PR 模板

```markdown
<!-- .github/pull_request_template.md -->

## 描述
<!-- 简要描述这个 PR 做了什么 -->

## 变更类型
- [ ] 🐛 Bug 修复
- [ ] ✨ 新功能
- [ ] 🔧 重构
- [ ] 📝 文档更新
- [ ] 🎨 样式调整
- [ ] ⚡ 性能优化
- [ ] 🧪 测试相关

## 关联 Issue
Fixes #

## 检查清单
- [ ] 代码已通过 lint 检查
- [ ] 已添加/更新相关测试
- [ ] 已更新相关文档
- [ ] 变更已在本地测试通过

## 截图（如适用）
<!-- 如有 UI 变更，请附上截图 -->

## 其他说明
<!-- 任何需要 reviewer 注意的事项 -->
```

### 步骤 3：生成 Issue 模板

**Bug Report:**
```markdown
<!-- .github/ISSUE_TEMPLATE/bug_report.md -->
---
name: Bug Report
about: 报告一个问题
title: '[BUG] '
labels: bug
assignees: ''
---

## 问题描述
<!-- 清晰简洁地描述问题 -->

## 复现步骤
1. 
2. 
3. 

## 预期行为
<!-- 你期望发生什么 -->

## 实际行为
<!-- 实际发生了什么 -->

## 环境信息
- OS: [e.g. macOS 14.0]
- Browser: [e.g. Chrome 120]
- Version: [e.g. 1.0.0]

## 截图/日志
<!-- 如果适用，添加截图或日志 -->

## 其他信息
<!-- 任何其他相关信息 -->
```

**Feature Request:**
```markdown
<!-- .github/ISSUE_TEMPLATE/feature_request.md -->
---
name: Feature Request
about: 建议一个新功能
title: '[FEATURE] '
labels: enhancement
assignees: ''
---

## 功能描述
<!-- 清晰简洁地描述你想要的功能 -->

## 使用场景
<!-- 描述这个功能会如何帮助你 -->

## 建议方案
<!-- 如果有的话，描述你建议的解决方案 -->

## 替代方案
<!-- 描述你考虑过的其他方案 -->

## 其他信息
<!-- 任何其他相关信息 -->
```

### 步骤 4：生成分支策略文档

**GitHub Flow:**
```markdown
## 分支策略: GitHub Flow

### 主要分支
- `main`: 生产分支，始终保持可部署状态

### 工作流程
1. 从 `main` 创建功能分支
2. 在功能分支上开发并提交
3. 开启 Pull Request
4. Code Review
5. 合并到 `main`
6. 自动部署到生产环境

### 分支命名规范
- `feature/xxx`: 新功能
- `fix/xxx`: Bug 修复
- `docs/xxx`: 文档更新
- `refactor/xxx`: 代码重构
```

**GitFlow:**
```markdown
## 分支策略: GitFlow

### 主要分支
- `main`: 生产分支
- `develop`: 开发分支

### 辅助分支
- `feature/*`: 功能开发
- `release/*`: 发布准备
- `hotfix/*`: 紧急修复

### 工作流程
1. 从 `develop` 创建 `feature/xxx`
2. 开发完成合并回 `develop`
3. 从 `develop` 创建 `release/x.x.x`
4. 测试通过后合并到 `main` 和 `develop`
5. 在 `main` 上打 tag
```

### 步骤 5：生成 LICENSE

**MIT:**
```
MIT License

Copyright (c) {year} {author}

Permission is hereby granted, free of charge, to any person obtaining a copy
of this software and associated documentation files (the "Software"), to deal
in the Software without restriction, including without limitation the rights
to use, copy, modify, merge, publish, distribute, sublicense, and/or sell
copies of the Software, and to permit persons to whom the Software is
furnished to do so, subject to the following conditions:

The above copyright notice and this permission notice shall be included in all
copies or substantial portions of the Software.

THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR
IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY,
FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE
AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER
LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM,
OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN THE
SOFTWARE.
```

---

## 执行命令

// turbo
```bash
# 创建 GitHub 仓库
gh repo create {repo_name} --private --description "{description}"

# 初始化并推送
git init
git add .
git commit -m "chore: initial commit"
git branch -M main
git remote add origin https://github.com/{org}/{repo_name}.git
git push -u origin main
```

---

## 输出格式

```json
{
  "status": "success",
  "files": [
    {"path": ".gitignore", "content": "..."},
    {"path": "LICENSE", "content": "..."},
    {"path": "README.md", "content": "..."},
    {"path": "CONTRIBUTING.md", "content": "..."},
    {"path": ".github/pull_request_template.md", "content": "..."},
    {"path": ".github/ISSUE_TEMPLATE/bug_report.md", "content": "..."},
    {"path": ".github/ISSUE_TEMPLATE/feature_request.md", "content": "..."}
  ]
}
```
