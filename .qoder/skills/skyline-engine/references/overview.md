# 1. Skyline 概览与迁移指南

## Skyline 架构

Skyline 是微信小程序的新一代渲染引擎，采用独立的渲染线程，与 JS 逻辑线程分离：

```
┌──────────────┐     ┌──────────────┐
│  JS 逻辑线程  │────▶│  Skyline     │
│  (AppService)│     │  渲染线程    │
│              │◀────│  (Render)    │
└──────────────┘     └──────────────┘
       │                     │
       ▼                     ▼
  业务逻辑/网络       布局/绘制/合成
```

### 核心优势

| 特性 | WebView | Skyline |
|------|---------|---------|
| 渲染管线 | 完整浏览器引擎 | 精简渲染管线 |
| 线程模型 | JS 与渲染同线程 | JS 与渲染分离 |
| WXSS 计算 | 完整 CSS 引擎 | 精简样式引擎 |
| 内存占用 | 较高（每个页面一个 WebView） | 更低（共享渲染上下文） |
| 首屏速度 | 依赖 WebView 初始化 | 预加载 + 精简管线 |
| 动画性能 | JS 驱动 → 可能掉帧 | Worklet 驱动 → 60fps |
| 原生组件 | 最高层级，覆盖问题 | 与普通组件统一层级 |

### 性能对比

- **首屏渲染**：Skyline 相比 WebView 快 30%-50%
- **滚动帧率**：长列表滚动可稳定 60fps
- **内存**：多页面场景下内存降低 20%-40%
- **包体积**：Skyline 渲染引擎内置，无额外体积

## 迁移指南

### 迁移前检查

1. **确认基础库版本**：需要 ≥ 2.30.4（推荐 ≥ 3.0.0）
2. **检查使用的组件**：确认是否在 [Skyline 支持列表](https://developers.weixin.qq.com/miniprogram/dev/framework/runtime/skyline/wxss.html) 中
3. **检查 WXSS**：部分 CSS 属性在 Skyline 下不支持

### 三步迁移

#### 第一步：启用 Skyline

在 `app.json` 中开启：

```json
{
  "renderer": "skyline",
  "rendererOptions": {
    "skyline": {
      "defaultDisplayBlock": true,
      "defaultContentBox": true
    }
  },
  "componentFramework": "glass-easel"
}
```

#### 第二步：适配页面结构

每个页面需要包裹 `<scroll-view>`：

```html
<!-- ❌ WebView 写法 -->
<view class="page">
  <view class="content">...</view>
</view>

<!-- ✅ Skyline 写法 -->
<scroll-view type="list" scroll-y style="height: 100vh">
  <view class="page">
    <view class="content">...</view>
  </view>
</scroll-view>
```

#### 第三步：替换不兼容的组件和属性

- `movable-view` → 使用 worklet 动画替代
- `cover-view` / `cover-image` → 直接使用 `view` / `image`（Skyline 无层级问题）
- `page-meta` → 不支持，使用其他方案
- `navigation-bar` → 使用自定义导航栏

### 调试与切换

开发阶段可在开发者工具中动态切换渲染引擎：

- 小程序菜单 → 开发调试 → Switch Render
- 选项：**Auto**（跟随 AB 实验）/ **WebView** / **Skyline**

### getSkylineInfo API

```js
// 获取 Skyline 版本信息
const info = wx.getSkylineInfo()
console.log(info)
// {
//   version: '1.4.2',
//   isSupported: true,
//   isEnabled: true
// }
```

### preloadSkylineView

预加载 Skyline 页面，提前初始化渲染管线：

```js
// 在可能跳转前预加载
wx.preloadSkylineView({
  url: '/pages/detail/index'
})
```

## 兼容性说明

### 不支持的 WXSS 特性

- `position: fixed` 的行为有差异
- 部分 CSS 选择器（如 `:nth-child` 系列支持有限）
- CSS `filter` 部分属性
- `backdrop-filter` 部分场景不支持
- `overflow: visible` 在部分组件上表现异常

### 不支持的原生组件

- `movable-view` / `movable-area`：使用 worklet 手势动画替代
- `editor`：暂不支持
- `web-view`：仅支持全屏模式
- `voip-room`：不支持
- `live-pusher` / `live-player`：部分场景
