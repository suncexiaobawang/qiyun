// ==========================================
// 粒子节点 - 光点漂浮效果 + 升级爆发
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
  color?: string    // 自定义颜色（爆发粒子）
  gravity?: number  // 重力加速度
  isBurst?: boolean // 是否为爆发粒子
}

export class ParticleNode extends BaseNode {
  private particles: Particle[] = []
  private maxParticles: number = 15
  private spawnTimer: number = 0
  private spawnInterval: number = 0.5
  private canvasWidth: number
  private canvasHeight: number
  private particleColor: string = 'rgba(255, 215, 0, ' // 金色光点

  // 爆发粒子金色系颜色
  private static readonly BURST_COLORS = ['#FFD700', '#FFA500']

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

  // 升级粒子爆发：从中心点向四周爆发金色粒子
  burst(centerX: number, centerY: number, count: number = 25) {
    const particleCount = Math.max(20, Math.min(30, count))

    for (let i = 0; i < particleCount; i++) {
      // 随机方向
      const angle = Math.random() * Math.PI * 2
      // 随机速度 100-300 px/s
      const speed = 100 + Math.random() * 200
      // 随机大小 3-8 px
      const size = 3 + Math.random() * 5
      // 随机金色系颜色
      const color = ParticleNode.BURST_COLORS[Math.floor(Math.random() * ParticleNode.BURST_COLORS.length)]

      this.particles.push({
        x: centerX,
        y: centerY,
        size,
        speedX: Math.cos(angle) * speed,
        speedY: Math.sin(angle) * speed,
        alpha: 1,
        alphaSpeed: 1,
        life: 0,
        maxLife: 1.5,
        color,
        gravity: 150 + Math.random() * 100, // 轻微重力 150-250 px/s²
        isBurst: true
      })
    }
  }

  update(dt: number) {
    this.spawnTimer += dt

    // 生成新粒子（常规漂浮）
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

      if (p.isBurst) {
        // 爆发粒子：施加重力 + 线性淡出
        p.speedY += (p.gravity || 150) * dt
        p.alpha = Math.max(0, 1 - p.life / p.maxLife)
      } else {
        // 常规粒子：sin 曲线透明度
        p.alpha = Math.sin((p.life / p.maxLife) * Math.PI) * 0.8
      }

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

      if (p.isBurst && p.color) {
        // 爆发粒子使用自定义颜色
        ctx.fillStyle = p.color
      } else {
        ctx.fillStyle = this.particleColor + p.alpha.toFixed(2) + ')'
      }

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
