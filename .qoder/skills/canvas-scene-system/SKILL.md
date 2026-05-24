---
name: canvas-scene-system
description: 微信小程序 Canvas 2D 场景系统开发规范。在创建新场景节点、编写Canvas动画、实现粒子特效、处理云存储图片加载、扩展SceneManager能力等Canvas相关开发任务时使用。
---

# Canvas 场景系统开发

## 架构概览

```
scene/
├── core/
│   ├── SceneManager.ts     # 场景管理器（对外接口，生命周期）
│   ├── SceneRenderer.ts    # 渲染器（Canvas 上下文管理，逐层渲染）
│   └── SceneTicker.ts      # 帧调度器（requestAnimationFrame 循环）
└── nodes/
    ├── BaseNode.ts          # 节点基类（位置/缩放/透明/子节点树）
    ├── BackgroundNode.ts    # 背景节点（天空渐变 + 星星 + 云存储图片）
    ├── TreeNode.ts          # 树节点（图片/emoji + 弹性动画 + 发光）
    └── ParticleNode.ts      # 粒子节点（光点漂浮效果）
```

## 核心机制

### 帧循环

`SceneTicker` 驱动整个场景，每帧计算 `dt`（秒），传递给所有节点：

```ts
// SceneTicker 核心
private tick = () => {
  const dt = Math.min((now - lastTime) / 1000, 0.1) // 限制最大 dt 防跳帧
  for (const cb of this.callbacks) cb(dt)
  this.rafId = canvas.requestAnimationFrame(this.tick)
}
```

### 渲染流程

每帧执行顺序：
1. `clearRect` 清空画布
2. 按 `addNode` 顺序依次调用 `node.render(ctx)`（先加的先画 = 底层）
3. 每个节点：`save → translate → scale → draw → children.render → restore`

### 节点层级

```
BackgroundNode (z=0, 最底层)
  └── 天空渐变 / 星星 / 背景图
TreeNode (z=1, 中间层)
  └── 树图片 / emoji / 发光效果
ParticleNode (z=2, 最顶层)
  └── 漂浮光点
```

## 创建新节点

继承 `BaseNode`，实现 `draw()` 方法：

```ts
import { BaseNode } from './BaseNode'

export class MyNode extends BaseNode {
  // 节点状态
  private animTimer: number = 0

  constructor(x: number, y: number) {
    super(x, y)
    this.width = 200
    this.height = 200
  }

  // 每帧更新（动画、状态变化）
  update(dt: number) {
    this.animTimer += dt
    // 动画逻辑...
    super.update(dt) // 更新子节点
  }

  // 绘制（纯渲染，不做状态变更）
  protected draw(ctx: WechatMiniprogram.CanvasRenderingContext.CanvasRenderingContext2D) {
    // 使用 Canvas 2D API 绘制
    ctx.fillStyle = '#5B8C5A'
    ctx.beginPath()
    ctx.arc(this.width / 2, this.height / 2, 50, 0, Math.PI * 2)
    ctx.fill()
  }
}
```

### BaseNode 提供的属性

| 属性 | 类型 | 说明 |
|------|------|------|
| `x, y` | number | 位置坐标 |
| `width, height` | number | 尺寸 |
| `visible` | boolean | 是否可见 |
| `alpha` | number | 透明度 0~1 |
| `scaleX, scaleY` | number | 缩放比例 |
| `children` | BaseNode[] | 子节点列表 |

### BaseNode 提供的方法

| 方法 | 说明 |
|------|------|
| `addChild(node)` | 添加子节点 |
| `removeChild(node)` | 移除子节点 |
| `update(dt)` | 帧更新（自动递归子节点） |
| `render(ctx)` | 渲染（自动 save/restore/递归） |
| `destroy()` | 销毁（清理子节点和父引用） |

## 在 SceneManager 中集成新节点

```ts
// SceneManager.ts 中

import { MyNode } from '../nodes/MyNode'

export class SceneManager {
  private myNode: MyNode | null = null

  async init() {
    // ... 现有初始化 ...

    // 创建并添加新节点
    this.myNode = new MyNode(canvasWidth / 2, canvasHeight * 0.7)
    this.renderer.addNode(this.myNode) // 添加顺序决定层级

    // 在帧循环中更新
    this.ticker.addCallback((dt) => {
      // ... 现有节点更新 ...
      this.myNode?.update(dt)
      this.renderer.render()
    })
  }

  // 对外暴露控制方法
  setMyNodeState(state: string) {
    this.myNode?.setState(state)
  }
}
```

## Canvas 2D 常用绘制

### 渐变

```ts
// 线性渐变（天空）
const gradient = ctx.createLinearGradient(0, 0, 0, height)
gradient.addColorStop(0, '#87CEEB')
gradient.addColorStop(1, '#E0F0E8')
ctx.fillStyle = gradient
ctx.fillRect(0, 0, width, height)

// 径向渐变（发光）
const glow = ctx.createRadialGradient(cx, cy, 10, cx, cy, radius)
glow.addColorStop(0, 'rgba(125, 184, 124, 0.6)')
glow.addColorStop(1, 'rgba(125, 184, 124, 0)')
ctx.fillStyle = glow
ctx.fillRect(x, y, w, h)
```

### 图片

```ts
// 绘制云存储图片
ctx.drawImage(image, x, y, width, height)

// 绘制裁剪区域
ctx.drawImage(image, sx, sy, sw, sh, dx, dy, dw, dh)
```

### 文字（emoji）

```ts
ctx.font = `${size}px sans-serif`
ctx.textAlign = 'center'
ctx.textBaseline = 'middle'
ctx.fillText('🌳', x, y)
```

### 粒子效果

```ts
ctx.save()
ctx.globalAlpha = particle.alpha
ctx.fillStyle = `rgba(255, 215, 0, ${particle.alpha})`
ctx.beginPath()
ctx.arc(particle.x, particle.y, particle.radius, 0, Math.PI * 2)
ctx.fill()
ctx.restore()
```

## 云存储图片加载

通过 `loadCloudImage` 工具函数加载，支持相对路径自动转临时 URL：

```ts
import { loadCloudImage } from '@/utils/cloudImage'

// 在 SceneManager 中
async loadImage(path: string) {
  if (!this.canvas) return
  try {
    const img = await loadCloudImage(this.canvas, path)
    // img 类型为 WechatMiniprogram.Image，可直接用于 drawImage
    this.someNode?.setImage(img)
  } catch (err) {
    console.warn('图片加载失败，使用 fallback:', err)
  }
}
```

**路径规则**：
- 云存储使用相对路径：`trees/fuyun/fuyun-level-0.webp`
- 图片编号从 0 开始，业务等级从 1 开始：`imageLevel = level - 1`
- 背景图路径定义在 `src/constants/tree.ts`

## 动画模式

### 弹性动画（浇水反馈）

```ts
// 阻尼正弦波
triggerBounce() {
  this.isBouncing = true
  this.bounceTimer = 0
}

update(dt: number) {
  if (this.isBouncing) {
    this.bounceTimer += dt
    const scale = 1 + Math.sin(this.bounceTimer * 12) * 0.1 * Math.exp(-this.bounceTimer * 3)
    this.scaleX = this.targetScale * scale
    this.scaleY = this.targetScale * scale
    if (this.bounceTimer > 1) {
      this.isBouncing = false
      this.scaleX = this.targetScale
    }
  }
}
```

### 平滑过渡

```ts
// lerp 插值
update(dt: number) {
  const diff = target - current
  if (Math.abs(diff) > 0.01) {
    current += diff * dt * speed  // speed 控制过渡速度
  }
}
```

### 粒子漂浮

```ts
update(dt: number) {
  for (const p of particles) {
    p.y -= p.speed * dt         // 上浮
    p.x += Math.sin(p.timer) * 0.5  // 左右摆动
    p.timer += dt
    p.alpha = Math.sin(p.timer * 0.5) * 0.5 + 0.3  // 呼吸闪烁

    // 超出边界重置
    if (p.y < 0) { p.y = height; p.x = Math.random() * width }
  }
}
```

## 性能规范

| 规则 | 说明 |
|------|------|
| 帧率目标 | ≥ 50fps，低端设备 ≥ 30fps |
| dt 上限 | `Math.min(dt, 0.1)` 防止切后台回来跳帧 |
| 对象池 | 粒子使用预分配数组，不在循环中 `new` 对象 |
| alpha 控制 | 粒子/发光效果控制 alpha 值，避免全透明过度绘制 |
| Canvas 尺寸 | 宽度 = `windowWidth * dpr`，高度按需（场景占屏幕比例） |
| 图片缓存 | `loadCloudImage` 内置缓存，不重复请求 |
| 销毁清理 | `onUnmounted` 中调用 `sceneManager.destroy()` 停止帧循环 |

## 昼夜系统

通过 `SceneManager.setPeriod()` 切换，影响背景和树：

```ts
setPeriod(period: 'day' | 'dusk' | 'night') {
  this.backgroundNode?.setPeriod(period)
  this.treeNode?.setNightMode(period === 'night')

  // 夜晚用冷色粒子，白天用暖色
  this.particleNode?.setColor(
    period === 'night' ? 'rgba(200, 200, 255, ' : 'rgba(255, 215, 0, '
  )
}
```

时段由 `useDayNight` hook 根据当前时间自动判定。
