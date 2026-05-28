# 6. 自定义路由与转场

Skyline 支持自定义页面路由动画，可实现原生级别的页面转场效果。

## 路由基础

### 路由 API

```js
// 保留当前页面，跳转到新页面
wx.navigateTo({
  url: '/pages/detail/index?id=1',
  routeType: 'custom'  // 使用自定义路由
})

// 关闭当前页面，跳转到新页面
wx.redirectTo({
  url: '/pages/home/index'
})

// 关闭所有页面，打开新页面
wx.reLaunch({
  url: '/pages/index/index'
})

// 返回上一页
wx.navigateBack({
  delta: 1
})

// 切换 Tab
wx.switchTab({
  url: '/pages/index/index'
})
```

### 路由事件

```js
Page({
  // 页面即将显示
  onShow() {},
  
  // 页面即将隐藏
  onHide() {},
  
  // 路由动画开始
  onRouteStart() {},
  
  // 路由动画结束
  onRouteDone() {}
})
```

## 路由配置

### page.json 中配置路由

```json
{
  "routeBuilder": "custom",
  "customRoutes": {
    "enter": {
      "name": "slideInRight",
      "duration": 300
    },
    "exit": {
      "name": "slideOutRight",
      "duration": 300
    },
    "backEnter": {
      "name": "slideInLeft",
      "duration": 300
    },
    "backExit": {
      "name": "slideOutLeft",
      "duration": 300
    }
  }
}
```

### app.json 全局路由

```json
{
  "window": {
    "routeBuilder": "custom",
    "customRoutes": {
      "enter": { "name": "slideInRight", "duration": 300 },
      "exit": { "name": "slideOutRight", "duration": 300 }
    }
  }
}
```

## 7 种预设路由

| 路由名称 | 方向 | 效果说明 |
|---------|------|---------|
| `slideInRight` | 进入 | 从右滑入 |
| `slideInLeft` | 返回进入 | 从左滑入 |
| `slideOutRight` | 退出 | 向右滑出 |
| `slideOutLeft` | 返回退出 | 向左滑出 |
| `fadeIn` | 进入 | 淡入 |
| `fadeOut` | 退出 | 淡出 |
| `none` | - | 无动画 |

## 自定义路由动画（routeBuilder）

### 完整示例

```json
{
  "routeBuilder": "custom",
  "customRoutes": {
    "enter": {
      "name": "slideInRight",
      "duration": 300,
      "easing": "ease-out"
    },
    "exit": {
      "name": "fadeOut",
      "duration": 200
    }
  }
}
```

### 复杂自定义路由

可通过 JS 定义完全自定义的路由动画：

```js
// route.js - 路由动画定义文件
function enterRoute(routeContext) {
  const { fromView, toView, duration, easing } = routeContext
  
  // 自定义动画逻辑
  // fromView: 当前页面视图
  // toView: 目标页面视图
}
```

## pop-gesture（手势返回）

支持 iOS 风格的手势右滑返回：

```json
{
  "popGesture": {
    "enable": true,
    "distance": 100,
    "velocity": 500
  }
}
```

### 配置项

| 选项 | 类型 | 默认值 | 说明 |
|------|------|--------|------|
| `enable` | boolean | true | 是否启用手势返回 |
| `distance` | number | 100 | 触发返回的最小滑动距离 (px) |
| `velocity` | number | 500 | 触发返回的最小滑动速度 |

### 手势返回事件

```js
Page({
  // 手势返回开始
  onPopGestureStart(e) {
    console.log('手势返回开始', e.detail)
  },
  
  // 手势返回进行中
  onPopGestureMove(e) {
    // e.detail.progress: 0-1，返回进度
    // e.detail.translateX: 当前偏移量
  },
  
  // 手势返回结束（触发返回）
  onPopGestureEnd(e) {
    console.log('手势返回确认')
  },
  
  // 手势返回取消（未达到阈值）
  onPopGestureCancel(e) {
    console.log('手势返回取消')
  }
})
```

## open-container（容器转场）

在同一页面内实现类似路由的容器切换动画：

```html
<open-container id="container">
  <view slot="page1" class="page">页面1内容</view>
  <view slot="page2" class="page">页面2内容</view>
</open-container>
```

```js
// 切换到页面2
this.selectComponent('#container').switchPage({
  to: 'page2',
  transition: 'slide',
  duration: 300
})
```

### 转场类型

| 类型 | 效果 |
|------|------|
| `slide` | 水平滑动 |
| `fade` | 淡入淡出 |
| `scale` | 缩放 |
| `none` | 无动画 |

## 路由拦截

```js
// 在 App 中拦截路由
App({
  onRouteWillNavigate(e) {
    const { url, openType } = e
    
    // 可以取消导航
    if (needAuth(url)) {
      wx.navigateTo({ url: '/pages/login/index' })
      // 返回 false 取消原导航
      return false
    }
    
    return true
  }
})
```

## 实际场景

### 场景 1：详情页从底部弹出

```json
{
  "customRoutes": {
    "enter": {
      "name": "slideInBottom",
      "duration": 350,
      "easing": "ease-out"
    },
    "backExit": {
      "name": "slideOutBottom",
      "duration": 300,
      "easing": "ease-in"
    }
  }
}
```

### 场景 2：Modal 路由（透明背景）

```json
{
  "routeBuilder": "custom",
  "window": {
    "backgroundColorContent": "transparent"
  },
  "customRoutes": {
    "enter": {
      "name": "fadeIn",
      "duration": 250
    },
    "backExit": {
      "name": "fadeOut",
      "duration": 200
    }
  }
}
```

### 场景 3：Tab 页面切换动画

```json
{
  "customRoutes": {
    "enter": {
      "name": "fadeIn",
      "duration": 150
    }
  }
}
```

## 路由参数传递与接收

```js
// 传递参数
wx.navigateTo({
  url: '/pages/detail/index?id=123&name=test',
  routeType: 'custom'
})

// 接收参数
Page({
  onLoad(options) {
    console.log(options.id)    // '123'
    console.log(options.name)  // 'test'
  }
})
```

### 复杂参数

```js
// 使用 eventChannel 传递复杂数据
wx.navigateTo({
  url: '/pages/detail/index',
  routeType: 'custom',
  events: {
    // 被打开页面发送的数据
    onDataReady(data) {
      console.log(data)
    }
  },
  success(res) {
    // 通过 eventChannel 向被打开页面传数据
    res.eventChannel.emit('initData', { 
      user: { id: 1, name: 'test' } 
    })
  }
})
```

## Taro 中的路由

```ts
import Taro from '@tarojs/taro'

// 导航
Taro.navigateTo({
  url: '/pages/detail/index?id=123'
})

// 自定义路由需要在 page.config 中配置
// index.config.ts
export default definePageConfig({
  routeBuilder: 'custom',
  customRoutes: {
    enter: { name: 'slideInRight', duration: 300 }
  }
})
```
