"""
SOP Skill 执行引擎 - Python 版本

用于执行 SOP Skill 中定义的各种 Intent。
支持命令行调用和 Python API 调用。
"""

import os
import json
import sys
from pathlib import Path
from typing import Dict, Any, Optional, List
from dataclasses import dataclass, field
from datetime import datetime
import argparse

# =============================================================================
# 数据类型定义
# =============================================================================

@dataclass
class IntentInput:
    """Intent 输入参数"""
    intent_name: str
    params: Dict[str, Any]

@dataclass
class IntentOutput:
    """Intent 输出结果"""
    status: str  # "success" | "error"
    human_readable: str
    artifacts: Dict[str, Any] = field(default_factory=dict)
    metadata: Dict[str, Any] = field(default_factory=dict)
    error: Optional[str] = None

@dataclass
class FileArtifact:
    """文件产物"""
    path: str
    content: str
    language: str = ""
    executable: bool = False

# =============================================================================
# 核心执行引擎
# =============================================================================

class SOPExecutor:
    """SOP Skill 执行引擎"""
    
    def __init__(self, sop_root: str = None):
        """
        初始化执行引擎
        
        Args:
            sop_root: SOP Skill 根目录路径，默认为当前目录的 SOP skill
        """
        self.sop_root = Path(sop_root) if sop_root else Path(__file__).parent.parent
        self.intents_dir = self.sop_root / "intents"
        self.templates_dir = self.sop_root / "templates"
        self.intent_handlers = self._register_handlers()
    
    def _register_handlers(self) -> Dict[str, callable]:
        """注册 Intent 处理器"""
        return {
            "init_project": self.handle_init_project,
            "generate_prd": self.handle_generate_prd,
            "init_repository": self.handle_init_repository,
            "create_ci_pipeline": self.handle_create_ci_pipeline,
            "generate_dockerfile": self.handle_generate_dockerfile,
            "scaffold_module": self.handle_scaffold_module,
            "create_unit_tests": self.handle_create_unit_tests,
            "generate_runbook": self.handle_generate_runbook,
        }
    
    def execute(self, intent_input: IntentInput) -> IntentOutput:
        """
        执行 Intent
        
        Args:
            intent_input: Intent 输入
        
        Returns:
            IntentOutput: 执行结果
        """
        intent_name = intent_input.intent_name
        
        if intent_name not in self.intent_handlers:
            return IntentOutput(
                status="error",
                human_readable=f"Unknown intent: {intent_name}",
                error=f"Intent '{intent_name}' is not implemented"
            )
        
        try:
            handler = self.intent_handlers[intent_name]
            return handler(intent_input.params)
        except Exception as e:
            return IntentOutput(
                status="error",
                human_readable=f"Error executing {intent_name}",
                error=str(e)
            )
    
    def load_intent_schema(self, intent_name: str) -> Optional[Dict]:
        """加载 Intent 定义 schema"""
        intent_file = self.intents_dir / f"{intent_name}.json"
        if intent_file.exists():
            with open(intent_file, 'r', encoding='utf-8') as f:
                return json.load(f)
        return None

    # =========================================================================
    # Intent 处理器实现
    # =========================================================================
    
    def handle_init_project(self, params: Dict[str, Any]) -> IntentOutput:
        """处理 init_project Intent"""
        project_name = params.get("project_name")
        if not project_name:
            return IntentOutput(
                status="error",
                human_readable="Missing required parameter: project_name",
                error="project_name is required"
            )
        
        description = params.get("description", f"A new {project_name} project")
        language = params.get("language", "nodejs")
        framework = params.get("framework", "")
        database = params.get("database", "")
        deployment_target = params.get("deployment_target", "docker")
        project_scale = params.get("project_scale", "medium")
        
        files = []
        
        # README.md
        readme_content = self._generate_readme(
            project_name, description, language, framework, database, deployment_target
        )
        files.append(FileArtifact(path="README.md", content=readme_content, language="markdown"))
        
        # .gitignore
        gitignore_content = self._generate_gitignore(language)
        files.append(FileArtifact(path=".gitignore", content=gitignore_content))
        
        # LICENSE
        license_content = self._generate_license_mit()
        files.append(FileArtifact(path="LICENSE", content=license_content))
        
        # CONTRIBUTING.md
        contributing_content = self._generate_contributing()
        files.append(FileArtifact(path="CONTRIBUTING.md", content=contributing_content, language="markdown"))
        
        # 语言特定文件
        if language == "nodejs":
            pkg_content = self._generate_package_json(project_name, description)
            files.append(FileArtifact(path="package.json", content=pkg_content, language="json"))
            
            # 基础目录
            files.append(FileArtifact(path="src/index.ts", content='console.log("Hello, World!");', language="typescript"))
        
        elif language == "python":
            req_content = "# Add your dependencies here\n"
            files.append(FileArtifact(path="requirements.txt", content=req_content))
            files.append(FileArtifact(path="src/__init__.py", content="", language="python"))
            files.append(FileArtifact(path="src/main.py", content='print("Hello, World!")', language="python"))
        
        return IntentOutput(
            status="success",
            human_readable=f"## 项目 `{project_name}` 初始化完成\n\n"
                          f"- 语言: {language}\n"
                          f"- 框架: {framework or 'N/A'}\n"
                          f"- 数据库: {database or 'N/A'}\n"
                          f"- 规模: {project_scale}\n\n"
                          f"生成了 {len(files)} 个文件。",
            artifacts={
                "files": [{"path": f.path, "content": f.content, "language": f.language} for f in files]
            },
            metadata={
                "project_name": project_name,
                "language": language,
                "files_count": len(files)
            }
        )
    
    def handle_generate_prd(self, params: Dict[str, Any]) -> IntentOutput:
        """处理 generate_prd Intent"""
        product_goals = params.get("product_goals", "")
        user_research = params.get("user_research_notes", "")
        constraints = params.get("constraints", "")
        priority_method = params.get("priority_method", "MoSCoW")
        
        prd_content = f"""# 产品需求文档 (PRD)

## 文档信息
- **版本**: 1.0.0
- **日期**: {datetime.now().strftime("%Y-%m-%d")}
- **状态**: Draft

---

## 1. 产品目标

{product_goals}

---

## 2. 用户研究

{user_research or "待补充用户研究内容"}

---

## 3. 约束条件

{constraints or "无特殊约束"}

---

## 4. 功能需求

### 优先级方法: {priority_method}

#### Must Have (P0)
| ID | 功能 | 描述 | 验收标准 |
|----|------|------|----------|
| F-001 | [待定义] | | |

#### Should Have (P1)
| ID | 功能 | 描述 | 验收标准 |
|----|------|------|----------|
| F-010 | [待定义] | | |

---

## 5. 用户故事

### US-001: [用户故事标题]
**作为** [用户类型]
**我想要** [目标]
**以便于** [价值]

---

## 6. 成功指标

| 指标 | 目标值 | 衡量方式 |
|------|--------|----------|
| DAU | | |
| 转化率 | | |

---

## 7. 里程碑

| 阶段 | 目标 | 预计日期 |
|------|------|----------|
| MVP | | |
| Beta | | |
| GA | | |
"""
        
        return IntentOutput(
            status="success",
            human_readable="## PRD 生成完成\n\n产品需求文档已生成，包含目标、用户研究、功能清单和里程碑。",
            artifacts={
                "prd_markdown": prd_content,
                "files": [{"path": "docs/PRD.md", "content": prd_content, "language": "markdown"}]
            }
        )
    
    def handle_init_repository(self, params: Dict[str, Any]) -> IntentOutput:
        """处理 init_repository Intent"""
        repo_name = params.get("repo_name", "my-project")
        license_type = params.get("license_type", "MIT")
        branch_strategy = params.get("branch_strategy", "github-flow")
        
        files = []
        
        # PR Template
        pr_template = """## 描述
<!-- 简要描述这个 PR 做了什么 -->

## 变更类型
- [ ] 🐛 Bug 修复
- [ ] ✨ 新功能
- [ ] 🔧 重构
- [ ] 📝 文档更新

## 关联 Issue
Fixes #

## 检查清单
- [ ] 代码已通过 lint 检查
- [ ] 已添加/更新相关测试
- [ ] 已更新相关文档
"""
        files.append(FileArtifact(
            path=".github/pull_request_template.md",
            content=pr_template,
            language="markdown"
        ))
        
        # Bug Report Template
        bug_template = """---
name: Bug Report
about: 报告一个问题
title: '[BUG] '
labels: bug
---

## 问题描述

## 复现步骤
1. 
2. 

## 预期行为

## 实际行为

## 环境信息
- OS: 
- Version: 
"""
        files.append(FileArtifact(
            path=".github/ISSUE_TEMPLATE/bug_report.md",
            content=bug_template,
            language="markdown"
        ))
        
        # Feature Request Template
        feature_template = """---
name: Feature Request
about: 建议一个新功能
title: '[FEATURE] '
labels: enhancement
---

## 功能描述

## 使用场景

## 建议方案
"""
        files.append(FileArtifact(
            path=".github/ISSUE_TEMPLATE/feature_request.md",
            content=feature_template,
            language="markdown"
        ))
        
        return IntentOutput(
            status="success",
            human_readable=f"## 仓库配置生成完成\n\n为 `{repo_name}` 生成了 {len(files)} 个配置文件。",
            artifacts={
                "files": [{"path": f.path, "content": f.content} for f in files]
            }
        )
    
    def handle_create_ci_pipeline(self, params: Dict[str, Any]) -> IntentOutput:
        """处理 create_ci_pipeline Intent"""
        language = params.get("language", "nodejs")
        test_command = params.get("test_command", "npm test")
        build_command = params.get("build_command", "npm run build")
        
        if language == "nodejs":
            ci_content = """name: CI/CD Pipeline

on:
  push:
    branches: [main, develop]
  pull_request:
    branches: [main]

jobs:
  build-and-test:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4
      
      - name: Setup Node.js
        uses: actions/setup-node@v4
        with:
          node-version: '20'
          cache: 'npm'
      
      - name: Install dependencies
        run: npm ci
      
      - name: Run linter
        run: npm run lint
      
      - name: Run tests
        run: """ + test_command + """
      
      - name: Build
        run: """ + build_command
        
        elif language == "python":
            ci_content = """name: CI/CD Pipeline

on:
  push:
    branches: [main, develop]
  pull_request:
    branches: [main]

jobs:
  build-and-test:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4
      
      - name: Setup Python
        uses: actions/setup-python@v5
        with:
          python-version: '3.11'
          cache: 'pip'
      
      - name: Install dependencies
        run: pip install -r requirements.txt
      
      - name: Run linter
        run: ruff check .
      
      - name: Run tests
        run: pytest --cov
"""
        else:
            ci_content = f"# CI pipeline for {language} (template)"
        
        return IntentOutput(
            status="success",
            human_readable=f"## CI Pipeline 生成完成\n\n为 {language} 项目生成了 GitHub Actions 配置。",
            artifacts={
                "files": [{"path": ".github/workflows/ci.yml", "content": ci_content, "language": "yaml"}]
            }
        )
    
    def handle_generate_dockerfile(self, params: Dict[str, Any]) -> IntentOutput:
        """处理 generate_dockerfile Intent"""
        language = params.get("language", "nodejs")
        
        if language == "nodejs":
            dockerfile_content = """# Build Stage
FROM node:20-alpine AS builder
WORKDIR /app
COPY package*.json ./
RUN npm ci --only=production
COPY . .
RUN npm run build

# Production Stage
FROM node:20-alpine AS production
RUN addgroup -g 1001 -S nodejs && adduser -S nodejs -u 1001
WORKDIR /app
COPY --from=builder --chown=nodejs:nodejs /app/dist ./dist
COPY --from=builder --chown=nodejs:nodejs /app/node_modules ./node_modules
USER nodejs
EXPOSE 3000
CMD ["node", "dist/main.js"]
"""
        elif language == "python":
            dockerfile_content = """# Build Stage
FROM python:3.11-slim AS builder
WORKDIR /app
RUN python -m venv /opt/venv
ENV PATH="/opt/venv/bin:$PATH"
COPY requirements.txt .
RUN pip install --no-cache-dir -r requirements.txt

# Production Stage
FROM python:3.11-slim AS production
RUN groupadd -r appuser && useradd -r -g appuser appuser
WORKDIR /app
COPY --from=builder /opt/venv /opt/venv
ENV PATH="/opt/venv/bin:$PATH"
COPY --chown=appuser:appuser . .
USER appuser
EXPOSE 8000
CMD ["uvicorn", "main:app", "--host", "0.0.0.0", "--port", "8000"]
"""
        else:
            dockerfile_content = f"# Dockerfile for {language}"
        
        compose_content = """version: '3.8'

services:
  app:
    build: .
    ports:
      - "3000:3000"
    environment:
      - NODE_ENV=development
    volumes:
      - .:/app
      - /app/node_modules
"""
        
        return IntentOutput(
            status="success",
            human_readable=f"## Docker 配置生成完成\n\n生成了多阶段 Dockerfile 和 docker-compose.yml。",
            artifacts={
                "files": [
                    {"path": "Dockerfile", "content": dockerfile_content},
                    {"path": "docker-compose.yml", "content": compose_content, "language": "yaml"}
                ]
            }
        )
    
    def handle_scaffold_module(self, params: Dict[str, Any]) -> IntentOutput:
        """处理 scaffold_module Intent"""
        module_name = params.get("module_name", "example")
        language = params.get("language", "nodejs")
        
        files = []
        module_name_pascal = ''.join(word.capitalize() for word in module_name.split('_'))
        
        if language == "nodejs":
            # Controller
            controller = f'''import {{ Request, Response, NextFunction }} from 'express';
import {{ {module_name_pascal}Service }} from './{module_name}.service';

export class {module_name_pascal}Controller {{
  constructor(private readonly service: {module_name_pascal}Service) {{}}

  async findAll(req: Request, res: Response, next: NextFunction) {{
    try {{
      const result = await this.service.findAll();
      res.json(result);
    }} catch (error) {{
      next(error);
    }}
  }}

  async findOne(req: Request, res: Response, next: NextFunction) {{
    try {{
      const {{ id }} = req.params;
      const result = await this.service.findOne(id);
      res.json(result);
    }} catch (error) {{
      next(error);
    }}
  }}

  async create(req: Request, res: Response, next: NextFunction) {{
    try {{
      const result = await this.service.create(req.body);
      res.status(201).json(result);
    }} catch (error) {{
      next(error);
    }}
  }}
}}
'''
            files.append(FileArtifact(
                path=f"src/modules/{module_name}/{module_name}.controller.ts",
                content=controller,
                language="typescript"
            ))
            
            # Service
            service = f'''export class {module_name_pascal}Service {{
  async findAll() {{
    // TODO: Implement
    return [];
  }}

  async findOne(id: string) {{
    // TODO: Implement
    return null;
  }}

  async create(data: any) {{
    // TODO: Implement
    return data;
  }}
}}
'''
            files.append(FileArtifact(
                path=f"src/modules/{module_name}/{module_name}.service.ts",
                content=service,
                language="typescript"
            ))
            
            # Test
            test = f'''import {{ {module_name_pascal}Service }} from './{module_name}.service';

describe('{module_name_pascal}Service', () => {{
  let service: {module_name_pascal}Service;

  beforeEach(() => {{
    service = new {module_name_pascal}Service();
  }});

  it('should return empty array on findAll', async () => {{
    const result = await service.findAll();
    expect(result).toEqual([]);
  }});
}});
'''
            files.append(FileArtifact(
                path=f"src/modules/{module_name}/__tests__/{module_name}.service.test.ts",
                content=test,
                language="typescript"
            ))
        
        return IntentOutput(
            status="success",
            human_readable=f"## 模块 `{module_name}` 创建完成\n\n生成了 {len(files)} 个文件。",
            artifacts={
                "files": [{"path": f.path, "content": f.content, "language": f.language} for f in files]
            }
        )
    
    def handle_create_unit_tests(self, params: Dict[str, Any]) -> IntentOutput:
        """处理 create_unit_tests Intent"""
        target_code = params.get("target_code", "")
        test_framework = params.get("test_framework", "jest")
        
        # 简化示例：生成基本测试模板
        test_content = f'''describe('TargetFunction', () => {{
  // Happy Path
  describe('happy path', () => {{
    it('should return expected result for valid input', () => {{
      // Arrange
      const input = {{}};
      
      // Act
      const result = targetFunction(input);
      
      // Assert
      expect(result).toBeDefined();
    }});
  }});

  // Boundary Conditions
  describe('boundary conditions', () => {{
    it('should handle empty input', () => {{
      expect(targetFunction([])).toEqual([]);
    }});
  }});

  // Error Cases
  describe('error handling', () => {{
    it('should throw for invalid input', () => {{
      expect(() => targetFunction(null)).toThrow();
    }});
  }});
}});
'''
        
        return IntentOutput(
            status="success",
            human_readable="## 单元测试生成完成\n\n生成了包含正常路径、边界条件和错误处理的测试用例。",
            artifacts={
                "files": [{"path": "__tests__/target.test.ts", "content": test_content, "language": "typescript"}],
                "coverage_report_stub": {
                    "target_coverage": 80,
                    "test_cases": {"happy_path": 1, "boundary": 1, "error_handling": 1}
                }
            }
        )
    
    def handle_generate_runbook(self, params: Dict[str, Any]) -> IntentOutput:
        """处理 generate_runbook Intent"""
        service_name = params.get("service_name", "my-service")
        
        runbook_content = f"""# {service_name} 运维手册

## 服务信息
| 属性 | 值 |
|------|-----|
| 服务名称 | {service_name} |
| 更新日期 | {datetime.now().strftime("%Y-%m-%d")} |

---

## 常用命令

### 服务状态检查
```bash
kubectl get pods -l app={service_name}
kubectl logs -f deployment/{service_name} --tail=100
```

### 服务重启
```bash
kubectl rollout restart deployment/{service_name}
```

### 回滚
```bash
kubectl rollout undo deployment/{service_name}
```

---

## 故障排查

### 问题: 服务无响应

**排查步骤:**
1. 检查 Pod 状态
2. 查看日志
3. 检查资源使用

---

## 联系人

| 角色 | 联系方式 |
|------|----------|
| 主责任人 | |
| 备份 | |
"""
        
        return IntentOutput(
            status="success",
            human_readable=f"## Runbook 生成完成\n\n为 `{service_name}` 生成了运维手册。",
            artifacts={
                "files": [{"path": f"docs/runbook-{service_name}.md", "content": runbook_content, "language": "markdown"}]
            }
        )
    
    # =========================================================================
    # 辅助方法
    # =========================================================================
    
    def _generate_readme(self, name, desc, lang, framework, db, deploy) -> str:
        return f"""# {name}

{desc}

## 技术栈

- **语言**: {lang}
- **框架**: {framework or 'N/A'}
- **数据库**: {db or 'N/A'}
- **部署**: {deploy}

## 快速开始

```bash
# 安装依赖
npm install  # 或 pip install -r requirements.txt

# 运行
npm run dev  # 或 python -m uvicorn main:app --reload
```

## 贡献

请阅读 [CONTRIBUTING.md](CONTRIBUTING.md)

## 许可证

MIT License
"""
    
    def _generate_gitignore(self, language: str) -> str:
        base = """# IDE
.idea/
.vscode/
*.swp

# OS
.DS_Store
Thumbs.db

# Environment
.env
.env.local

# Logs
*.log
logs/
"""
        if language == "nodejs":
            return base + """
# Node
node_modules/
dist/
build/
coverage/
"""
        elif language == "python":
            return base + """
# Python
__pycache__/
*.pyc
.venv/
venv/
.pytest_cache/
.coverage
"""
        return base
    
    def _generate_license_mit(self) -> str:
        year = datetime.now().year
        return f"""MIT License

Copyright (c) {year}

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
FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT.
"""
    
    def _generate_contributing(self) -> str:
        return """# 贡献指南

感谢您考虑为本项目做出贡献！

## 如何贡献

1. Fork 本仓库
2. 创建功能分支 (`git checkout -b feature/xxx`)
3. 提交更改 (`git commit -m 'feat: add xxx'`)
4. 推送分支 (`git push origin feature/xxx`)
5. 创建 Pull Request

## 提交规范

使用 [Conventional Commits](https://www.conventionalcommits.org/):
- `feat:` 新功能
- `fix:` 修复
- `docs:` 文档
- `refactor:` 重构
- `test:` 测试
"""
    
    def _generate_package_json(self, name: str, desc: str) -> str:
        return json.dumps({
            "name": name,
            "version": "1.0.0",
            "description": desc,
            "main": "dist/main.js",
            "scripts": {
                "dev": "ts-node src/index.ts",
                "build": "tsc",
                "test": "jest",
                "lint": "eslint src/"
            },
            "dependencies": {},
            "devDependencies": {
                "typescript": "^5.0.0",
                "@types/node": "^20.0.0",
                "jest": "^29.0.0",
                "ts-jest": "^29.0.0"
            }
        }, indent=2, ensure_ascii=False)


# =============================================================================
# 命令行接口
# =============================================================================

def main():
    parser = argparse.ArgumentParser(description="SOP Skill 执行引擎")
    parser.add_argument("intent", help="要执行的 Intent 名称")
    parser.add_argument("--params", "-p", type=json.loads, default={}, help="JSON 格式的参数")
    parser.add_argument("--output", "-o", help="输出目录")
    parser.add_argument("--dry-run", action="store_true", help="预览模式，不写入文件")
    
    args = parser.parse_args()
    
    executor = SOPExecutor()
    intent_input = IntentInput(intent_name=args.intent, params=args.params)
    result = executor.execute(intent_input)
    
    print(result.human_readable)
    
    if result.status == "success" and not args.dry_run:
        output_dir = Path(args.output) if args.output else Path(".")
        files = result.artifacts.get("files", [])
        
        for file_info in files:
            file_path = output_dir / file_info["path"]
            file_path.parent.mkdir(parents=True, exist_ok=True)
            with open(file_path, 'w', encoding='utf-8') as f:
                f.write(file_info["content"])
            print(f"✓ Created: {file_path}")
    
    if result.status == "error":
        print(f"Error: {result.error}")
        sys.exit(1)


if __name__ == "__main__":
    main()
