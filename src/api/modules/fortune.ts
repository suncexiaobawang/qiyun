// ==========================================
// 运势相关接口
// ==========================================

import { callCloud } from '../request'
import type { DailyFortune, FortuneValue } from '@/types/fortune'

/**
 * 生成每日主运
 */
export async function apiGenerateFortune(fortuneResults: string[]): Promise<DailyFortune> {
  return callCloud<DailyFortune>('generateDailyFortune', { fortuneResults })
}

/**
 * 获取今日主运
 */
export async function apiGetTodayFortune(): Promise<DailyFortune | null> {
  return callCloud<DailyFortune | null>('generateDailyFortune', { action: 'getToday' })
}

/**
 * 获取气运值
 */
export async function apiGetFortuneValue(): Promise<FortuneValue> {
  return callCloud<FortuneValue>('updateFortuneValue', { action: 'get' })
}

/**
 * 更新气运值
 */
export async function apiUpdateFortuneValue(delta: number): Promise<FortuneValue> {
  return callCloud<FortuneValue>('updateFortuneValue', { delta })
}
