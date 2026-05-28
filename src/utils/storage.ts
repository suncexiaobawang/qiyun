// ==========================================
// 本地存储工具
// ==========================================

import Taro from '@tarojs/taro'

const STORAGE_KEYS = {
  USER_INFO: 'qiyun_user_info',
  OPENID: 'qiyun_openid',
  TREE_STATE: 'qiyun_tree_state',
  TODAY_WATER: 'qiyun_today_water',
  FORTUNE_VALUE: 'qiyun_fortune_value',
  LAST_LOGIN: 'qiyun_last_login'
}

export const storage = {
  set(key: string, value: any) {
    try {
      Taro.setStorageSync(key, JSON.stringify(value))
    } catch (e) {
      console.error('storage.set error:', e)
    }
  },

  get<T = any>(key: string): T | null {
    try {
      const val = Taro.getStorageSync(key)
      return val ? JSON.parse(val) : null
    } catch (e) {
      console.error('storage.get error:', e)
      return null
    }
  },

  remove(key: string) {
    try {
      Taro.removeStorageSync(key)
    } catch (e) {
      console.error('storage.remove error:', e)
    }
  },

  clear() {
    try {
      Taro.clearStorageSync()
    } catch (e) {
      console.error('storage.clear error:', e)
    }
  }
}

export { STORAGE_KEYS }
export default storage
