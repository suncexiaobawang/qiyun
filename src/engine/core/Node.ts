export class Node {
  x = 0
  y = 0
  scaleX = 1
  scaleY = 1
  rotation = 0
  alpha = 1
  visible = true

  parent: Node | null = null
  children: Node[] = []

  addChild(child: Node): void {
    if (child.parent) {
      child.parent.removeChild(child)
    }
    child.parent = this
    this.children.push(child)
  }

  removeChild(child: Node): void {
    const index = this.children.indexOf(child)
    if (index !== -1) {
      child.parent = null
      this.children.splice(index, 1)
    }
  }

  update(deltaTime: number): void {
    for (const child of this.children) {
      child.update(deltaTime)
    }
  }

  render(ctx: CanvasRenderingContext2D): void {
    if (!this.visible || this.alpha <= 0) return

    ctx.save()
    ctx.translate(this.x, this.y)
    ctx.rotate(this.rotation)
    ctx.scale(this.scaleX, this.scaleY)
    ctx.globalAlpha *= this.alpha

    this.draw(ctx)

    for (const child of this.children) {
      child.render(ctx)
    }

    ctx.restore()
  }

  protected draw(_ctx: CanvasRenderingContext2D): void {
    // 子类重写此方法进行自定义绘制
  }
}
