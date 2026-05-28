# Task 11：单 Canvas 场景系统基础

## 任务内容

- 实现 `scene/core/` 基础模块：
  - `SceneManager.ts` — 场景管理器（初始化、销毁）
  - `SceneRenderer.ts` — 单 Canvas 渲染器
  - `SceneTicker.ts` — 帧循环调度（requestAnimationFrame）
- 实现基础节点：
  - `BaseNode.ts` — 节点基类（update/render/destroy）
  - `BackgroundNode.ts` — 背景节点（昼夜天空）
  - `TreeNode.ts` — 树节点（树的图片渲染、缩放动画）
  - `ParticleNode.ts` — 简单粒子（光点漂浮）
- 场景层级：背景 → 树 → 粒子/特效

## 渲染架构

```
Canvas
  ↓
Scene
  ↓
NodeTree
  ↓
Render
```

## 禁止结构（多 Canvas）

```
❌ 天空一个Canvas
❌ 天气一个Canvas
❌ 树一个Canvas
❌ 特效一个Canvas
```

原因：微信小程序多 Canvas 性能差，安卓掉帧，GPU 压力大

## 节点统一生命周期

```ts
update(dt: number)   // 每帧更新
render(ctx)          // 渲染
destroy()            // 销毁
```

## 涉及文件

- `/src/scene/core/SceneManager.ts`
- `/src/scene/core/SceneRenderer.ts`
- `/src/scene/core/SceneTicker.ts`
- `/src/scene/nodes/BaseNode.ts`
- `/src/scene/nodes/BackgroundNode.ts`
- `/src/scene/nodes/TreeNode.ts`
- `/src/scene/nodes/ParticleNode.ts`
