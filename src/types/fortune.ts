// ==========================================
// 运势相关类型定义
// ==========================================

import type { TreeType } from './tree'

// 运势组合等级
export type FortuneCombination = 'normal' | 'small_luck' | 'double_joy' | 'big_luck' | 'extreme'

// 运势结果
export interface FortuneResult {
  type: TreeType
  text: string
  weight: number
}

// 每日主运
export interface DailyFortune {
  _id?: string
  userId: string
  date: string
  mainFortune: TreeType
  combination: FortuneCombination
  title: string
  description: string
  createdAt: string
}

// 气运值
export interface FortuneValue {
  _id?: string
  userId: string
  value: number
  lastDecayAt: string
  updatedAt: string
}
