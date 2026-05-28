// ==========================================
// 树相关常量
// ==========================================

import type { TreeType } from '@/types/tree'

// 树种列表
export const TREE_TYPES: { type: TreeType; name: string; fortune: string; emoji: string }[] = [
  { type: 'fuyun', name: '福运树', fortune: '福运', emoji: '🌺' },
  { type: 'blessing', name: '福气树', fortune: '福运', emoji: '🌺' },
  { type: 'wealth', name: '财运树', fortune: '财运', emoji: '🌻' },
  { type: 'love', name: '桃花树', fortune: '桃花运', emoji: '🌸' },
  { type: 'smooth', name: '顺利树', fortune: '顺运', emoji: '🍀' },
  { type: 'career', name: '事业树', fortune: '事业运', emoji: '🌲' }
]

// ==========================================
// 云存储图片路径配置
// ==========================================

// 树图片路径模板：trees/{treeType}/{treeType}-level-{level}.webp
export const TREE_IMAGE_BASE_PATH = 'trees'

// 背景图路径（当前只有一张通用背景）
export const BACKGROUND_IMAGE_PATH = 'scenes/background/bj-01.webp'

// 场景层路径模板
export const SCENE_LAYERS = ['sky', 'background', 'midground', 'foreground'] as const
export type SceneLayer = typeof SCENE_LAYERS[number]

// 时段
export const TIME_PERIODS = ['day', 'dusk', 'night'] as const
export type TimePeriod = typeof TIME_PERIODS[number]

// 构建树图片云存储路径
// 暂时所有树种共用fuyun图片，待各树种美术资源就绪后按实际treeType加载
export function buildTreeImageFileID(_treeType: string, level: number): string {
  return `${TREE_IMAGE_BASE_PATH}/fuyun/fuyun-level-${level}.webp`
}

// 每轮浇水次数
export const WATER_PER_ROUND = 5

// 每日免费轮次
export const FREE_ROUNDS_PER_DAY = 1

// 每日广告最大追加轮次
export const MAX_AD_ROUNDS_PER_DAY = 3

// 枯萎触发天数（连续未浇水）
export const WITHER_DAYS_THRESHOLD = 3

// 恢复所需连续轮次
export const RECOVERY_ROUNDS_NEEDED = 3

// 树的等级上限（与图片资源对齐：level-0 ~ level-13 共14级）
export const MAX_TREE_LEVEL = 14

// 默认成长配置（每级需要的轮次）
export const DEFAULT_GROWTH_CONFIG = [
  { level: 1, needRounds: 0, treeScale: 0.5 },
  { level: 2, needRounds: 2, treeScale: 0.55 },
  { level: 3, needRounds: 4, treeScale: 0.6 },
  { level: 4, needRounds: 7, treeScale: 0.65 },
  { level: 5, needRounds: 10, treeScale: 0.7 },
  { level: 6, needRounds: 14, treeScale: 0.75 },
  { level: 7, needRounds: 18, treeScale: 0.8 },
  { level: 8, needRounds: 23, treeScale: 0.85 },
  { level: 9, needRounds: 28, treeScale: 0.9 },
  { level: 10, needRounds: 35, treeScale: 0.95 },
  { level: 11, needRounds: 43, treeScale: 1.0 },
  { level: 12, needRounds: 52, treeScale: 1.05 },
  { level: 13, needRounds: 62, treeScale: 1.1 },
  { level: 14, needRounds: 75, treeScale: 1.2 }
]

// 树 emoji 映射（按等级段，备用，主用图片）
export const TREE_EMOJI_BY_LEVEL: Record<string, string> = {
  '1-3': '🌱',
  '4-7': '🌿',
  '8-11': '🌳',
  '12-14': '🎄'
}
