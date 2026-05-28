---
name: skyline-engine
description: 微信小程序 Skyline 渲染引擎开发指南，涵盖组件、样式、动画、路由、滚动 API 和配置迁移。当使用 Skyline 渲染引擎开发微信小程序、使用 scroll-view 增强模式/draggable-sheet/share-element 等 Skyline 专属组件、实现 worklet 动画、自定义路由转场、检查 WXSS 兼容性、或从 WebView 迁移到 Skyline 时触发。
---

# 微信小程序 Skyline 渲染引擎

Skyline 是微信小程序新一代渲染引擎，相比 WebView 在性能、动画流畅度、内存占用方面有显著提升。

## 触发场景

- 使用 Skyline 渲染引擎开发微信小程序
- 使用 Skyline 专属组件（scroll-view 增强模式、draggable-sheet、share-element、snapshot 等）
- 实现 worklet 动画（SharedValue、timing、spring、decay）
- 自定义路由和页面转场动画（routeBuilder、open-container）
- 检查 WXSS/CSS 属性在 Skyline 下的兼容性
- 在 app.json / page.json 中配置 Skyline 渲染器
- 从 WebView 迁移到 Skyline
- 使用 Skyline 滚动 API（ScrollViewContext、DraggableSheetContext）

## 快速开始

### 启用 Skyline

在 `app.config.ts` 中配置：

```ts
export default {
  renderer: 'skyline',
  rendererOptions: {
    skyline: {
      defaultDisplayBlock: true,
      defaultContentBox: true,
      disableABTest: true
    }
  },
  componentFramework: 'glass-easel',
  lazyCodeLoading: 'requiredComponents'
}
```

### 基础页面结构

在 Skyline 中，页面默认不滚动，必须使用 `<scroll-view>`：

```html
<scroll-view type="list" scroll-y style="height: 100vh">
  <view class="container">
    <!-- 页面内容 -->
  </view>
</scroll-view>
```

### 与 Taro + Vue 3 配合

在 Taro 项目中使用 Skyline，需注意：

1. **`app.config.ts`** 中设置 `renderer: 'skyline'`
2. 使用 Taro 组件而非原生标签（`<View>` 代替 `<view>`，`<ScrollView>` 代替 `<scroll-view>`）
3. Skyline 的 worklet 动画需要通过 Taro 的 `useWorklet` 或原生写法

## 模块索引

本技能分为 7 个模块，按需查阅：

| 模块 | 说明 | 参考文件 |
|------|------|----------|
| 1. 概览与迁移 | Skyline 架构、性能优势、迁移指南 | [overview.md](references/overview.md) |
| 2. JSON 配置 | app.json / page.json / project.config 配置 | [config.md](references/config.md) |
| 3. 组件开发 | scroll-view、swiper、draggable-sheet、share-element 等 | [components.md](references/components.md) |
| 4. WXSS 样式 | CSS 属性兼容性与限制 | [wxss.md](references/wxss.md) |
| 5. Worklet 动画 | SharedValue、timing、spring、decay、线程通信 | [worklet.md](references/worklet.md) |
| 6. 自定义路由 | 路由动画、预设路由、手势返回、open-container | [route.md](references/route.md) |
| 7. 滚动 API | ScrollViewContext、DraggableSheetContext | [scroll-api.md](references/scroll-api.md) |

## 关键注意事项

### Skyline vs WebView 核心差异

| 特性 | WebView | Skyline |
|------|---------|---------|
| 渲染线程 | 与 JS 同线程 | 独立渲染线程 |
| 页面滚动 | 默认可滚动 | 需手动 `<scroll-view>` |
| CSS 支持 | 完整 CSS | 部分 CSS 属性不支持 |
| 动画性能 | JS 驱动，可能卡顿 | Worklet 驱动，流畅 |
| 原生组件层级 | 最高层级问题 | 无层级问题 |
| 默认盒模型 | content-box | border-box（可配置） |

### 常见坑点

1. **页面不滚动**：必须用 `<scroll-view>` 包裹，设置 `height: 100vh`
2. **CSS 不生效**：检查属性是否在 [wxss.md](references/wxss.md) 支持列表中
3. **动画卡顿**：使用 worklet 动画代替 CSS animation / JS 动画
4. **组件层级异常**：Skyline 下无原生组件层级问题，但需注意 z-index 的使用

## 外部资源

- [Skyline 官方文档](https://developers.weixin.qq.com/miniprogram/dev/framework/runtime/skyline/introduction/)
- [组件 Demo 小程序](https://github.com/wechat-miniprogram/skyline-demo)
- [迁移指南](https://developers.weixin.qq.com/miniprogram/dev/framework/runtime/skyline/migration/)
