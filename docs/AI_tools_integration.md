# AI 编程工具对接 SOP Skill 指南

本指南详细介绍了如何将 SOP Skill 集成到主流的 AI 编程工具中，包括 Antigravity、Cursor、Claude Code、Trae 和 CodeBuddy。

---

## 1. Google Antigravity

Antigravity 作为强大的 Agent，支持通过工作流和上下文注入的方式深度集成。

### 对接方式
1. **路径声明（推荐）**：
   在对话开始时直接声明：
   > "请读取 `d:\CusorFile\SOP skill` 目录，将其作为我的**标准开发 SOP**。后续所有任务请参考其中的 Intent 定义执行。"

2. **工作流集成**：
   在项目根目录创建 `.agent/workflows/sop.md`：
   ```markdown
   ---
   description: 使用 SOP Skill 标准化开发
   ---
   1. 读取 `d:\CusorFile\SOP skill\skill.json` 获取 Intent 列表。
   2. 根据用户需求匹配 Intent。
   3. 调用 `python d:\CusorFile\SOP skill\executor\python\executor.py [intent_name] -p [params]` 执行。
   ```

### 最佳实践
- 使用 `// turbo` 标记让 Antigravity 自动执行脚本中的命令。
- 在 Task 模式下，要求 Antigravity 在每个阶段结束时调用 `run_static_analysis` 进行自检。

---

## 2. Cursor / Windsurf

Cursor 的 `@` 引用功能非常适合对接 SOP Skill。

### 对接方式
1. **添加文档引用**：
   在 Chat 中输入 `@d:\CusorFile\SOP skill\README.md` 和 `@d:\CusorFile\SOP skill\intents` 让 AI 理解能力边界。

2. **使用 `.cursorrules`**：
   在项目根目录创建 `.cursorrules` 文件，写入：
   ```markdown
   # SOP Skill Integration
   Always refer to the SOP definitions in `d:\CusorFile\SOP skill` when performing tasks.
   
   - When initializing a project, follow `intents/init_project.json`.
   - When writing tests, follow `scripts/create_unit_tests.md`.
   - Before finishing a task, check `intents/run_static_analysis.json`.
   ```

3. **Prompt 模板**：
   保存常用的 Prompt 到 Cursor 的 "Rules for AI"：
   > "按照 SOP 中的 `generate_prd` 规范，为我生成一份关于 [功能] 的 PRD。"

---

## 3. Claude Code (CLI)

Claude Code 是 Anthropic 推出的命令行 AI 工具，适合通过系统提示词集成。

### 对接方式
1. **配置系统提示词**：
   在启动 Claude Code 时，通过 `--system-prompt` 或配置文件注入 SOP 上下文：
   ```bash
   claude --system-prompt "You are an expert developer following the SOP defined in d:\CusorFile\SOP skill. Always check the intents/ directory for task specifications."
   ```

2. **直接读取文件**：
   在会话中直接使用 `/read` 命令加载 SOP 定义：
   ```
   /read d:\CusorFile\SOP skill\skill.json
   /read d:\CusorFile\SOP skill\scripts\init_project.md
   Please execute this script for my new project.
   ```

3. **MCP (Model Context Protocol) 集成**（高级）：
   如果 Claude Code 支持 MCP，可以将 SOP Skill 封装为 MCP Server，提供 `list_intents` 和 `execute_intent` 工具。

---

## 4. Trae (ByteDance)

Trae 的 Builder 模式适合执行复杂的 SOP 任务。

### 对接方式
1. **工作区上下文**：
   将 `SOP skill` 文件夹添加到 Trae 的工作区（Workspace）中，使其成为项目的一部分，这样 AI 可以随时索引。

2. **自定义指令**：
   在 Trae 的设置中配置自定义指令（Custom Instructions）：
   > "所有代码生成任务必须遵循 `SOP skill/intents` 下的规范。例如，生成 API 时必须符合 `generate_api_spec.json` 的 schema。"

3. **Builder 模式**：
   在 Builder 模式下，直接粘贴 `scripts/` 目录下的 Markdown 内容作为任务描述，让 Trae 一步步执行。

---

## 5. CodeBuddy

CodeBuddy 擅长处理复杂的上下文理解。

### 对接方式
1. **知识库索引**：
   在 CodeBuddy 设置中，将 `d:\CusorFile\SOP skill` 添加为本地知识库（Local Knowledge Base）。

2. **Slash Command**：
   如果 CodeBuddy 支持自定义 Slash Command，可以创建一个 `/sop` 命令：
   - 触发词：`/sop`
   - 提示词：`Read intents from d:\CusorFile\SOP skill and help me execute [argument].`

3. **执行脚本**：
   利用 CodeBuddy 的终端集成能力，直接运行我们提供的 CLI 工具：
   ```bash
   # 在 CodeBuddy 终端中
   node d:\CusorFile\SOP skill\executor\nodejs\cli.js init_project -p '{"project_name": "test"}'
   ```

---

## 总结对比

| 工具 | 推荐对接方式 | 优势 |
|------|--------------|------|
| **Antigravity** | Workflow + 路径声明 | 自动化程度最高，支持复杂任务编排 |
| **Cursor** | `.cursorrules` + `@`引用 | 交互最自然，适合日常编码辅助 |
| **Claude Code** | CLI 参数 + `/read` | 适合纯命令行工作流 |
| **Trae** | 工作区索引 + Builder | 适合从零构建完整模块 |
| **CodeBuddy** | 知识库 + 终端执行 | 适合结合本地 CLI 工具使用 |
