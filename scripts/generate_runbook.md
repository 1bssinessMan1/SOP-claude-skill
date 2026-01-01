---
description: 生成运维手册 (Runbook)
---

# generate_runbook 执行脚本

## 输入参数收集

| 参数 | 必填 | 说明 |
|------|------|------|
| service_name | ✅ | 服务名称 |
| critical_paths | ❌ | 关键流程列表 |
| contacts | ❌ | 联系人列表 |

---

## 执行步骤

### 步骤 1：收集服务信息

自动从项目中提取：
- 技术栈 (从 package.json / requirements.txt)
- 部署方式 (从 Dockerfile / k8s manifests)
- 依赖服务 (从 docker-compose / 配置文件)

### 步骤 2：生成 Runbook 结构

```markdown
# {service_name} 运维手册

## 服务概览

| 属性 | 值 |
|------|-----|
| 服务名称 | {service_name} |
| 技术栈 | Node.js / Python / Go |
| 部署环境 | Kubernetes / Docker / VM |
| 代码仓库 | https://github.com/org/{service_name} |
| 文档更新日期 | {date} |

---

## 联系人

| 角色 | 姓名 | 联系方式 | 升级时机 |
|------|------|----------|----------|
| 主责任人 | | | 任何 P0/P1 事故 |
| 备份责任人 | | | 主责任人不可用 |
| 安全团队 | | | 安全相关事故 |
| 产品团队 | | | 需要业务决策 |

---

## SLA 与服务等级

| 指标 | 目标 | 当前值 |
|------|------|--------|
| 可用性 | 99.9% | |
| P95 延迟 | < 200ms | |
| 错误率 | < 0.1% | |

### 响应时间 SLA

| 级别 | 描述 | 响应时间 | 解决时间 |
|------|------|----------|----------|
| P0 | 服务完全不可用 | 15 分钟 | 1 小时 |
| P1 | 核心功能受损 | 30 分钟 | 4 小时 |
| P2 | 非核心功能受损 | 2 小时 | 24 小时 |
| P3 | 轻微问题 | 1 工作日 | 1 周 |

---

## 常用命令

### 服务状态检查
```bash
# Kubernetes
kubectl get pods -n {namespace} -l app={service_name}
kubectl describe pod {pod-name}
kubectl logs -f {pod-name} --tail=100

# Docker
docker ps | grep {service_name}
docker logs -f {container_id} --tail=100

# 健康检查
curl -s http://{service_url}/health | jq
curl -s http://{service_url}/ready | jq
```

### 服务重启
```bash
# Kubernetes
kubectl rollout restart deployment/{service_name} -n {namespace}
kubectl rollout status deployment/{service_name}

# Docker
docker-compose restart {service_name}
```

### 扩缩容
```bash
# Kubernetes
kubectl scale deployment/{service_name} --replicas={N}

# 自动扩缩容
kubectl autoscale deployment/{service_name} --min=2 --max=10 --cpu-percent=80
```

### 回滚
```bash
# Kubernetes
kubectl rollout undo deployment/{service_name}
kubectl rollout history deployment/{service_name}
kubectl rollout undo deployment/{service_name} --to-revision={N}
```

---

## 故障排查

### 问题 1: 服务无响应

**症状:**
- 健康检查失败
- 请求超时
- 5xx 错误增加

**排查步骤:**
```bash
# 1. 检查 Pod 状态
kubectl get pods -l app={service_name}

# 2. 检查资源使用
kubectl top pods -l app={service_name}

# 3. 查看最近日志
kubectl logs -l app={service_name} --tail=200 --since=10m

# 4. 检查事件
kubectl get events --sort-by='.lastTimestamp' | grep {service_name}
```

**常见原因与解决:**
| 原因 | 解决方案 |
|------|----------|
| OOM Killed | 增加内存限制或优化内存使用 |
| CPU 限流 | 增加 CPU 限制或优化性能 |
| 依赖服务不可用 | 检查数据库/缓存/外部 API |
| 配置错误 | 检查 ConfigMap/Secret |

### 问题 2: 高延迟

**症状:**
- P95/P99 延迟超过阈值
- 用户反馈响应慢

**排查步骤:**
```bash
# 1. 检查当前延迟
curl -w "@curl-format.txt" http://{service_url}/api/endpoint

# 2. 检查数据库连接池
# 查看连接数量和等待队列

# 3. 检查下游服务延迟
# 查看 trace 或下游服务监控
```

### 问题 3: 数据库连接问题

**症状:**
- "Connection refused" 错误
- "Too many connections" 错误

**排查步骤:**
```bash
# 1. 检查数据库状态
kubectl exec -it {db-pod} -- pg_isready

# 2. 检查连接数
kubectl exec -it {db-pod} -- psql -U postgres -c "SELECT count(*) FROM pg_stat_activity;"

# 3. 检查网络连通性
kubectl exec -it {app-pod} -- nc -zv {db-host} 5432
```

---

## 定期检查清单

### 每日
- [ ] 检查服务健康状态和告警
- [ ] 检查错误率和延迟趋势
- [ ] 检查日志中的异常

### 每周
- [ ] 检查资源使用趋势
- [ ] 检查备份完整性
- [ ] 检查安全扫描结果

### 每月
- [ ] 容量规划评估
- [ ] 证书过期检查
- [ ] 依赖版本更新评估
- [ ] DR 演练

---

## 变更历史

| 日期 | 版本 | 变更内容 | 变更人 |
|------|------|----------|--------|
| {date} | 1.0 | 初始版本 | {author} |
```

---

## 输出格式

```json
{
  "status": "success",
  "runbook_markdown": "...",
  "metadata": {
    "service_name": "{service_name}",
    "sections": ["overview", "contacts", "sla", "commands", "troubleshooting", "checklists"]
  }
}
```
