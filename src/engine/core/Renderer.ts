import { Scene } from './Scene'

export class Renderer {
  private canvas: any
  private ctx: CanvasRenderingContext2D
  private scene: Scene
  private running = false
  private lastTime = 0

  constructor(canvas: any, ctx: CanvasRenderingContext2D, scene: Scene) {
    this.canvas = canvas
    this.ctx = ctx
    this.scene = scene
  }

  start(): void {
    if (this.running) return
    this.running = true
    this.lastTime = Date.now()
    this.tick()
  }

  stop(): void {
    this.running = false
  }

  private tick(): void {
    if (!this.running) return

    const now = Date.now()
    const deltaTime = (now - this.lastTime) / 1000
    this.lastTime = now

    // update
    this.scene.update(deltaTime)

    // clear
    this.ctx.clearRect(0, 0, this.canvas.width, this.canvas.height)

    // render
    this.scene.render(this.ctx)

    // next frame
    this.canvas.requestAnimationFrame(() => this.tick())
  }
}
