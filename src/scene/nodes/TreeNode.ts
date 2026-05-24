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

  // 升级动画状态
  private _isUpgrading: boolean = false
  private _upgradeProgress: number = 0
  private _upgradeDuration: number = 1.2 // 光晕持续时间(s)
  private _upgradeScaleDuration: number = 1.0 // 缩放动画持续时间(s)

  // 枯萎状态
  private _isWithering: boolean = false
  private _isRecovering: boolean = false
  private _recoveringProgress: number = 0
  private _recoverDuration: number = 0.8 // 恢复动画持续时间(s)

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

  // 获取树中心坐标（世界坐标）
  getCenterX(): number {
    return this.x + this.width / 2
  }

  getCenterY(): number {
    return this.y + this.height / 2
  }

  // 触发弹性动画（浇水时）
  triggerBounce() {
    this.isBouncing = true
    this.bounceTimer = 0
  }

  // 触发升级动画
  playUpgradeAnimation() {
    this._isUpgrading = true
    this._upgradeProgress = 0
    // 升级动画覆盖普通弹跳
    this.isBouncing = false
  }

  // 设置枯萎状态
  setWithering(value: boolean) {
    this._isWithering = value
  }

  // 播放恢复动画（浇水使树从枯萎恢复时触发）
  playRecoverAnimation() {
    this._isRecovering = true
    this._recoveringProgress = 0
  }

  // easeOutElastic 缓动函数
  private easeOutElastic(t: number): number {
    if (t === 0 || t === 1) return t
    const p = 0.4
    return Math.pow(2, -10 * t) * Math.sin((t - p / 4) * (2 * Math.PI) / p) + 1
  }

  update(dt: number) {
    // 升级动画
    if (this._isUpgrading) {
      this._upgradeProgress += dt

      // 缩放动画：1.0 → 1.3 → 1.0，easeOutElastic
      const scaleT = Math.min(this._upgradeProgress / this._upgradeScaleDuration, 1)
      const elasticT = this.easeOutElastic(scaleT)
      // 从 1.0 到 1.3 再回到 1.0：用 sin 曲线乘以弹性
      const upgradeScale = 1 + 0.3 * Math.sin(scaleT * Math.PI) * (1 - (1 - elasticT) * 0.5)
      this.scaleX = this.targetScale * upgradeScale
      this.scaleY = this.targetScale * upgradeScale

      // 动画结束
      if (this._upgradeProgress >= this._upgradeDuration) {
        this._isUpgrading = false
        this._upgradeProgress = 0
        this.scaleX = this.targetScale
        this.scaleY = this.targetScale
      }
    } else {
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
    }

    // 发光过渡
    const glowDiff = this.glowTarget - this.glowAlpha
    if (Math.abs(glowDiff) > 0.01) {
      this.glowAlpha += glowDiff * dt * 2
    }

    // 恢复动画更新
    if (this._isRecovering) {
      this._recoveringProgress += dt
      const t = Math.min(this._recoveringProgress / this._recoverDuration, 1)
      // globalAlpha 从 0.5 → 1.0
      this.alpha = 0.5 + 0.5 * t
      if (t >= 1) {
        this._isRecovering = false
        this._isWithering = false
        this._recoveringProgress = 0
        this.alpha = 1
      }
    } else if (this._isWithering) {
      // 枯萎时保持半透明
      this.alpha = 0.5
    } else {
      this.alpha = 1
    }

    super.update(dt)
  }

  protected draw(ctx: WechatMiniprogram.CanvasRenderingContext.CanvasRenderingContext2D) {
    // 计算枯萎Y偏移（下垂感）
    let witherOffsetY = 0
    if (this._isWithering && !this._isRecovering) {
      witherOffsetY = 6
    } else if (this._isRecovering) {
      const t = Math.min(this._recoveringProgress / this._recoverDuration, 1)
      witherOffsetY = 6 * (1 - t) // 从 6px → 0 渐变
    }

    // 升级金色光晕效果
    if (this._isUpgrading && this._upgradeProgress < this._upgradeDuration) {
      const t = this._upgradeProgress / this._upgradeDuration
      // 半径从 0 扩展到树宽度的 1.5 倍
      const maxRadius = this.width * 1.5
      const radius = t * maxRadius
      // 透明度先升后降
      const glowAlpha = t < 0.3
        ? (t / 0.3) * 0.8
        : 0.8 * (1 - (t - 0.3) / 0.7)

      ctx.save()
      ctx.globalAlpha = Math.max(0, glowAlpha)
      const gradient = ctx.createRadialGradient(
        this.width / 2, this.height / 2, 0,
        this.width / 2, this.height / 2, radius
      )
      gradient.addColorStop(0, 'rgba(255, 215, 0, 0.8)')
      gradient.addColorStop(0.5, 'rgba(255, 215, 0, 0.4)')
      gradient.addColorStop(1, 'rgba(255, 215, 0, 0)')
      ctx.fillStyle = gradient
      ctx.beginPath()
      ctx.arc(this.width / 2, this.height / 2, radius, 0, Math.PI * 2)
      ctx.fill()
      ctx.restore()
    }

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
      // 绘制云存储树图片（带枯萎偏移）
      ctx.drawImage(this.treeImage, 0, witherOffsetY, this.width, this.height)
      // 枯萎灰色覆盖层
      if (this._isWithering && !this._isRecovering) {
        ctx.save()
        ctx.globalAlpha = 0.4
        ctx.fillStyle = 'rgb(128, 128, 128)'
        ctx.fillRect(0, witherOffsetY, this.width, this.height)
        ctx.restore()
      }
    } else {
      // 图片未加载，回退显示 emoji（带枯萎偏移）
      ctx.font = `${this.width * 0.8}px sans-serif`
      ctx.textAlign = 'center'
      ctx.textBaseline = 'middle'
      ctx.fillText(this.treeEmoji, this.width / 2, this.height / 2 + witherOffsetY)
      // 枯萎灰色覆盖层
      if (this._isWithering && !this._isRecovering) {
        ctx.save()
        ctx.globalAlpha = 0.4
        ctx.fillStyle = 'rgb(128, 128, 128)'
        const emojiSize = this.width * 0.8
        ctx.fillRect(
          this.width / 2 - emojiSize / 2,
          this.height / 2 - emojiSize / 2 + witherOffsetY,
          emojiSize,
          emojiSize
        )
        ctx.restore()
      }
    }
  }
}
