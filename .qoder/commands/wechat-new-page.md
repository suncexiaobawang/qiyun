---
description: 
---
# 快速创建微信小程序新页面

## 概述
按照标准规范快速创建新的微信小程序页面，包含完整的文件结构和模板代码。

## 创建步骤

### 1. 确定页面路径
- 页面位置：`src/pages/{page-name}/index.vue`
- 如需页面级组件：`src/pages/{page-name}/components/`
- 如需页面级 hooks：`src/pages/{page-name}/hooks/`

### 2. 生成页面模板

```vue
<template>
  <view class="{page-name}-page">
    <!-- 页面内容 -->
    <view class="header">
      <text class="title">{{ title }}</text>
    </view>
    
    <view class="content">
      <slot />
    </view>
  </view>
</template>

<script setup lang="ts">
import { ref, onMounted } from 'vue'
import { useLoad, useShow } from '@tarojs/taro'

// 页面配置
definePageConfig({
  navigationBarTitleText: '页面标题',
  enablePullDownRefresh: false,
  backgroundColor: '#F7F8FA'
})

// 响应式数据
const title = ref('页面标题')
const loading = ref(false)

// 页面生命周期
useLoad(() => {
  console.log('Page loaded')
  initPage()
})

useShow(() => {
  console.log('Page shown')
})

// 初始化页面
async function initPage() {
  try {
    loading.value = true
    await fetchData()
  } catch (error) {
    console.error('Init page error:', error)
  } finally {
    loading.value = false
  }
}

// 获取数据
async function fetchData() {
  // TODO: 实现数据获取逻辑
}

// 下拉刷新
function onPullDownRefresh() {
  fetchData().finally(() => {
    uni.stopPullDownRefresh()
  })
}

// 上拉加载
function onReachBottom() {
  // TODO: 实现分页加载逻辑
}
</script>

<style lang="scss" scoped>
.{page-name}-page {
  min-height: 100vh;
  background-color: #F7F8FA;
  padding: 16px;
}

.header {
  margin-bottom: 16px;
}

.title {
  font-size: 20px;
  font-weight: 600;
  color: #323233;
}

.content {
  background: #FFFFFF;
  border-radius: 8px;
  padding: 16px;
}
</style>
```

### 3. 注册页面路由

在 `src/app.config.ts` 中添加页面路径：

```typescript
export default {
  pages: [
    'pages/index/index',
    'pages/{page-name}/index'  // 新增页面
  ],
  // ... 其他配置
}
```

### 4. 创建类型定义（可选）

如果页面有复杂的数据结构，创建 `src/pages/{page-name}/types.ts`：

```typescript
export interface {PageName}Data {
  id: string
  // 其他字段
}

export interface {PageName}State {
  list: {PageName}Data[]
  loading: boolean
  hasMore: boolean
}
```

### 5. 创建 API 文件（可选）

创建 `src/pages/{page-name}/api.ts`：

```typescript
import { http } from '@/api/request'
import type { {PageName}Data } from './types'

export function fetch{PageName}List(params: any) {
  return http.get<{PageName}Data[]>('/api/{page-name}', params)
}

export function fetch{PageName}Detail(id: string) {
  return http.get<{PageName}Data>(`/api/{page-name}/${id}`)
}
```

## 检查清单

- [ ] 页面文件结构正确
- [ ] 已在 app.config.ts 注册
- [ ] 页面配置正确（导航栏标题、下拉刷新等）
- [ ] 类型定义完整
- [ ] API 调用有错误处理
- [ ] 样式使用 scoped
- [ ] 响应式单位统一（px）
- [ ] 首屏加载优化（骨架屏、loading 状态）

## 命名规范

- 页面名称：小写字母 + 连字符（如 `user-profile`）
- 组件名称：大驼峰（如 `UserCard.vue`）
- 类型名称：大驼峰 + 语义后缀（如 `UserProfileData`）
- 函数名称：小驼峰（如 `fetchUserData`）

## 性能建议

1. 首屏数据按需加载
2. 图片使用 lazy-load
3. 长列表使用虚拟列表
4. 避免在模板中复杂计算
5. 合理使用 computed 缓存
