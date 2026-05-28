<template>
  <view class="container">
    <canvas
      type="2d"
      id="engine-test-canvas"
      class="test-canvas"
    />
    <view class="info-panel">
      <text class="info-title">Engine Transform Test</text>
      <text class="info-line">tree.rotation: {{ treeRotation.toFixed(3) }}</text>
      <text class="info-line">leaf[0].rotation: {{ leaf0Rotation.toFixed(3) }}</text>
      <text class="info-line">tree.scale: {{ treeScale.toFixed(2) }}</text>
      <text class="info-line">flower.alpha: {{ flowerAlpha.toFixed(2) }}</text>
      <text class="info-status">{{ statusText }}</text>
    </view>
  </view>
</template>

<script setup lang="ts">
import Taro from '@tarojs/taro'
import { ref, onMounted, onUnmounted } from 'vue'
import { Scene } from '@/engine/core/Scene'
import { Renderer } from '@/engine/core/Renderer'
import { TreeNode } from '@/engine/nodes/TreeNode'

const treeRotation = ref(0)
const leaf0Rotation = ref(0)
const treeScale = ref(1.5)
const flowerAlpha = ref(0.5)
const statusText = ref('loading...')

let renderer: Renderer | null = null
let tree: TreeNode | null = null

function loadImage(canvas: any, src: string): Promise<any> {
  return new Promise((resolve, reject) => {
    const img = canvas.createImage()
    img.onload = () => resolve(img)
    img.onerror = (err: any) => reject(new Error(`Failed to load ${src}: ${JSON.stringify(err)}`))
    img.src = src
  })
}

async function initCanvas() {
  // 1. 获取 Canvas 节点
  const query = Taro.createSelectorQuery()
  const res = await new Promise<any>((resolve) => {
    query.select('#engine-test-canvas')
      .fields({ node: true, size: true })
      .exec(resolve)
  })

  if (!res[0]?.node) {
    statusText.value = 'ERROR: canvas node not found'
    console.error('[engine-test] canvas node not found', res)
    return
  }

  const canvas = res[0].node
  const canvasWidth = res[0].width
  const canvasHeight = res[0].height
  const ctx = canvas.getContext('2d') as CanvasRenderingContext2D

  // 2. 设置 DPR
  const dpr = Taro.getSystemInfoSync().pixelRatio
  canvas.width = canvasWidth * dpr
  canvas.height = canvasHeight * dpr
  ctx.scale(dpr, dpr)

  console.log(`[engine-test] canvas: ${canvasWidth}x${canvasHeight}, dpr: ${dpr}`)

  // 3. 加载图片
  statusText.value = 'loading images...'
  try {
    const [trunkImg, leafImg, flowerImg] = await Promise.all([
      loadImage(canvas, '/assets/trunk.png'),
      loadImage(canvas, '/assets/leaf.png'),
      loadImage(canvas, '/assets/flower.png')
    ])

    console.log(`[engine-test] images loaded: trunk=${trunkImg.width}x${trunkImg.height}, leaf=${leafImg.width}x${leafImg.height}, flower=${flowerImg.width}x${flowerImg.height}`)

    // 4. 创建场景
    const scene = new Scene()

    tree = new TreeNode()
    tree.x = canvasWidth / 2
    tree.y = canvasHeight * 0.85

    // 加载图片到各子节点
    tree.trunk.image = trunkImg
    tree.trunk.width = 80
    tree.trunk.height = 160

    tree.leaves[0].image = leafImg
    tree.leaves[0].width = 60
    tree.leaves[0].height = 80

    tree.leaves[1].image = leafImg
    tree.leaves[1].width = 60
    tree.leaves[1].height = 80

    tree.flower.image = flowerImg
    tree.flower.width = 40
    tree.flower.height = 40

    // 初始 transform 设置（用于验证继承链）
    tree.scaleX = 1.5
    tree.scaleY = 1.5
    tree.flower.alpha = 0.5

    scene.addChild(tree)

    // 5. 启动渲染器
    renderer = new Renderer(canvas, ctx, scene)
    renderer.start()

    // 6. 启动 transform 测试动画
    statusText.value = 'running'
    startTransformTests()
  } catch (err) {
    console.error('[engine-test] image load failed:', err)
    statusText.value = `ERROR: ${err instanceof Error ? err.message : String(err)}`
  }
}

function startTransformTests() {
  const interval = setInterval(() => {
    if (!tree) {
      clearInterval(interval)
      return
    }

    // 测试 1: 整树 rotation（子节点应跟随旋转）
    tree.rotation += 0.01

    // 测试 2: 单叶 rotation（仅该叶片旋转，其他不受影响）
    tree.leaves[0].rotation += 0.03

    // 测试 3: scale 继承（整树缩放变化）
    const s = 1.5 + Math.sin(Date.now() / 1000) * 0.3
    tree.scaleX = s
    tree.scaleY = s

    // 测试 4: alpha 继承（花的透明度脉动）
    tree.flower.alpha = 0.5 + Math.sin(Date.now() / 800) * 0.3

    // 更新显示数据
    treeRotation.value = tree.rotation
    leaf0Rotation.value = tree.leaves[0].rotation
    treeScale.value = tree.scaleX
    flowerAlpha.value = tree.flower.alpha
  }, 16)

  // 保存 interval id 以便清理
  ;(startTransformTests as any)._interval = interval
}

onMounted(() => {
  initCanvas()
})

onUnmounted(() => {
  renderer?.stop()
  const interval = (startTransformTests as any)._interval
  if (interval) clearInterval(interval)
  console.log('[engine-test] cleaned up')
})
</script>

<style>
.container {
  width: 100vw;
  height: 100vh;
  background: #1a1a2e;
  position: relative;
}

.test-canvas {
  width: 100%;
  height: 100%;
}

.info-panel {
  position: fixed;
  top: 20px;
  left: 20px;
  background: rgba(0, 0, 0, 0.6);
  padding: 16px 20px;
  border-radius: 8px;
  z-index: 10;
}

.info-title {
  display: block;
  color: #00ff88;
  font-size: 28px;
  font-weight: bold;
  margin-bottom: 12px;
}

.info-line {
  display: block;
  color: #ffffff;
  font-size: 24px;
  line-height: 1.8;
  font-family: monospace;
}

.info-status {
  display: block;
  color: #ffcc00;
  font-size: 22px;
  margin-top: 8px;
}
</style>
