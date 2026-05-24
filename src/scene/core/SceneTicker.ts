// ==========================================
// 帧循环调度器
// ==========================================

type TickCallback = (dt: number) => void

export class SceneTicker {
  private callbacks: TickCallback[] = []
  private lastTime: number = 0
  private isRunning: boolean = false
  private rafId: number = 0
  private canvas: WechatMiniprogram.Canvas | null = null

  constructor() {}

  addCallback(cb: TickCallback) {
    this.callbacks.push(cb)
  }

  removeCallback(cb: TickCallback) {
    const idx = this.callbacks.indexOf(cb)
    if (idx !== -1) {
      this.callbacks.splice(idx, 1)
    }
  }

  start(canvas: WechatMiniprogram.Canvas) {
    if (this.isRunning) return
    this.isRunning = true
    this.canvas = canvas
    this.lastTime = Date.now()
    this.tick()
  }

  stop() {
    this.isRunning = false
    if (this.rafId && this.canvas) {
      this.canvas.cancelAnimationFrame(this.rafId)
    }
  }

  private tick = () => {
    if (!this.isRunning || !this.canvas) return

    const now = Date.now()
    const dt = Math.min((now - this.lastTime) / 1000, 0.1) // 限制最大 dt
    this.lastTime = now

    for (const cb of this.callbacks) {
      cb(dt)
    }

    this.rafId = this.canvas.requestAnimationFrame(this.tick)
  }
}
