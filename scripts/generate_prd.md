---
description: 生成完整的产品需求文档 (PRD)
---

# generate_prd 执行脚本

## 输入参数收集

| 参数 | 必填 | 说明 |
|------|------|------|
| product_goals | ✅ | 产品目标描述 |
| user_research_notes | ❌ | 用户研究摘要 |
| constraints | ❌ | 项目约束（时间/预算/技术） |
| priority_method | ❌ | 优先级方法 (RICE/MoSCoW/Custom)，默认 MoSCoW |

---

## 执行步骤

### 步骤 1：结构化目标分析

将 `product_goals` 分解为：
1. **核心问题**：用户遇到什么痛点？
2. **解决方案**：产品如何解决？
3. **成功指标**：如何衡量成功？

### 步骤 2：生成用户画像

```markdown
## 目标用户

### 主要用户 (Primary Persona)
- **名称**：[用户类型名称]
- **背景**：[职业/年龄/技术水平]
- **目标**：[用户想要达成什么]
- **痛点**：[当前面临的问题]
- **行为**：[如何使用产品]

### 次要用户 (Secondary Persona)
- ...
```

### 步骤 3：功能优先级排序

**MoSCoW 方法：**
| 级别 | 说明 | 比例建议 |
|------|------|----------|
| **Must Have** | 必须实现，否则产品无法使用 | ~60% |
| **Should Have** | 重要但不紧急，可以后续迭代 | ~20% |
| **Could Have** | 锦上添花的功能 | ~15% |
| **Won't Have** | 本次不考虑 | ~5% |

**RICE 方法：**
```
Score = (Reach × Impact × Confidence) / Effort

- Reach: 影响用户数 (每季度)
- Impact: 影响程度 (0.25/0.5/1/2/3)
- Confidence: 置信度 (0-100%)
- Effort: 工作量 (人周)
```

### 步骤 4：生成用户故事

使用标准格式：
```markdown
### US-{编号}: {故事标题}

**作为** {用户角色}
**我想要** {目标/行为}
**以便于** {价值/收益}

#### 验收标准
- [ ] Given [前置条件], When [操作], Then [预期结果]
- [ ] Given [前置条件], When [操作], Then [预期结果]

#### 优先级
- 方法: {priority_method}
- 评分: {score}
- 级别: {Must/Should/Could/Won't}
```

### 步骤 5：生成 KPI 与成功指标

```markdown
## 成功指标 (KPIs)

### 产品指标
| 指标 | 当前值 | 目标值 | 衡量方式 |
|------|--------|--------|----------|
| 日活用户 (DAU) | N/A | 1,000 | Analytics |
| 转化率 | N/A | 5% | Funnel tracking |
| NPS | N/A | 40+ | 用户调研 |

### 技术指标
| 指标 | 目标值 |
|------|--------|
| 页面加载时间 | < 2s |
| 可用性 | 99.9% |
| 错误率 | < 0.1% |
```

---

## 完整 PRD 模板

```markdown
# {产品名称} 产品需求文档

## 文档信息
- **版本**: 1.0
- **作者**: {author}
- **日期**: {date}
- **状态**: Draft / Review / Approved

---

## 1. 概述

### 1.1 产品目标
{product_goals}

### 1.2 背景
{background_from_goals}

### 1.3 成功指标
[见步骤 5]

---

## 2. 用户分析

### 2.1 目标用户
[见步骤 2]

### 2.2 用户场景
[从 user_research_notes 提取]

---

## 3. 功能需求

### 3.1 功能清单

#### Must Have (P0)
| ID | 功能 | 描述 | 验收标准 |
|----|------|------|----------|
| F-001 | | | |

#### Should Have (P1)
| ID | 功能 | 描述 | 验收标准 |
|----|------|------|----------|
| F-010 | | | |

#### Could Have (P2)
| ID | 功能 | 描述 | 验收标准 |
|----|------|------|----------|
| F-020 | | | |

---

## 4. 用户故事

[见步骤 4 的格式]

---

## 5. 约束与假设

### 5.1 约束
{constraints}

### 5.2 假设
- ...

---

## 6. 里程碑

| 阶段 | 目标 | 日期 |
|------|------|------|
| MVP | | |
| Beta | | |
| GA | | |

---

## 附录

### A. 术语表
### B. 参考文档
```

---

## 输出格式

```json
{
  "status": "success",
  "human_readable": "[完整 PRD Markdown]",
  "artifacts": {
    "prd_markdown": "...",
    "user_stories": [
      {
        "id": "US-001",
        "title": "...",
        "as_a": "...",
        "i_want": "...",
        "so_that": "...",
        "acceptance_criteria": ["...", "..."],
        "priority": "Must Have",
        "score": 85
      }
    ]
  },
  "metadata": {
    "total_features": 15,
    "priority_breakdown": {
      "must_have": 8,
      "should_have": 4,
      "could_have": 3
    }
  }
}
```
