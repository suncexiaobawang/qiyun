<template>
  <view class="water-panel">
    <view class="round-info">
      <text class="round-info__text">
        今日第 {{ roundsToday + 1 }} 轮 · 第 {{ currentRoundWaterCount }}/{{ waterPerRound }} 次浇水
      </text>
      <view class="round-info__dots">
        <view
          v-for="i in waterPerRound"
          :key="i"
          class="round-dot"
          :class="{ 'round-dot--active': i <= currentRoundWaterCount }"
        />
      </view>
    </view>

    <button
      class="water-btn"
      :class="waterBtnClass"
      :disabled="!canWater"
      @tap="handleTap"
    >
      <text class="water-btn__icon">💧</text>
      <text class="water-btn__text">{{ waterBtnText }}</text>
    </button>

    <view class="water-hint" v-if="freeRoundUsed && !maxRoundsReached">
      <text class="water-hint__text">免费轮次已用完，继续浇水需观看广告（预留）</text>
    </view>
    <view class="water-hint" v-if="maxRoundsReached">
      <text class="water-hint__text water-hint__text--done">今日浇水已全部完成，明天再来吧～</text>
    </view>
  </view>
</template>

<script setup lang="ts">
import { computed } from 'vue'

const props = withDefaults(defineProps<{
  roundsToday?: number
  currentRoundWaterCount?: number
  waterPerRound?: number
  freeRoundUsed?: boolean
  maxRoundsReached?: boolean
  isWatering?: boolean
  treeStatus?: string
}>(), {
  roundsToday: 0,
  currentRoundWaterCount: 0,
  waterPerRound: 5,
  freeRoundUsed: false,
  maxRoundsReached: false,
  isWatering: false,
  treeStatus: 'normal'
})

const emit = defineEmits<{
  water: []
}>()

const canWater = computed(() => {
  if (props.isWatering) return false
  if (props.maxRoundsReached) return false
  return true
})

const waterBtnText = computed(() => {
  if (props.isWatering) return '浇水中...'
  if (props.maxRoundsReached) return '今日完成'
  if (props.treeStatus !== 'normal') return '浇水恢复'
  return '浇水'
})

const waterBtnClass = computed(() => ({
  'water-btn--disabled': !canWater.value,
  'water-btn--wither': props.treeStatus !== 'normal'
}))

const handleTap = () => {
  if (!canWater.value) return
  emit('water')
}
</script>

<style lang="scss">
@import '@/styles/variables.scss';

.water-panel {
  padding: $spacing-md;
  display: flex;
  flex-direction: column;
  align-items: center;
}

.round-info {
  text-align: center;
  margin-bottom: $spacing-sm;
  &__text {
    display: block;
    font-size: $font-sm;
    color: rgba(255, 255, 255, 0.9);
    margin-bottom: $spacing-xs;
    text-shadow: 0 1px 3px rgba(0, 0, 0, 0.3);
  }
  &__dots {
    display: flex;
    justify-content: center;
    gap: 12px;
  }
}

.round-dot {
  width: 24px;
  height: 24px;
  border-radius: $radius-round;
  background: rgba(255, 255, 255, 0.25);
  border: 2px solid rgba(255, 255, 255, 0.5);
  transition: all $transition-fast;
  &--active {
    background: $color-primary;
    border-color: $color-primary;
    box-shadow: 0 2px 8px rgba($color-primary, 0.4);
  }
}

.water-btn {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  width: 140px;
  height: 140px;
  margin: $spacing-xs auto;
  border-radius: $radius-round;
  background: linear-gradient(135deg, #74B9FF, #0984E3);
  border: none;
  box-shadow: 0 8px 24px rgba(9, 132, 227, 0.35);
  transition: all $transition-normal;
  &::after { border: none; }
  &:active { transform: scale(0.92); }
  &--disabled { opacity: 0.5; box-shadow: none; }
  &--wither {
    background: linear-gradient(135deg, #FFEAA7, #FDCB6E);
    box-shadow: 0 8px 24px rgba(253, 203, 110, 0.35);
  }
  &__icon { font-size: 48px; }
  &__text {
    font-size: $font-md;
    color: white;
    font-weight: 600;
    margin-top: 4px;
  }
}

.water-hint {
  margin-top: $spacing-xs;
  &__text {
    font-size: $font-xs;
    color: rgba(255, 255, 255, 0.8);
    text-shadow: 0 1px 2px rgba(0, 0, 0, 0.3);
    &--done { color: #74B9FF; }
  }
}
</style>
