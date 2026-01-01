---
description: 生成模块样板代码
---

# scaffold_module 执行脚本

## 输入参数收集

| 参数 | 必填 | 说明 |
|------|------|------|
| module_name | ✅ | 模块名称 |
| language | ✅ | 编程语言 |
| framework | ❌ | 框架 |
| responsibilities | ❌ | 模块职责描述 |
| api_spec | ❌ | API 规范 (OpenAPI) |

---

## 执行步骤

### 步骤 1：确定模块结构

**Node.js/Express:**
```
{module_name}/
├── index.ts           # 模块入口
├── {module_name}.controller.ts
├── {module_name}.service.ts
├── {module_name}.repository.ts
├── {module_name}.dto.ts
├── {module_name}.entity.ts
├── {module_name}.interface.ts
├── __tests__/
│   ├── {module_name}.controller.test.ts
│   └── {module_name}.service.test.ts
└── README.md
```

**Python/FastAPI:**
```
{module_name}/
├── __init__.py
├── router.py
├── service.py
├── repository.py
├── schemas.py
├── models.py
├── dependencies.py
├── tests/
│   ├── __init__.py
│   ├── test_router.py
│   └── test_service.py
└── README.md
```

### 步骤 2：生成代码模板

**Node.js/Express 示例:**

**controller.ts:**
```typescript
import { Request, Response, NextFunction } from 'express';
import { {ModuleName}Service } from './{module_name}.service';
import { Create{ModuleName}Dto, Update{ModuleName}Dto } from './{module_name}.dto';

export class {ModuleName}Controller {
  constructor(private readonly service: {ModuleName}Service) {}

  async findAll(req: Request, res: Response, next: NextFunction) {
    try {
      const { page = 1, limit = 20 } = req.query;
      const result = await this.service.findAll({ page: +page, limit: +limit });
      res.json(result);
    } catch (error) {
      next(error);
    }
  }

  async findOne(req: Request, res: Response, next: NextFunction) {
    try {
      const { id } = req.params;
      const result = await this.service.findOne(id);
      if (!result) {
        return res.status(404).json({ error: 'Not found' });
      }
      res.json(result);
    } catch (error) {
      next(error);
    }
  }

  async create(req: Request, res: Response, next: NextFunction) {
    try {
      const dto: Create{ModuleName}Dto = req.body;
      const result = await this.service.create(dto);
      res.status(201).json(result);
    } catch (error) {
      next(error);
    }
  }

  async update(req: Request, res: Response, next: NextFunction) {
    try {
      const { id } = req.params;
      const dto: Update{ModuleName}Dto = req.body;
      const result = await this.service.update(id, dto);
      res.json(result);
    } catch (error) {
      next(error);
    }
  }

  async delete(req: Request, res: Response, next: NextFunction) {
    try {
      const { id } = req.params;
      await this.service.delete(id);
      res.status(204).send();
    } catch (error) {
      next(error);
    }
  }
}
```

**service.ts:**
```typescript
import { {ModuleName}Repository } from './{module_name}.repository';
import { {ModuleName}Entity } from './{module_name}.entity';
import { Create{ModuleName}Dto, Update{ModuleName}Dto } from './{module_name}.dto';
import { PaginationParams, PaginatedResult } from '../common/types';

export class {ModuleName}Service {
  constructor(private readonly repository: {ModuleName}Repository) {}

  async findAll(params: PaginationParams): Promise<PaginatedResult<{ModuleName}Entity>> {
    return this.repository.findAll(params);
  }

  async findOne(id: string): Promise<{ModuleName}Entity | null> {
    return this.repository.findById(id);
  }

  async create(dto: Create{ModuleName}Dto): Promise<{ModuleName}Entity> {
    // 业务逻辑验证
    const entity = this.mapDtoToEntity(dto);
    return this.repository.create(entity);
  }

  async update(id: string, dto: Update{ModuleName}Dto): Promise<{ModuleName}Entity> {
    const existing = await this.repository.findById(id);
    if (!existing) {
      throw new Error('{ModuleName} not found');
    }
    const updated = { ...existing, ...dto, updatedAt: new Date() };
    return this.repository.update(id, updated);
  }

  async delete(id: string): Promise<void> {
    await this.repository.delete(id);
  }

  private mapDtoToEntity(dto: Create{ModuleName}Dto): Partial<{ModuleName}Entity> {
    return {
      ...dto,
      createdAt: new Date(),
      updatedAt: new Date(),
    };
  }
}
```

**dto.ts:**
```typescript
export interface Create{ModuleName}Dto {
  // 必填字段
  name: string;
  // 可选字段
  description?: string;
}

export interface Update{ModuleName}Dto {
  name?: string;
  description?: string;
}

export interface {ModuleName}ResponseDto {
  id: string;
  name: string;
  description?: string;
  createdAt: Date;
  updatedAt: Date;
}
```

**entity.ts:**
```typescript
export interface {ModuleName}Entity {
  id: string;
  name: string;
  description?: string;
  createdAt: Date;
  updatedAt: Date;
}
```

**repository.ts:**
```typescript
import { {ModuleName}Entity } from './{module_name}.entity';
import { PaginationParams, PaginatedResult } from '../common/types';

export interface {ModuleName}Repository {
  findAll(params: PaginationParams): Promise<PaginatedResult<{ModuleName}Entity>>;
  findById(id: string): Promise<{ModuleName}Entity | null>;
  create(entity: Partial<{ModuleName}Entity>): Promise<{ModuleName}Entity>;
  update(id: string, entity: Partial<{ModuleName}Entity>): Promise<{ModuleName}Entity>;
  delete(id: string): Promise<void>;
}

// PostgreSQL 实现
export class Postgres{ModuleName}Repository implements {ModuleName}Repository {
  constructor(private readonly pool: Pool) {}
  
  // 实现方法...
}
```

**Python/FastAPI 示例:**

**router.py:**
```python
from fastapi import APIRouter, Depends, HTTPException, Query
from typing import List
from .service import {ModuleName}Service
from .schemas import {ModuleName}Create, {ModuleName}Update, {ModuleName}Response
from .dependencies import get_service

router = APIRouter(prefix="/{module_name}s", tags=["{ModuleName}"])

@router.get("/", response_model=List[{ModuleName}Response])
async def list_{module_name}s(
    page: int = Query(1, ge=1),
    limit: int = Query(20, ge=1, le=100),
    service: {ModuleName}Service = Depends(get_service)
):
    return await service.find_all(page=page, limit=limit)

@router.get("/{id}", response_model={ModuleName}Response)
async def get_{module_name}(id: str, service: {ModuleName}Service = Depends(get_service)):
    result = await service.find_one(id)
    if not result:
        raise HTTPException(status_code=404, detail="{ModuleName} not found")
    return result

@router.post("/", response_model={ModuleName}Response, status_code=201)
async def create_{module_name}(
    data: {ModuleName}Create,
    service: {ModuleName}Service = Depends(get_service)
):
    return await service.create(data)

@router.put("/{id}", response_model={ModuleName}Response)
async def update_{module_name}(
    id: str,
    data: {ModuleName}Update,
    service: {ModuleName}Service = Depends(get_service)
):
    return await service.update(id, data)

@router.delete("/{id}", status_code=204)
async def delete_{module_name}(id: str, service: {ModuleName}Service = Depends(get_service)):
    await service.delete(id)
```

**schemas.py:**
```python
from pydantic import BaseModel
from datetime import datetime
from typing import Optional

class {ModuleName}Base(BaseModel):
    name: str
    description: Optional[str] = None

class {ModuleName}Create({ModuleName}Base):
    pass

class {ModuleName}Update(BaseModel):
    name: Optional[str] = None
    description: Optional[str] = None

class {ModuleName}Response({ModuleName}Base):
    id: str
    created_at: datetime
    updated_at: datetime

    class Config:
        from_attributes = True
```

### 步骤 3：生成测试文件

```typescript
// __tests__/{module_name}.service.test.ts
import { {ModuleName}Service } from '../{module_name}.service';
import { {ModuleName}Repository } from '../{module_name}.repository';

describe('{ModuleName}Service', () => {
  let service: {ModuleName}Service;
  let mockRepository: jest.Mocked<{ModuleName}Repository>;

  beforeEach(() => {
    mockRepository = {
      findAll: jest.fn(),
      findById: jest.fn(),
      create: jest.fn(),
      update: jest.fn(),
      delete: jest.fn(),
    };
    service = new {ModuleName}Service(mockRepository);
  });

  describe('findAll', () => {
    it('should return paginated results', async () => {
      const mockData = { data: [], total: 0, page: 1, limit: 20 };
      mockRepository.findAll.mockResolvedValue(mockData);
      
      const result = await service.findAll({ page: 1, limit: 20 });
      
      expect(result).toEqual(mockData);
      expect(mockRepository.findAll).toHaveBeenCalledWith({ page: 1, limit: 20 });
    });
  });

  describe('create', () => {
    it('should create a new entity', async () => {
      const dto = { name: 'Test' };
      const expected = { id: '1', name: 'Test', createdAt: expect.any(Date) };
      mockRepository.create.mockResolvedValue(expected);
      
      const result = await service.create(dto);
      
      expect(result).toEqual(expected);
    });
  });
});
```

---

## 输出格式

```json
{
  "status": "success",
  "files": [
    {"path": "src/modules/{module_name}/index.ts", "content": "..."},
    {"path": "src/modules/{module_name}/{module_name}.controller.ts", "content": "..."},
    {"path": "src/modules/{module_name}/{module_name}.service.ts", "content": "..."},
    {"path": "src/modules/{module_name}/__tests__/{module_name}.service.test.ts", "content": "..."}
  ],
  "metadata": {
    "module_name": "{module_name}",
    "files_count": 8,
    "has_tests": true
  }
}
```
