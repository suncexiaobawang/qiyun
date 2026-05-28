// ==========================================
// 运势/气运值状态管理
// ==========================================

import { defineStore } from 'pinia'
import { ref } from 'vue'
import Taro from '@tarojs/taro'
import { apiGetFortuneValue, apiUpdateFortuneValue } from '@/api/modules/fortune'
import type { FortuneValue } from '@/types/fortune'

export const useFortuneStore = defineStore('fortune', () => {
  const fortuneValue = ref(0)
  const lastDecayAt = ref('')

  // 加载气运值
  async function loadFortuneValue() {
    try {
      const data = await apiGetFortuneValue()
      if (data) {
        fortuneValue.value = data.value
        lastDecayAt.value = data.lastDecayAt
      }
    } catch {
      // 首次可能没有数据
      fortuneValue.value = 0
      Taro.showToast({ title: '加载气运值失败', icon: 'none', duration: 2000 })
    }
  }

  // 增加气运值
  async function addFortuneValue(delta: number) {
    try {
      const data = await apiUpdateFortuneValue(delta)
      fortuneValue.value = data.value
      lastDecayAt.value = data.lastDecayAt
    } catch (err) {
      console.error('增加气运值失败:', err)
    }
  }

  // 本地衰减（每 20 分钟 -1）
  function applyDecay() {
    if (fortuneValue.value > 0) {
      fortuneValue.value = Math.max(0, fortuneValue.value - 1)
    }
  }

  return {
    fortuneValue,
    lastDecayAt,
    loadFortuneValue,
    addFortuneValue,
    applyDecay
  }
})
