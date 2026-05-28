---
description: 微信小程序架构设计专家，基于 architecture-designer-0.1.0 优化，提供项目架构规划、技术选型、性能优化方案、安全设计和监控方案，适用于从小型到企业级项目
---

# 微信小程序架构设计

基于 architecture-designer-0.1.0 的架构设计能力，专门为 Taro + Vue 3 微信小程序项目设计。

## 触发场景

- 新项目初始化和架构规划
- 技术选型决策（状态管理、UI 库等）
- 项目重构和架构优化
- 性能瓶颈分析和解决方案设计
- 多端适配方案设计

## 架构设计原则

### 1. 可扩展性
- 模块化设计，高内聚低耦合
- 清晰的层次结构
- 插件化架构，便于功能扩展

### 2. 可维护性
- 统一的代码规范
- 完善的类型定义
- 清晰的命名约定

### 3. 高性能
- 按需加载和分包策略
- 数据缓存和预加载
- 渲染优化和内存管理

### 4. 多端兼容
- 一套代码多端运行
- 平台差异化处理
- 渐进式增强

## 架构设计方案

### 方案 A: 标准项目架构

适用于：中小型小程序，功能相对简单

```
wechat-app/
├── src/
│   ├── api/                    # API 层
│   │   ├── index.ts            # API 统一导出
│   │   ├── request.ts          # 请求封装
│   │   └── modules/            # 模块化 API
│   │       ├── user.ts
│   │       └── order.ts
│   │
│   ├── assets/                 # 静态资源
│   │   ├── images/
│   │   └── styles/
│   │       ├── variables.scss
│   │       └── mixins.scss
│   │
│   ├── components/             # 全局组件
│   │   ├── common/             # 通用组件
│   │   │   ├── Button.vue
│   │   │   └── Input.vue
│   │   └── business/           # 业务组件
│   │       ├── ProductCard.vue
│   │       └── OrderItem.vue
│   │
│   ├── composables/            # 组合式函数
│   │   ├── useAuth.ts
│   │   ├── useCart.ts
│   │   └── useRequest.ts
│   │
│   ├── pages/                  # 页面
│   │   ├── index/              # 首页
│   │   │   ├── index.vue
│   │   │   ├── components/
│   │   │   └── hooks/
│   │   ├── user/               # 用户中心
│   │   └── order/              # 订单
│   │
│   ├── stores/                 # 状态管理
│   │   ├── index.ts
│   │   ├── modules/
│   │   │   ├── user.ts
│   │   │   └── cart.ts
│   │   └── types.ts
│   │
│   ├── utils/                  # 工具函数
│   │   ├── auth.ts
│   │   ├── storage.ts
│   │   ├── validator.ts
│   │   └── format.ts
│   │
│   ├── types/                  # 类型定义
│   │   ├── api.d.ts
│   │   ├── user.d.ts
│   │   └── common.d.ts
│   │
│   ├── app.config.ts           # 应用配置
│   ├── app.scss                # 全局样式
│   └── app.vue                 # 根组件
│
├── config/                     # 编译配置
│   ├── dev.ts
│   ├── prod.ts
│   └── index.ts
│
├── project.config.json         # 小程序配置
├── package.json
└── tsconfig.json
```

### 方案 B: 企业级架构

适用于：大型复杂小程序，多团队协作

```
wechat-app/
├── packages/                   # Monorepo 结构
│   ├── core/                   # 核心库
│   │   ├── src/
│   │   │   ├── api/
│   │   │   ├── utils/
│   │   │   └── types/
│   │   └── package.json
│   │
│   ├── ui/                     # UI 组件库
│   │   ├── src/
│   │   │   ├── components/
│   │   │   └── styles/
│   │   └── package.json
│   │
│   ├── features/               # 功能模块
│   │   ├── auth/               # 认证模块
│   │   │   ├── src/
│   │   │   │   ├── pages/
│   │   │   │   ├── components/
│   │   │   │   ├── stores/
│   │   │   │   └── api/
│   │   │   └── package.json
│   │   ├── order/              # 订单模块
│   │   └── user/               # 用户模块
│   │
│   └── app/                    # 主应用
│       ├── src/
│       │   ├── pages/
│       │   ├── app.config.ts
│       │   └── app.vue
│       └── package.json
│
├── scripts/                    # 构建脚本
├── shared/                     # 共享配置
│   ├── eslint-config/
│   └── tsconfig/
│
├── package.json                # 根配置
└── pnpm-workspace.yaml
```

## 关键技术选型

### 1. 状态管理方案

#### 选择 A: Pinia (推荐)

**适用场景**: 中大型项目，需要跨组件共享状态

```typescript
// stores/user.ts
import { defineStore } from 'pinia'
import { ref, computed } from 'vue'
import Taro from '@tarojs/taro'

interface UserInfo {
  id: string
  nickname: string
  avatar: string
  token: string
}

export const useUserStore = defineStore('user', () => {
  // State
  const userInfo = ref<UserInfo | null>(null)
  const isLoggedIn = computed(() => !!userInfo.value?.token)
  
  // Actions
  async function login(code: string) {
    const res = await Taro.request({
      url: '/api/login',
      method: 'POST',
      data: { code }
    })
    
    userInfo.value = res.data
    Taro.setStorageSync('token', res.data.token)
  }
  
  function logout() {
    userInfo.value = null
    Taro.removeStorageSync('token')
    Taro.reLaunch({ url: '/pages/login/index' })
  }
  
  async function fetchUserInfo() {
    const token = Taro.getStorageSync('token')
    if (!token) return
    
    const res = await Taro.request({
      url: '/api/user/info',
      header: { Authorization: `Bearer ${token}` }
    })
    
    userInfo.value = res.data
  }
  
  return {
    userInfo,
    isLoggedIn,
    login,
    logout,
    fetchUserInfo
  }
})
```

**优势**:
- TypeScript 完整支持
- Composition API 风格
- 支持 DevTools 调试
- 轻量级（1KB）

#### 选择 B: 本地状态 + Props/Emits

**适用场景**: 小型项目，状态管理简单

```vue
<script setup lang="ts">
import { ref, provide, inject } from 'vue'

// 使用 provide/inject 实现简单的跨组件通信
const cartCount = ref(0)

provide('cartCount', cartCount)
</script>
```

### 2. UI 组件库选择

#### 选择 A: NutUI (推荐)

**优势**:
- 京东出品，质量可靠
- 完整 TypeScript 支持
- 主题定制能力强
- 文档完善

```typescript
// 按需引入
import { Button, Cell, Icon } from '@nutui/nutui-taro'

const app = createApp(App)
app.use(Button)
app.use(Cell)
app.use(Icon)
```

#### 选择 B: Vant Weapp

**优势**:
- 有赞出品，电商场景优化
- 组件丰富（90+）
- 社区活跃

#### 选择 C: 自研组件库

**适用场景**: 有特殊设计需求，需要高度定制

### 3. 路由方案

#### Taro 内置路由 (推荐)

```typescript
// 页面跳转
import Taro from '@tarojs/taro'

// 保留当前页面，跳转到新页面
Taro.navigateTo({ url: '/pages/detail/index?id=123' })

// 关闭当前页面，跳转到新页面
Taro.redirectTo({ url: '/pages/home/index' })

// 关闭所有页面，打开新页面
Taro.reLaunch({ url: '/pages/index/index' })

// 返回上一页
Taro.navigateBack({ delta: 1 })
```

#### 路由守卫封装

```typescript
// utils/router.ts
import Taro from '@tarojs/taro'

interface RouteGuard {
  beforeEnter?: (to: string) => boolean | Promise<boolean>
}

const guards: RouteGuard[] = []

export function addGuard(guard: RouteGuard) {
  guards.push(guard)
}

// 登录守卫
addGuard({
  async beforeEnter(to: string) {
    const needAuth = ['/pages/order/index', '/pages/user/index']
    
    if (needAuth.includes(to)) {
      const token = Taro.getStorageSync('token')
      if (!token) {
        Taro.navigateTo({ url: '/pages/login/index' })
        return false
      }
    }
    
    return true
  }
})
```

### 4. 网络请求方案

#### Axios 风格封装

```typescript
// api/request.ts
import Taro from '@tarojs/taro'

interface RequestConfig {
  url: string
  method?: 'GET' | 'POST' | 'PUT' | 'DELETE'
  data?: any
  header?: Record<string, string>
  needAuth?: boolean
  showLoading?: boolean
}

class Request {
  private baseURL: string
  private interceptors: Array<{
    request?: (config: RequestConfig) => RequestConfig
    response?: (response: any) => any
  }> = []
  
  constructor(baseURL: string) {
    this.baseURL = baseURL
  }
  
  use(interceptor: Request['interceptors'][0]) {
    this.interceptors.push(interceptor)
  }
  
  async request<T>(config: RequestConfig): Promise<T> {
    // 请求拦截
    let finalConfig = { ...config }
    for (const interceptor of this.interceptors) {
      if (interceptor.request) {
        finalConfig = interceptor.request(finalConfig)
      }
    }
    
    // 显示 loading
    if (finalConfig.showLoading) {
      Taro.showLoading({ title: '加载中' })
    }
    
    try {
      const response = await Taro.request({
        url: `${this.baseURL}${finalConfig.url}`,
        method: finalConfig.method || 'GET',
        data: finalConfig.data,
        header: this.buildHeader(finalConfig)
      })
      
      // 响应拦截
      let finalResponse = response
      for (const interceptor of this.interceptors) {
        if (interceptor.response) {
          finalResponse = interceptor.response(finalResponse)
        }
      }
      
      return finalResponse.data as T
    } finally {
      if (finalConfig.showLoading) {
        Taro.hideLoading()
      }
    }
  }
  
  private buildHeader(config: RequestConfig): Record<string, string> {
    const header: Record<string, string> = {
      'Content-Type': 'application/json',
      ...config.header
    }
    
    if (config.needAuth) {
      const token = Taro.getStorageSync('token')
      if (token) {
        header['Authorization'] = `Bearer ${token}`
      }
    }
    
    return header
  }
  
  get<T>(url: string, data?: any, config?: Partial<RequestConfig>) {
    return this.request<T>({ url, method: 'GET', data, ...config })
  }
  
  post<T>(url: string, data?: any, config?: Partial<RequestConfig>) {
    return this.request<T>({ url, method: 'POST', data, ...config })
  }
}

export const http = new Request('https://api.example.com')

// 使用示例
// const data = await http.get<UserInfo>('/api/user/info', null, { needAuth: true })
```

### 5. 分包策略

#### 基础分包

```json
// app.config.ts
export default {
  pages: [
    'pages/index/index',
    'pages/user/index'
  ],
  subPackages: [
    {
      root: 'packageA',
      name: 'main',
      pages: [
        'pages/product/detail',
        'pages/order/list'
      ]
    },
    {
      root: 'packageB',
      name: 'activity',
      pages: [
        'pages/coupon/list',
        'pages/seckill/index'
      ]
    }
  ],
  preloadRule: {
    'pages/index/index': {
      network: 'wifi',
      packages: ['main']
    }
  }
}
```

#### 独立分包

```json
{
  "subPackages": [
    {
      "root": "packageIndependent",
      "independent": true,
      "pages": ["pages/webview/index"]
    }
  ]
}
```

## 性能架构设计

### 1. 首屏优化策略

```
首屏加载流程:
1. 小程序启动 (200-500ms)
2. 下载主包 (< 2s, 2MB)
3. 渲染首页 (< 500ms)
4. 加载首屏数据 (< 1s)

优化手段:
- 精简主包体积 (< 2MB)
- 使用骨架屏提升感知性能
- 数据预加载和缓存
- CDN 加速静态资源
```

### 2. 渲染优化

```typescript
// 虚拟列表（长列表）
import { VirtualList } from '@tarojs/components'

<VirtualList
  data={list}
  height={600}
  itemSize={80}
  renderItem={(item) => <ListItem data={item} />}
/>

// 条件渲染优化
<block wx:if="{{hasData}}">
  <!-- 有数据时渲染 -->
</block>
<block wx:else>
  <!-- 空状态 -->
</block>
```

### 3. 缓存策略

```typescript
// 多级缓存架构
class CacheManager {
  // 内存缓存（页面级）
  private memoryCache = new Map<string, any>()
  
  // 本地存储（持久化）
  setStorage<T>(key: string, value: T, expire?: number) {
    const data = {
      value,
      timestamp: Date.now(),
      expire
    }
    Taro.setStorageSync(key, JSON.stringify(data))
  }
  
  getStorage<T>(key: string): T | null {
    const dataStr = Taro.getStorageSync(key)
    if (!dataStr) return null
    
    const data = JSON.parse(dataStr)
    
    // 检查过期时间
    if (data.expire && Date.now() - data.timestamp > data.expire) {
      Taro.removeStorageSync(key)
      return null
    }
    
    return data.value
  }
  
  // 预加载缓存
  async preload(key: string, fetcher: () => Promise<any>) {
    if (this.memoryCache.has(key)) {
      return this.memoryCache.get(key)
    }
    
    const data = await fetcher()
    this.memoryCache.set(key, data)
    return data
  }
}
```

## 安全架构设计

### 1. 数据安全

```typescript
// 敏感数据加密
import CryptoJS from 'crypto-js'

export function encryptData(data: string): string {
  return CryptoJS.AES.encrypt(data, 'secret-key').toString()
}

export function decryptData(encrypted: string): string {
  const bytes = CryptoJS.AES.decrypt(encrypted, 'secret-key')
  return bytes.toString(CryptoJS.enc.Utf8)
}

// 防止 XSS
export function escapeHtml(text: string): string {
  const div = document.createElement('div')
  div.textContent = text
  return div.innerHTML
}
```

### 2. 接口安全

```typescript
// 请求签名
function generateSign(params: Record<string, any>): string {
  const sorted = Object.keys(params).sort()
  const str = sorted.map(key => `${key}=${params[key]}`).join('&')
  return CryptoJS.MD5(str + 'salt').toString()
}

// 防重放攻击
function generateNonce(): string {
  return Math.random().toString(36).substring(2) + Date.now().toString(36)
}
```

## 监控架构设计

### 1. 性能监控

```typescript
// 性能数据采集
import Taro from '@tarojs/taro'

export function reportPerformance() {
  const performance = Taro.getPerformance()
  
  // 页面加载时间
  const entries = performance.getEntriesByType('navigation')
  const loadTime = entries[0]?.loadEventEnd - entries[0].startTime
  
  // 上报
  Taro.request({
    url: '/api/report/performance',
    method: 'POST',
    data: {
      page: getCurrentPages().pop()?.route,
      loadTime,
      timestamp: Date.now()
    }
  })
}
```

### 2. 错误监控

```typescript
// 全局错误捕获
app.onError((err: string) => {
  console.error('App Error:', err)
  
  // 上报错误
  Taro.request({
    url: '/api/report/error',
    method: 'POST',
    data: {
      type: 'app',
      message: err,
      stack: new Error().stack,
      timestamp: Date.now()
    }
  })
})

// Promise 未捕获错误
process.on('unhandledRejection', (reason: any) => {
  console.error('Unhandled Rejection:', reason)
  
  Taro.request({
    url: '/api/report/error',
    method: 'POST',
    data: {
      type: 'promise',
      message: reason?.message || 'Unknown',
      stack: reason?.stack,
      timestamp: Date.now()
    }
  })
})
```

## 输出要求

架构设计文档必须包含：

1. **架构图**（模块关系、数据流向）
2. **技术选型理由**（为什么选择这个方案）
3. **目录结构**（清晰的代码组织）
4. **关键代码示例**（核心实现）
5. **性能指标**（预期达到的性能目标）
6. **扩展方案**（未来如何扩展）
7. **风险评估**（潜在问题和解决方案）

## 参考架构

- Taro 官方示例: https://github.com/NervJS/taro
- 微信小程序官方 Demo: https://github.com/wechat-miniprogram
- 企业级架构参考: https://taro-docs.jd.com/docs/before-dev-app
