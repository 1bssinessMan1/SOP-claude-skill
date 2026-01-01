# SOP Skill 使用指南

本文档提供了 SOP Skill 的详细使用说明和集成建议。

## 目录

1. [快速开始](#快速开始)
2. [Intent 调用方式](#intent-调用方式)
3. [工作流编排](#工作流编排)
4. [集成建议](#集成建议)
5. [最佳实践](#最佳实践)

---

## 快速开始

### 调用单个 Intent

```json
{
  "intent": "init_project",
  "input": {
    "project_name": "my-awesome-project",
    "description": "一个基于 Node.js 的微服务项目",
    "language": "nodejs",
    "framework": "express",
    "database": "postgresql",
    "deployment_target": "kubernetes",
    "project_scale": "medium",
    "compliance": ["gdpr"]
  }
}
```

### 预期输出格式

每个 Intent 返回标准化的 JSON 输出：

```json
{
  "status": "success",
  "human_readable": "## 项目初始化完成\n...",
  "artifacts": {
    "files": [
      {
        "path": "README.md",
        "content": "# my-awesome-project...",
        "language": "markdown",
        "executable": false
      }
    ]
  },
  "metadata": {
    "tags": ["project", "init", "nodejs"],
    "estimated_time": "5m"
  }
}
```

---

## Intent 调用方式

### 方式 1：直接调用

直接提供 Intent 名称和输入参数：

```
请执行 init_project Intent，参数如下：
- project_name: my-project
- language: python
- framework: fastapi
```

### 方式 2：自然语言描述

使用自然语言描述需求，系统自动识别 Intent：

```
请帮我初始化一个 Python FastAPI 项目，
项目名称是 user-service，需要连接 PostgreSQL 数据库，
最终部署到 Kubernetes。
```

### 方式 3：工作流调用

调用预定义的工作流：

```json
{
  "workflow": "init_workflow",
  "input": {
    "project_name": "my-project",
    "language": "nodejs",
    "framework": "express"
  }
}
```

---

## 工作流编排

### 示例：完整项目初始化

```
1. init_project → 生成项目骨架
2. init_repository → 配置 Git 仓库
3. create_architecture_diagram → 设计系统架构
4. generate_api_spec → 定义 API 规范
5. create_ci_pipeline → 配置 CI/CD
6. generate_dockerfile → 容器化配置
7. scaffold_module → 生成模块代码
8. create_unit_tests → 生成测试
9. create_monitoring_dashboard → 监控配置
10. generate_runbook → 运维手册
```

### 工作流控制选项

- **allow_interrupt**: 允许中途暂停
- **dry_run**: 预览模式，不实际写入文件
- **preview_mode**: 显示即将执行的操作
- **require_approval_before_write**: 写入前需要确认

---

## 集成建议

### 文件写入

推荐使用 GitHub API 或本地 Git 操作：

```bash
# 使用 gh cli 创建仓库
gh repo create <repo-name> --private

# 提交生成的文件
git add .
git commit -m "feat: initial project setup via SOP Skill"
git push origin main
```

### 权限需求

| 操作 | 所需权限 |
|------|----------|
| 创建仓库 | `repo` scope |
| 配置 Secrets | `admin:repo` scope |
| 设置 Webhooks | `admin:repo_hook` scope |

### 日志与审计

每个 Intent 调用应记录：
- 输入参数（脱敏）
- 输出摘要
- 执行时间
- 调用者信息

---

## 最佳实践

### 1. 循序渐进

从小项目开始，逐步添加复杂性：

```
small → medium → large
```

### 2. 模块化设计

将大型项目拆分为多个模块，分别调用 `scaffold_module`。

### 3. 定期更新

- 定期运行 `run_dependency_scan` 检查依赖
- 定期运行 `run_security_audit` 检查安全
- 发布后调用 `post_release_retrospective` 复盘

### 4. 文档同步

每次变更后更新：
- API 文档（`generate_api_spec`）
- 运维手册（`generate_runbook`）
- 发布说明（`create_release_notes`）

---

## 常见问题

### Q: 如何自定义输出格式？

在 Intent 调用时指定输出偏好：

```json
{
  "output_preferences": {
    "format": "markdown",
    "include_examples": true,
    "verbosity": "detailed"
  }
}
```

### Q: 如何处理错误？

所有 Intent 返回标准错误格式：

```json
{
  "status": "error",
  "error": {
    "code": "INVALID_INPUT",
    "message": "Missing required field: project_name",
    "details": {}
  }
}
```

### Q: 如何扩展 Intent？

1. 在 `intents/` 目录创建新的 JSON 文件
2. 在 `skill.json` 的 `intents` 数组中添加新 Intent 名称
3. 可选：创建对应的模板文件

---

## 更新日志

| 版本 | 日期 | 变更内容 |
|------|------|----------|
| 1.0.0 | 2026-01-01 | 初始版本，包含 22 个 Intent |
