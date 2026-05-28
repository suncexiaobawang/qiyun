// ==========================================
// 树相关接口
// ==========================================

import { callCloud } from '../request'
import type { UserTree, WaterResult, TodayState } from '@/types/tree'

/**
 * 获取树的配置列表
 */
export async function apiGetTreeConfig() {
  return callCloud('getTreeConfig')
}

/**
 * 获得初始树
 */
export async function apiAcquireTree(): Promise<UserTree> {
  return callCloud<UserTree>('acquireTree')
}

/**
 * 获取当前树状态
 */
export async function apiGetCurrentTree(): Promise<UserTree> {
  return callCloud<UserTree>('getTreeGrowth')
}

/**
 * 浇水
 */
export async function apiWaterTree(): Promise<WaterResult> {
  return callCloud<WaterResult>('waterTree')
}

/**
 * 获取今日状态
 */
export async function apiGetTodayState(): Promise<TodayState> {
  return callCloud<TodayState>('waterTree', { action: 'getTodayState' })
}
