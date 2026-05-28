// ==========================================
// 用户相关接口
// ==========================================

import { callCloud } from '../request'
import type { UserInfo } from '@/types/user'

/**
 * 用户登录
 */
export async function apiLogin(): Promise<UserInfo> {
  return callCloud<UserInfo>('login')
}

/**
 * 获取用户信息
 */
export async function apiGetUserInfo(): Promise<UserInfo> {
  return callCloud<UserInfo>('login', { action: 'getUserInfo' })
}
