---
description: Taro 4 + Vue 3 + TypeScript + Pinia 微信小程序开发框架技能。适用于：(1) 从零初始化 Taro 项目；(2) 创建页面、组件、样式；(3) 搭建 API 请求层（云函数或 HTTP）；(4) 配置 TabBar、页面路由、Pinia 状态管理；(5) 微信云开发集成。触发关键词：小程序开发、Taro开发、微信小程序、Vue3开发、Pinia、云开发、页面创建、组件开发、API封装。
---

# Taro 4 + Vue 3 微信小程序开发

基于 Taro 4 + Vue 3 + TypeScript + Pinia 的微信小程序开发框架。

## 项目初始化

```bash
# Taro 4 初始化（Vue 3 + TypeScript 模板）
npx @tarojs/cli init myapp --template vue3-ts

# 安装依赖
npm install

# 开发模式
npm run dev:weapp

# 生产构建
npm run build:weapp
```

## 目录结构

```
src/
├── app.config.ts             # 全局配置（页面注册、窗口样式）
├── app.ts                    # 应用入口
├── App.vue                   # 根组件
├── api/                      # API 请求层
│   ├── request.ts            # 请求封装（Taro.request / 云函数调用）
│   └── modules/              # 按模块拆分 API
│       ├── user.ts
│       └── tree.ts
├── components/               # 全局可复用组件
├── config/                   # 环境配置
│   └── env.ts
├── constants/                # 常量定义
├── hooks/                    # 组合式函数（Composables）
├── pages/                    # 页面
│   └── {page-name}/
│       ├── index.config.ts   # 页面配置
│       ├── index.vue         # 页面组件
│       └── components/       # 页面级组件
├── store/                    # Pinia 状态管理
├── styles/                   # 全局样式
│   ├── variables.scss        # 样式变量
│   └── global.scss
├── types/                    # 类型定义
└── utils/                    # 工具函数
```

## 页面开发

### 页面结构

```vue
<!-- pages/example/index.vue -->
<template>
  <view class="example-page">
    <text class="example-page__title">{{ title }}</text>
    <view class="example-page__list">
      <view
        v-for="item in list"
        :key="item.id"
        class="example-page__item"
        @tap="handleClick(item)"
      >
        <text>{{ item.name }}</text>
      </view>
    </view>
  </view>
</template>

<script setup lang="ts">
import { ref, computed, onMounted } from 'vue'
import Taro, { useLoad, useUnload, useDidShow } from '@tarojs/taro'

// ---- 响应式状态 ----
const title = ref('页面标题')
const list = ref<Item[]>([])
const loading = ref(false)

// ---- 计算属性 ----
const isEmpty = computed(() => list.value.length === 0)

// ---- 生命周期（Taro 专用 hooks） ----
useLoad((options) => {
  // 页面加载，可获取路由参数
  console.log('页面加载，参数:', options)
  fetchData()
})

useUnload(() => {
  // 页面卸载，清理资源
  clearInterval(timer)
})

// ---- 方法 ----
async function fetchData() {
  loading.value = true
  try {
    const res = await Taro.request({ url: '/api/list' })
    list.value = res.data
  } catch (err) {
    Taro.showToast({ title: '加载失败', icon: 'error' })
  } finally {
    loading.value = false
  }
}

function handleClick(item: Item) {
  Taro.navigateTo({ url: `/pages/detail/index?id=${item.id}` })
}
</script>

<style lang="scss">
@import '@/styles/variables.scss';

.example-page {
  min-height: 100vh;
  background: $bg-color;
  padding: $spacing-md;

  &__title {
    font-size: $font-xl;
    font-weight: 700;
    color: $text-primary;
  }

  &__item {
    padding: $spacing-sm $spacing-md;
    border-bottom: 1px solid $border-color;
  }
}
</style>
```

### 页面配置

```typescript
// pages/example/index.config.ts
export default definePageConfig({
  navigationBarTitleText: '示例页面',
  enablePullDownRefresh: true,
  // 使用原生组件时声明
  usingComponents: {}
})
```

### Taro 生命周期对应关系

| Vue 3 写法 | Taro 生命周期 | 说明 |
|-----------|--------------|------|
| `useLoad(cb)` | `onLoad` | 页面加载，获取路由参数 |
| `useReady(cb)` | `onReady` | 页面初次渲染完成 |
| `useDidShow(cb)` | `onShow` | 页面显示/切入前台 |
| `useDidHide(cb)` | `onHide` | 页面隐藏/切入后台 |
| `useUnload(cb)` | `onUnload` | 页面卸载 |

## 组件开发

```vue
<!-- components/MyCard.vue -->
<template>
  <view class="my-card" :class="{ 'my-card--active': isActive }" @tap="handleTap">
    <image class="my-card__avatar" :src="avatar" mode="aspectFill" />
    <view class="my-card__body">
      <text class="my-card__title">{{ title }}</text>
      <text class="my-card__desc">{{ description }}</text>
    </view>
  </view>
</template>

<script setup lang="ts">
interface Props {
  avatar: string
  title: string
  description?: string
  active?: boolean
}

const props = withDefaults(defineProps<Props>(), {
  description: '',
  active: false
})

const emit = defineEmits<{
  tap: [id: string]
}>()

const isActive = computed(() => props.active)

function handleTap() {
  emit('tap', props.title)
}
</script>

<style lang="scss">
.my-card {
  display: flex;
  align-items: center;
  padding: 24rpx 32rpx;
  background: white;
  border-radius: 16rpx;

  &--active {
    background: rgba(91, 140, 90, 0.1);
    border: 2px solid #5B8C5A;
  }

  &__avatar {
    width: 80rpx;
    height: 80rpx;
    border-radius: 50%;
    margin-right: 24rpx;
  }

  &__title {
    font-size: 32rpx;
    font-weight: 600;
    color: #2C3E2D;
  }

  &__desc {
    font-size: 24rpx;
    color: #8B8178;
    margin-top: 4rpx;
  }
}
</style>
```

## 状态管理（Pinia）

使用 Composition API 风格（Setup Store），与项目现有模式一致：

```typescript
// store/example.ts
import { defineStore } from 'pinia'
import { ref, computed } from 'vue'
import Taro from '@tarojs/taro'
import { apiGetList } from '@/api/modules/example'
import { storage, STORAGE_KEYS } from '@/utils/storage'

export const useExampleStore = defineStore('example', () => {
  // ---- State ----
  const list = ref<Item[]>([])
  const isLoading = ref(false)
  const hasError = ref(false)

  // ---- Getters ----
  const isEmpty = computed(() => list.value.length === 0)
  const itemCount = computed(() => list.value.length)

  // ---- Actions ----
  async function fetchList() {
    isLoading.value = true
    hasError.value = false
    try {
      const data = await apiGetList()
      list.value = data
      // 可选：持久化到本地缓存
      storage.set(STORAGE_KEYS.EXAMPLE_LIST, data)
    } catch (err) {
      hasError.value = true
      Taro.showToast({ title: '加载失败', icon: 'error' })
    } finally {
      isLoading.value = false
    }
  }

  function clear() {
    list.value = []
    hasError.value = false
  }

  return {
    list,
    isLoading,
    hasError,
    isEmpty,
    itemCount,
    fetchList,
    clear
  }
})
```

**组件中使用**：

```typescript
import { useExampleStore } from '@/store/example'

const exampleStore = useExampleStore()
exampleStore.fetchList()
```

## API 请求层

项目使用微信云开发，通过云函数调用后端：

```typescript
// api/request.ts
import Taro from '@tarojs/taro'

/**
 * 调用云函数（推荐，与项目现有模式一致）
 */
export async function callCloud<T = any>(
  name: string,
  data?: Record<string, any>
): Promise<T> {
  try {
    const res = await Taro.cloud.callFunction({ name, data: data || {} })
    const result = res.result as any

    if (result?.code !== undefined && result.code !== 0) {
      throw new Error(result.message || '请求失败')
    }

    return (result?.data !== undefined ? result.data : result) as T
  } catch (err: any) {
    console.error(`[callCloud] ${name} error:`, err)
    throw err
  }
}
```

```typescript
// api/modules/example.ts
import { callCloud } from '@/api/request'
import type { ExampleItem } from '@/types/example'

/** 获取列表 */
export function apiGetList(): Promise<ExampleItem[]> {
  return callCloud<ExampleItem[]>('getList', { pageSize: 20 })
}

/** 提交数据 */
export function apiSubmit(params: { name: string; value: number }) {
  return callCloud('submitData', params)
}
```

**HTTP 请求（需要时）**：

```typescript
import Taro from '@tarojs/taro'

export async function httpGet<T>(url: string, params?: Record<string, any>): Promise<T> {
  const res = await Taro.request({
    url: `https://api.example.com${url}`,
    method: 'GET',
    data: params,
    header: {
      'Content-Type': 'application/json'
    }
  })
  return res.data as T
}
```

## 应用配置

```typescript
// app.config.ts
export default defineAppConfig({
  pages: [
    'pages/home/index',
    'pages/user/index'
  ],
  window: {
    backgroundTextStyle: 'light',
    navigationBarBackgroundColor: '#5B8C5A',
    navigationBarTitleText: '应用名称',
    navigationBarTextStyle: 'white'
  },
  tabBar: {
    color: '#8B8178',
    selectedColor: '#5B8C5A',
    backgroundColor: '#FFFFFF',
    list: [
      {
        pagePath: 'pages/home/index',
        text: '首页',
        iconPath: 'assets/tab/home.png',
        selectedIconPath: 'assets/tab/home-active.png'
      },
      {
        pagePath: 'pages/user/index',
        text: '我的',
        iconPath: 'assets/tab/user.png',
        selectedIconPath: 'assets/tab/user-active.png'
      }
    ]
  },
  // 分包配置
  subPackages: [
    {
      root: 'packageA',
      name: 'feature',
      pages: ['pages/detail/index']
    }
  ],
  // 按需注入
  lazyCodeLoading: 'requiredComponents'
})
```

## 路由跳转

```typescript
import Taro from '@tarojs/taro'

// 保留当前页，跳转到新页面
Taro.navigateTo({ url: '/pages/detail/index?id=123' })

// 关闭当前页，跳转到新页面
Taro.redirectTo({ url: '/pages/home/index' })

// 关闭所有页面，打开新页面（常用于登录后跳转）
Taro.reLaunch({ url: '/pages/index/index' })

// 返回上一页
Taro.navigateBack({ delta: 1 })

// TabBar 页面切换
Taro.switchTab({ url: '/pages/home/index' })
```

## 样式开发

- 使用 **SCSS**（`<style lang="scss">`）
- 设计稿基准宽度：**750px**，CSS 中直接写 `px`，Taro 自动转换为 `rpx`
- 使用 BEM 命名法（`.block__element--modifier`）
- 全局变量通过 `@/styles/variables.scss` 导入

```scss
// styles/variables.scss
// ---- 颜色 ----
$color-primary: #5B8C5A;
$color-primary-light: #8FBC8F;
$color-primary-dark: #3D6B3C;
$color-secondary: #D4A84B;
$text-primary: #2C3E2D;
$text-secondary: #8B8178;
$bg-color: #F5F0E8;
$border-color: #E8E0D5;

// ---- 间距 ----
$spacing-xs: 8rpx;
$spacing-sm: 16rpx;
$spacing-md: 24rpx;
$spacing-lg: 40rpx;
$spacing-xl: 60rpx;

// ---- 字号 ----
$font-xs: 22rpx;
$font-sm: 26rpx;
$font-md: 30rpx;
$font-lg: 36rpx;
$font-xl: 44rpx;
$font-xxl: 52rpx;

// ---- 圆角 ----
$radius-sm: 8rpx;
$radius-md: 12rpx;
$radius-lg: 20rpx;
$radius-round: 50%;

// ---- 动画 ----
$transition-fast: 0.15s ease;
$transition-normal: 0.3s ease;
```

## Taro 核心规范

1. **标签**：使用 `<view>`、`<text>`、`<image>`、`<scroll-view>`、`<button>` 等 Taro 组件，**禁止**使用 `<div>`、`<span>`、`<img>` 等 HTML 标签
2. **事件**：使用 `@tap` 替代 `@click`
3. **单位**：CSS 中写 `px`（如 `width: 100px`），Taro 会自动转换为 `rpx`（1px = 2rpx）
4. **API**：使用 `Taro.xxx()` 而非 `window` / `document` API。Taro 生命周期 hooks（`useLoad`、`useReady`、`useDidShow` 等）需从 `@tarojs/taro` 导入
5. **静态资源**：图片等资源放在 `src/assets/`，引用使用相对路径或云存储路径
6. **原生组件**：Canvas、video、map 等原生组件层级最高，需用 `<cover-view>` / `<cover-image>` 覆盖

## 编译与调试

```bash
# 微信小程序开发模式（watch）
npm run dev:weapp

# 微信小程序生产构建
npm run build:weapp

# H5 开发模式
npm run dev:h5
```

**微信开发者工具**：
1. 导入 `dist/` 目录
2. AppID 使用测试号 `touristappid` 或正式 AppID
3. 开发阶段开启"不校验合法域名、web-view、TLS 版本"
4. 云开发项目需在工具中开通云开发并配置环境 ID

## 常见问题

### Canvas 原生组件层级
Canvas 是原生组件，层级最高。需要在 Canvas 上放置 UI 元素时，使用 `<cover-view>` / `<cover-image>`。

### Taro 原生组件无需 import
Taro 内置的原生组件标签（`<view>`、`<text>`、`<image>`、`<canvas>`、`<cover-view>` 等）无需在 `<script>` 中 import，直接在 `<template>` 中使用。

### 样式隔离
小程序原生组件页面（使用 Canvas 等）**禁止**使用 `scoped` 样式，因为 `<cover-view>` 的 slot 内容可能无法穿透 scoped 作用域。使用 BEM 命名法手动控制样式作用域。

### 路径别名
项目配置了 `@/*` → `./src/*`，使用 `@/` 前缀导入模块：
```typescript
import { useUserStore } from '@/store/user'
import { callCloud } from '@/api/request'
```

### 微信云开发初始化
```typescript
// app.ts
Taro.cloud.init({
  env: 'cloudbase-xxx',  // 云环境 ID
  traceUser: true
})
```
