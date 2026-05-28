---
description: 
---
# 微信小程序性能优化检查

## 概述
系统化检查微信小程序性能问题，提供针对性的优化建议和实施方案。

## 性能分析维度

### 1. 启动性能

#### 问题清单
- [ ] 首屏加载时间 > 1.5s
- [ ] 主包体积 > 2MB
- [ ] 首屏数据请求过多
- [ ] 同步操作阻塞启动

#### 优化方案

**分包加载优化**
```json
{
  "subPackages": [
    {
      "root": "packageA",
      "pages": ["pages/detail/index"]
    }
  ],
  "preloadRule": {
    "pages/index/index": {
      "network": "wifi",
      "packages": ["packageA"]
    }
  }
}
```

**首屏数据优化**
```typescript
// ✅ 并行请求
const [userInfo, productList, bannerList] = await Promise.all([
  fetchUserInfo(),
  fetchProductList(),
  fetchBannerList()
])

// ✅ 数据缓存
function getCachedOrFetch(key: string, fetcher: () => Promise<any>) {
  const cached = Taro.getStorageSync(key)
  if (cached && !isExpired(cached)) {
    return cached.data
  }
  
  return fetcher().then(data => {
    Taro.setStorageSync(key, {
      data,
      timestamp: Date.now()
    })
    return data
  })
}
```

**骨架屏**
```vue
<template>
  <view v-if="loading" class="skeleton">
    <view class="skeleton__line" v-for="i in 3" :key="i" />
  </view>
  
  <view v-else>
    <!-- 实际内容 -->
  </view>
</template>

<style scoped>
.skeleton__line {
  height: 16px;
  background: linear-gradient(90deg, #f0f0f0 25%, #e0e0e0 50%, #f0f0f0 75%);
  background-size: 200% 100%;
  animation: shimmer 1.5s infinite;
  margin-bottom: 12px;
  border-radius: 4px;
}

@keyframes shimmer {
  0% { background-position: 200% 0; }
  100% { background-position: -200% 0; }
}
</style>
```

### 2. 渲染性能

#### 问题清单
- [ ] setData 数据量 > 1MB
- [ ] setData 频率过高（> 60次/秒）
- [ ] WXML 节点数 > 1000
- [ ] 节点层级过深（> 10 层）
- [ ] 频繁触发重排重绘

#### 优化方案

**局部更新**
```typescript
// ❌ 全量更新
function updateItem(id: string, newData: any) {
  list.value = list.value.map(item => 
    item.id === id ? { ...item, ...newData } : item
  )
}

// ✅ 局部更新
function updateItem(id: string, newData: any) {
  const index = list.value.findIndex(item => item.id === id)
  if (index !== -1) {
    // 只更新变化的字段
    list.value[index].name = newData.name
  }
}
```

**虚拟列表**
```vue
<template>
  <scroll-view 
    scroll-y 
    class="virtual-list"
    @scroll="handleScroll"
  >
    <view class="list-wrapper" :style="{ height: totalHeight + 'px' }">
      <view 
        v-for="item in visibleData" 
        :key="item.id"
        class="list-item"
        :style="{ transform: `translateY(${item.top}px)` }"
      >
        {{ item.content }}
      </view>
    </view>
  </scroll-view>
</template>

<script setup lang="ts">
import { ref, computed } from 'vue'

const props = defineProps<{
  data: Array<{ id: string; content: string }>
  itemHeight: number
}>()

const scrollTop = ref(0)
const visibleCount = 20
const bufferCount = 5

const totalHeight = computed(() => 
  props.data.length * props.itemHeight
)

const visibleData = computed(() => {
  const startIndex = Math.floor(scrollTop.value / props.itemHeight) - bufferCount
  const endIndex = startIndex + visibleCount + bufferCount * 2
  
  return props.data
    .slice(Math.max(0, startIndex), Math.min(props.data.length, endIndex))
    .map((item, index) => ({
      ...item,
      top: (Math.max(0, startIndex) + index) * props.itemHeight
    }))
})

function handleScroll(e: any) {
  scrollTop.value = e.detail.scrollTop
}
</script>
```

**防抖节流**
```typescript
import { debounce, throttle } from 'lodash-es'

// 防抖：搜索、输入
const handleSearch = debounce((keyword: string) => {
  fetchData(keyword)
}, 300)

// 节流：滚动、窗口大小变化
const handleScroll = throttle((e: any) => {
  updatePosition(e)
}, 100)
```

### 3. 网络性能

#### 问题清单
- [ ] 串行请求可改为并行
- [ ] 重复请求未缓存
- [ ] 请求未压缩
- [ ] 图片未使用 CDN
- [ ] 未使用 HTTP/2

#### 优化方案

**请求合并**
```typescript
// ❌ 串行请求
const user = await fetchUser()
const orders = await fetchOrders(user.id)
const products = await fetchProducts(orders.map(o => o.productId))

// ✅ 并行请求
const [user, orders] = await Promise.all([
  fetchUser(),
  fetchOrders(userId)
])

const productIds = orders.map(o => o.productId)
const products = await fetchProducts(productIds)
```

**请求缓存**
```typescript
class RequestCache {
  private cache = new Map<string, { data: any; timestamp: number }>()
  private ttl = 5 * 60 * 1000 // 5分钟
  
  async get<T>(key: string, fetcher: () => Promise<T>): Promise<T> {
    const cached = this.cache.get(key)
    
    if (cached && Date.now() - cached.timestamp < this.ttl) {
      return cached.data
    }
    
    const data = await fetcher()
    this.cache.set(key, { data, timestamp: Date.now() })
    
    return data
  }
  
  clear() {
    this.cache.clear()
  }
}

const requestCache = new RequestCache()

// 使用
const data = await requestCache.get('product-list', () => 
  http.get('/api/products')
)
```

**图片优化**
```vue
<template>
  <!-- WebP 格式 -->
  <image 
    :src="imageUrl + '?x-oss-process=image/format,webp'"
    mode="aspectFill"
    lazy-load
    webp
  />
  
  <!-- 渐进式加载 -->
  <image 
    :src="thumbnailUrl"
    @load="handleThumbnailLoad"
  />
  <image 
    v-if="showOriginal"
    :src="originalUrl"
    mode="aspectFill"
  />
</template>
```

### 4. 内存性能

#### 问题清单
- [ ] 事件监听器未移除
- [ ] 定时器未清除
- [ ] 大对象未释放
- [ ] 页面栈过深

#### 优化方案

**清理定时器**
```vue
<script setup lang="ts">
import { ref, onUnmounted } from 'vue'

let timer: number | null = null

onMounted(() => {
  timer = setInterval(() => {
    updateData()
  }, 1000)
})

onUnmounted(() => {
  if (timer) {
    clearInterval(timer)
    timer = null
  }
})
</script>
```

**事件监听清理**
```vue
<script setup lang="ts">
import { onUnmounted } from 'vue'
import Taro from '@tarojs/taro'

function handleNetworkChange(res: any) {
  console.log('Network changed:', res)
}

// 添加监听
Taro.onNetworkStatusChange(handleNetworkChange)

// 移除监听
onUnmounted(() => {
  Taro.offNetworkStatusChange(handleNetworkChange)
})
</script>
```

**页面栈管理**
```typescript
function navigateSmart(url: string) {
  const pages = Taro.getCurrentPages()
  
  if (pages.length >= 9) {
    // 页面栈接近上限，使用 redirectTo
    Taro.redirectTo({ url })
  } else if (pages.length > 1 && pages[pages.length - 2].route === url) {
    // 上一页就是目标页面，直接返回
    Taro.navigateBack()
  } else {
    // 正常跳转
    Taro.navigateTo({ url })
  }
}
```

### 5. 存储性能

#### 问题清单
- [ ] 同步 API 阻塞主线程
- [ ] 存储数据过大
- [ ] 频繁读写存储
- [ ] 未清理过期数据

#### 优化方案

**使用异步 API**
```typescript
// ❌ 同步阻塞
const data = Taro.getStorageSync('key')
Taro.setStorageSync('key', value)

// ✅ 异步非阻塞
const data = await Taro.getStorage({ key: 'key' })
await Taro.setStorage({ key: 'key', data: value })
```

**存储优化**
```typescript
class OptimizedStorage {
  private memoryCache = new Map<string, any>()
  
  // 带内存缓存的读取
  async get<T>(key: string): Promise<T | null> {
    // 先查内存
    if (this.memoryCache.has(key)) {
      return this.memoryCache.get(key)
    }
    
    // 再查本地存储
    try {
      const res = await Taro.getStorage({ key })
      const data = res.data
      
      // 写入内存缓存
      this.memoryCache.set(key, data)
      
      return data
    } catch {
      return null
    }
  }
  
  // 批量写入
  async setBatch(items: Array<{ key: string; data: any }>) {
    const promises = items.map(item => 
      Taro.setStorage({ key: item.key, data: item.data })
    )
    
    await Promise.all(promises)
    
    // 更新内存缓存
    items.forEach(item => {
      this.memoryCache.set(item.key, item.data)
    })
  }
  
  // 清理
  clearMemory() {
    this.memoryCache.clear()
  }
}
```

## 性能监控

### 性能数据采集

```typescript
import Taro from '@tarojs/taro'

export function reportPerformance() {
  // 页面加载时间
  const performance = Taro.getPerformance()
  const entries = performance.getEntriesByType('navigation')
  
  if (entries.length > 0) {
    const loadTime = entries[0].loadEventEnd - entries[0].startTime
    
    Taro.request({
      url: '/api/report/performance',
      method: 'POST',
      data: {
        page: getCurrentPages().pop()?.route,
        loadTime,
        timestamp: Date.now(),
        deviceInfo: Taro.getSystemInfoSync()
      }
    })
  }
}

// 在页面隐藏时上报
useHide(() => {
  reportPerformance()
})
```

### 性能指标阈值

| 指标 | 优秀 | 良好 | 需要优化 |
|------|------|------|----------|
| 首屏加载 | < 1s | 1-1.5s | > 1.5s |
| 页面切换 | < 100ms | 100-300ms | > 300ms |
| setData 大小 | < 100KB | 100KB-1MB | > 1MB |
| WXML 节点 | < 500 | 500-1000 | > 1000 |
| 内存占用 | < 100MB | 100-200MB | > 200MB |

## 性能测试工具

### 微信开发者工具
1. **性能面板**：查看 FPS、setData 频率
2. **调试器**：分析网络请求
3. **性能评分**：整体性能评估
4. **Memory 面板**：内存泄漏检测

### 真机测试
1. **vConsole**：移动端调试
2. **微信性能分析工具**
3. **Android Profiler / Xcode Instruments**

## 优化优先级

### 🔴 高优先级（必须优化）
1. 首屏加载时间 > 2s
2. 页面卡顿（FPS < 30）
3. 内存泄漏
4. setData 数据量 > 1MB

### 🟡 中优先级（建议优化）
1. 图片未压缩
2. 请求未缓存
3. 列表未虚拟化
4. 主包体积 > 1.5MB

### 🟢 低优先级（可选优化）
1. 代码压缩
2. 资源 CDN
3. 预加载策略
4. 动画优化

## 输出要求

性能检查完成后，输出：

1. **性能评分报告**（各项指标得分）
2. **问题清单**（按优先级排序）
3. **优化方案**（具体代码示例）
4. **预期效果**（优化后的性能指标）
5. **监控建议**（持续性能监控方案）
