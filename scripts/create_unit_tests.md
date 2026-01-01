---
description: 生成单元测试
---

# create_unit_tests 执行脚本

## 输入参数收集

| 参数 | 必填 | 说明 |
|------|------|------|
| language | ✅ | 编程语言 |
| test_framework | ❌ | 测试框架 (jest/pytest/go-test) |
| target_code | ✅ | 目标源代码 |

---

## 执行步骤

### 步骤 1：分析目标代码

1. 识别函数/方法签名
2. 确定输入参数类型
3. 确定返回值类型
4. 识别依赖项（需要 mock）
5. 识别边界条件

### 步骤 2：生成测试用例分类

每个函数应覆盖：
- ✅ 正常路径 (Happy Path)
- ✅ 边界条件 (Boundary)
- ✅ 错误路径 (Error Path)
- ✅ 空值处理 (Null/Undefined)
- ✅ 异常处理 (Exception)

### 步骤 3：生成测试代码

**Jest (TypeScript/JavaScript):**
```typescript
import { describe, it, expect, beforeEach, jest } from '@jest/globals';
import { TargetClass } from './target';
import { Dependency } from './dependency';

// Mock 依赖
jest.mock('./dependency');

describe('TargetClass', () => {
  let target: TargetClass;
  let mockDependency: jest.Mocked<Dependency>;

  beforeEach(() => {
    // 重置 mock
    jest.clearAllMocks();
    
    // 创建 mock 实例
    mockDependency = new Dependency() as jest.Mocked<Dependency>;
    target = new TargetClass(mockDependency);
  });

  describe('methodName', () => {
    // ===== 正常路径 =====
    describe('happy path', () => {
      it('should return expected result when given valid input', async () => {
        // Arrange
        const input = { key: 'value' };
        const expectedOutput = { result: 'success' };
        mockDependency.someMethod.mockResolvedValue(expectedOutput);

        // Act
        const result = await target.methodName(input);

        // Assert
        expect(result).toEqual(expectedOutput);
        expect(mockDependency.someMethod).toHaveBeenCalledWith(input);
        expect(mockDependency.someMethod).toHaveBeenCalledTimes(1);
      });
    });

    // ===== 边界条件 =====
    describe('boundary conditions', () => {
      it('should handle empty array', async () => {
        const result = await target.methodName([]);
        expect(result).toEqual([]);
      });

      it('should handle maximum allowed size', async () => {
        const largeInput = Array(1000).fill({ key: 'value' });
        const result = await target.methodName(largeInput);
        expect(result.length).toBeLessThanOrEqual(1000);
      });

      it('should handle minimum value', async () => {
        const result = await target.calculate(0);
        expect(result).toBe(0);
      });
    });

    // ===== 错误路径 =====
    describe('error handling', () => {
      it('should throw error when dependency fails', async () => {
        mockDependency.someMethod.mockRejectedValue(new Error('Database error'));

        await expect(target.methodName({})).rejects.toThrow('Database error');
      });

      it('should throw ValidationError for invalid input', async () => {
        const invalidInput = { key: null };

        await expect(target.methodName(invalidInput))
          .rejects.toThrow('Validation failed');
      });
    });

    // ===== 空值处理 =====
    describe('null/undefined handling', () => {
      it('should return null when item not found', async () => {
        mockDependency.findById.mockResolvedValue(null);

        const result = await target.findOne('non-existent-id');

        expect(result).toBeNull();
      });

      it('should handle undefined optional parameter', async () => {
        const result = await target.methodName({ optional: undefined });
        expect(result).toBeDefined();
      });
    });
  });
});
```

**Pytest (Python):**
```python
import pytest
from unittest.mock import Mock, AsyncMock, patch
from target_module import TargetClass
from exceptions import ValidationError

class TestTargetClass:
    @pytest.fixture
    def mock_dependency(self):
        return Mock()
    
    @pytest.fixture
    def target(self, mock_dependency):
        return TargetClass(dependency=mock_dependency)

    # ===== 正常路径 =====
    class TestHappyPath:
        async def test_returns_expected_result(self, target, mock_dependency):
            # Arrange
            input_data = {"key": "value"}
            expected = {"result": "success"}
            mock_dependency.some_method.return_value = expected

            # Act
            result = await target.method_name(input_data)

            # Assert
            assert result == expected
            mock_dependency.some_method.assert_called_once_with(input_data)

    # ===== 边界条件 =====
    class TestBoundaryConditions:
        @pytest.mark.parametrize("input_val,expected", [
            (0, 0),
            (1, 1),
            (-1, 1),
            (999999, 999999),
        ])
        async def test_handles_edge_values(self, target, input_val, expected):
            result = await target.calculate(input_val)
            assert result == expected

        async def test_handles_empty_list(self, target):
            result = await target.process_items([])
            assert result == []

    # ===== 错误路径 =====
    class TestErrorHandling:
        async def test_raises_on_dependency_failure(self, target, mock_dependency):
            mock_dependency.some_method.side_effect = Exception("DB Error")

            with pytest.raises(Exception, match="DB Error"):
                await target.method_name({})

        async def test_raises_validation_error_for_invalid_input(self, target):
            invalid_input = {"key": None}

            with pytest.raises(ValidationError):
                await target.method_name(invalid_input)

    # ===== 空值处理 =====
    class TestNullHandling:
        async def test_returns_none_when_not_found(self, target, mock_dependency):
            mock_dependency.find_by_id.return_value = None

            result = await target.find_one("non-existent")

            assert result is None
```

**Go Test:**
```go
package target

import (
    "context"
    "errors"
    "testing"

    "github.com/stretchr/testify/assert"
    "github.com/stretchr/testify/mock"
    "github.com/stretchr/testify/require"
)

// Mock 依赖
type MockDependency struct {
    mock.Mock
}

func (m *MockDependency) SomeMethod(ctx context.Context, input Input) (Output, error) {
    args := m.Called(ctx, input)
    return args.Get(0).(Output), args.Error(1)
}

func TestTargetClass_MethodName(t *testing.T) {
    t.Run("happy path - returns expected result", func(t *testing.T) {
        // Arrange
        mockDep := new(MockDependency)
        target := NewTargetClass(mockDep)
        
        input := Input{Key: "value"}
        expected := Output{Result: "success"}
        mockDep.On("SomeMethod", mock.Anything, input).Return(expected, nil)

        // Act
        result, err := target.MethodName(context.Background(), input)

        // Assert
        require.NoError(t, err)
        assert.Equal(t, expected, result)
        mockDep.AssertExpectations(t)
    })

    t.Run("error path - returns error on dependency failure", func(t *testing.T) {
        mockDep := new(MockDependency)
        target := NewTargetClass(mockDep)
        
        mockDep.On("SomeMethod", mock.Anything, mock.Anything).
            Return(Output{}, errors.New("database error"))

        _, err := target.MethodName(context.Background(), Input{})

        assert.Error(t, err)
        assert.Contains(t, err.Error(), "database error")
    })

    t.Run("boundary - handles empty slice", func(t *testing.T) {
        mockDep := new(MockDependency)
        target := NewTargetClass(mockDep)

        result, err := target.ProcessItems(context.Background(), []Item{})

        require.NoError(t, err)
        assert.Empty(t, result)
    })
}
```

### 步骤 4：生成覆盖率配置

**Jest:**
```json
{
  "collectCoverage": true,
  "coverageThreshold": {
    "global": {
      "branches": 80,
      "functions": 80,
      "lines": 80,
      "statements": 80
    }
  },
  "coverageReporters": ["text", "lcov", "html"]
}
```

**Pytest:**
```ini
# pytest.ini
[pytest]
addopts = --cov=src --cov-report=term-missing --cov-report=html --cov-fail-under=80
```

---

## 输出格式

```json
{
  "status": "success",
  "files": [
    {"path": "__tests__/target.test.ts", "content": "..."}
  ],
  "coverage_report_stub": {
    "target_coverage": 80,
    "test_cases": {
      "happy_path": 3,
      "boundary": 4,
      "error_handling": 2,
      "null_handling": 2
    }
  },
  "metadata": {
    "test_framework": "jest",
    "total_tests": 11
  }
}
```
