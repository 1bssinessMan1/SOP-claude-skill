---
description: 生成 OpenAPI 3.0 规范文档
---

# generate_api_spec 执行脚本

## 输入参数收集

| 参数 | 必填 | 说明 |
|------|------|------|
| endpoints_description | ✅ | 端点需求描述 |
| auth_scheme | ❌ | 鉴权方案 (none/jwt/oauth2/api_key)，默认 jwt |
| models | ❌ | 数据模型定义 (JSON Schema) |

---

## 执行步骤

### 步骤 1：解析端点描述

从自然语言描述中提取：
- HTTP 方法 (GET/POST/PUT/DELETE/PATCH)
- 路径 (/users, /orders/{id})
- 请求参数 (query/path/body)
- 响应格式

### 步骤 2：生成 OpenAPI 3.0 骨架

```yaml
openapi: 3.0.3
info:
  title: {API名称}
  description: {API描述}
  version: 1.0.0
  contact:
    name: API Support
    email: api@example.com

servers:
  - url: https://api.example.com/v1
    description: Production server
  - url: https://staging-api.example.com/v1
    description: Staging server

tags:
  - name: {资源名}
    description: {资源描述}

paths:
  # 见步骤 3

components:
  # 见步骤 4-6
```

### 步骤 3：生成端点定义

**RESTful CRUD 模板：**

```yaml
paths:
  /{resource}:
    get:
      tags:
        - {Resource}
      summary: 获取{resource}列表
      description: 分页获取所有{resource}
      operationId: list{Resource}s
      parameters:
        - $ref: '#/components/parameters/PageParam'
        - $ref: '#/components/parameters/LimitParam'
        - $ref: '#/components/parameters/SortParam'
      responses:
        '200':
          description: 成功
          content:
            application/json:
              schema:
                $ref: '#/components/schemas/{Resource}List'
        '401':
          $ref: '#/components/responses/Unauthorized'
        '500':
          $ref: '#/components/responses/InternalError'
    
    post:
      tags:
        - {Resource}
      summary: 创建{resource}
      operationId: create{Resource}
      requestBody:
        required: true
        content:
          application/json:
            schema:
              $ref: '#/components/schemas/{Resource}Create'
      responses:
        '201':
          description: 创建成功
          content:
            application/json:
              schema:
                $ref: '#/components/schemas/{Resource}'
        '400':
          $ref: '#/components/responses/BadRequest'
        '401':
          $ref: '#/components/responses/Unauthorized'

  /{resource}/{id}:
    get:
      tags:
        - {Resource}
      summary: 获取单个{resource}
      operationId: get{Resource}
      parameters:
        - $ref: '#/components/parameters/IdParam'
      responses:
        '200':
          description: 成功
          content:
            application/json:
              schema:
                $ref: '#/components/schemas/{Resource}'
        '404':
          $ref: '#/components/responses/NotFound'

    put:
      tags:
        - {Resource}
      summary: 更新{resource}
      operationId: update{Resource}
      parameters:
        - $ref: '#/components/parameters/IdParam'
      requestBody:
        required: true
        content:
          application/json:
            schema:
              $ref: '#/components/schemas/{Resource}Update'
      responses:
        '200':
          description: 更新成功
          content:
            application/json:
              schema:
                $ref: '#/components/schemas/{Resource}'

    delete:
      tags:
        - {Resource}
      summary: 删除{resource}
      operationId: delete{Resource}
      parameters:
        - $ref: '#/components/parameters/IdParam'
      responses:
        '204':
          description: 删除成功
```

### 步骤 4：生成安全定义

**JWT 方案：**
```yaml
components:
  securitySchemes:
    BearerAuth:
      type: http
      scheme: bearer
      bearerFormat: JWT
      description: 使用 JWT token 进行认证

security:
  - BearerAuth: []
```

**OAuth2 方案：**
```yaml
components:
  securitySchemes:
    OAuth2:
      type: oauth2
      flows:
        authorizationCode:
          authorizationUrl: https://auth.example.com/authorize
          tokenUrl: https://auth.example.com/token
          scopes:
            read: 读取权限
            write: 写入权限
            admin: 管理员权限
```

**API Key 方案：**
```yaml
components:
  securitySchemes:
    ApiKeyAuth:
      type: apiKey
      in: header
      name: X-API-Key
```

### 步骤 5：生成通用组件

```yaml
components:
  parameters:
    IdParam:
      name: id
      in: path
      required: true
      schema:
        type: string
        format: uuid
      description: 资源 ID
    
    PageParam:
      name: page
      in: query
      schema:
        type: integer
        minimum: 1
        default: 1
      description: 页码
    
    LimitParam:
      name: limit
      in: query
      schema:
        type: integer
        minimum: 1
        maximum: 100
        default: 20
      description: 每页数量

  schemas:
    Error:
      type: object
      properties:
        code:
          type: string
          description: 错误码
        message:
          type: string
          description: 错误信息
        details:
          type: object
          description: 详细信息
      required:
        - code
        - message

    Pagination:
      type: object
      properties:
        page:
          type: integer
        limit:
          type: integer
        total:
          type: integer
        totalPages:
          type: integer

  responses:
    BadRequest:
      description: 请求参数错误
      content:
        application/json:
          schema:
            $ref: '#/components/schemas/Error'
          example:
            code: BAD_REQUEST
            message: Invalid request parameters
    
    Unauthorized:
      description: 未授权
      content:
        application/json:
          schema:
            $ref: '#/components/schemas/Error'
          example:
            code: UNAUTHORIZED
            message: Authentication required
    
    NotFound:
      description: 资源不存在
      content:
        application/json:
          schema:
            $ref: '#/components/schemas/Error'
          example:
            code: NOT_FOUND
            message: Resource not found
    
    InternalError:
      description: 服务器内部错误
      content:
        application/json:
          schema:
            $ref: '#/components/schemas/Error'
          example:
            code: INTERNAL_ERROR
            message: An unexpected error occurred
```

### 步骤 6：生成数据模型

如果提供了 `models`，使用它；否则从描述推断：

```yaml
components:
  schemas:
    {Resource}:
      type: object
      properties:
        id:
          type: string
          format: uuid
          readOnly: true
        createdAt:
          type: string
          format: date-time
          readOnly: true
        updatedAt:
          type: string
          format: date-time
          readOnly: true
        # ... 业务字段
      required:
        - id

    {Resource}Create:
      type: object
      properties:
        # 可写字段
      required:
        # 必填字段

    {Resource}Update:
      type: object
      properties:
        # 可更新字段 (全部可选)

    {Resource}List:
      type: object
      properties:
        data:
          type: array
          items:
            $ref: '#/components/schemas/{Resource}'
        pagination:
          $ref: '#/components/schemas/Pagination'
```

---

## 输出格式

```json
{
  "status": "success",
  "openapi": {
    "openapi": "3.0.3",
    "info": {...},
    "paths": {...},
    "components": {...}
  },
  "overview_markdown": "## API 概览\n\n### 端点列表\n| 方法 | 路径 | 描述 |\n|------|------|------|\n...",
  "metadata": {
    "endpoints_count": 10,
    "auth_scheme": "jwt",
    "version": "1.0.0"
  }
}
```

---

## 验证命令

// turbo
```bash
# 使用 Swagger CLI 验证
npx @apidevtools/swagger-cli validate openapi.yaml

# 生成客户端 SDK
npx @openapitools/openapi-generator-cli generate -i openapi.yaml -g typescript-axios -o ./sdk
```
