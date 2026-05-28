// ==========================================
// 场景管理器 - 统一管理场景生命周期
// ==========================================

import Taro from '@tarojs/taro'
import { SceneRenderer } from './SceneRenderer'
import { SceneTicker } from './SceneTicker'
import { BackgroundNode } from '../nodes/BackgroundNode'
import { TreeNode } from '../nodes/TreeNode'
import { ParticleNode } from '../nodes/ParticleNode'
import { loadCloudImage } from '@/utils/cloudImage'
import { BACKGROUND_IMAGE_PATH } from '@/constants/tree'

export class SceneManager {
  private renderer: SceneRenderer
  private ticker: SceneTicker
  private backgroundNode: BackgroundNode | null = null
  private treeNode: TreeNode | null = null
  private particleNode: ParticleNode | null = null
  private canvasId: string
  private isInitialized: boolean = false
  private canvas: WechatMiniprogram.Canvas | null = null

  constructor(canvasId: string = 'scene-canvas') {
    this.canvasId = canvasId
    this.renderer = new SceneRenderer()
    this.ticker = new SceneTicker()
  }

  // 初始化场景
  async init() {
    if (this.isInitialized) return

    const query = Taro.createSelectorQuery()
    const canvasNode = await new Promise<WechatMiniprogram.Canvas>((resolve) => {
      query.select(`#${this.canvasId}`)
        .fields({ node: true, size: true })
        .exec((res) => {
          if (res[0] && res[0].node) {
            resolve(res[0].node)
          }
        })
    })

    if (!canvasNode) {
      console.error('SceneManager: Canvas 节点未找到')
      return
    }

    this.canvas = canvasNode

    // 获取设备信息计算画布尺寸（全屏）
    const systemInfo = Taro.getSystemInfoSync()
    const dpr = systemInfo.pixelRatio || 2
    const canvasWidth = systemInfo.windowWidth * dpr
    const canvasHeight = systemInfo.windowHeight * dpr

    this.renderer.init(canvasNode, canvasWidth, canvasHeight)

    // 创建节点
    this.backgroundNode = new BackgroundNode(canvasWidth, canvasHeight)

    // 树尺寸自适应：宽度为屏幕的 35%，高度为宽度的 1.4 倍
    // 使用底部绝对定位：树底部距离画布底部固定距离，不随屏幕高度比例变化
    const treeWidth = canvasWidth * 0.35
    const treeHeight = treeWidth * 1.4
    const treeX = (canvasWidth - treeWidth) / 2
    const TREE_BOTTOM_OFFSET = 260 // 逻辑像素：树底部到画布底部的固定距离（比之前 35% 位置下移约 100px）
    const treeY = canvasHeight - TREE_BOTTOM_OFFSET * dpr - treeHeight

    this.treeNode = new TreeNode(treeX, treeY, '🌱')
    this.treeNode.width = treeWidth
    this.treeNode.height = treeHeight
    this.treeNode.setScale(1)
    // 初始隐藏，等 loadTreeImage 成功后再显示，避免 🌱 占位符闪烁
    this.treeNode.visible = false

    this.particleNode = new ParticleNode(canvasWidth, canvasHeight, 15)

    // 添加到渲染器（顺序即层级）
    this.renderer.addNode(this.backgroundNode)
    this.renderer.addNode(this.treeNode)
    this.renderer.addNode(this.particleNode)

    // 启动帧循环
    this.ticker.addCallback((dt) => {
      // 更新所有节点
      this.backgroundNode?.update(dt)
      this.treeNode?.update(dt)
      this.particleNode?.update(dt)

      // 渲染
      this.renderer.render()
    })

    this.ticker.start(canvasNode)
    this.isInitialized = true

    // 异步加载背景图（不阻塞初始化）
    this.loadBackgroundImage()
  }

  // 异步加载云存储背景图
  private async loadBackgroundImage() {
    if (!this.canvas) return
    try {
      const img = await loadCloudImage(this.canvas, BACKGROUND_IMAGE_PATH)
      this.backgroundNode?.setBackgroundImage(img)
      console.log('[SceneManager] 背景图加载成功')
    } catch (err) {
      console.warn('[SceneManager] 背景图加载失败，使用渐变 fallback:', err)
    }
  }

  // 加载树图片（从外部调用，传入树种和等级）
  // 暂时所有树种共用fuyun图片，待各树种美术资源就绪后按实际treeType加载
  async loadTreeImage(_treeType: string, level: number) {
    if (!this.canvas) {
      console.warn('[SceneManager] Canvas 未初始化，无法加载树图片')
      return
    }

    // 构建路径：统一使用 fuyun 图片
    // 图片编号从 0 开始，等级从 1 开始，所以需要 level-1
    const imageLevel = Math.max(0, level - 1) // 确保不为负数
    const path = `trees/fuyun/fuyun-level-${imageLevel}.webp`

    try {
      const img = await loadCloudImage(this.canvas, path)
      this.treeNode?.setTreeImage(img)
      // 图片加载成功后显示树节点
      if (this.treeNode) this.treeNode.visible = true
      console.log(`[SceneManager] 树图片加载成功: ${path}`)
    } catch (err) {
      console.warn(`[SceneManager] 树图片加载失败，使用 emoji fallback: ${path}`, err)
    }
  }

  // 设置树的 emoji（fallback）
  setTreeEmoji(emoji: string) {
    this.treeNode?.setEmoji(emoji)
  }

  // 设置树缩放
  setTreeScale(scale: number) {
    this.treeNode?.setScale(scale)
  }

  // 触发树弹性动画
  bounceTree() {
    this.treeNode?.triggerBounce()
  }

  // 设置时段
  setPeriod(period: 'day' | 'dusk' | 'night') {
    this.backgroundNode?.setPeriod(period)
    this.treeNode?.setNightMode(period === 'night')

    // 夜晚用不同颜色粒子
    if (period === 'night') {
      this.particleNode?.setColor('rgba(200, 200, 255, ')
    } else {
      this.particleNode?.setColor('rgba(255, 215, 0, ')
    }
  }

  // 播放升级特效（金色光芒爆发 + 粒子飞散）
  playUpgradeEffect() {
    if (!this.treeNode || !this.particleNode) return

    // 获取树节点的中心位置
    const centerX = this.treeNode.getCenterX()
    const centerY = this.treeNode.getCenterY()

    // 触发树的升级动画（缩放 + 光晕）
    this.treeNode.playUpgradeAnimation()

    // 触发粒子爆发
    this.particleNode.burst(centerX, centerY, 25)
  }

  // 设置树的枯萎状态
  setTreeWithering(value: boolean) {
    this.treeNode?.setWithering(value)
  }

  // 播放树恢复动画（从枯萎恢复时调用）
  playTreeRecoverAnimation() {
    this.treeNode?.playRecoverAnimation()
  }

  // 销毁
  destroy() {
    this.ticker.stop()
    this.renderer.destroy()
    this.canvas = null
    this.isInitialized = false
  }
}
