// ==========================================
// 树相关类型定义
// ==========================================

// 树种类型
export type TreeType = 'fuyun' | 'blessing' | 'wealth' | 'love' | 'smooth' | 'career'

// 树状态
export type TreeStatus = 'normal' | 'withering' | 'withered'

// 树种配置
export interface TreeConfig {
  _id?: string
  type: TreeType
  name: string
  description: string
  fortune: string
  image: string
  growthConfig: GrowthStageConfig[]
}

// 成长阶段配置
export interface GrowthStageConfig {
  level: number
  needRounds: number    // 需要的有效轮次数
  treeScale: number     // 树的缩放比例
}

// 用户的气运树
export interface UserTree {
  _id?: string
  userId: string
  treeType: TreeType
  typeName: string
  level: number
  exp: number
  growthRounds: number    // 累计有效成长轮次
  currentRoundCount: number // 当前轮次已浇水次数
  status: TreeStatus
  witherDays: number      // 连续未浇水天数
  recoveryRounds: number  // 恢复轮次计数
  lastWateredAt: string
  createdAt: string
}

// 浇水结果
export interface WaterResult {
  success: boolean
  currentRoundCount: number
  fortuneText: string
  fortuneType: TreeType
  fortuneIcon: string
  fortuneValueGain: number
  roundComplete: boolean
  fortuneValue: number
  treeLevelUp: boolean
  newLevel?: number
  dailyFortune?: {
    title: string
    description: string
  }
}

// 今日状态
export interface TodayState {
  waterCount: number
  fortuneValue: number
  dailyFortune: {
    title: string
    description: string
  } | null
  roundsToday: number
}
