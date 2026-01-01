---
description: 生成 Prometheus 指标和 Grafana 监控仪表盘
---

# create_monitoring_dashboard 执行脚本

## 输入参数收集

| 参数 | 必填 | 说明 |
|------|------|------|
| services | ✅ | 服务列表 |
| key_metrics | ❌ | 关键指标 |
| alert_policy | ❌ | 告警策略 |

---

## 执行步骤

### 步骤 1：定义核心指标 (RED/USE)

**RED 方法（面向请求）：**
| 指标 | Prometheus 命名 | 描述 |
|------|-----------------|------|
| Rate | `http_requests_total` | 请求速率 |
| Errors | `http_requests_errors_total` | 错误率 |
| Duration | `http_request_duration_seconds` | 响应时间 |

**USE 方法（面向资源）：**
| 指标 | Prometheus 命名 | 描述 |
|------|-----------------|------|
| Utilization | `cpu_usage_percent` | 资源使用率 |
| Saturation | `queue_length` | 队列饱和度 |
| Errors | `disk_errors_total` | 资源错误 |

### 步骤 2：生成 Prometheus 指标代码

**Node.js (prom-client):**
```typescript
import { Registry, Counter, Histogram, Gauge, collectDefaultMetrics } from 'prom-client';

const register = new Registry();

// 收集默认指标
collectDefaultMetrics({ register });

// HTTP 请求计数器
export const httpRequestsTotal = new Counter({
  name: 'http_requests_total',
  help: 'Total number of HTTP requests',
  labelNames: ['method', 'path', 'status_code'],
  registers: [register],
});

// HTTP 请求延迟
export const httpRequestDuration = new Histogram({
  name: 'http_request_duration_seconds',
  help: 'HTTP request duration in seconds',
  labelNames: ['method', 'path', 'status_code'],
  buckets: [0.01, 0.05, 0.1, 0.5, 1, 2, 5],
  registers: [register],
});

// 活跃连接数
export const activeConnections = new Gauge({
  name: 'active_connections',
  help: 'Number of active connections',
  registers: [register],
});

// 业务指标
export const ordersCreated = new Counter({
  name: 'orders_created_total',
  help: 'Total orders created',
  labelNames: ['status'],
  registers: [register],
});

// 中间件
export const metricsMiddleware = (req, res, next) => {
  const start = Date.now();
  
  res.on('finish', () => {
    const duration = (Date.now() - start) / 1000;
    const labels = {
      method: req.method,
      path: req.route?.path || req.path,
      status_code: res.statusCode,
    };
    
    httpRequestsTotal.inc(labels);
    httpRequestDuration.observe(labels, duration);
  });
  
  next();
};

// 暴露 /metrics 端点
app.get('/metrics', async (req, res) => {
  res.set('Content-Type', register.contentType);
  res.end(await register.metrics());
});
```

### 步骤 3：生成 Grafana Dashboard JSON

```json
{
  "dashboard": {
    "title": "{service_name} Dashboard",
    "uid": "{service_name}-dashboard",
    "tags": ["generated", "{service_name}"],
    "timezone": "browser",
    "refresh": "30s",
    "panels": [
      {
        "title": "Request Rate",
        "type": "timeseries",
        "gridPos": {"x": 0, "y": 0, "w": 8, "h": 8},
        "targets": [
          {
            "expr": "sum(rate(http_requests_total{service=\"{service_name}\"}[5m])) by (status_code)",
            "legendFormat": "{{status_code}}"
          }
        ]
      },
      {
        "title": "Error Rate",
        "type": "stat",
        "gridPos": {"x": 8, "y": 0, "w": 4, "h": 4},
        "targets": [
          {
            "expr": "sum(rate(http_requests_total{service=\"{service_name}\",status_code=~\"5..\"}[5m])) / sum(rate(http_requests_total{service=\"{service_name}\"}[5m])) * 100"
          }
        ],
        "fieldConfig": {
          "defaults": {
            "unit": "percent",
            "thresholds": {
              "steps": [
                {"value": 0, "color": "green"},
                {"value": 1, "color": "yellow"},
                {"value": 5, "color": "red"}
              ]
            }
          }
        }
      },
      {
        "title": "P95 Latency",
        "type": "timeseries",
        "gridPos": {"x": 12, "y": 0, "w": 8, "h": 8},
        "targets": [
          {
            "expr": "histogram_quantile(0.95, sum(rate(http_request_duration_seconds_bucket{service=\"{service_name}\"}[5m])) by (le))",
            "legendFormat": "P95"
          },
          {
            "expr": "histogram_quantile(0.99, sum(rate(http_request_duration_seconds_bucket{service=\"{service_name}\"}[5m])) by (le))",
            "legendFormat": "P99"
          }
        ]
      }
    ]
  }
}
```

### 步骤 4：生成告警规则

```yaml
# prometheus-alerts.yml
groups:
  - name: {service_name}_alerts
    rules:
      # 高错误率告警
      - alert: HighErrorRate
        expr: |
          sum(rate(http_requests_total{service="{service_name}",status_code=~"5.."}[5m])) 
          / sum(rate(http_requests_total{service="{service_name}"}[5m])) > 0.05
        for: 5m
        labels:
          severity: critical
        annotations:
          summary: "High error rate on {service_name}"
          description: "Error rate is {{ $value | humanizePercentage }} (threshold: 5%)"

      # 高延迟告警
      - alert: HighLatency
        expr: |
          histogram_quantile(0.95, sum(rate(http_request_duration_seconds_bucket{service="{service_name}"}[5m])) by (le)) > 1
        for: 5m
        labels:
          severity: warning
        annotations:
          summary: "High latency on {service_name}"
          description: "P95 latency is {{ $value | humanizeDuration }}"

      # 服务宕机告警
      - alert: ServiceDown
        expr: up{job="{service_name}"} == 0
        for: 1m
        labels:
          severity: critical
        annotations:
          summary: "{service_name} is down"
```

### 步骤 5：定义 SLO/SLI

```markdown
## SLO/SLI 定义

### SLI (Service Level Indicators)

| 指标 | 定义 | 计算方式 |
|------|------|----------|
| 可用性 | 成功请求比例 | `(total - 5xx) / total` |
| 延迟 | P95 响应时间 | `histogram_quantile(0.95, ...)` |
| 吞吐量 | 每秒请求数 | `rate(requests_total[5m])` |

### SLO (Service Level Objectives)

| SLO | 目标 | 错误预算 (30天) |
|-----|------|-----------------|
| 可用性 | 99.9% | 43.2 分钟 |
| P95 延迟 | < 200ms | - |
| P99 延迟 | < 500ms | - |

### 错误预算查询
```promql
# 剩余错误预算
1 - (
  sum(http_requests_total{status_code=~"5.."})
  / sum(http_requests_total)
) / (1 - 0.999)
```
```

---

## 输出格式

```json
{
  "status": "success",
  "files": [
    {"path": "monitoring/metrics.ts", "content": "..."},
    {"path": "monitoring/grafana-dashboard.json", "content": "..."},
    {"path": "monitoring/prometheus-alerts.yml", "content": "..."}
  ],
  "slos": [
    {"name": "availability", "target": "99.9%", "error_budget": "43.2m/month"},
    {"name": "latency_p95", "target": "<200ms"}
  ]
}
```
