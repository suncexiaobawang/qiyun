// ==========================================
// 气运树状态管理
// ==========================================

import { defineStore } from 'pinia'
import { ref, computed } from 'vue'
import Taro from '@tarojs/taro'
import {
  apiAcquireTree,
  apiGetCurrentTree,
  apiWaterTree,
  apiGetTodayState
} from '@/api/modules/tree'
import type { UserTree, WaterResult, TodayState } from '@/types/tree'
import { WATER_PER_ROUND, FREE_ROUNDS_PER_DAY, MAX_AD_ROUNDS_PER_DAY } from '@/constants/tree'

export const useTreeStore = defineStore('tree', () => {
  const currentTree = ref<UserTree | null>(null)
  const isLoading = ref(false)
  const isNewUser = ref(false)

  // 今日状态
  const todayState = ref<TodayState>({
    waterCount: 0,
    fortuneValue: 0,
    dailyFortune: null,
    roundsToday: 0
  })

  const hasTree = computed(() => !!currentTree.value)
  const treeLevel = computed(() => currentTree.value?.level || 0)
  const treeType = computed(() => currentTree.value?.treeType || 'fuyun')
  const treeStatus = computed(() => currentTree.value?.status || 'normal')
  const treeName = computed(() => currentTree.value?.typeName || '气运树')

  // 今日轮次进度
  const roundsToday = computed(() => todayState.value.roundsToday || 0)
  const currentRoundWaterCount = computed(() => todayState.value.waterCount || 0)
  const freeRoundUsed = computed(() => roundsToday.value >= FREE_ROUNDS_PER_DAY)
  const maxRoundsReached = computed(() => roundsToday.value >= FREE_ROUNDS_PER_DAY + MAX_AD_ROUNDS_PER_DAY)
  const canWaterMore = computed(() => !maxRoundsReached.value)

  // 加载当前树
  async function loadCurrentTree() {
    isLoading.value = true
    try {
      const tree = await apiGetCurrentTree()
      currentTree.value = tree
      isNewUser.value = false
    } catch (err: any) {
      // 如果树不存在，尝试获得初始树
      if (err.message?.includes('not found') || err.message?.includes('还没有树') || err.errCode === -1) {
        await acquireInitialTree()
        isNewUser.value = true
      } else {
        Taro.showToast({ title: '加载树信息失败，请重试', icon: 'none', duration: 2000 })
        throw err
      }
    } finally {
      isLoading.value = false
    }
  }

  // 获得初始树
  async function acquireInitialTree() {
    isLoading.value = true
    try {
      const tree = await apiAcquireTree()
      currentTree.value = tree
      isNewUser.value = true
    } finally {
      isLoading.value = false
    }
  }

  // 加载今日状态
  async function loadTodayState() {
    try {
      const state = await apiGetTodayState()
      todayState.value = state
      return state
    } catch {
      // 失败时保持默认值，不设为 null
      Taro.showToast({ title: '加载今日状态失败', icon: 'none', duration: 2000 })
      return todayState.value
    }
  }

  // 浇水
  async function waterTree(): Promise<WaterResult> {
    try {
      const result = await apiWaterTree()

      if (result.success) {
        // 更新本地树状态
        if (currentTree.value) {
          currentTree.value.currentRoundCount = result.currentRoundCount
          if (result.treeLevelUp && result.newLevel) {
            currentTree.value.level = result.newLevel
          }
        }

        // 更新今日状态
        todayState.value.waterCount = result.currentRoundCount
        todayState.value.fortuneValue = result.fortuneValue
        if (result.roundComplete) {
          todayState.value.roundsToday += 1
          todayState.value.waterCount = 0 // 重置当前轮次
          if (result.dailyFortune) {
            todayState.value.dailyFortune = result.dailyFortune
          }
        }
      }

      return result
    } catch (err) {
      Taro.showToast({ title: '浇水失败，请检查网络', icon: 'none', duration: 2000 })
      throw err
    }
  }

  // 获取今日状态（兼容旧接口）
  async function getTodayState(): Promise<TodayState> {
    return loadTodayState()
  }

  return {
    currentTree,
    isLoading,
    isNewUser,
    todayState,
    hasTree,
    treeLevel,
    treeType,
    treeStatus,
    treeName,
    roundsToday,
    currentRoundWaterCount,
    freeRoundUsed,
    maxRoundsReached,
    canWaterMore,
    loadCurrentTree,
    acquireInitialTree,
    loadTodayState,
    waterTree,
    getTodayState
  }
})
