---
name: taro-vue3-page
description: Taro 4 + Vue 3 微信小程序页面与组件开发规范。在创建新页面、编写Vue组件、配置页面路由、编写SCSS样式、使用Pinia状态管理、调用Taro API等前端开发任务时使用。
---

# Taro 4 + Vue 3 页面与组件开发

## 技术栈
- Taro 4.x + Vue 3 (Composition API, setup 语法糖) + TypeScript + Pinia
- SCSS 预处理器，750px 设计稿（Taro 自动转 rpx）
- 构建：`npm run dev:weapp`（开发）/ `npm run build:weapp`（构建）

## 页面结构

每个页面由 3 个文件组成，放在 `src/pages/<pageName>/` 下：

```
pages/<pageName>/
├── index.vue          # 页面模板 + 逻辑 + 样式
├── index.config.ts    # 页面配置
└── index.scss         # （可选）独立样式文件，复杂页面拆分用
```

### 页面配置 `index.config.ts`

```ts
export default definePageConfig({
  navigationBarTitleText: '页面标题',
  navigationStyle: 'custom'  // 自定义导航栏时使用
})
```

### 注册页面

新页面必须在 `src/app.config.ts` 的 `pages` 数组中注册：

```ts
export default defineAppConfig({
  pages: [
    'pages/home/index',
    'pages/<pageName>/index'   // 新增页面
  ],
  // ...
})
```

> **注意**：微信小程序 tabBar 的 list 至少需要 2 项，否则编译失败。

## Vue 组件规范

### 文件模板

```vue
<template>
  <view class="<block-name>">
    <!-- 使用 BEM 命名：block__element--modifier -->
    <view class="<block-name>__header">
      <text class="<block-name>__title">{{ title }}</text>
    </view>
  </view>
</template>

<script setup lang="ts">
import { ref, computed, onMounted, onUnmounted } from 'vue'
import Taro from '@tarojs/taro'

// Props 定义
interface Props {
  title: string
  count?: number
}
const props = withDefaults(defineProps<Props>(), {
  count: 0
})

// Emits 定义
const emit = defineEmits<{
  (e: 'update', value: number): void
  (e: 'tap'): void
}>()

// 响应式状态
const isLoading = ref(false)

// 计算属性
const displayText = computed(() => `${props.title} (${props.count})`)

// 方法
const handleTap = () => {
  emit('tap')
}

// 生命周期
onMounted(() => {
  // 初始化逻辑
})

onUnmounted(() => {
  // 清理逻辑（定时器、事件监听等）
})
</script>

<style lang="scss" scoped>
@import '@/styles/variables.scss';

.<block-name> {
  // BEM: block
  &__header {
    // element
  }
  &__title {
    font-size: $font-md;
    color: $text-primary;
    &--active {
      // modifier
      color: $color-primary;
    }
  }
}
</style>
```

### 关键规则

| 规则 | 说明 |
|------|------|
| 标签 | 用 `<view>` 代替 `<div>`，`<text>` 代替 `<span>` |
| 事件 | 用 `@tap` 代替 `@click`（小程序无 click 事件） |
| 样式单位 | 直接写 `px`，Taro 自动转 `rpx`（基于 750 设计稿） |
| 样式导入 | 每个组件顶部 `@import '@/styles/variables.scss'` |
| 类名 | BEM 命名法：`block__element--modifier` |
| 按钮 | `<button>` 必须加 `&::after { border: none; }` 去掉默认边框 |
| scoped | `<style>` 始终加 `scoped`，避免样式污染 |

## SCSS 变量体系

项目全局变量在 `src/styles/variables.scss` 中定义，必须使用：

```scss
// 颜色
$color-primary: #5B8C5A;       // 主色 - 森林绿
$color-secondary: #C4A265;     // 辅色 - 金色
$bg-page: #F5F0E8;             // 页面背景

// 字号（750设计稿）
$font-xs: 20px;  $font-sm: 24px;  $font-md: 28px;
$font-lg: 32px;  $font-xl: 36px;  $font-xxl: 44px;

// 间距
$spacing-xs: 8px;  $spacing-sm: 16px;  $spacing-md: 24px;
$spacing-lg: 32px;  $spacing-xl: 48px;

// 圆角
$radius-sm: 8px;  $radius-md: 16px;  $radius-lg: 24px;  $radius-round: 50%;

// 阴影
$shadow-sm / $shadow-md / $shadow-lg

// 过渡
$transition-fast: 0.15s;  $transition-normal: 0.3s;  $transition-slow: 0.5s;
```

## 状态管理（Pinia）

Store 文件放在 `src/store/` 下，使用 Composition API 风格：

```ts
import { defineStore } from 'pinia'
import { ref, computed } from 'vue'

export const useXxxStore = defineStore('xxx', () => {
  // 状态
  const data = ref<DataType | null>(null)
  const isLoading = ref(false)

  // 计算属性
  const hasData = computed(() => !!data.value)

  // 异步操作
  async function loadData() {
    isLoading.value = true
    try {
      data.value = await apiFetchData()
    } finally {
      isLoading.value = false
    }
  }

  return { data, isLoading, hasData, loadData }
})
```

## API 调用

### 封装层结构

```
src/api/
├── request.ts          # callCloud 统一封装
└── modules/
    ├── tree.ts         # 树相关接口
    ├── fortune.ts      # 运势相关接口
    └── user.ts         # 用户相关接口
```

### 调用云函数

```ts
import { callCloud } from '../request'
import type { ResultType } from '@/types/xxx'

export async function apiGetXxx(): Promise<ResultType> {
  return callCloud<ResultType>('cloudFunctionName', { param: value })
}
```

### 类型定义

接口类型放在 `src/types/` 下，与业务模块一一对应：

```ts
export interface XxxResult {
  success: boolean
  data: string
  // ...
}
```

## Taro API 常用

```ts
import Taro from '@tarojs/taro'

// 提示
Taro.showToast({ title: '成功', icon: 'success' })
Taro.showToast({ title: '失败', icon: 'none' })

// 模态框
Taro.showModal({ title: '提示', content: '确认？', showCancel: true })

// 页面跳转
Taro.switchTab({ url: '/pages/home/index' })  // tabBar 页面
Taro.navigateTo({ url: '/pages/detail/index?id=1' })  // 普通页面
Taro.reLaunch({ url: '/pages/home/index' })  // 清空栈跳转

// 存储
Taro.setStorageSync('key', 'value')
Taro.getStorageSync('key')

// 设备信息
const systemInfo = Taro.getSystemInfoSync()
```

## 性能注意

- 避免在 `v-for` 中使用复杂计算，用 `computed` 预处理
- 长列表使用虚拟列表或分页加载
- 图片使用云存储 + CDN，避免本地大图
- 主包体积控制在 2MB 以内
