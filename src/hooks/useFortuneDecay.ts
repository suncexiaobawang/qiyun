// ==========================================
// 气运值衰减 Hook
// ==========================================

import { onMounted, onUnmounted } from 'vue'
import { useFortuneStore } from '@/store/fortune'
import { FORTUNE_DECAY_INTERVAL } from '@/constants/fortune'

export function useFortuneDecay() {
  const fortuneStore = useFortuneStore()
  let timer: ReturnType<typeof setInterval> | null = null

  onMounted(() => {
    // 加载气运值
    fortuneStore.loadFortuneValue()

    // 定时衰减
    timer = setInterval(() => {
      fortuneStore.applyDecay()
    }, FORTUNE_DECAY_INTERVAL)
  })

  onUnmounted(() => {
    if (timer) {
      clearInterval(timer)
      timer = null
    }
  })

  return {
    fortuneValue: fortuneStore.fortuneValue
  }
}
