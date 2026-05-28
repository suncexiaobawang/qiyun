// ==========================================
// 昼夜系统 Hook
// ==========================================

import { ref, onMounted, onUnmounted } from 'vue'
import { getTimePeriod } from '@/utils/time'

export type TimePeriod = 'day' | 'dusk' | 'night'

export function useDayNight() {
  const period = ref<TimePeriod>(getTimePeriod())

  let timer: ReturnType<typeof setInterval> | null = null

  function updatePeriod() {
    period.value = getTimePeriod()
  }

  onMounted(() => {
    // 每分钟检查一次时段变化
    updatePeriod()
    timer = setInterval(updatePeriod, 60 * 1000)
  })

  onUnmounted(() => {
    if (timer) {
      clearInterval(timer)
      timer = null
    }
  })

  return {
    period
  }
}
