// ==========================================
// 云开发请求封装
// ==========================================

import Taro from '@tarojs/taro'

/**
 * 调用云函数
 */
export async function callCloud<T = any>(
  name: string,
  data?: Record<string, any>
): Promise<T> {
  try {
    const res = await Taro.cloud.callFunction({
      name,
      data: data || {}
    })

    const result = res.result as any

    if (result && result.code !== undefined && result.code !== 0) {
      throw new Error(result.message || '请求失败')
    }

    return (result?.data !== undefined ? result.data : result) as T
  } catch (err: any) {
    console.error(`[callCloud] ${name} error:`, err)
    throw err
  }
}

export default callCloud
