// ==========================================
// 云存储图片加载工具
// ==========================================

import Taro from '@tarojs/taro'
import { ENV_CONFIG } from '@/config/env'

// 图片缓存（避免重复请求）
const imageCache = new Map<string, WechatMiniprogram.Image>()

/**
 * 把相对路径 / 任意输入 转换为完整 cloud:// fileID
 * - cloud://...     原样返回
 * - http(s)://...   原样返回（外网图）
 * - 其他            视为相对路径，拼接 CLOUD_STORAGE_PREFIX
 */
export function toCloudFileID(input: string): string {
  if (!input) return input
  if (input.startsWith('cloud://')) return input
  if (input.startsWith('http://') || input.startsWith('https://')) return input
  // 去掉前导 /
  const path = input.replace(/^\/+/, '')
  return `cloud://${ENV_CONFIG.CLOUD_STORAGE_PREFIX}/${path}`
}

/**
 * 从云存储 fileID 加载图片为 Canvas Image
 * @param canvas Canvas 实例（createImage 需要）
 * @param input 完整 fileID 或相对路径（如 scenes/background/bj-01.webp）
 */
export function loadCloudImage(
  canvas: WechatMiniprogram.Canvas,
  input: string
): Promise<WechatMiniprogram.Image> {
  const fileID = toCloudFileID(input)

  // 缓存命中
  if (imageCache.has(fileID)) {
    return Promise.resolve(imageCache.get(fileID)!)
  }

  return new Promise((resolve, reject) => {
    const img = canvas.createImage()

    // http/https 直接加载
    if (fileID.startsWith('http://') || fileID.startsWith('https://')) {
      img.onload = () => {
        imageCache.set(fileID, img)
        resolve(img)
      }
      img.onerror = (err) => {
        console.error('[cloudImage] 图片加载失败:', fileID, err)
        reject(err)
      }
      img.src = fileID
      return
    }

    // cloud:// 协议先获取临时 URL
    Taro.cloud.getTempFileURL({
      fileList: [fileID],
      success: (res) => {
        const file = res.fileList?.[0]
        if (file?.tempFileURL) {
          img.onload = () => {
            imageCache.set(fileID, img)
            resolve(img)
          }
          img.onerror = (err) => {
            console.error('[cloudImage] 图片加载失败:', fileID, err)
            reject(err)
          }
          img.src = file.tempFileURL
        } else {
          console.error('[cloudImage] 获取临时URL失败:', fileID, file)
          reject(new Error(`[cloudImage] 获取临时URL失败: ${fileID}`))
        }
      },
      fail: (err) => {
        console.error('[cloudImage] getTempFileURL 失败:', fileID, err)
        reject(err)
      }
    })
  })
}

/**
 * 批量预加载云存储图片
 */
export async function preloadCloudImages(
  canvas: WechatMiniprogram.Canvas,
  inputs: string[]
): Promise<Map<string, WechatMiniprogram.Image>> {
  const results = new Map<string, WechatMiniprogram.Image>()

  const promises = inputs.map(async (input) => {
    try {
      const img = await loadCloudImage(canvas, input)
      results.set(toCloudFileID(input), img)
    } catch (err) {
      console.warn('[cloudImage] 预加载失败，跳过:', input)
    }
  })

  await Promise.all(promises)
  return results
}

/**
 * 构建云存储 fileID（保留旧函数名兼容）
 * @param path 相对于云存储根目录的路径，如 scenes/background/bj-01.webp
 */
export function buildCloudFileID(path: string): string {
  return toCloudFileID(path)
}

/**
 * 构建树图片路径
 * @param treeType 树种类型，如 fuyun
 * @param level 等级（0-13）
 */
// 暂时所有树种共用fuyun图片，待各树种美术资源就绪后按实际treeType加载
export function getTreeImagePath(_treeType: string, level: number): string {
  return `trees/fuyun/fuyun-level-${level}.webp`
}

/**
 * 构建背景图路径
 * @param layer 场景层名称
 * @param period 时段
 */
export function getSceneImagePath(
  layer: 'sky' | 'background' | 'midground' | 'foreground',
  period: 'day' | 'dusk' | 'night'
): string {
  return `scenes/${layer}/${period}.webp`
}

/**
 * 清除图片缓存
 */
export function clearImageCache() {
  imageCache.clear()
}
