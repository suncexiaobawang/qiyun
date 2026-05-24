// ==========================================
// 背景节点 - 昼夜天空 + 云存储背景图
// ==========================================

import { BaseNode } from './BaseNode'

// 天空颜色配置（用作 fallback 或叠加色调）
const SKY_COLORS = {
  day: {
    top: '#87CEEB',
    bottom: '#E0F0E8'
  },
  dusk: {
    top: '#E8956B',
    bottom: '#F5D6BA'
  },
  night: {
    top: '#1A1A3E',
    bottom: '#2D2D5E'
  }
}

export class BackgroundNode extends BaseNode {
  private currentPeriod: 'day' | 'dusk' | 'night' = 'day'
  private targetTopColor = SKY_COLORS.day.top
  private targetBottomColor = SKY_COLORS.day.bottom
  private currentTopColor = SKY_COLORS.day.top
  private currentBottomColor = SKY_COLORS.day.bottom

  // 星星（夜晚显示）
  private stars: { x: number; y: number; size: number; twinkle: number }[] = []

  // 云存储背景图
  private bgImage: WechatMiniprogram.Image | null = null

  constructor(canvasWidth: number, canvasHeight: number) {
    super(0, 0)
    this.width = canvasWidth
    this.height = canvasHeight

    // 生成星星
    for (let i = 0; i < 30; i++) {
      this.stars.push({
        x: Math.random() * canvasWidth,
        y: Math.random() * canvasHeight * 0.5,
        size: Math.random() * 2 + 1,
        twinkle: Math.random() * Math.PI * 2
      })
    }
  }

  // 设置背景图（从外部加载后传入）
  setBackgroundImage(img: WechatMiniprogram.Image | null) {
    this.bgImage = img
  }

  setPeriod(period: 'day' | 'dusk' | 'night') {
    if (period === this.currentPeriod) return
    this.currentPeriod = period
    this.targetTopColor = SKY_COLORS[period].top
    this.targetBottomColor = SKY_COLORS[period].bottom
  }

  update(dt: number) {
    // 颜色渐变过渡
    this.currentTopColor = this.lerpColor(this.currentTopColor, this.targetTopColor, dt * 0.5)
    this.currentBottomColor = this.lerpColor(this.currentBottomColor, this.targetBottomColor, dt * 0.5)

    // 更新星星闪烁
    for (const star of this.stars) {
      star.twinkle += dt * 2
    }

    super.update(dt)
  }

  protected draw(ctx: WechatMiniprogram.CanvasRenderingContext.CanvasRenderingContext2D) {
    // 1. 先画渐变天空（作为底色 / 图片未加载时的 fallback）
    const gradient = ctx.createLinearGradient(0, 0, 0, this.height)
    gradient.addColorStop(0, this.currentTopColor)
    gradient.addColorStop(1, this.currentBottomColor)
    ctx.fillStyle = gradient
    ctx.fillRect(0, 0, this.width, this.height)

    // 2. 如果有云存储背景图，绘制在天空之上
    if (this.bgImage) {
      ctx.save()
      ctx.globalAlpha = 1
      // 计算图片绘制区域（保持宽高比，居中覆盖）
      const imgW = this.bgImage.width
      const imgH = this.bgImage.height
      const scale = Math.max(this.width / imgW, this.height / imgH)
      const drawW = imgW * scale
      const drawH = imgH * scale
      const offsetX = (this.width - drawW) / 2
      const offsetY = (this.height - drawH) / 2

      ctx.drawImage(this.bgImage, offsetX, offsetY, drawW, drawH)
      ctx.restore()
    }

    // 3. 夜晚叠加暗色遮罩 + 星星
    if (this.currentPeriod === 'night') {
      // 暗色遮罩
      ctx.save()
      ctx.globalAlpha = 0.4
      ctx.fillStyle = '#000022'
      ctx.fillRect(0, 0, this.width, this.height)
      ctx.restore()

      // 星星
      for (const star of this.stars) {
        const alpha = (Math.sin(star.twinkle) + 1) / 2 * 0.8 + 0.2
        ctx.globalAlpha = alpha
        ctx.fillStyle = '#FFFFFF'
        ctx.beginPath()
        ctx.arc(star.x, star.y, star.size, 0, Math.PI * 2)
        ctx.fill()
      }
      ctx.globalAlpha = 1
    }

    // 4. 黄昏叠加暖色遮罩
    if (this.currentPeriod === 'dusk') {
      ctx.save()
      ctx.globalAlpha = 0.15
      ctx.fillStyle = '#FF8800'
      ctx.fillRect(0, 0, this.width, this.height)
      ctx.restore()
    }
  }

  // 简单的颜色插值
  private lerpColor(from: string, to: string, t: number): string {
    t = Math.min(1, Math.max(0, t))
    const fromRgb = this.hexToRgb(from)
    const toRgb = this.hexToRgb(to)

    const r = Math.round(fromRgb.r + (toRgb.r - fromRgb.r) * t)
    const g = Math.round(fromRgb.g + (toRgb.g - fromRgb.g) * t)
    const b = Math.round(fromRgb.b + (toRgb.b - fromRgb.b) * t)

    return `rgb(${r},${g},${b})`
  }

  private hexToRgb(hex: string): { r: number; g: number; b: number } {
    const result = /^#?([a-f\d]{2})([a-f\d]{2})([a-f\d]{2})$/i.exec(hex)
    return result
      ? {
          r: parseInt(result[1], 16),
          g: parseInt(result[2], 16),
          b: parseInt(result[3], 16)
        }
      : { r: 0, g: 0, b: 0 }
  }
}
