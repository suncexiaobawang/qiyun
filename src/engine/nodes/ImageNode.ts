import { Node } from '../core/Node'

export class ImageNode extends Node {
  image: HTMLImageElement | null = null
  width = 0
  height = 0
  anchorX = 0
  anchorY = 0

  protected draw(ctx: CanvasRenderingContext2D): void {
    if (!this.image) return
    const dx = -this.width * this.anchorX
    const dy = -this.height * this.anchorY
    ctx.drawImage(this.image, dx, dy, this.width, this.height)
  }
}
