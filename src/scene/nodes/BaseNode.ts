// ==========================================
// 节点基类 - 所有场景节点的父类
// ==========================================

export abstract class BaseNode {
  x: number = 0
  y: number = 0
  width: number = 0
  height: number = 0
  visible: boolean = true
  alpha: number = 1
  scaleX: number = 1
  scaleY: number = 1

  protected children: BaseNode[] = []
  protected parent: BaseNode | null = null

  constructor(x = 0, y = 0) {
    this.x = x
    this.y = y
  }

  addChild(node: BaseNode) {
    node.parent = this
    this.children.push(node)
  }

  removeChild(node: BaseNode) {
    const idx = this.children.indexOf(node)
    if (idx !== -1) {
      this.children[idx].parent = null
      this.children.splice(idx, 1)
    }
  }

  // 每帧更新（子类重写）
  update(dt: number) {
    for (const child of this.children) {
      if (child.visible) {
        child.update(dt)
      }
    }
  }

  // 渲染（子类重写）
  render(ctx: WechatMiniprogram.CanvasRenderingContext.CanvasRenderingContext2D) {
    if (!this.visible) return

    ctx.save()
    ctx.globalAlpha = this.alpha
    ctx.translate(this.x, this.y)
    ctx.scale(this.scaleX, this.scaleY)

    this.draw(ctx)

    for (const child of this.children) {
      child.render(ctx)
    }

    ctx.restore()
  }

  // 子类实现具体绘制
  protected abstract draw(ctx: WechatMiniprogram.CanvasRenderingContext.CanvasRenderingContext2D): void

  // 销毁
  destroy() {
    for (const child of this.children) {
      child.destroy()
    }
    this.children = []
    if (this.parent) {
      this.parent.removeChild(this)
    }
  }
}
