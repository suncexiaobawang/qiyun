// ==========================================
// 场景渲染器 - 单 Canvas 渲染
// ==========================================

import { BaseNode } from '../nodes/BaseNode'

export class SceneRenderer {
  private canvas: WechatMiniprogram.Canvas | null = null
  private ctx: WechatMiniprogram.CanvasRenderingContext.CanvasRenderingContext2D | null = null
  private rootNodes: BaseNode[] = []
  private width: number = 0
  private height: number = 0

  constructor() {}

  init(canvas: WechatMiniprogram.Canvas, width: number, height: number) {
    this.canvas = canvas
    this.width = width
    this.height = height

    // 设置 canvas 尺寸
    canvas.width = width
    canvas.height = height

    this.ctx = canvas.getContext('2d')
  }

  addNode(node: BaseNode) {
    this.rootNodes.push(node)
  }

  removeNode(node: BaseNode) {
    const idx = this.rootNodes.indexOf(node)
    if (idx !== -1) {
      this.rootNodes.splice(idx, 1)
    }
  }

  clearNodes() {
    this.rootNodes = []
  }

  // 渲染一帧
  render() {
    if (!this.ctx || !this.canvas) return

    // 清空画布
    this.ctx.clearRect(0, 0, this.width, this.height)

    // 按层级渲染所有节点
    for (const node of this.rootNodes) {
      node.render(this.ctx)
    }
  }

  getWidth() {
    return this.width
  }

  getHeight() {
    return this.height
  }

  destroy() {
    for (const node of this.rootNodes) {
      node.destroy()
    }
    this.rootNodes = []
    this.canvas = null
    this.ctx = null
  }
}
