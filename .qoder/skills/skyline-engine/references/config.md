# 2. JSON 配置规范

## app.json 配置

### 启用 Skyline

```json
{
  "renderer": "skyline",
  "rendererOptions": {
    "skyline": {
      "defaultDisplayBlock": true,
      "defaultContentBox": true,
      "disableABTest": true
    }
  },
  "componentFramework": "glass-easel",
  "lazyCodeLoading": "requiredComponents"
}
```

### rendererOptions.skyline 选项

| 选项 | 类型 | 默认值 | 说明 |
|------|------|--------|------|
| `defaultDisplayBlock` | boolean | false | 组件默认 `display: block`（类似小程序传统行为） |
| `defaultContentBox` | boolean | false | 组件默认 `box-sizing: border-box` |
| `disableABTest` | boolean | false | 关闭 AB 实验，强制所有用户使用 Skyline |
| `tagNameStyleIsolation` | object | - | 组件样式隔离策略 |
| `sdkVersion` | object | - | 指定最低支持的 Skyline SDK 版本 |

### 完整配置示例

```json
{
  "renderer": "skyline",
  "rendererOptions": {
    "skyline": {
      "defaultDisplayBlock": true,
      "defaultContentBox": true,
      "disableABTest": true,
      "sdkVersion": {
        "min": "3.0.0"
      }
    }
  },
  "componentFramework": "glass-easel",
  "lazyCodeLoading": "requiredComponents",
  "pages": [
    "pages/index/index",
    "pages/detail/index"
  ],
  "window": {
    "navigationStyle": "custom",
    "backgroundColor": "#ffffff"
  },
  "networkTimeout": {
    "request": 10000,
    "downloadFile": 10000
  }
}
```

## page.json 配置

### 单页面 Skyline 配置

可在单个页面配置中覆盖全局设置：

```json
{
  "renderer": "skyline",
  "rendererOptions": {
    "skyline": {
      "defaultDisplayBlock": false,
      "defaultContentBox": false
    }
  },
  "disableScroll": true,
  "navigationStyle": "custom",
  "usingComponents": {}
}
```

### 页面级配置项（Skyline 相关）

| 配置项 | 类型 | 说明 |
|--------|------|------|
| `renderer` | string | 指定渲染引擎（可覆盖全局） |
| `rendererOptions` | object | 渲染引擎选项（可覆盖全局） |
| `disableScroll` | boolean | 禁用页面滚动（Skyline 下默认 true） |
| `navigationStyle` | string | `default` / `custom` |
| `backgroundColorContent` | string | 内容区域背景色 |

### 常见模式

#### 模式 1：自定义导航栏 + 全屏滚动

```json
{
  "navigationStyle": "custom",
  "disableScroll": true,
  "usingComponents": {}
}
```

#### 模式 2：页面局部 Skyline

如果全局未开启 Skyline，但对某个页面想使用：

```json
{
  "renderer": "skyline",
  "rendererOptions": {
    "skyline": {
      "defaultDisplayBlock": true
    }
  }
}
```

> **注意**：混用 Skyline 和 WebView 页面时，页面间跳转可能会有性能开销。

## project.config.json 配置

### 编译设置

```json
{
  "setting": {
    "es6": true,
    "enhance": true,
    "minified": true,
    "skylineRender": {
      "disableABTest": false,
      "defaultDisplayBlock": true
    }
  },
  "libVersion": "3.0.0"
}
```

### 基础库版本要求

| Skyline 特性 | 最低基础库 |
|-------------|-----------|
| Skyline 基础支持 | 2.30.4 |
| worklet 动画 | 2.30.4 |
| 自定义路由 | 3.0.0 |
| draggable-sheet | 3.0.0 |
| share-element | 3.0.0 |
| snapshot | 3.0.0 |
| list-view / grid-view | 3.0.0 |

## Taro 项目中的配置

在 Taro 项目中，配置改写为 `app.config.ts`：

```ts
// app.config.ts
export default defineAppConfig({
  renderer: 'skyline',
  rendererOptions: {
    skyline: {
      defaultDisplayBlock: true,
      defaultContentBox: true,
    }
  },
  componentFramework: 'glass-easel',
  lazyCodeLoading: 'requiredComponents',
  pages: [
    'pages/index/index',
    'pages/detail/index'
  ],
  window: {
    navigationStyle: 'custom',
    navigationBarTitleText: '我的小程序'
  }
})
```

页面级配置在 `index.config.ts`：

```ts
// pages/index/index.config.ts
export default definePageConfig({
  renderer: 'skyline',
  disableScroll: true,
  navigationStyle: 'custom'
})
```
