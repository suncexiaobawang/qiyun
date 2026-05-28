---
description: 微信小程序编码工作流，基于 code-1.0.4 优化，专门为 Taro + Vue 3 小程序开发提供完整的编码流程规范，包括规划、实现、验证和测试阶段的最佳实践
---

# 微信小程序编码工作流

基于 code-1.0.4 的编码工作流，专门为 Taro + Vue 3 微信小程序开发优化。

## 触发场景

- 开发小程序页面或组件
- 实现功能逻辑或 API 调用
- 修复 bug 或优化性能
- 重构代码或添加类型定义

## 工作流程

### Phase 1: 规划 (Planning)

1. **需求理解**
   - 明确功能目标和用户需求
   - 确认技术栈：Taro 3.x + Vue 3 + TypeScript
   - 识别涉及的微信 API（如 wx.request、wx.navigateTo 等）

2. **技术方案设计**
   - 确定组件结构和层级关系
   - 设计数据流和状态管理方案
   - 规划 API 调用和错误处理策略
   - 考虑性能优化点（懒加载、防抖节流、缓存等）

3. **文件结构规划**
   ```
   pages/
   ├── page-name/
   │   ├── index.vue          # 页面主组件
   │   ├── components/        # 页面级组件
   │   ├── hooks/             # 组合式函数
   │   ├── types.ts           # 类型定义
   │   └── api.ts             # API 调用
   ```

### Phase 2: 实现 (Implementation)

#### 代码规范要求

1. **TypeScript 严格模式**
   ```typescript
   // ✅ 完整类型定义
   interface UserInfo {
     id: string
     nickname: string
     avatar: string
   }
   
   // ❌ 避免 any
   const user: any = {}
   ```

2. **Vue 3 Composition API**
   ```vue
   <script setup lang="ts">
   import { ref, computed, onMounted } from 'vue'
   import { useLoad } from '@tarojs/taro'
   
   // 响应式数据
   const list = ref<UserInfo[]>([])
   const loading = ref(false)
   
   // 计算属性
   const hasData = computed(() => list.value.length > 0)
   
   // 生命周期
   useLoad(() => {
     fetchData()
   })
   </script>
   ```

3. **Taro 特定规范**
   - 使用 Taro 组件而非原生 HTML 标签
   - 使用 `@tarojs/taro` 的 API 而非 `window` 对象
   - 样式使用 px 单位，Taro 会自动转换 rpx
   - 避免使用小程序不支持的 CSS 特性

4. **性能优化实践**
   ```typescript
   // ✅ 防抖处理
   import { debounce } from 'lodash-es'
   
   const handleSearch = debounce((keyword: string) => {
     // 搜索逻辑
   }, 300)
   
   // ✅ 虚拟列表（长列表场景）
   import { VirtualList } from '@tarojs/components'
   
   // ✅ 条件渲染优化
   <block wx:if="{{hasData}}">
     <!-- 数据渲染 -->
   </block>
   ```

5. **错误处理**
   ```typescript
   async function fetchData() {
     try {
       loading.value = true
       const res = await Taro.request({
         url: '/api/data',
         method: 'GET'
       })
       
       if (res.statusCode === 200) {
         list.value = res.data
       } else {
         Taro.showToast({
           title: '加载失败',
           icon: 'error'
         })
       }
     } catch (error) {
       console.error('Fetch error:', error)
       Taro.showToast({
         title: '网络异常',
         icon: 'none'
       })
     } finally {
       loading.value = false
     }
   }
   ```

### Phase 3: 验证 (Verification)

1. **类型检查**
   ```bash
   npm run type-check
   ```
   - 确保无 TypeScript 错误
   - 所有 props、emits 都有类型定义

2. **代码审查清单**
   - [ ] 无 `any` 类型
   - [ ] 所有异步操作有错误处理
   - [ ] 组件正确卸载（清除定时器、取消订阅）
   - [ ] 避免内存泄漏（及时清理 refs）
   - [ ] 使用 Taro 组件而非 DOM API
   - [ ] 图片使用 `lazy-load` 属性
   - [ ] 长列表使用虚拟列表或分页

3. **性能检查**
   - 首屏渲染时间 < 1.5s
   - 页面切换流畅无卡顿
   - 内存占用合理（无明显泄漏）
   - 网络请求数量合理（合并请求、使用缓存）

### Phase 4: 测试 (Testing)

1. **功能测试**
   - 正常流程测试
   - 边界条件测试（空数据、网络异常、权限拒绝）
   - 用户体验测试（加载状态、错误提示）

2. **真机测试**
   - iOS 和 Android 兼容性
   - 不同屏幕尺寸适配
   - 弱网环境表现
   - 内存占用情况

3. **微信开发者工具检查**
   - 使用性能面板分析渲染性能
   - 检查 WXML 节点数量（< 1000）
   - 检查 setData 调用频率

## 最佳实践

### 1. 组件设计原则

```vue
<!-- ✅ 单一职责 -->
<script setup lang="ts">
// UserCard.vue - 只负责展示用户信息
interface Props {
  user: UserInfo
  onClick?: () => void
}

const props = defineProps<Props>()
const emit = defineEmits<{
  click: []
}>()
</script>
```

### 2. 状态管理

```typescript
// 小范围状态：组件内部
const count = ref(0)

// 跨组件状态：Pinia
import { defineStore } from 'pinia'

export const useUserStore = defineStore('user', {
  state: () => ({
    userInfo: null as UserInfo | null
  }),
  actions: {
    async login(code: string) {
      // 登录逻辑
    }
  }
})
```

### 3. API 调用封装

```typescript
// utils/request.ts
import Taro from '@tarojs/taro'

interface RequestConfig {
  url: string
  method?: 'GET' | 'POST' | 'PUT' | 'DELETE'
  data?: Record<string, any>
  needAuth?: boolean
}

export async function request<T>(config: RequestConfig): Promise<T> {
  const { url, method = 'GET', data, needAuth = false } = config
  
  const header: Record<string, string> = {}
  
  if (needAuth) {
    const token = Taro.getStorageSync('token')
    if (!token) {
      Taro.navigateTo({ url: '/pages/login/index' })
      throw new Error('未登录')
    }
    header['Authorization'] = `Bearer ${token}`
  }
  
  const res = await Taro.request({
    url,
    method,
    data,
    header
  })
  
  if (res.statusCode !== 200) {
    throw new Error(`HTTP ${res.statusCode}`)
  }
  
  return res.data as T
}
```

### 4. 分包加载策略

```json
// project.config.json
{
  "subPackages": [
    {
      "root": "packageA",
      "pages": ["pages/detail/index"]
    },
    {
      "root": "packageB", 
      "pages": ["pages/settings/index"]
    }
  ],
  "preloadRule": {
    "pages/index/index": {
      "network": "all",
      "packages": ["packageA"]
    }
  }
}
```

## 常见问题处理

### 问题 1: setData 数据量过大
**解决方案**: 局部更新、数据分页、虚拟列表

### 问题 2: 页面栈溢出
**解决方案**: 使用 `redirectTo` 替代 `navigateTo`、控制页面栈深度

### 问题 3: 图片加载慢
**解决方案**: 使用 CDN、图片压缩、懒加载、WebP 格式

### 问题 4: 首屏加载慢
**解决方案**: 
- 精简首屏数据
- 使用骨架屏
- 分包加载
- 预加载关键资源

## 输出要求

每次代码输出必须包含：

1. **完整的文件代码**（不要省略）
2. **类型定义**（interface/type）
3. **详细注释**（关键逻辑说明）
4. **使用说明**（如何集成和使用）
5. **注意事项**（性能陷阱、兼容性问题）

## 参考资源

- Taro 官方文档: https://taro-docs.jd.com/
- Vue 3 官方文档: https://cn.vuejs.org/
- 微信小程序文档: https://developers.weixin.qq.com/miniprogram/dev/framework/
- Taro Vue3 最佳实践: https://taro-docs.jd.com/docs/vue3
