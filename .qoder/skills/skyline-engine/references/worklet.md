# 5. Worklet 动画系统

Worklet 是 Skyline 的核心动画系统，运行在独立的渲染线程上，不受 JS 线程阻塞影响，可保证 60fps 流畅动画。

## 核心概念

### 线程模型

```
┌──────────────┐        ┌───────────────┐
│   JS 线程     │  桥接  │  渲染线程     │
│  (主逻辑)     │◄─────▶│  (Worklet)    │
│              │        │               │
│  runOnJS()   │        │  runOnUI()    │
│  普通函数     │        │  Worklet 函数  │
└──────────────┘        └───────────────┘
```

### SharedValue（共享值）

`SharedValue` 是 JS 线程和渲染线程之间共享的数据容器：

```js
// 创建共享值
const offset = wx.worklet.shared(0)       // 初始值 0
const opacity = wx.worklet.shared(1)      // 初始值 1
const scale = wx.worklet.shared(1)        // 初始值 1

// 在 JS 线程中读写
offset.value = 100
console.log(offset.value)  // 100

// 在 Worklet 函数中读写（渲染线程）
const workletFn = wx.worklet(function() {
  'worklet'
  offset.value += 10
})
```

## 基础动画

### timing（时间曲线动画）

类似 CSS 的过渡动画：

```js
const offset = wx.worklet.shared(0)

// JS 线程触发动画
offset.value = wx.worklet.timing(200, {
  duration: 300,
  easing: wx.worklet.Easing.inOut(wx.worklet.Easing.quad)
})
```

### spring（弹簧动画）

模拟物理弹簧效果：

```js
const scale = wx.worklet.shared(1)

// 弹性缩放到 1.5
scale.value = wx.worklet.spring(1.5, {
  stiffness: 200,    // 刚度
  damping: 20,       // 阻尼
  mass: 1,           // 质量
  velocity: 0        // 初始速度
})
```

### decay（衰减动画）

基于初始速度的衰减运动：

```js
const offset = wx.worklet.shared(0)

// 以初始速度 200 开始，逐渐衰减
offset.value = wx.worklet.decay({
  velocity: 200,
  deceleration: 0.997  // 减速率
})
```

## 缓动函数

```js
const Easing = wx.worklet.Easing

// 预设缓动
Easing.linear          // 线性
Easing.quad            // 二次方
Easing.cubic           // 三次方
Easing.sin             // 正弦

// 组合
Easing.inOut(Easing.quad)    // 先加速后减速
Easing.in(Easing.cubic)      // 加速
Easing.out(Easing.cubic)     // 减速

// 贝塞尔
Easing.bezier(0.25, 0.1, 0.25, 1)
```

## 组合动画

### sequence（顺序执行）

```js
const offset = wx.worklet.shared(0)
const opacity = wx.worklet.shared(1)

// 先位移，再淡出
offset.value = wx.worklet.sequence(
  wx.worklet.timing(100, { duration: 300 }),
  wx.worklet.timing(0, { duration: 300 })
)
```

### parallel（并行执行）

```js
// 同时执行位移和淡出
wx.worklet.parallel(
  wx.worklet.timing(200, { duration: 300 }),
  wx.worklet.timing(0, { duration: 300 })
)
```

### repeat（重复）

```js
const rotation = wx.worklet.shared(0)

// 无限旋转
rotation.value = wx.worklet.repeat(
  wx.worklet.timing(360, { duration: 2000, easing: Easing.linear }),
  -1  // -1 表示无限次，正数表示指定次数
)
```

### delay（延迟）

```js
const opacity = wx.worklet.shared(1)

opacity.value = wx.worklet.delay(
  wx.worklet.timing(0, { duration: 300 }),
  500  // 延迟 500ms 执行
)
```

## 手势动画

结合手势系统实现跟手动画：

```html
<view 
  bindtouchstart="onTouchStart"
  bindtouchmove="onTouchMove"
  bindtouchend="onTouchEnd"
  style="transform: translateX({{offset}}px)"
>
  拖拽我
</view>
```

```js
const offset = wx.worklet.shared(0)
let startX = 0

// Worklet 函数：处理拖拽移动
const onDragWorklet = wx.worklet(function(deltaX) {
  'worklet'
  offset.value = deltaX
})

Page({
  onTouchStart(e) {
    startX = e.touches[0].clientX
  },
  
  onTouchMove(e) {
    const deltaX = e.touches[0].clientX - startX
    // 通过 runOnUI 在渲染线程执行
    wx.worklet.runOnUI(() => {
      'worklet'
      offset.value = deltaX
    })()
  },
  
  onTouchEnd() {
    // 松手后弹回原位
    offset.value = wx.worklet.spring(0, {
      stiffness: 200,
      damping: 20
    })
  }
})
```

## 线程通信

### runOnUI（JS → 渲染线程）

在渲染线程执行 Worklet 函数：

```js
const workletFn = wx.worklet(function(param) {
  'worklet'
  // 此代码在渲染线程执行
  // 可以访问 SharedValue
  offset.value = param
})

// 在 JS 线程中调用
wx.worklet.runOnUI(workletFn)(100)
```

### runOnJS（渲染线程 → JS）

在 Worklet 函数中回调 JS 线程：

```js
const onAnimationEnd = (value) => {
  console.log('动画结束，当前值:', value)
}

const workletFn = wx.worklet(function() {
  'worklet'
  offset.value = wx.worklet.timing(200, { duration: 300 })
  
  // 动画结束后回调 JS 线程
  wx.worklet.runOnJS(onAnimationEnd)(200)
})
```

## 声明式动画（WXS 风格）

```html
<view 
  change:prop="{{animProp}}"
  prop="{{offset}}"
  style="transform: translateX({{offset}}px)"
/>
```

```js
// worklet 文件中
function animProp(newVal, oldVal, ownerInstance, instance) {
  // 声明式响应 prop 变化
  instance.setStyle({
    transform: `translateX(${newVal}px)`
  })
}
```

## 实际场景示例

### 场景 1：列表项滑出删除

```js
const itemOffset = wx.worklet.shared(0)
const itemOpacity = wx.worklet.shared(1)

function swipeDelete() {
  // 滑出
  itemOffset.value = wx.worklet.timing(-200, { duration: 300 })
  
  // 同时淡出
  itemOpacity.value = wx.worklet.sequence(
    wx.worklet.delay(wx.worklet.timing(0, { duration: 200 }), 100)
  )
}
```

### 场景 2：下拉刷新动画

```js
const pullDistance = wx.worklet.shared(0)
const rotation = wx.worklet.shared(0)

// 旋转加载图标
rotation.value = wx.worklet.repeat(
  wx.worklet.timing(360, { 
    duration: 1000, 
    easing: wx.worklet.Easing.linear 
  }),
  -1
)
```

### 场景 3：卡片翻转

```js
const rotateY = wx.worklet.shared(0)

function flipCard() {
  rotateY.value = wx.worklet.sequence(
    wx.worklet.timing(90, { duration: 150 }),
    // 在 90 度时切换内容
    wx.worklet.timing(180, { duration: 150 })
  )
}
```

## useSharedValue Hook（Taro）

在 Taro + Vue 3 中使用：

```ts
import { useWorklet } from '@tarojs/plugin-framework-react'
// 或手动调用 wx API
```

```ts
// 在 Taro 中使用原生 worklet
const offset = Taro.worklet?.shared(0)

// 或直接使用 wx API
if (wx.worklet) {
  const offset = wx.worklet.shared(0)
  offset.value = wx.worklet.timing(200, { duration: 300 })
}
```

> **注意**：Taro 对 worklet 的支持取决于具体版本。建议在 Taro 项目中直接使用 `wx.worklet` API。
