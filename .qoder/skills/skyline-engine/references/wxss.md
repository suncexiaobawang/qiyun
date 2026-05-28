# 4. WXSS 样式支持

Skyline 对 WXSS/CSS 的支持是精选子集，不兼容的属性不会生效（也不会报错）。

## 盒模型

Skyline 默认开启 `box-sizing: border-box`（可通过 `defaultContentBox` 关闭）。

```css
/* 推荐显式声明，避免迁移问题 */
* {
  box-sizing: border-box;
}
```

## 基础属性支持

### 完全支持

| 类别 | 属性 |
|------|------|
| 尺寸 | `width`, `height`, `min-width`, `min-height`, `max-width`, `max-height` |
| 间距 | `margin`, `padding`（及各方向单独属性） |
| 背景 | `background-color`, `background-image`（仅 `url()`）, `background-size`, `background-position`, `background-repeat` |
| 边框 | `border`, `border-radius`, `border-width`, `border-style`, `border-color`（及各方向） |
| 文本 | `color`, `font-size`, `font-weight`, `font-family`, `line-height`, `text-align`, `text-decoration`, `letter-spacing`, `word-break`, `white-space`, `text-overflow` |
| 显示 | `display`（flex / block / inline / inline-block / none） |
| 溢出 | `overflow: hidden` ✅ / `overflow: scroll` ✅ / `overflow: visible` ⚠️ |
| 定位 | `position: relative` / `absolute` / `fixed`（fixed 行为有差异） |
| 层级 | `z-index` |
| 透明度 | `opacity` |
| 可见性 | `visibility` |

### 部分支持

| 属性 | 限制说明 |
|------|---------|
| `overflow: visible` | 部分组件上无效，表现等同于 `hidden` |
| `position: fixed` | 相对于 Skyline 视口，非屏幕 |
| `transform` | 支持 2D transform，3D 部分支持 |
| `box-shadow` | 支持但性能开销较大，推荐用 `border` 替代 |
| `background-image` | 仅支持 `url()` 和线性渐变 |
| `word-break: break-all` | 表现可能与 WebView 有差异 |

### 不支持

| 属性 | 替代方案 |
|------|---------|
| `float` | 使用 flex 布局 |
| `clear` | 使用 flex 布局 |
| `@keyframes` 部分复杂动画 | 使用 worklet 动画 |
| `clip-path` 复杂路径 | - |
| `mix-blend-mode` | - |
| `filter: blur()` 等复杂滤镜 | 部分支持 `drop-shadow` |
| `backdrop-filter` 大部分 | - |
| `cursor` | 无意义（移动端） |

## Flex 布局

Skyline 对 **Flexbox** 有完整支持：

```css
.container {
  display: flex;
  flex-direction: row;
  justify-content: space-between;
  align-items: center;
  flex-wrap: wrap;
  gap: 12px;
}

.item {
  flex: 1;
  flex-shrink: 0;
}
```

### 支持的 Flex 属性

| 容器属性 | 项目属性 |
|---------|---------|
| `flex-direction` | `flex` |
| `flex-wrap` | `flex-grow` |
| `justify-content` | `flex-shrink` |
| `align-items` | `flex-basis` |
| `align-content` | `align-self` |
| `gap` / `row-gap` / `column-gap` | `order` |

## Grid 布局

Skyline 3.0+ 支持 CSS Grid：

```css
.grid {
  display: grid;
  grid-template-columns: repeat(3, 1fr);
  grid-template-rows: auto;
  gap: 8px;
}
```

### Grid 属性支持

| 类别 | 支持的属性 |
|------|----------|
| 模板 | `grid-template-columns`, `grid-template-rows` |
| 间距 | `gap`, `column-gap`, `row-gap` |
| 对齐 | `justify-items`, `align-items`, `justify-content`, `align-content` |
| 项目 | `grid-column`, `grid-row`, `grid-area`（基础） |

## 文本样式

### 多行省略

```css
.text-ellipsis-multi {
  display: -webkit-box;
  -webkit-box-orient: vertical;
  -webkit-line-clamp: 2;
  overflow: hidden;
  text-overflow: ellipsis;
}
```

### 单行省略

```css
.text-ellipsis {
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}
```

## 视觉效果

### 渐变背景

```css
.gradient {
  background-image: linear-gradient(180deg, #ff6b6b 0%, #ee5a24 100%);
}

.radial-gradient {
  background-image: radial-gradient(circle, #ff6b6b, #ee5a24);
}
```

### 阴影

```css
.shadow {
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.15);
}

.text-shadow {
  text-shadow: 0 1px 2px rgba(0, 0, 0, 0.3);
}
```

### 遮罩

```css
.mask {
  /* 基础遮罩支持 */
  -webkit-mask-image: linear-gradient(to bottom, black 60%, transparent 100%);
}
```

## CSS 过渡与动画

Skyline 支持基础的 CSS transition 和 animation，但复杂动画推荐使用 worklet：

```css
/* transition */
.fade {
  opacity: 1;
  transition: opacity 0.3s ease;
}
.fade-hidden {
  opacity: 0;
}

/* animation */
@keyframes slideIn {
  from { transform: translateY(100%); }
  to { transform: translateY(0); }
}
.slide {
  animation: slideIn 0.3s ease-out;
}
```

### CSS 动画 vs Worklet 动画

| 场景 | 推荐方案 |
|------|---------|
| 简单过渡（hover、显示/隐藏） | CSS transition |
| 循环动画（旋转、呼吸） | CSS animation |
| 手势驱动动画（拖拽、滑动） | Worklet 动画 |
| 复杂时序动画（多阶段） | Worklet 动画 |
| 高性能要求（60fps） | Worklet 动画 |

## 选择器支持

### 完全支持

- 类型选择器 `view`, `text`, `image`
- 类选择器 `.class-name`
- ID 选择器 `#id-name`
- 属性选择器 `[attr]`, `[attr=value]`
- 组合选择器 `view.class`, `.a .b`, `.a > .b`
- 伪元素 `::before`, `::after`
- 伪类 `:first-child`, `:last-child`

### 部分支持 / 不支持

| 选择器 | 状态 |
|--------|------|
| `:nth-child(n)` | ⚠️ 部分支持 |
| `:nth-of-type()` | ❌ 不支持 |
| `:not()` | ⚠️ 简单场景支持 |
| `:hover` | ❌（移动端无意义） |
| `:focus` | ✅ 支持 |
| `:active` | ✅ 支持 |
