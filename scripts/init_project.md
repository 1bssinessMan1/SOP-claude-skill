---
description: 初始化项目骨架和交付清单
---

# init_project 执行脚本

## 输入参数收集

在执行前，请确保已收集以下信息：
| 参数 | 必填 | 说明 |
|------|------|------|
| project_name | ✅ | 项目名称（英文，小写，用 `-` 连接） |
| description | ❌ | 项目描述 |
| language | ❌ | 编程语言 (nodejs/python/go/java) |
| framework | ❌ | 框架 (express/fastapi/gin/spring-boot) |
| database | ❌ | 数据库 (postgresql/mysql/mongodb) |
| deployment_target | ❌ | 部署目标 (kubernetes/docker-compose/heroku) |
| project_scale | ❌ | 规模 (small/medium/large)，默认 medium |

---

## 执行步骤

### 步骤 1：创建目录结构

根据 `project_scale` 选择模板：

**Small 项目：**
```
{project_name}/
├── src/
│   └── index.{ext}
├── tests/
├── README.md
├── .gitignore
└── package.json / requirements.txt / go.mod
```

**Medium 项目：**
```
{project_name}/
├── src/
│   ├── controllers/
│   ├── services/
│   ├── models/
│   └── utils/
├── tests/
│   ├── unit/
│   └── integration/
├── config/
├── docs/
├── README.md
├── .gitignore
├── LICENSE
├── CONTRIBUTING.md
└── package.json / requirements.txt / go.mod
```

**Large 项目：**
```
{project_name}/
├── apps/
│   ├── api/
│   ├── worker/
│   └── admin/
├── packages/
│   ├── shared/
│   └── config/
├── infrastructure/
│   ├── terraform/
│   └── kubernetes/
├── docs/
│   ├── architecture/
│   ├── api/
│   └── runbooks/
├── tests/
│   ├── unit/
│   ├── integration/
│   └── e2e/
├── README.md
├── .gitignore
├── LICENSE
├── CONTRIBUTING.md
├── CODE_OF_CONDUCT.md
└── docker-compose.yml
```

### 步骤 2：生成核心文件

**README.md 模板：**
```markdown
# {project_name}

{description}

## 技术栈

- **语言**: {language}
- **框架**: {framework}
- **数据库**: {database}
- **部署**: {deployment_target}

## 快速开始

### 环境要求
- Node.js >= 18 / Python >= 3.10 / Go >= 1.21

### 安装
\`\`\`bash
# 安装依赖
npm install / pip install -r requirements.txt / go mod download
\`\`\`

### 运行
\`\`\`bash
npm run dev / python -m uvicorn main:app --reload / go run main.go
\`\`\`

## 目录结构

[根据上述模板填充]

## 贡献

请阅读 [CONTRIBUTING.md](CONTRIBUTING.md)

## 许可证

MIT License
```

**LICENSE (MIT) 模板：**
```
MIT License

Copyright (c) {year} {author}

Permission is hereby granted...
```

**CONTRIBUTING.md 模板：**
```markdown
# 贡献指南

感谢您考虑为本项目做出贡献！

## 如何贡献

1. Fork 本仓库
2. 创建功能分支 (`git checkout -b feature/AmazingFeature`)
3. 提交更改 (`git commit -m 'feat: add some amazing feature'`)
4. 推送分支 (`git push origin feature/AmazingFeature`)
5. 创建 Pull Request

## 代码规范

- 遵循项目现有的代码风格
- 添加必要的测试
- 更新相关文档

## 提交信息规范

使用 [Conventional Commits](https://www.conventionalcommits.org/)：
- `feat:` 新功能
- `fix:` 修复
- `docs:` 文档
- `style:` 格式
- `refactor:` 重构
- `test:` 测试
- `chore:` 构建/工具
```

### 步骤 3：生成初始 PRD 摘要

```markdown
## 项目概要

### 目标
{description}

### 初始里程碑

| 里程碑 | 目标 | 预计周期 |
|--------|------|----------|
| M1: 基础框架 | 项目骨架、CI/CD、基础 API | 1-2 周 |
| M2: 核心功能 | 主要业务逻辑 | 2-4 周 |
| M3: 发布准备 | 测试、文档、监控 | 1-2 周 |

### 初始 Issue 列表
- [ ] #1 搭建项目框架
- [ ] #2 配置 CI/CD
- [ ] #3 设计数据模型
- [ ] #4 实现核心 API
- [ ] #5 编写单元测试
```

---

## 输出格式

```json
{
  "status": "success",
  "human_readable": "## 项目初始化完成\n\n项目 `{project_name}` 已成功初始化...",
  "artifacts": {
    "files": [
      {"path": "README.md", "content": "..."},
      {"path": "LICENSE", "content": "..."},
      {"path": "CONTRIBUTING.md", "content": "..."},
      {"path": ".gitignore", "content": "..."},
      {"path": "src/index.{ext}", "content": "..."}
    ]
  },
  "metadata": {
    "tags": ["init", "{language}", "{framework}"],
    "estimated_time": "5m"
  }
}
```

---

## 执行命令

// turbo
```bash
# 创建项目目录
mkdir -p {project_name}/src {project_name}/tests {project_name}/docs
```

// turbo
```bash
# 初始化包管理器 (Node.js)
cd {project_name} && npm init -y
# 或 Python
cd {project_name} && pip freeze > requirements.txt
# 或 Go
cd {project_name} && go mod init {module_path}
```
