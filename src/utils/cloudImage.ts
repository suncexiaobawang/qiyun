// ==========================================
// 云存储图片加载工具
// ==========================================

import Taro from '@tarojs/taro'

// 图片缓存（避免重复请求）
const imageCache = new Map<string, WechatMiniprogram.Image>()

/**
 * 从云存储 fileID 加载图片为 Canvas Image
 * @param canvas Canvas 实例（createImage 需要）
 * @param fileID 云存储文件ID，如 cloud://xxx/scenes/background/bj-01.webp
 */
export function loadCloudImage(
  canvas: WechatMiniprogram.Canvas,
  fileID: string
): Promise<WechatMiniprogram.Image> {
  // 缓存命中
  if (imageCache.has(fileID)) {
    return Promise.resolve(imageCache.get(fileID)!)
  }

  return new Promise((resolve, reject) => {
    const img = canvas.createImage()

    // 如果是 cloud:// 协议，先获取临时 URL
    if (fileID.startsWith('cloud://')) {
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
            reject(new Error(`[cloudImage] 获取临时URL失败: ${fileID}`))
          }
        },
        fail: (err) => {
          console.error('[cloudImage] getTempFileURL 失败:', fileID, err)
          reject(err)
        }
      })
    } else {
      // 相对路径（如 scenes/background/bj-01.webp），转为 cloud:// 后获取
      // 或直接是 http/https 路径
      if (!fileID.startsWith('http')) {
        // 作为云存储相对路径处理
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
              reject(new Error(`[cloudImage] 获取临时URL失败: ${fileID}`))
            }
          },
          fail: (err) => {
            console.error('[cloudImage] getTempFileURL 失败:', fileID, err)
            reject(err)
          }
        })
      } else {
        // 直接是 http/https URL
        img.onload = () => {
          imageCache.set(fileID, img)
          resolve(img)
        }
        img.onerror = (err) => {
          console.error('[cloudImage] 图片加载失败:', fileID, err)
          reject(err)
        }
        img.src = fileID
      }
    }
  })
}

/**
 * 批量预加载云存储图片
 */
export async function preloadCloudImages(
  canvas: WechatMiniprogram.Canvas,
  fileIDs: string[]
): Promise<Map<string, WechatMiniprogram.Image>> {
  const results = new Map<string, WechatMiniprogram.Image>()

  const promises = fileIDs.map(async (fileID) => {
    try {
      const img = await loadCloudImage(canvas, fileID)
      results.set(fileID, img)
    } catch (err) {
      console.warn('[cloudImage] 预加载失败，跳过:', fileID)
    }
  })

  await Promise.all(promises)
  return results
}

/**
 * 构建云存储 fileID
 * @param path 相对于云存储根目录的路径，如 scenes/background/bj-01.webp
 */
export function buildCloudFileID(path: string): string {
  // 从云环境自动构建 fileID
  // 格式: cloud://{envId}-{prefix}/{path}
  // 注意：prefix 部分由微信云开发自动管理，这里用完整 cloud:// 格式
  return path // 返回相对路径，由 loadCloudImage 内部判断是否 cloud:// 协议
}

/**
 * 构建树图片路径
 * @param treeType 树种类型，如 fuyun
 * @param level 等级（0-13）
 */
export function getTreeImagePath(treeType: string, level: number): string {
  return `trees/${treeType}/${treeType}-level-${level}.webp`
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
