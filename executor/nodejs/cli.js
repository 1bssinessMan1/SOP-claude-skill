#!/usr/bin/env node
/**
 * SOP Skill CLI - 命令行工具
 * 
 * 用法:
 *   sop <intent> --params '{"key": "value"}' [--output <dir>] [--dry-run]
 * 
 * 示例:
 *   sop init_project --params '{"project_name": "my-app", "language": "nodejs"}'
 *   sop scaffold_module --params '{"module_name": "user"}' --output ./src
 */

const fs = require('fs');
const path = require('path');
const { SOPExecutor } = require('./executor');

// 解析命令行参数
function parseArgs(args) {
    const result = {
        intent: null,
        params: {},
        output: '.',
        dryRun: false,
        help: false
    };

    let i = 0;
    while (i < args.length) {
        const arg = args[i];

        if (arg === '--help' || arg === '-h') {
            result.help = true;
        } else if (arg === '--params' || arg === '-p') {
            i++;
            if (args[i]) {
                try {
                    result.params = JSON.parse(args[i]);
                } catch (e) {
                    console.error('Error: Invalid JSON in --params');
                    process.exit(1);
                }
            }
        } else if (arg === '--output' || arg === '-o') {
            i++;
            if (args[i]) {
                result.output = args[i];
            }
        } else if (arg === '--dry-run') {
            result.dryRun = true;
        } else if (!arg.startsWith('-') && !result.intent) {
            result.intent = arg;
        }
        i++;
    }

    return result;
}

// 显示帮助信息
function showHelp() {
    console.log(`
SOP Skill CLI - 执行引擎命令行工具

用法:
  sop <intent> [options]

Intent 列表:
  init_project          初始化项目骨架
  generate_prd          生成产品需求文档
  init_repository       初始化仓库配置
  create_ci_pipeline    创建 CI/CD 配置
  generate_dockerfile   生成 Dockerfile
  scaffold_module       生成模块代码
  create_unit_tests     生成单元测试
  generate_runbook      生成运维手册

选项:
  --params, -p <json>   JSON 格式的参数
  --output, -o <dir>    输出目录 (默认: 当前目录)
  --dry-run             预览模式，不写入文件
  --help, -h            显示帮助信息

示例:
  # 初始化项目
  sop init_project -p '{"project_name": "my-app", "language": "nodejs"}'

  # 生成模块代码
  sop scaffold_module -p '{"module_name": "user"}' -o ./src

  # 预览 Dockerfile 生成
  sop generate_dockerfile -p '{"language": "python"}' --dry-run
`);
}

// 写入文件
function writeFiles(files, outputDir, dryRun) {
    for (const file of files) {
        const filePath = path.join(outputDir, file.path);

        if (dryRun) {
            console.log(`[DRY-RUN] Would create: ${filePath}`);
            console.log('---');
            console.log(file.content.substring(0, 200) + (file.content.length > 200 ? '...' : ''));
            console.log('---\n');
        } else {
            const dir = path.dirname(filePath);
            if (!fs.existsSync(dir)) {
                fs.mkdirSync(dir, { recursive: true });
            }
            fs.writeFileSync(filePath, file.content, 'utf-8');
            console.log(`✓ Created: ${filePath}`);
        }
    }
}

// 主函数
async function main() {
    const args = process.argv.slice(2);
    const options = parseArgs(args);

    if (options.help || !options.intent) {
        showHelp();
        process.exit(options.help ? 0 : 1);
    }

    const executor = new SOPExecutor();

    console.log(`\n🚀 Executing intent: ${options.intent}\n`);

    const result = await executor.execute({
        intentName: options.intent,
        params: options.params
    });

    console.log(result.humanReadable);
    console.log('');

    if (result.status === 'success') {
        const files = result.artifacts?.files || [];
        if (files.length > 0) {
            console.log(`\n📁 Files to ${options.dryRun ? 'generate' : 'create'}:\n`);
            writeFiles(files, options.output, options.dryRun);
        }

        if (!options.dryRun) {
            console.log(`\n✅ Done! Generated ${files.length} file(s).`);
        }
    } else {
        console.error(`\n❌ Error: ${result.error}`);
        process.exit(1);
    }
}

main().catch(err => {
    console.error('Fatal error:', err);
    process.exit(1);
});
