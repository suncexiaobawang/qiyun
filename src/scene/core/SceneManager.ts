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

    // 获取设备信息计算画布尺寸
    const systemInfo = Taro.getSystemInfoSync()
    const dpr = systemInfo.pixelRatio || 2
    const canvasWidth = systemInfo.windowWidth * dpr
    const canvasHeight = (systemInfo.windowHeight * 0.5) * dpr // 场景占屏幕 50%

    this.renderer.init(canvasNode, canvasWidth, canvasHeight)

    // 创建节点
    this.backgroundNode = new BackgroundNode(canvasWidth, canvasHeight)
    this.treeNode = new TreeNode(
      canvasWidth / 2 - 100 * dpr,
      canvasHeight * 0.25,
      '🌱'
    )
    this.treeNode.setScale(dpr * 0.8)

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
  async loadTreeImage(treeType: string, level: number) {
    if (!this.canvas) {
      console.warn('[SceneManager] Canvas 未初始化，无法加载树图片')
      return
    }

    // 构建路径：trees/{treeType}/{treeType}-level-{level-1}.webp
    // 图片编号从 0 开始，等级从 1 开始，所以需要 level-1
    const imageLevel = Math.max(0, level - 1) // 确保不为负数
    const path = `trees/${treeType}/${treeType}-level-${imageLevel}.webp`

    try {
      const img = await loadCloudImage(this.canvas, path)
      this.treeNode?.setTreeImage(img)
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

  // 销毁
  destroy() {
    this.ticker.stop()
    this.renderer.destroy()
    this.canvas = null
    this.isInitialized = false
  }
}
