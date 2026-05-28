---
description: 
---
# 快速创建微信小程序组件

## 概述
按照标准规范快速创建可复用的微信小程序组件，包含完整的模板、类型定义和样式。

## 创建步骤

### 1. 确定组件位置
- 全局组件：`src/components/common/{ComponentName}.vue`
- 业务组件：`src/components/business/{ComponentName}.vue`
- 页面级组件：`src/pages/{page-name}/components/{ComponentName}.vue`

### 2. 生成组件模板

```vue
<template>
  <view class="{component-name}" :class="[customClass]">
    <!-- 组件内容 -->
    <view class="{component-name}__header" v-if="title">
      <text class="{component-name}__title">{{ title }}</text>
      <slot name="header-action" />
    </view>
    
    <view class="{component-name}__body">
      <slot />
    </view>
    
    <view class="{component-name}__footer" v-if="$slots.footer">
      <slot name="footer" />
    </view>
  </view>
</template>

<script setup lang="ts">
/**
 * {ComponentName} 组件
 * @description 组件描述
 * @example <{ComponentName} title="标题" @click="handleClick" />
 */

// 定义 Props
interface Props {
  /** 组件标题 */
  title?: string
  /** 是否显示边框 */
  bordered?: boolean
  /** 自定义类名 */
  customClass?: string
  /** 是否禁用 */
  disabled?: boolean
  /** 加载状态 */
  loading?: boolean
}

const props = withDefaults(defineProps<Props>(), {
  title: '',
  bordered: true,
  customClass: '',
  disabled: false,
  loading: false
})

// 定义 Emits
interface Emits {
  /** 点击事件 */
  click: [data?: any]
  /** 状态变化 */
  change: [value: boolean]
}

const emit = defineEmits<Emits>()

// 响应式数据
import { ref, computed } from 'vue'

const internalValue = ref(false)

// 计算属性
const isVisible = computed(() => {
  return !props.disabled && !props.loading
})

// 方法
function handleClick(event: any) {
  if (props.disabled) return
  emit('click', event)
}

function updateValue(value: boolean) {
  internalValue.value = value
  emit('change', value)
}

// 暴露方法给父组件
defineExpose({
  updateValue
})
</script>

<style lang="scss" scoped>
.{component-name} {
  background: #FFFFFF;
  border-radius: 8px;
  padding: 16px;
  
  &--bordered {
    border: 1px solid #EBEDF0;
  }
  
  &__header {
    display: flex;
    justify-content: space-between;
    align-items: center;
    margin-bottom: 12px;
    padding-bottom: 12px;
    border-bottom: 1px solid #EBEDF0;
  }
  
  &__title {
    font-size: 16px;
    font-weight: 600;
    color: #323233;
  }
  
  &__body {
    // 内容区域样式
  }
  
  &__footer {
    margin-top: 12px;
    padding-top: 12px;
    border-top: 1px solid #EBEDF0;
  }
}
</style>
```

### 3. 创建组件类型定义（可选）

对于复杂组件，创建 `src/components/types.ts`：

```typescript
/**
 * 组件类型定义
 */

export interface {ComponentName}Props {
  /** 数据源 */
  dataSource: Array<{
    id: string
    label: string
    value: any
  }>
  /** 选中值 */
  value: string | string[]
  /** 是否多选 */
  multiple?: boolean
  /** 最大选择数 */
  maxCount?: number
}

export interface {ComponentName}Emits {
  /** 值变化 */
  change: [value: string | string[]]
  /** 选中项变化 */
  select: [item: any]
}

export interface {ComponentName}Expose {
  /** 重置选择 */
  reset: () => void
  /** 获取选中项 */
  getSelected: () => any[]
}
```

### 4. 创建组件导出文件

在组件目录创建 `index.ts`：

```typescript
export { default as {ComponentName} } from './{ComponentName}.vue'
export type { {ComponentName}Props, {ComponentName}Emits } from './types'
```

## Props 设计规范

### 1. 命名规范
- 使用小驼峰：`isLoading`、`maxCount`
- Boolean 类型默认 false
- 必填属性放在前面

### 2. 类型定义
```typescript
interface Props {
  // 基础类型
  title: string
  count: number
  visible: boolean
  
  // 对象类型
  data: Record<string, any>
  config: {
    size: 'small' | 'medium' | 'large'
    theme: 'light' | 'dark'
  }
  
  // 数组类型
  list: Array<{ id: string; name: string }>
  
  // 联合类型
  type: 'primary' | 'secondary' | 'danger'
  
  // 函数类型
  onChange: (value: any) => void
}
```

### 3. Props 验证
```typescript
const props = withDefaults(defineProps<Props>(), {
  title: '',
  count: 0,
  visible: false,
  type: 'primary',
  maxCount: 10
})

// 运行时验证
import { watch } from 'vue'

watch(
  () => props.count,
  (newVal) => {
    if (newVal < 0) {
      console.warn('count 不能为负数')
    }
  }
)
```

## Emits 设计规范

```typescript
interface Emits {
  // 基础事件
  click: [event: MouseEvent]
  change: [value: string]
  
  // 自定义事件
  success: [data: any]
  error: [error: Error]
  
  // 更新事件（用于 v-model）
  'update:modelValue': [value: any]
}

const emit = defineEmits<Emits>()

// 触发事件
emit('click', event)
emit('update:modelValue', newValue)
```

## 插槽设计规范

```vue
<template>
  <!-- 默认插槽 -->
  <slot />
  
  <!-- 命名插槽 -->
  <slot name="header" :data="headerData" />
  
  <!-- 作用域插槽 -->
  <slot name="item" :item="item" :index="index" />
</template>
```

## 组件检查清单

- [ ] Props 类型定义完整
- [ ] Emits 声明完整
- [ ] 使用 scoped 样式
- [ ] 组件有明确的 name（用于调试）
- [ ] 提供默认值
- [ ] 处理边界情况（空数据、加载、错误）
- [ ] 支持自定义类名和样式
- [ ] 有完整的注释和示例
- [ ] 使用 defineExpose 暴露必要方法
- [ ] 响应式数据合理使用

## 组件分类

### 1. 展示型组件（Dumb Component）
- 只负责 UI 渲染
- 通过 Props 接收数据
- 通过 Emits 触发事件
- 无业务逻辑

### 2. 容器型组件（Smart Component）
- 包含业务逻辑
- 调用 API 获取数据
- 管理状态
- 组合展示型组件

### 3. 高阶组件（HOC）
- 增强现有组件功能
- 注入额外属性
- 如：withAuth、withLoading

## 最佳实践

### 1. 单一职责
每个组件只做一件事，保持精简（< 200 行）

### 2. 组合优于继承
使用 Composition API 和插槽实现复用

### 3. 性能优化
```vue
<script setup lang="ts">
import { computed, ref } from 'vue'

// ✅ 使用 computed 缓存
const filteredList = computed(() => 
  list.value.filter(item => item.visible)
)

// ❌ 避免在模板中计算
// <view v-for="item in list.filter(i => i.visible)">
</script>
```

### 4. 错误边界
```vue
<script setup lang="ts">
import { onErrorCaptured } from 'vue'

onErrorCaptured((err, instance, info) => {
  console.error('组件错误:', err, info)
  return false // 阻止错误继续传播
})
</script>
```

## 使用示例

```vue
<template>
  <{ComponentName}
    title="示例组件"
    :bordered="true"
    :loading="isLoading"
    @click="handleClick"
    @change="handleChange"
  >
    <template #header-action>
      <button size="small">操作</button>
    </template>
    
    <view>组件内容</view>
    
    <template #footer>
      <text>底部信息</text>
    </template>
  </{ComponentName}>
</template>

<script setup lang="ts">
import { {ComponentName} } from '@/components'

const isLoading = ref(false)

function handleClick(data: any) {
  console.log('点击:', data)
}

function handleChange(value: boolean) {
  console.log('变化:', value)
}
</script>
```
