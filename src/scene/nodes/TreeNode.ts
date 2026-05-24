// ==========================================
// 树节点 - 气运树渲染（支持云存储图片）
// ==========================================

import { BaseNode } from './BaseNode'

export class TreeNode extends BaseNode {
  // 备用 emoji（图片未加载时显示）
  private treeEmoji: string = '🌱'
  private targetScale: number = 1
  private bounceTimer: number = 0
  private isBouncing: boolean = false

  // 发光效果（夜晚）
  private glowAlpha: number = 0
  private glowTarget: number = 0
  private isNight: boolean = false

  // 云存储树图片
  private treeImage: WechatMiniprogram.Image | null = null

  constructor(x: number, y: number, emoji: string = '🌱') {
    super(x, y)
    this.treeEmoji = emoji
    this.width = 200
    this.height = 280
  }

  setEmoji(emoji: string) {
    this.treeEmoji = emoji
  }

  // 设置云存储树图片
  setTreeImage(img: WechatMiniprogram.Image | null) {
    this.treeImage = img
  }

  setScale(scale: number) {
    this.targetScale = scale
  }

  setNightMode(isNight: boolean) {
    this.isNight = isNight
    this.glowTarget = isNight ? 0.6 : 0
  }

  // 触发弹性动画（浇水时）
  triggerBounce() {
    this.isBouncing = true
    this.bounceTimer = 0
  }

  update(dt: number) {
    // 缩放过渡
    const scaleDiff = this.targetScale - this.scaleX
    if (Math.abs(scaleDiff) > 0.001) {
      this.scaleX += scaleDiff * dt * 3
      this.scaleY += scaleDiff * dt * 3
    }

    // 弹性动画
    if (this.isBouncing) {
      this.bounceTimer += dt
      const bounceScale = 1 + Math.sin(this.bounceTimer * 12) * 0.1 * Math.exp(-this.bounceTimer * 3)
      this.scaleX = this.targetScale * bounceScale
      this.scaleY = this.targetScale * bounceScale

      if (this.bounceTimer > 1) {
        this.isBouncing = false
        this.scaleX = this.targetScale
        this.scaleY = this.targetScale
      }
    }

    // 发光过渡
    const glowDiff = this.glowTarget - this.glowAlpha
    if (Math.abs(glowDiff) > 0.01) {
      this.glowAlpha += glowDiff * dt * 2
    }

    super.update(dt)
  }

  protected draw(ctx: WechatMiniprogram.CanvasRenderingContext.CanvasRenderingContext2D) {
    // 夜晚发光效果
    if (this.glowAlpha > 0.01) {
      ctx.save()
      ctx.globalAlpha = this.glowAlpha
      const gradient = ctx.createRadialGradient(
        this.width / 2, this.height / 2, 10,
        this.width / 2, this.height / 2, this.width
      )
      gradient.addColorStop(0, 'rgba(125, 184, 124, 0.6)')
      gradient.addColorStop(1, 'rgba(125, 184, 124, 0)')
      ctx.fillStyle = gradient
      ctx.fillRect(-this.width / 2, -this.height / 2, this.width * 2, this.height * 2)
      ctx.restore()
    }

    if (this.treeImage) {
      // 绘制云存储树图片
      ctx.drawImage(this.treeImage, 0, 0, this.width, this.height)
    } else {
      // 图片未加载，回退显示 emoji
      ctx.font = `${this.width * 0.8}px sans-serif`
      ctx.textAlign = 'center'
      ctx.textBaseline = 'middle'
      ctx.fillText(this.treeEmoji, this.width / 2, this.height / 2)
    }
  }
}
