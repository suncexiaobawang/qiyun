# 3. 组件开发指南

Skyline 下的组件分为两类：通用基础组件（与 WebView 兼容）和 Skyline 专属增强组件。

## scroll-view 增强模式

### type="list" 模式

Skyline 下 `scroll-view` 支持 `type="list"` 模式，提供虚拟列表能力：

```html
<scroll-view 
  type="list" 
  scroll-y 
  style="height: 100vh"
  bindscrolltolower="onLoadMore"
>
  <view wx:for="{{list}}" wx:key="id" class="item">
    {{item.text}}
  </view>
</scroll-view>
```

### type="custom" 模式

完全自定义滚动行为：

```html
<scroll-view 
  type="custom" 
  scroll-y 
  style="height: 100vh"
  enhanced="{{true}}"
  bounces="{{false}}"
  show-scrollbar="{{false}}"
>
  <!-- 自定义内容 -->
</scroll-view>
```

### 增强属性

| 属性 | 类型 | 说明 |
|------|------|------|
| `type` | string | `list` / `custom` / 不设置 |
| `enhanced` | boolean | 启用增强特性 |
| `bounces` | boolean | 是否回弹 |
| `show-scrollbar` | boolean | 是否显示滚动条 |
| `paging-enabled` | boolean | 分页滚动 |
| `scroll-into-view` | string | 滚动到指定子元素 |
| `scroll-with-animation` | boolean | 动画滚动 |

### 嵌套滚动 (nested-scroll)

```html
<!-- 外层垂直滚动 -->
<scroll-view 
  type="custom" 
  scroll-y 
  style="height: 100vh"
>
  <!-- 头部 -->
  <view class="header">...</view>
  
  <!-- 内层水平滚动 -->
  <scroll-view 
    type="custom" 
    scroll-x 
    style="width: 100%; height: 200px; white-space: nowrap;"
  >
    <view wx:for="{{tabs}}" wx:key="id" style="display: inline-block;">
      {{item.name}}
    </view>
  </scroll-view>
  
  <!-- 内容列表 -->
  <view wx:for="{{list}}" wx:key="id">...</view>
</scroll-view>
```

## list-view 与 grid-view

Skyline 3.0+ 提供原生高性能列表和网格组件。

### list-view

```html
<list-view style="height: 100vh">
  <list-view-item wx:for="{{list}}" wx:key="id">
    {{item.text}}
  </list-view-item>
</list-view>
```

### grid-view

```html
<grid-view 
  style="height: 100vh"
  cross-axis-count="{{3}}"
  main-axis-gap="{{8}}"
  cross-axis-gap="{{8}}"
>
  <grid-view-item wx:for="{{list}}" wx:key="id">
    <image src="{{item.cover}}" />
    <text>{{item.title}}</text>
  </grid-view-item>
</grid-view>
```

## swiper 增强

Skyline 下 swiper 支持更多动画效果：

```html
<swiper
  indicator-dots="{{true}}"
  autoplay="{{true}}"
  interval="{{3000}}"
  duration="{{500}}"
  easing-function="easeInOutCubic"
>
  <swiper-item wx:for="{{banners}}" wx:key="id">
    <image src="{{item.image}}" mode="aspectFill" />
  </swiper-item>
</swiper>
```

### Skyline 新增属性

| 属性 | 说明 |
|------|------|
| `easing-function` | 切换缓动函数：`default` / `linear` / `easeInCubic` 等 |
| `snap-to-edge` | 是否贴合边缘 |
| `display-multiple-items` | 同时显示多个 item |
| `previous-margin` | 前一个 item 的露出边距 |
| `next-margin` | 后一个 item 的露出边距 |

## draggable-sheet（可拖拽面板）

类似 iOS 半屏弹窗效果：

```html
<draggable-sheet
  initial-child-size="{{0.5}}"
  min-child-size="{{0.25}}"
  max-child-size="{{0.85}}"
  snap="{{true}}"
  snap-sizes="{{[0.25, 0.5, 0.85]}}"
  bind:sizechange="onSizeChange"
>
  <view class="sheet-content">
    <view class="sheet-handle">拖拽条</view>
    <!-- 面板内容 -->
  </view>
</draggable-sheet>
```

### 属性说明

| 属性 | 类型 | 说明 |
|------|------|------|
| `initial-child-size` | number | 初始高度比例 (0-1) |
| `min-child-size` | number | 最小高度比例 |
| `max-child-size` | number | 最大高度比例 |
| `snap` | boolean | 是否吸附到 snap-sizes |
| `snap-sizes` | array | 吸附位置数组 |

## share-element（共享元素转场）

页面间共享元素过渡动画：

**页面 A**：
```html
<share-element key="hero-image" transform="{{true}}">
  <image src="{{image}}" class="hero" bindtap="goDetail" />
</share-element>
```

**页面 B**：
```html
<share-element key="hero-image" transform="{{true}}" bind:transitionend="onEnd">
  <image src="{{image}}" class="hero-large" />
</share-element>
```

### 注意事项

- 两个页面的 `key` 必须相同
- 需要设置 `transform="{{true}}"` 启用变换动画
- 可与自定义路由配合使用

## snapshot（快照组件）

将组件渲染为位图快照，用于优化复杂视图的动画性能：

```html
<snapshot id="snapshot">
  <!-- 被快照的内容：复杂的多层视图 -->
  <view class="complex-view">
    <view wx:for="{{items}}" wx:key="id">...</view>
  </view>
</snapshot>
```

```js
// JS 中获取快照
const query = this.createSelectorQuery()
query.select('#snapshot').node((res) => {
  const snapshot = res[0].node
  // 使用 snapshot 进行高性能动画
})
query.exec()
```

## sticky（吸顶）

```html
<scroll-view type="custom" scroll-y style="height: 100vh">
  <view class="header">头部内容</view>
  
  <sticky-section>
    <sticky-header>
      <view class="tab-bar">标签栏（吸顶）</view>
    </sticky-header>
    <view wx:for="{{list}}" wx:key="id">...</view>
  </sticky-section>
</scroll-view>
```

## input / textarea 增强

Skyline 下输入组件支持更多光标和键盘控制：

```html
<input
  value="{{text}}"
  type="text"
  placeholder="请输入"
  cursor-color="#07c160"
  cursor-spacing="{{12}}"
  confirm-type="done"
  adjust-position="{{false}}"
/>
```

## image 模式

| 模式 | 说明 |
|------|------|
| `scaleToFill` | 拉伸填充 |
| `aspectFit` | 等比缩放，完整显示 |
| `aspectFill` | 等比缩放，填满裁剪 |
| `widthFix` | 宽度不变，高度自适应 |
| `heightFix` | 高度不变，宽度自适应 |
| `top` / `bottom` / `center` / `left` / `right` | 裁剪对齐 |

## 表单组件兼容

大部分表单组件在 Skyline 下表现一致：

- `button` ✅
- `checkbox` / `checkbox-group` ✅
- `radio` / `radio-group` ✅
- `slider` ✅
- `switch` ✅
- `picker` ✅
- `picker-view` ✅
- `form` ✅

## Taro 中使用 Skyline 组件

在 Taro + Vue 3 中：

```vue
<template>
  <!-- scroll-view 增强模式 -->
  <ScrollView type="list" scrollY style="height: 100vh">
    <View v-for="item in list" :key="item.id">{{ item.text }}</View>
  </ScrollView>
  
  <!-- draggable-sheet -->
  <DraggableSheet
    :initial-child-size="0.5"
    :min-child-size="0.25"
    :max-child-size="0.85"
    :snap="true"
  >
    <View class="sheet-content">...</View>
  </DraggableSheet>
  
  <!-- share-element -->
  <ShareElement key="hero" :transform="true">
    <Image :src="image" class="hero" />
  </ShareElement>
</template>
```
