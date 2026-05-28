<template>
  <view class="fortune-popup" v-if="visible" @tap="emit('close')">
    <view class="fortune-popup__mask" />
    <view class="fortune-popup__card" @tap.stop>
      <text class="fortune-popup__icon">{{ icon }}</text>
      <text class="fortune-popup__text">{{ text }}</text>
      <text class="fortune-popup__value">气运值 +{{ valueGain }}</text>
      <button class="fortune-popup__btn" @tap="emit('close')">继续</button>
    </view>
  </view>
</template>

<script setup lang="ts">
withDefaults(defineProps<{
  visible?: boolean
  icon?: string
  text?: string
  valueGain?: number
}>(), {
  visible: false,
  icon: '🍀',
  text: '',
  valueGain: 0
})

const emit = defineEmits<{
  close: []
}>()
</script>

<style lang="scss">
@import '@/styles/variables.scss';

.fortune-popup {
  position: fixed;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  z-index: 999;
  display: flex;
  align-items: center;
  justify-content: center;

  &__mask {
    position: absolute;
    top: 0;
    left: 0;
    right: 0;
    bottom: 0;
    background: rgba(0, 0, 0, 0.5);
  }

  &__card {
    position: relative;
    z-index: 1;
    background: white;
    border-radius: $radius-lg;
    padding: $spacing-lg;
    text-align: center;
    width: 70%;
    animation: popIn 0.3s ease;
  }

  &__icon {
    display: block;
    font-size: 80px;
    margin-bottom: $spacing-sm;
  }

  &__text {
    display: block;
    font-size: $font-xl;
    font-weight: 700;
    color: $color-primary-dark;
    margin-bottom: $spacing-xs;
  }

  &__value {
    display: block;
    font-size: $font-md;
    color: $color-secondary;
    margin-bottom: $spacing-md;
  }

  &__btn {
    width: 50%;
    height: 72px;
    line-height: 72px;
    border-radius: 36px;
    background: $color-primary;
    color: white;
    font-size: $font-md;
    border: none;

    &::after {
      border: none;
    }
  }
}

@keyframes popIn {
  from {
    opacity: 0;
    transform: scale(0.8);
  }
  to {
    opacity: 1;
    transform: scale(1);
  }
}
</style>
