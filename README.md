# SOP Skill - 软件开发生命周期 Intent 集合

这是一个 Claude Skill，提供了完整的软件开发生命周期（SDLC）Intent 集合，涵盖从项目初始化到发布后复盘的各个阶段。

## 📋 Intent 列表

| 序号 | Intent 名称 | 用途 |
|------|-------------|------|
| 1 | `init_project` | 初始化项目总体骨架与交付清单 |
| 2 | `generate_prd` | 生成完整 PRD（产品需求文档） |
| 3 | `create_architecture_diagram` | 生成系统架构图与组件说明 |
| 4 | `generate_api_spec` | 生成 OpenAPI 3.0 规范 |
| 5 | `init_repository` | 生成仓库初始化文件与配置 |
| 6 | `create_ci_pipeline` | 生成 CI/CD pipeline 配置 |
| 7 | `generate_dockerfile` | 生成 Dockerfile 与 docker-compose |
| 8 | `scaffold_module` | 生成模块样板代码 |
| 9 | `create_unit_tests` | 生成单元测试 |
| 10 | `run_static_analysis` | 静态代码分析建议 |
| 11 | `run_dependency_scan` | 依赖漏洞检查 |
| 12 | `run_security_audit` | 安全审计报告 |
| 13 | `generate_helm_chart` | 生成 Helm chart |
| 14 | `create_monitoring_dashboard` | 生成监控仪表盘 |
| 15 | `generate_runbook` | 生成运维 runbook |
| 16 | `create_release_notes` | 生成发布说明 |
| 17 | `generate_dr_plan` | 灾难恢复计划 |
| 18 | `post_release_retrospective` | 发布后复盘 |
| 19 | `generate_ui_style_check` | UI 设计风格检查 |
| 20 | `generate_accessibility_report` | 可访问性(a11y)检查 |
| 21 | `generate_i18n_plan` | 国际化与本地化计划 |
| 22 | `generate_cost_estimate` | 云资源成本估算 |

## 🚀 快速开始

### 调用方式

每个 intent 的输入采用 JSON object，必填字段必须提供。输出包含：
- `human_readable`：markdown 格式的可读内容
- `machine_readable`：JSON 或特定 artifact（OpenAPI、Terraform、Helm、Dockerfile 等）

### 通用参数

- `language`：编程语言（nodejs, python, go 等）
- `framework`：框架（express, fastapi, gin 等）
- `deployment_target`：部署目标（kubernetes, heroku, aws 等）
- `project_scale`：项目规模（small | medium | large）
- `compliance`：合规要求（gdpr, pci, none）

## 📁 目录结构

```
SOP skill/
├── README.md                 # 本文件
├── skill.json               # Skill 主配置
├── intents/                 # Intent 定义目录
│   ├── init_project.json
│   ├── generate_prd.json
│   └── ...
├── scripts/                 # 执行脚本目录 (NEW!)
│   ├── init_project.md
│   ├── generate_prd.md
│   ├── create_architecture_diagram.md
│   └── ...
├── templates/               # 输出模板目录
│   ├── prd_template.md
│   ├── runbook_template.md
│   └── ...
├── workflows/               # 示例工作流
│   └── init_workflow.json
└── docs/                    # 使用文档
    ├── usage_guide.md
    └── antigravity_integration.md
```

## 🚀 执行脚本

每个核心 Intent 都附带完整的执行脚本 (`scripts/` 目录)，包含：
- 详细的参数说明
- 分步执行指南
- 代码模板与示例
- 可直接运行的命令（标记 `// turbo` 的可自动执行）

## 💻 可执行代码引擎

提供 **Python** 和 **Node.js** 双版本执行引擎，可直接调用：

### Python 使用方式

```python
from executor.python.executor import SOPExecutor, IntentInput

executor = SOPExecutor()
result = executor.execute(IntentInput(
    intent_name="init_project",
    params={"project_name": "my-app", "language": "nodejs"}
))
print(result.human_readable)
```

命令行：
```bash
python executor/python/executor.py init_project -p '{"project_name": "my-app"}'
```

### Node.js 使用方式

```javascript
const { SOPExecutor } = require('./executor/nodejs/executor');

const executor = new SOPExecutor();
const result = await executor.execute({
    intentName: 'init_project',
    params: { project_name: 'my-app', language: 'nodejs' }
});
console.log(result.humanReadable);
```

命令行（CLI）：
```bash
node executor/nodejs/cli.js init_project -p '{"project_name": "my-app"}'

# 或全局安装后
npm link  # 在 executor/nodejs 目录下
sop init_project -p '{"project_name": "my-app"}'
```

### 支持的 Intent

| Intent | Python | Node.js |
|--------|--------|---------|
| init_project | ✅ | ✅ |
| generate_prd | ✅ | ✅ |
| init_repository | ✅ | ✅ |
| create_ci_pipeline | ✅ | ✅ |
| generate_dockerfile | ✅ | ✅ |
| scaffold_module | ✅ | ✅ |
| create_unit_tests | ✅ | ✅ |
| generate_runbook | ✅ | ✅ |
