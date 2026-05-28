---
description: 微信小程序 UI 设计专家，基于 frontend-design-3-0.1.0 优化，提供小程序界面设计规范、组件开发模式、交互动画和响应式适配方案，遵循 WeUI 设计规范
---

# 微信小程序 UI 设计

基于 frontend-design-3-0.1.0 的前端设计能力，专门为微信小程序界面设计优化。

## 触发场景

- 设计小程序页面布局和 UI
- 优化组件视觉效果和交互体验
- 创建设计规范和样式系统
- 解决 UI 适配和响应式问题

## 设计原则

### 1. 小程序设计规范

遵循微信小程序设计指南（WeUI）：
- **视觉风格**: 简洁、清晰、自然
- **色彩系统**: 主色、辅助色、中性色
- **字体规范**: 系统字体优先，字号层级清晰
- **间距系统**: 8px 基准单位
- **圆角规范**: 4px、8px、12px、16px

### 2. 移动端优先设计

- **触控友好**: 按钮最小 44px × 44px
- **视觉反馈**: hover、active 状态
- **加载状态**: 骨架屏、loading 动画
- **错误状态**: 空页面、异常提示

## 工作流程

### Phase 1: 需求分析

1. **页面类型识别**
   - 列表页（商品列表、消息列表）
   - 详情页（商品详情、文章详情）
   - 表单页（登录、注册、填写信息）
   - 个人中心（设置、订单管理）

2. **设计目标确定**
   - 信息层级（主次分明）
   - 操作路径（简洁高效）
   - 视觉重点（引导用户）

### Phase 2: 设计实现

#### 1. 色彩系统设计

```css
/* design-tokens.css */
:root {
  /* 主色 */
  --primary-color: #07C160;        /* 微信绿 */
  --primary-active: #06AD56;
  
  /* 辅助色 */
  --success-color: #07C160;
  --warning-color: #FF976A;
  --error-color: #EE0A24;
  --info-color: #1989FA;
  
  /* 中性色 */
  --text-primary: #323233;         /* 主要文字 */
  --text-secondary: #969799;       /* 次要文字 */
  --text-placeholder: #C8C9CC;     /* 占位文字 */
  --border-color: #EBEDF0;         /* 边框 */
  --background-color: #F7F8FA;     /* 背景 */
  
  /* 间距 */
  --spacing-xs: 4px;
  --spacing-sm: 8px;
  --spacing-md: 12px;
  --spacing-lg: 16px;
  --spacing-xl: 24px;
  
  /* 圆角 */
  --radius-sm: 4px;
  --radius-md: 8px;
  --radius-lg: 12px;
  --radius-xl: 16px;
}
```

#### 2. 字体层级系统

```css
/* typography.css */
.text-h1 {
  font-size: 22px;
  font-weight: 600;
  line-height: 28px;
  color: var(--text-primary);
}

.text-h2 {
  font-size: 18px;
  font-weight: 600;
  line-height: 24px;
  color: var(--text-primary);
}

.text-h3 {
  font-size: 16px;
  font-weight: 500;
  line-height: 22px;
  color: var(--text-primary);
}

.text-body {
  font-size: 14px;
  line-height: 20px;
  color: var(--text-secondary);
}

.text-caption {
  font-size: 12px;
  line-height: 16px;
  color: var(--text-placeholder);
}
```

#### 3. 组件设计规范

**卡片组件**
```vue
<template>
  <view class="card" :class="{ 'card--elevated': elevated }">
    <view v-if="title" class="card__header">
      <text class="card__title">{{ title }}</text>
      <slot name="header-action" />
    </view>
    
    <view class="card__body">
      <slot />
    </view>
    
    <view v-if="$slots.footer" class="card__footer">
      <slot name="footer" />
    </view>
  </view>
</template>

<script setup lang="ts">
interface Props {
  title?: string
  elevated?: boolean  // 是否带阴影
}

withDefaults(defineProps<Props>(), {
  elevated: false
})
</script>

<style scoped>
.card {
  background: #FFFFFF;
  border-radius: var(--radius-lg);
  padding: var(--spacing-lg);
  margin-bottom: var(--spacing-md);
}

.card--elevated {
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.08);
}

.card__header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: var(--spacing-md);
  padding-bottom: var(--spacing-sm);
  border-bottom: 1px solid var(--border-color);
}

.card__title {
  font-size: 16px;
  font-weight: 600;
  color: var(--text-primary);
}

.card__body {
  /* 内容区域 */
}

.card__footer {
  margin-top: var(--spacing-md);
  padding-top: var(--spacing-sm);
  border-top: 1px solid var(--border-color);
}
</style>
```

**列表项组件**
```vue
<template>
  <view class="list-item" hover-class="list-item--hover" @click="handleClick">
    <view v-if="$slots.left" class="list-item__left">
      <slot name="left" />
    </view>
    
    <view class="list-item__content">
      <text class="list-item__title">{{ title }}</text>
      <text v-if="description" class="list-item__desc">{{ description }}</text>
    </view>
    
    <view v-if="$slots.right" class="list-item__right">
      <slot name="right" />
    </view>
    
    <view v-else class="list-item__arrow">
      <text class="arrow">›</text>
    </view>
  </view>
</template>

<script setup lang="ts">
interface Props {
  title: string
  description?: string
}

interface Emits {
  click: []
}

defineProps<Props>()
const emit = defineEmits<Emits>()

function handleClick() {
  emit('click')
}
</script>

<style scoped>
.list-item {
  display: flex;
  align-items: center;
  padding: var(--spacing-lg);
  background: #FFFFFF;
  position: relative;
}

.list-item--hover {
  background: var(--background-color);
}

.list-item__content {
  flex: 1;
  min-width: 0;
  margin: 0 var(--spacing-md);
}

.list-item__title {
  font-size: 15px;
  color: var(--text-primary);
  display: block;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.list-item__desc {
  font-size: 13px;
  color: var(--text-secondary);
  margin-top: 4px;
  display: block;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.arrow {
  font-size: 20px;
  color: var(--text-placeholder);
}
</style>
```

#### 4. 布局模式

**Flex 布局（常用）**
```vue
<template>
  <!-- 水平居中 -->
  <view class="flex-center">
    <slot />
  </view>
  
  <!-- 两端对齐 -->
  <view class="flex-between">
    <slot />
  </view>
  
  <!-- 垂直排列 -->
  <view class="flex-column">
    <slot />
  </view>
</template>

<style scoped>
.flex-center {
  display: flex;
  justify-content: center;
  align-items: center;
}

.flex-between {
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.flex-column {
  display: flex;
  flex-direction: column;
}
</style>
```

**Grid 布局（复杂网格）**
```vue
<template>
  <view class="grid-2">
    <slot />
  </view>
</template>

<style scoped>
.grid-2 {
  display: grid;
  grid-template-columns: repeat(2, 1fr);
  gap: var(--spacing-md);
}

.grid-3 {
  display: grid;
  grid-template-columns: repeat(3, 1fr);
  gap: var(--spacing-md);
}
</style>
```

### Phase 3: 交互设计

#### 1. 动画规范

```css
/* animations.css */
/* 淡入淡出 */
.fade-enter-active,
.fade-leave-active {
  transition: opacity 0.3s ease;
}

.fade-enter-from,
.fade-leave-to {
  opacity: 0;
}

/* 滑动进入 */
.slide-up-enter-active {
  transition: transform 0.3s ease;
}

.slide-up-enter-from {
  transform: translateY(20px);
  opacity: 0;
}

/* 缩放动画 */
.scale-enter-active {
  transition: transform 0.2s ease;
}

.scale-enter-from {
  transform: scale(0.8);
}
```

#### 2. 加载状态

```vue
<template>
  <!-- 骨架屏 -->
  <view class="skeleton" v-if="loading">
    <view class="skeleton__line" v-for="i in 3" :key="i" />
  </view>
  
  <!-- 内容 -->
  <view v-else>
    <slot />
  </view>
</template>

<style scoped>
.skeleton {
  padding: var(--spacing-lg);
}

.skeleton__line {
  height: 16px;
  background: linear-gradient(90deg, #f0f0f0 25%, #e0e0e0 50%, #f0f0f0 75%);
  background-size: 200% 100%;
  animation: shimmer 1.5s infinite;
  margin-bottom: var(--spacing-md);
  border-radius: var(--radius-sm);
}

@keyframes shimmer {
  0% {
    background-position: 200% 0;
  }
  100% {
    background-position: -200% 0;
  }
}
</style>
```

#### 3. 空状态设计

```vue
<template>
  <view class="empty-state">
    <image 
      class="empty-state__icon" 
      src="/assets/empty.svg" 
      mode="aspectFit" 
    />
    <text class="empty-state__title">{{ title }}</text>
    <text class="empty-state__desc">{{ description }}</text>
    <button 
      v-if="actionText" 
      class="empty-state__action"
      @click="handleAction"
    >
      {{ actionText }}
    </button>
  </view>
</template>

<script setup lang="ts">
interface Props {
  title: string
  description?: string
  actionText?: string
}

interface Emits {
  action: []
}

defineProps<Props>()
const emit = defineEmits<Emits>()

function handleAction() {
  emit('action')
}
</script>

<style scoped>
.empty-state {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  padding: 60px var(--spacing-xl);
}

.empty-state__icon {
  width: 120px;
  height: 120px;
  margin-bottom: var(--spacing-lg);
  opacity: 0.6;
}

.empty-state__title {
  font-size: 16px;
  font-weight: 500;
  color: var(--text-primary);
  margin-bottom: var(--spacing-xs);
}

.empty-state__desc {
  font-size: 14px;
  color: var(--text-secondary);
  margin-bottom: var(--spacing-lg);
}

.empty-state__action {
  background: var(--primary-color);
  color: #FFFFFF;
  border-radius: var(--radius-lg);
  padding: 0 var(--spacing-xl);
  height: 44px;
  line-height: 44px;
}
</style>
```

## 性能优化设计

### 1. 图片优化

```vue
<template>
  <!-- 懒加载 -->
  <image 
    :src="imageUrl" 
    mode="aspectFill"
    lazy-load
    webp
    class="optimized-image"
  />
</template>

<style scoped>
.optimized-image {
  will-change: transform;
  transition: opacity 0.3s ease;
}

.optimized-image.loading {
  opacity: 0;
}

.optimized-image.loaded {
  opacity: 1;
}
</style>
```

### 2. 渲染优化

```vue
<script setup lang="ts">
// ✅ 使用 computed 缓存计算结果
const filteredList = computed(() => {
  return list.value.filter(item => item.visible)
})

// ✅ 避免在模板中复杂计算
// ❌ <view v-for="item in list.filter(i => i.visible)">

// ✅ 使用 trackBy 优化列表渲染
const trackById = (item: any) => item.id
</script>

<template>
  <view 
    v-for="item in filteredList" 
    :key="item.id"
  >
    {{ item.name }}
  </view>
</template>
```

## 适配方案

### 1. 响应式单位

```css
/* Taro 会自动转换 px 为 rpx */
.container {
  padding: 16px;        /* 转换为 rpx */
  font-size: 14px;      /* 转换为 rpx */
  border-radius: 8px;   /* 转换为 rpx */
}

/* 固定尺寸使用 px */
.fixed-size {
  width: 1px;           /* 保持 1px */
  border: 1px solid;    /* 保持 1px */
}
```

### 2. 安全区域适配

```vue
<template>
  <view class="safe-area">
    <slot />
  </view>
</template>

<style scoped>
.safe-area {
  padding-bottom: constant(safe-area-inset-bottom);
  padding-bottom: env(safe-area-inset-bottom);
}
</style>
```

## 输出要求

每次 UI 设计输出必须包含：

1. **完整的组件代码**（template + script + style）
2. **设计说明**（色彩、间距、字体使用）
3. **交互说明**（动画、状态切换）
4. **适配说明**（不同屏幕尺寸表现）
5. **性能建议**（渲染优化、资源优化）

## 设计资源

- 微信小程序设计指南: https://developers.weixin.qq.com/miniprogram/design/
- WeUI 组件库: https://github.com/Tencent/weui
- Taro UI: https://taro-ui.jd.com/
- NutUI 组件库: https://nutui.jd.com/
