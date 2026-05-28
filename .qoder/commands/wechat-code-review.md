---
description: 
---
# 微信小程序代码审查

## 概述
专门针对 Taro + Vue 3 + TypeScript 微信小程序的代码审查清单，确保代码质量、性能和安全性。

## 审查领域

### 1. TypeScript 类型检查

- [ ] 无 `any` 类型使用
- [ ] 所有 Props、Emits 有完整类型定义
- [ ] API 返回值有类型声明
- [ ] 工具函数有类型标注
- [ ] 联合类型和交叉类型使用正确

```typescript
// ❌ 错误示例
const data: any = {}
function process(data: any) { }

// ✅ 正确示例
interface UserData {
  id: string
  name: string
  avatar: string
}

const data: UserData = { id: '', name: '', avatar: '' }
function process(data: UserData): ProcessResult { }
```

### 2. Vue 3 Composition API 规范

- [ ] 使用 `<script setup>` 语法
- [ ] 响应式数据使用 `ref` 或 `reactive`
- [ ] 计算属性使用 `computed` 缓存
- [ ] 监听器使用 `watch` 或 `watchEffect`
- [ ] 生命周期使用 Taro 提供的 hooks（useLoad、useShow 等）

```vue
<script setup lang="ts">
import { ref, computed, watch } from 'vue'
import { useLoad, useShow } from '@tarojs/taro'

// ✅ 正确
const count = ref(0)
const doubled = computed(() => count.value * 2)

watch(count, (newVal) => {
  console.log('count changed:', newVal)
})

useLoad(() => {
  initPage()
})
</script>
```

### 3. 性能优化检查

#### 渲染优化
- [ ] 避免在模板中使用复杂表达式
- [ ] 列表渲染使用唯一的 `key`
- [ ] 长列表使用虚拟列表
- [ ] 条件渲染使用 `v-show` vs `v-if` 合理
- [ ] 图片使用 `lazy-load` 属性

```vue
<!-- ❌ 错误 -->
<view v-for="item in list.filter(i => i.visible)">
  {{ item.name.toUpperCase() }}
</view>

<!-- ✅ 正确 -->
<script setup>
const visibleList = computed(() => 
  list.value.filter(item => item.visible)
)
</script>

<view v-for="item in visibleList" :key="item.id">
  {{ item.name }}
</view>
```

#### 数据优化
- [ ] setData 数据量控制在 1MB 以内
- [ ] 避免频繁 setData
- [ ] 使用局部更新而非全量更新
- [ ] 防抖/节流处理高频事件

```typescript
import { debounce } from 'lodash-es'

// ✅ 防抖处理
const handleSearch = debounce((keyword: string) => {
  fetchData(keyword)
}, 300)

// ✅ 局部更新
function updateItem(id: string, newData: Partial<Item>) {
  const index = list.value.findIndex(item => item.id === id)
  if (index !== -1) {
    list.value[index] = { ...list.value[index], ...newData }
  }
}
```

### 4. 网络请求检查

- [ ] 所有请求有错误处理
- [ ] 有 loading 状态管理
- [ ] 超时时间设置合理
- [ ] 请求参数有校验
- [ ] 敏感信息不暴露在 URL 中
- [ ] 使用统一的请求拦截器

```typescript
async function fetchData() {
  try {
    loading.value = true
    const res = await http.get<Data>('/api/data', {
      timeout: 10000
    })
    
    if (res.code === 200) {
      data.value = res.data
    }
  } catch (error) {
    console.error('Fetch error:', error)
    Taro.showToast({
      title: '加载失败',
      icon: 'error'
    })
  } finally {
    loading.value = false
  }
}
```

### 5. 本地存储检查

- [ ] 敏感数据加密存储
- [ ] 存储数据有序清理
- [ ] 避免存储大数据
- [ ] 有过期时间管理
- [ ] 同步/异步 API 使用正确

```typescript
// ✅ 带过期时间的存储
function setStorageWithExpiry(key: string, value: any, expiryMs: number) {
  const data = {
    value,
    expiry: Date.now() + expiryMs
  }
  Taro.setStorageSync(key, JSON.stringify(data))
}

function getStorageWithExpiry(key: string) {
  const dataStr = Taro.getStorageSync(key)
  if (!dataStr) return null
  
  const data = JSON.parse(dataStr)
  if (Date.now() > data.expiry) {
    Taro.removeStorageSync(key)
    return null
  }
  
  return data.value
}
```

### 6. 路由和导航检查

- [ ] 页面跳转方法选择正确（navigateTo、redirectTo、reLaunch）
- [ ] 控制页面栈深度（不超过 10 层）
- [ ] 参数传递有编码处理
- [ ] 页面返回有数据刷新机制

```typescript
// ✅ 参数编码
function navigateToDetail(id: string) {
  Taro.navigateTo({
    url: `/pages/detail/index?id=${encodeURIComponent(id)}`
  })
}

// ✅ 页面栈管理
function navigateWithMaxDepth(url: string) {
  const pages = Taro.getCurrentPages()
  if (pages.length >= 9) {
    Taro.redirectTo({ url })
  } else {
    Taro.navigateTo({ url })
  }
}
```

### 7. 用户交互检查

- [ ] 按钮有 loading 和 disabled 状态
- [ ] 表单有完整验证
- [ ] 操作有确认提示（删除、支付等）
- [ ] 反馈及时（Toast、Modal）
- [ ] 空状态友好

```vue
<template>
  <button
    :loading="isLoading"
    :disabled="isDisabled"
    @click="handleSubmit"
  >
    {{ isLoading ? '提交中...' : '提交' }}
  </button>
</template>

<script setup lang="ts">
async function handleSubmit() {
  if (!validateForm()) {
    Taro.showToast({
      title: '请完善表单',
      icon: 'none'
    })
    return
  }
  
  // 确认操作
  await Taro.showModal({
    title: '确认提交',
    content: '提交后不可修改'
  })
  
  try {
    isLoading.value = true
    await submitForm()
    Taro.showToast({
      title: '提交成功',
      icon: 'success'
    })
  } catch (error) {
    Taro.showToast({
      title: '提交失败',
      icon: 'error'
    })
  } finally {
    isLoading.value = false
  }
}
</script>
```

### 8. 样式和布局检查

- [ ] 使用 scoped 样式
- [ ] 响应式单位统一（px）
- [ ] 避免使用不支持的 CSS 特性
- [ ] 安全区域适配
- [ ] 暗黑模式适配（如需要）

```scss
// ✅ 安全区域适配
.safe-area-bottom {
  padding-bottom: constant(safe-area-inset-bottom);
  padding-bottom: env(safe-area-inset-bottom);
}

// ✅ 使用 CSS 变量
.container {
  background: var(--background-color);
  color: var(--text-primary);
}
```

### 9. 错误处理检查

- [ ] 全局错误捕获（app.onError）
- [ ] Promise 未捕获错误处理
- [ ] 组件级错误边界
- [ ] 错误日志上报
- [ ] 用户友好的错误提示

```typescript
// app.vue
app.onError((err: string) => {
  console.error('App Error:', err)
  
  // 上报错误
  reportError({
    type: 'app',
    message: err,
    timestamp: Date.now()
  })
})

// 组件错误边界
import { onErrorCaptured } from 'vue'

onErrorCaptured((err, instance, info) => {
  console.error('Component Error:', err, info)
  return false
})
```

### 10. 安全性检查

- [ ] Token 安全存储
- [ ] 请求签名验证
- [ ] 敏感数据加密
- [ ] 防止 XSS 攻击
- [ ] 接口防重放攻击

```typescript
// 请求签名
function generateSign(params: Record<string, any>): string {
  const sorted = Object.keys(params).sort()
  const str = sorted.map(key => `${key}=${params[key]}`).join('&')
  return CryptoJS.MD5(str + process.env.APP_SECRET).toString()
}

// 防重放
function generateNonce(): string {
  return Math.random().toString(36).substring(2) + Date.now().toString(36)
}
```

### 11. 代码规范检查

- [ ] 遵循 ESLint 规则
- [ ] 命名规范统一
- [ ] 注释完整（复杂逻辑）
- [ ] 代码格式化（Prettier）
- [ ] 无 console.log（生产环境）

### 12. 兼容性检查

- [ ] 基础库版本要求明确
- [ ] iOS 和 Android 测试通过
- [ ] 不同屏幕尺寸适配
- [ ] 微信版本兼容
- [ ] Taro 版本兼容

## 性能指标要求

- [ ] 首屏加载时间 < 1.5s
- [ ] 页面切换流畅（60fps）
- [ ] 主包体积 < 2MB
- [ ] setData 数据量 < 1MB
- [ ] 内存占用 < 200MB

## 输出要求

审查完成后，输出：

1. **问题清单**（按严重程度分类）
   - 🔴 严重：必须修复（安全漏洞、崩溃）
   - 🟡 警告：建议修复（性能问题、代码规范）
   - 🟢 建议：可选优化（代码优化、体验提升）

2. **修复建议**（具体代码示例）

3. **性能分析报告**（如有性能问题）

4. **安全评分**（安全性评估）

## 审查工具

```bash
# TypeScript 类型检查
npm run type-check

# ESLint 检查
npm run lint

# 构建分析
npm run build -- --analyze

# 微信开发者工具
# - 性能面板
# - 调试器
# - 性能评分
```
