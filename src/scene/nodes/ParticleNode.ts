// ==========================================
// 粒子节点 - 光点漂浮效果
// ==========================================

import { BaseNode } from './BaseNode'

interface Particle {
  x: number
  y: number
  size: number
  speedX: number
  speedY: number
  alpha: number
  alphaSpeed: number
  life: number
  maxLife: number
}

export class ParticleNode extends BaseNode {
  private particles: Particle[] = []
  private maxParticles: number = 15
  private spawnTimer: number = 0
  private spawnInterval: number = 0.5
  private canvasWidth: number
  private canvasHeight: number
  private particleColor: string = 'rgba(255, 215, 0, ' // 金色光点

  constructor(canvasWidth: number, canvasHeight: number, maxParticles = 15) {
    super(0, 0)
    this.canvasWidth = canvasWidth
    this.canvasHeight = canvasHeight
    this.maxParticles = maxParticles
  }

  setColor(color: string) {
    this.particleColor = color
  }

  setMaxParticles(max: number) {
    this.maxParticles = max
  }

  update(dt: number) {
    this.spawnTimer += dt

    // 生成新粒子
    if (this.spawnTimer >= this.spawnInterval && this.particles.length < this.maxParticles) {
      this.spawnTimer = 0
      this.spawnParticle()
    }

    // 更新粒子
    for (let i = this.particles.length - 1; i >= 0; i--) {
      const p = this.particles[i]
      p.x += p.speedX * dt
      p.y += p.speedY * dt
      p.life += dt
      p.alpha = Math.sin((p.life / p.maxLife) * Math.PI) * 0.8

      // 移除死亡粒子
      if (p.life >= p.maxLife) {
        this.particles.splice(i, 1)
      }
    }

    super.update(dt)
  }

  protected draw(ctx: WechatMiniprogram.CanvasRenderingContext.CanvasRenderingContext2D) {
    for (const p of this.particles) {
      ctx.save()
      ctx.globalAlpha = p.alpha
      ctx.fillStyle = this.particleColor + p.alpha.toFixed(2) + ')'

      ctx.beginPath()
      ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2)
      ctx.fill()

      // 光晕
      ctx.globalAlpha = p.alpha * 0.3
      ctx.beginPath()
      ctx.arc(p.x, p.y, p.size * 3, 0, Math.PI * 2)
      ctx.fill()

      ctx.restore()
    }
  }

  private spawnParticle() {
    const maxLife = 3 + Math.random() * 4
    this.particles.push({
      x: Math.random() * this.canvasWidth,
      y: this.canvasHeight * 0.3 + Math.random() * this.canvasHeight * 0.5,
      size: 2 + Math.random() * 3,
      speedX: (Math.random() - 0.5) * 20,
      speedY: -10 - Math.random() * 15,
      alpha: 0,
      alphaSpeed: 1,
      life: 0,
      maxLife
    })
  }
}
