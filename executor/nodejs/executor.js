/**
 * SOP Skill 执行引擎 - Node.js 版本
 * 
 * 用于执行 SOP Skill 中定义的各种 Intent。
 * 支持命令行调用和 JavaScript API 调用。
 */

const fs = require('fs');
const path = require('path');

// =============================================================================
// 类型定义
// =============================================================================

/**
 * @typedef {Object} IntentInput
 * @property {string} intentName - Intent 名称
 * @property {Object} params - 输入参数
 */

/**
 * @typedef {Object} IntentOutput
 * @property {'success'|'error'} status - 执行状态
 * @property {string} humanReadable - 可读输出
 * @property {Object} artifacts - 生成的产物
 * @property {Object} metadata - 元数据
 * @property {string|null} error - 错误信息
 */

/**
 * @typedef {Object} FileArtifact
 * @property {string} path - 文件路径
 * @property {string} content - 文件内容
 * @property {string} language - 文件语言
 */

// =============================================================================
// 核心执行引擎
// =============================================================================

class SOPExecutor {
    constructor(sopRoot = null) {
        this.sopRoot = sopRoot || path.join(__dirname, '..', '..');
        this.intentsDir = path.join(this.sopRoot, 'intents');
        this.templatesDir = path.join(this.sopRoot, 'templates');

        this.intentHandlers = {
            'init_project': this.handleInitProject.bind(this),
            'generate_prd': this.handleGeneratePrd.bind(this),
            'init_repository': this.handleInitRepository.bind(this),
            'create_ci_pipeline': this.handleCreateCiPipeline.bind(this),
            'generate_dockerfile': this.handleGenerateDockerfile.bind(this),
            'scaffold_module': this.handleScaffoldModule.bind(this),
            'create_unit_tests': this.handleCreateUnitTests.bind(this),
            'generate_runbook': this.handleGenerateRunbook.bind(this),
        };
    }

    /**
     * 执行 Intent
     * @param {IntentInput} intentInput 
     * @returns {Promise<IntentOutput>}
     */
    async execute(intentInput) {
        const { intentName, params } = intentInput;

        if (!this.intentHandlers[intentName]) {
            return {
                status: 'error',
                humanReadable: `Unknown intent: ${intentName}`,
                artifacts: {},
                metadata: {},
                error: `Intent '${intentName}' is not implemented`
            };
        }

        try {
            const handler = this.intentHandlers[intentName];
            return await handler(params);
        } catch (error) {
            return {
                status: 'error',
                humanReadable: `Error executing ${intentName}`,
                artifacts: {},
                metadata: {},
                error: error.message
            };
        }
    }

    /**
     * 加载 Intent Schema
     * @param {string} intentName 
     * @returns {Object|null}
     */
    loadIntentSchema(intentName) {
        const intentFile = path.join(this.intentsDir, `${intentName}.json`);
        if (fs.existsSync(intentFile)) {
            return JSON.parse(fs.readFileSync(intentFile, 'utf-8'));
        }
        return null;
    }

    // ===========================================================================
    // Intent 处理器
    // ===========================================================================

    async handleInitProject(params) {
        const {
            project_name: projectName,
            description = `A new ${projectName} project`,
            language = 'nodejs',
            framework = '',
            database = '',
            deployment_target: deploymentTarget = 'docker',
            project_scale: projectScale = 'medium'
        } = params;

        if (!projectName) {
            return {
                status: 'error',
                humanReadable: 'Missing required parameter: project_name',
                error: 'project_name is required'
            };
        }

        const files = [];

        // README.md
        files.push({
            path: 'README.md',
            content: this._generateReadme(projectName, description, language, framework, database, deploymentTarget),
            language: 'markdown'
        });

        // .gitignore
        files.push({
            path: '.gitignore',
            content: this._generateGitignore(language)
        });

        // LICENSE
        files.push({
            path: 'LICENSE',
            content: this._generateLicenseMit()
        });

        // CONTRIBUTING.md
        files.push({
            path: 'CONTRIBUTING.md',
            content: this._generateContributing(),
            language: 'markdown'
        });

        // 语言特定文件
        if (language === 'nodejs') {
            files.push({
                path: 'package.json',
                content: this._generatePackageJson(projectName, description),
                language: 'json'
            });
            files.push({
                path: 'src/index.ts',
                content: 'console.log("Hello, World!");',
                language: 'typescript'
            });
        } else if (language === 'python') {
            files.push({
                path: 'requirements.txt',
                content: '# Add your dependencies here\n'
            });
            files.push({
                path: 'src/__init__.py',
                content: '',
                language: 'python'
            });
            files.push({
                path: 'src/main.py',
                content: 'print("Hello, World!")',
                language: 'python'
            });
        }

        return {
            status: 'success',
            humanReadable: `## 项目 \`${projectName}\` 初始化完成\n\n` +
                `- 语言: ${language}\n` +
                `- 框架: ${framework || 'N/A'}\n` +
                `- 数据库: ${database || 'N/A'}\n` +
                `- 规模: ${projectScale}\n\n` +
                `生成了 ${files.length} 个文件。`,
            artifacts: { files },
            metadata: {
                projectName,
                language,
                filesCount: files.length
            }
        };
    }

    async handleGeneratePrd(params) {
        const {
            product_goals: productGoals = '',
            user_research_notes: userResearch = '',
            constraints = '',
            priority_method: priorityMethod = 'MoSCoW'
        } = params;

        const date = new Date().toISOString().split('T')[0];

        const prdContent = `# 产品需求文档 (PRD)

## 文档信息
- **版本**: 1.0.0
- **日期**: ${date}
- **状态**: Draft

---

## 1. 产品目标

${productGoals}

---

## 2. 用户研究

${userResearch || '待补充用户研究内容'}

---

## 3. 约束条件

${constraints || '无特殊约束'}

---

## 4. 功能需求

### 优先级方法: ${priorityMethod}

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
`;

        return {
            status: 'success',
            humanReadable: '## PRD 生成完成\n\n产品需求文档已生成。',
            artifacts: {
                prdMarkdown: prdContent,
                files: [{ path: 'docs/PRD.md', content: prdContent, language: 'markdown' }]
            }
        };
    }

    async handleInitRepository(params) {
        const {
            repo_name: repoName = 'my-project',
            license_type: licenseType = 'MIT',
            branch_strategy: branchStrategy = 'github-flow'
        } = params;

        const files = [];

        // PR Template
        files.push({
            path: '.github/pull_request_template.md',
            content: `## 描述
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
`,
            language: 'markdown'
        });

        // Bug Report Template
        files.push({
            path: '.github/ISSUE_TEMPLATE/bug_report.md',
            content: `---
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
`,
            language: 'markdown'
        });

        return {
            status: 'success',
            humanReadable: `## 仓库配置生成完成\n\n为 \`${repoName}\` 生成了 ${files.length} 个配置文件。`,
            artifacts: { files }
        };
    }

    async handleCreateCiPipeline(params) {
        const {
            language = 'nodejs',
            test_command: testCommand = 'npm test',
            build_command: buildCommand = 'npm run build'
        } = params;

        let ciContent;

        if (language === 'nodejs') {
            ciContent = `name: CI/CD Pipeline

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
        run: ${testCommand}
      
      - name: Build
        run: ${buildCommand}
`;
        } else if (language === 'python') {
            ciContent = `name: CI/CD Pipeline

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
      
      - name: Run tests
        run: pytest --cov
`;
        } else {
            ciContent = `# CI pipeline for ${language}`;
        }

        return {
            status: 'success',
            humanReadable: `## CI Pipeline 生成完成\n\n为 ${language} 项目生成了 GitHub Actions 配置。`,
            artifacts: {
                files: [{ path: '.github/workflows/ci.yml', content: ciContent, language: 'yaml' }]
            }
        };
    }

    async handleGenerateDockerfile(params) {
        const { language = 'nodejs' } = params;

        let dockerfileContent;

        if (language === 'nodejs') {
            dockerfileContent = `# Build Stage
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
`;
        } else if (language === 'python') {
            dockerfileContent = `# Build Stage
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
`;
        } else {
            dockerfileContent = `# Dockerfile for ${language}`;
        }

        const composeContent = `version: '3.8'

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
`;

        return {
            status: 'success',
            humanReadable: '## Docker 配置生成完成\n\n生成了多阶段 Dockerfile 和 docker-compose.yml。',
            artifacts: {
                files: [
                    { path: 'Dockerfile', content: dockerfileContent },
                    { path: 'docker-compose.yml', content: composeContent, language: 'yaml' }
                ]
            }
        };
    }

    async handleScaffoldModule(params) {
        const {
            module_name: moduleName = 'example',
            language = 'nodejs'
        } = params;

        const files = [];
        const pascalName = moduleName
            .split('_')
            .map(word => word.charAt(0).toUpperCase() + word.slice(1))
            .join('');

        if (language === 'nodejs') {
            // Controller
            files.push({
                path: `src/modules/${moduleName}/${moduleName}.controller.ts`,
                content: `import { Request, Response, NextFunction } from 'express';
import { ${pascalName}Service } from './${moduleName}.service';

export class ${pascalName}Controller {
  constructor(private readonly service: ${pascalName}Service) {}

  async findAll(req: Request, res: Response, next: NextFunction) {
    try {
      const result = await this.service.findAll();
      res.json(result);
    } catch (error) {
      next(error);
    }
  }

  async findOne(req: Request, res: Response, next: NextFunction) {
    try {
      const { id } = req.params;
      const result = await this.service.findOne(id);
      res.json(result);
    } catch (error) {
      next(error);
    }
  }

  async create(req: Request, res: Response, next: NextFunction) {
    try {
      const result = await this.service.create(req.body);
      res.status(201).json(result);
    } catch (error) {
      next(error);
    }
  }
}
`,
                language: 'typescript'
            });

            // Service
            files.push({
                path: `src/modules/${moduleName}/${moduleName}.service.ts`,
                content: `export class ${pascalName}Service {
  async findAll() {
    // TODO: Implement
    return [];
  }

  async findOne(id: string) {
    // TODO: Implement
    return null;
  }

  async create(data: any) {
    // TODO: Implement
    return data;
  }
}
`,
                language: 'typescript'
            });

            // Test
            files.push({
                path: `src/modules/${moduleName}/__tests__/${moduleName}.service.test.ts`,
                content: `import { ${pascalName}Service } from '../${moduleName}.service';

describe('${pascalName}Service', () => {
  let service: ${pascalName}Service;

  beforeEach(() => {
    service = new ${pascalName}Service();
  });

  it('should return empty array on findAll', async () => {
    const result = await service.findAll();
    expect(result).toEqual([]);
  });
});
`,
                language: 'typescript'
            });

            // Index
            files.push({
                path: `src/modules/${moduleName}/index.ts`,
                content: `export * from './${moduleName}.controller';
export * from './${moduleName}.service';
`,
                language: 'typescript'
            });
        }

        return {
            status: 'success',
            humanReadable: `## 模块 \`${moduleName}\` 创建完成\n\n生成了 ${files.length} 个文件。`,
            artifacts: { files },
            metadata: { moduleName, filesCount: files.length }
        };
    }

    async handleCreateUnitTests(params) {
        const {
            target_code: targetCode = '',
            test_framework: testFramework = 'jest'
        } = params;

        const testContent = `describe('TargetFunction', () => {
  // Happy Path
  describe('happy path', () => {
    it('should return expected result for valid input', () => {
      // Arrange
      const input = {};
      
      // Act
      const result = targetFunction(input);
      
      // Assert
      expect(result).toBeDefined();
    });
  });

  // Boundary Conditions
  describe('boundary conditions', () => {
    it('should handle empty input', () => {
      expect(targetFunction([])).toEqual([]);
    });
  });

  // Error Cases
  describe('error handling', () => {
    it('should throw for invalid input', () => {
      expect(() => targetFunction(null)).toThrow();
    });
  });
});
`;

        return {
            status: 'success',
            humanReadable: '## 单元测试生成完成\n\n生成了包含正常路径、边界条件和错误处理的测试用例。',
            artifacts: {
                files: [{ path: '__tests__/target.test.ts', content: testContent, language: 'typescript' }],
                coverageReportStub: {
                    targetCoverage: 80,
                    testCases: { happyPath: 1, boundary: 1, errorHandling: 1 }
                }
            }
        };
    }

    async handleGenerateRunbook(params) {
        const { service_name: serviceName = 'my-service' } = params;
        const date = new Date().toISOString().split('T')[0];

        const runbookContent = `# ${serviceName} 运维手册

## 服务信息
| 属性 | 值 |
|------|-----|
| 服务名称 | ${serviceName} |
| 更新日期 | ${date} |

---

## 常用命令

### 服务状态检查
\`\`\`bash
kubectl get pods -l app=${serviceName}
kubectl logs -f deployment/${serviceName} --tail=100
\`\`\`

### 服务重启
\`\`\`bash
kubectl rollout restart deployment/${serviceName}
\`\`\`

### 回滚
\`\`\`bash
kubectl rollout undo deployment/${serviceName}
\`\`\`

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
`;

        return {
            status: 'success',
            humanReadable: `## Runbook 生成完成\n\n为 \`${serviceName}\` 生成了运维手册。`,
            artifacts: {
                files: [{ path: `docs/runbook-${serviceName}.md`, content: runbookContent, language: 'markdown' }]
            }
        };
    }

    // ===========================================================================
    // 辅助方法
    // ===========================================================================

    _generateReadme(name, desc, lang, framework, db, deploy) {
        return `# ${name}

${desc}

## 技术栈

- **语言**: ${lang}
- **框架**: ${framework || 'N/A'}
- **数据库**: ${db || 'N/A'}
- **部署**: ${deploy}

## 快速开始

\`\`\`bash
# 安装依赖
npm install  # 或 pip install -r requirements.txt

# 运行
npm run dev  # 或 python -m uvicorn main:app --reload
\`\`\`

## 贡献

请阅读 [CONTRIBUTING.md](CONTRIBUTING.md)

## 许可证

MIT License
`;
    }

    _generateGitignore(language) {
        const base = `# IDE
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
`;
        if (language === 'nodejs') {
            return base + `
# Node
node_modules/
dist/
build/
coverage/
`;
        } else if (language === 'python') {
            return base + `
# Python
__pycache__/
*.pyc
.venv/
venv/
.pytest_cache/
.coverage
`;
        }
        return base;
    }

    _generateLicenseMit() {
        const year = new Date().getFullYear();
        return `MIT License

Copyright (c) ${year}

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
`;
    }

    _generateContributing() {
        return `# 贡献指南

感谢您考虑为本项目做出贡献！

## 如何贡献

1. Fork 本仓库
2. 创建功能分支 (\`git checkout -b feature/xxx\`)
3. 提交更改 (\`git commit -m 'feat: add xxx'\`)
4. 推送分支 (\`git push origin feature/xxx\`)
5. 创建 Pull Request

## 提交规范

使用 [Conventional Commits](https://www.conventionalcommits.org/):
- \`feat:\` 新功能
- \`fix:\` 修复
- \`docs:\` 文档
- \`refactor:\` 重构
- \`test:\` 测试
`;
    }

    _generatePackageJson(name, desc) {
        return JSON.stringify({
            name,
            version: '1.0.0',
            description: desc,
            main: 'dist/main.js',
            scripts: {
                dev: 'ts-node src/index.ts',
                build: 'tsc',
                test: 'jest',
                lint: 'eslint src/'
            },
            dependencies: {},
            devDependencies: {
                typescript: '^5.0.0',
                '@types/node': '^20.0.0',
                jest: '^29.0.0',
                'ts-jest': '^29.0.0'
            }
        }, null, 2);
    }
}

// =============================================================================
// 导出
// =============================================================================

module.exports = { SOPExecutor };
