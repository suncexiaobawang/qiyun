# 7. 滚动控制 API

Skyline 提供了丰富的滚动控制 API，用于精确控制 scroll-view 的滚动行为。

## ScrollViewContext

### 获取上下文

```html
<scroll-view 
  id="my-scroll"
  type="custom" 
  scroll-y 
  style="height: 100vh"
>
  <!-- 内容 -->
</scroll-view>
```

```js
Page({
  onReady() {
    // 通过 SelectorQuery 获取 ScrollViewContext
    const query = this.createSelectorQuery()
    query.select('#my-scroll').node((res) => {
      this.scrollCtx = res[0].node
    })
    query.exec()
  }
})
```

### ScrollViewContext 方法

#### scrollTo - 滚动到指定位置

```js
// 滚动到指定位置
this.scrollCtx.scrollTo({
  top: 500,          // 垂直滚动距离
  left: 0,           // 水平滚动距离
  duration: 300,     // 动画时长 (ms)
  easing: 'ease-out' // 缓动函数
})
```

#### scrollIntoView - 滚动到指定元素

```js
// 滚动到 id 为 target-item 的元素
this.scrollCtx.scrollIntoView('#target-item', {
  block: 'start',    // start / center / end / nearest
  inline: 'nearest', // start / center / end / nearest
  duration: 300
})
```

#### scrollToIndex - 滚动到指定索引（list 模式）

```js
// 仅在 type="list" 模式下可用
this.scrollCtx.scrollToIndex(50, {
  animated: true,
  align: 'start'     // start / center / end
})
```

#### getScrollOffset - 获取当前滚动位置

```js
this.scrollCtx.getScrollOffset((res) => {
  console.log(res.scrollTop)   // 垂直滚动距离
  console.log(res.scrollLeft)  // 水平滚动距离
})
```

#### getBoundingClientRect - 获取滚动区域信息

```js
this.scrollCtx.getBoundingClientRect((res) => {
  console.log(res.width)
  console.log(res.height)
  console.log(res.top)
  console.log(res.left)
})
```

#### scrollToLower / scrollToUpper 事件节流

```html
<scroll-view 
  type="custom" 
  scroll-y
  lower-threshold="{{100}}"
  bindscrolltolower="onScrollToLower"
  upper-threshold="{{50}}"
  bindscrolltoupper="onScrollToUpper"
>
```

## DraggableSheetContext

### 获取上下文

```html
<draggable-sheet
  id="my-sheet"
  initial-child-size="{{0.5}}"
  min-child-size="{{0.25}}"
  max-child-size="{{0.85}}"
>
  <view class="sheet-content">...</view>
</draggable-sheet>
```

```js
Page({
  onReady() {
    const query = this.createSelectorQuery()
    query.select('#my-sheet').node((res) => {
      this.sheetCtx = res[0].node
    })
    query.exec()
  }
})
```

### DraggableSheetContext 方法

#### expand - 展开

```js
// 展开到 full
this.sheetCtx.expand()

// 展开到指定比例
this.sheetCtx.expand(0.85, {
  duration: 300,
  easing: 'ease-out'
})
```

#### collapse - 收起

```js
// 收起
this.sheetCtx.collapse()

// 收起并关闭
this.sheetCtx.collapse({
  close: true,
  duration: 250
})
```

#### getState - 获取当前状态

```js
this.sheetCtx.getState((res) => {
  console.log(res.currentSize)  // 当前高度比例
  console.log(res.isExpanded)   // 是否展开
  console.log(res.isCollapsed)  // 是否收起
})
```

### DraggableSheet 事件

```html
<draggable-sheet
  bind:sizechange="onSizeChange"
  bind:expand="onExpand"
  bind:collapse="onCollapse"
  bind:dragstart="onDragStart"
  bind:dragend="onDragEnd"
>
```

```js
Page({
  onSizeChange(e) {
    // e.detail.size: 当前高度比例 (0-1)
    // e.detail.source: 'drag' / 'method'（来源）
    console.log('尺寸变化:', e.detail.size)
  },
  
  onExpand() {
    console.log('面板已展开')
  },
  
  onCollapse() {
    console.log('面板已收起')
  },
  
  onDragStart(e) {
    console.log('拖拽开始', e.detail)
  },
  
  onDragEnd(e) {
    console.log('拖拽结束', e.detail)
  }
})
```

## Worklet 滚动

在 Worklet 线程中使用滚动上下文，实现高性能滚动联动动画。

### 获取 Worklet Scroll Context

```html
<scroll-view 
  id="worklet-scroll"
  type="custom" 
  scroll-y
  worklet:onscroll="{{scrollHandler}}"
  style="height: 100vh"
>
  <!-- 内容 -->
</scroll-view>
```

```js
// worklet 文件中
const offset = wx.worklet.shared(0)

// 定义 worklet 滚动处理函数
const scrollHandler = wx.worklet(function(e) {
  'worklet'
  // 在渲染线程中响应滚动
  const scrollTop = e.detail.scrollTop
  
  // 直接更新 shared value，无需桥接 JS 线程
  offset.value = scrollTop
})

// 在页面中绑定
Page({
  data: {
    scrollHandler: scrollHandler
  }
})
```

### Worklet 滚动场景

#### 场景 1：视差滚动头部

```js
const headerTranslateY = wx.worklet.shared(0)
const headerOpacity = wx.worklet.shared(1)

const parallaxScroll = wx.worklet(function(e) {
  'worklet'
  const scrollTop = e.detail.scrollTop
  const headerHeight = 200
  
  // 头部跟随滚动上移
  headerTranslateY.value = Math.min(scrollTop * 0.5, headerHeight)
  
  // 头部逐渐透明
  headerOpacity.value = 1 - Math.min(scrollTop / headerHeight, 1)
})
```

#### 场景 2：滚动时导航栏变色

```js
const navBgAlpha = wx.worklet.shared(0)

const navScroll = wx.worklet(function(e) {
  'worklet'
  const scrollTop = e.detail.scrollTop
  const threshold = 100
  
  navBgAlpha.value = Math.min(scrollTop / threshold, 1)
})
```

#### 场景 3：列表滚动时 FAB 按钮显隐

```js
const fabTranslateY = wx.worklet.shared(0)

const fabScroll = wx.worklet(function(e) {
  'worklet'
  const scrollTop = e.detail.scrollTop
  const lastScrollTop = e.detail.lastScrollTop || 0
  const delta = scrollTop - lastScrollTop
  
  if (delta > 5) {
    // 向下滚动，隐藏 FAB
    fabTranslateY.value = wx.worklet.timing(100, { duration: 200 })
  } else if (delta < -5) {
    // 向上滚动，显示 FAB
    fabTranslateY.value = wx.worklet.timing(0, { duration: 200 })
  }
  
  // 保存上次位置
  // 注意：需自行维护 lastScrollTop
})
```

## 常见滚动模式

### 模式 1：点击回顶

```html
<scroll-view id="main-scroll" type="custom" scroll-y>
  <!-- 长列表内容 -->
</scroll-view>

<view class="back-to-top" bindtap="scrollToTop">↑</view>
```

```js
scrollToTop() {
  this.scrollCtx.scrollTo({
    top: 0,
    duration: 300
  })
}
```

### 模式 2：锚点跳转

```js
// 跳转到指定区块
function scrollToSection(sectionId) {
  this.scrollCtx.scrollIntoView('#' + sectionId, {
    block: 'start',
    duration: 300
  })
}
```

### 模式 3：横向滚动 Tab + 纵向列表联动

```html
<!-- 顶部横向 Tab -->
<scroll-view id="tab-scroll" type="custom" scroll-x style="width: 100%; height: 44px; white-space: nowrap;">
  <view wx:for="{{tabs}}" wx:key="id" 
    class="tab {{currentIndex === index ? 'active' : ''}}"
    bindtap="switchTab"
    data-index="{{index}}"
  >{{item.name}}</view>
</scroll-view>

<!-- 下方纵向列表 -->
<scroll-view id="content-scroll" type="list" scroll-y style="height: calc(100vh - 44px)">
  ...
</scroll-view>
```

### 模式 4：分页加载

```html
<scroll-view 
  type="custom" 
  scroll-y 
  style="height: 100vh"
  lower-threshold="{{200}}"
  bindscrolltolower="loadMore"
>
  <view wx:for="{{list}}" wx:key="id">{{item.text}}</view>
  <view wx:if="{{loading}}" class="loading">加载中...</view>
  <view wx:if="{{noMore}}" class="no-more">没有更多了</view>
</scroll-view>
```

```js
Page({
  data: {
    list: [],
    page: 1,
    loading: false,
    noMore: false
  },
  
  async loadMore() {
    if (this.data.loading || this.data.noMore) return
    
    this.setData({ loading: true })
    
    const newItems = await fetchData(this.data.page)
    
    this.setData({
      list: [...this.data.list, ...newItems],
      page: this.data.page + 1,
      loading: false,
      noMore: newItems.length < 20
    })
  }
})
```

## Taro 中使用

```ts
import { useReady, useDidShow } from '@tarojs/taro'

// 获取 ScrollViewContext
const [scrollCtx, setScrollCtx] = useState(null)

useReady(() => {
  const query = Taro.createSelectorQuery()
  query.select('#my-scroll').node((res) => {
    setScrollCtx(res[0].node)
  })
  query.exec()
})

// 使用
scrollCtx?.scrollTo({ top: 0, duration: 300 })
```
