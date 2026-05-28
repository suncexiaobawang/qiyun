// ==========================================
// 用户状态管理
// ==========================================

import { defineStore } from 'pinia'
import { ref, computed } from 'vue'
import Taro from '@tarojs/taro'
import { apiLogin } from '@/api/modules/user'
import { storage, STORAGE_KEYS } from '@/utils/storage'
import type { UserInfo } from '@/types/user'

export const useUserStore = defineStore('user', () => {
  const userInfo = ref<UserInfo | null>(null)
  const openid = ref<string>('')
  const isLoggedIn = computed(() => !!openid.value)

  // 初始化：从本地缓存恢复
  function init() {
    const cached = storage.get<string>(STORAGE_KEYS.OPENID)
    if (cached) openid.value = cached

    const cachedUser = storage.get<UserInfo>(STORAGE_KEYS.USER_INFO)
    if (cachedUser) userInfo.value = cachedUser
  }

  // 登录
  async function login() {
    try {
      const user = await apiLogin()
      userInfo.value = user
      openid.value = user.openid

      storage.set(STORAGE_KEYS.OPENID, user.openid)
      storage.set(STORAGE_KEYS.USER_INFO, user)
      storage.set(STORAGE_KEYS.LAST_LOGIN, new Date().toISOString())

      return user
    } catch (err: any) {
      console.error('自动登录失败:', err)
      throw err
    }
  }

  // 登出
  function logout() {
    userInfo.value = null
    openid.value = ''
    storage.remove(STORAGE_KEYS.OPENID)
    storage.remove(STORAGE_KEYS.USER_INFO)
  }

  // 初始化
  init()

  return {
    userInfo,
    openid,
    isLoggedIn,
    login,
    logout,
    init
  }
})
