---
description: 生成系统架构图和组件说明
---

# create_architecture_diagram 执行脚本

## 输入参数收集

| 参数 | 必填 | 说明 |
|------|------|------|
| use_cases | ✅ | 系统用例描述 |
| non_functional_requirements | ❌ | 非功能需求 (性能/安全/可用性) |
| scale | ❌ | 规模 (small/medium/large)，默认 medium |
| persistence_needs | ❌ | 数据持久化需求 |

---

## 执行步骤

### 步骤 1：识别核心组件

从 `use_cases` 中提取：
1. **用户接口层**：Web/Mobile/API Gateway
2. **业务逻辑层**：Services/Handlers
3. **数据层**：Database/Cache/Message Queue
4. **外部集成**：Third-party APIs

### 步骤 2：选择架构模式

根据 `scale` 推荐：

| 规模 | 推荐架构 | 组件 |
|------|----------|------|
| Small | 单体 (Monolith) | 单一服务 + 数据库 |
| Medium | 模块化单体 | API Gateway + 多模块 + 数据库集群 |
| Large | 微服务 | Gateway + 多服务 + 消息队列 + 分布式存储 |

### 步骤 3：生成 Mermaid 架构图

**Small 规模模板：**
```mermaid
graph TB
    subgraph Client
        A[Web Browser]
        B[Mobile App]
    end
    
    subgraph Server
        C[Application Server]
        D[(Database)]
    end
    
    A --> C
    B --> C
    C --> D
```

**Medium 规模模板：**
```mermaid
graph TB
    subgraph Clients
        A[Web App]
        B[Mobile App]
        C[Third-party]
    end
    
    subgraph Gateway
        D[API Gateway / Load Balancer]
    end
    
    subgraph Services
        E[Auth Service]
        F[Core Service]
        G[Notification Service]
    end
    
    subgraph Data
        H[(Primary DB)]
        I[(Cache)]
        J[Object Storage]
    end
    
    A --> D
    B --> D
    C --> D
    D --> E
    D --> F
    D --> G
    E --> H
    F --> H
    F --> I
    G --> J
```

**Large 规模模板：**
```mermaid
graph TB
    subgraph External
        A[CDN]
        B[WAF]
    end
    
    subgraph Ingress
        C[Load Balancer]
        D[API Gateway]
    end
    
    subgraph Services
        E[User Service]
        F[Order Service]
        G[Payment Service]
        H[Notification Service]
    end
    
    subgraph Messaging
        I[Message Queue]
        J[Event Bus]
    end
    
    subgraph Data
        K[(User DB)]
        L[(Order DB)]
        M[(Cache Cluster)]
        N[Object Storage]
    end
    
    subgraph Observability
        O[Logging]
        P[Metrics]
        Q[Tracing]
    end
    
    A --> B --> C
    C --> D
    D --> E & F & G
    E --> I --> H
    F --> J --> G
    E --> K
    F --> L
    E & F --> M
    H --> N
    E & F & G & H --> O & P & Q
```

### 步骤 4：生成 PlantUML 架构图

```plantuml
@startuml
!theme plain

skinparam componentStyle rectangle

package "Client Layer" {
    [Web Application] as WEB
    [Mobile App] as MOBILE
}

package "API Layer" {
    [API Gateway] as APIGW
    [Load Balancer] as LB
}

package "Service Layer" {
    [Auth Service] as AUTH
    [Business Service] as BIZ
    [Worker Service] as WORKER
}

package "Data Layer" {
    database "PostgreSQL" as DB
    database "Redis" as CACHE
    queue "RabbitMQ" as MQ
}

WEB --> LB
MOBILE --> LB
LB --> APIGW
APIGW --> AUTH
APIGW --> BIZ
BIZ --> MQ
MQ --> WORKER
AUTH --> DB
BIZ --> DB
BIZ --> CACHE

@enduml
```

### 步骤 5：组件详细说明

```markdown
## 组件清单

### 1. API Gateway
- **职责**：请求路由、认证、限流、日志
- **技术选型**：
  | 选项 | 优点 | 缺点 |
  |------|------|------|
  | Kong | 插件丰富、Lua 扩展 | 配置复杂 |
  | APISIX | 高性能、云原生 | 社区较小 |
  | AWS API Gateway | 托管服务、集成好 | 成本高 |

### 2. 核心服务
- **职责**：业务逻辑处理
- **技术选型**：
  | 选项 | 优点 | 缺点 |
  |------|------|------|
  | Node.js/Express | 快速开发、生态好 | 单线程 |
  | Python/FastAPI | 类型安全、高性能 | GIL 限制 |
  | Go/Gin | 高性能、并发强 | 泛型支持弱 |

### 3. 数据库
- **职责**：数据持久化
- **技术选型**：
  | 选项 | 适用场景 | 优点 |
  |------|----------|------|
  | PostgreSQL | 关系型数据 | ACID、JSON 支持 |
  | MongoDB | 文档型数据 | 灵活 Schema |
  | Redis | 缓存/会话 | 高性能 |
```

### 步骤 6：非功能需求建议

根据 `non_functional_requirements` 生成：

```markdown
## 非功能需求建议

### 性能
- **响应时间**：P95 < 200ms
- **吞吐量**：根据 scale 调整
  - Small: 100 RPS
  - Medium: 1,000 RPS
  - Large: 10,000+ RPS

### 可用性
- **SLA 目标**：99.9% (允许 ~8.7 小时/年停机)
- **高可用策略**：
  - 多可用区部署
  - 数据库主从复制
  - 自动故障转移

### 安全
- **认证**：JWT / OAuth 2.0
- **传输**：TLS 1.3
- **数据**：静态加密 (AES-256)

### 可观测性
- **日志**：结构化日志 (JSON)
- **指标**：Prometheus metrics
- **追踪**：OpenTelemetry
```

---

## 输出格式

```json
{
  "status": "success",
  "plantuml": "@startuml...",
  "mermaid": "graph TB...",
  "components": [
    {
      "name": "API Gateway",
      "responsibilities": "请求路由、认证、限流",
      "tech_choices": [
        {"name": "Kong", "pros": ["插件丰富"], "cons": ["配置复杂"]}
      ]
    }
  ],
  "nfr_recommendations": "## 非功能需求建议...",
  "metadata": {
    "scale": "medium",
    "components_count": 6,
    "estimated_complexity": "medium"
  }
}
```
