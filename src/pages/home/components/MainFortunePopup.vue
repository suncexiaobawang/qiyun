<template>
  <view class="main-fortune-popup" v-if="visible" @tap="emit('close')">
    <view class="main-fortune-popup__mask" />
    <view class="main-fortune-popup__card" @tap.stop>
      <view class="main-fortune-popup__header">
        <text class="main-fortune-popup__tag">✨ 今日主运 ✨</text>
      </view>
      <text class="main-fortune-popup__title">{{ fortune?.title }}</text>
      <text class="main-fortune-popup__desc">{{ fortune?.description }}</text>
      <button class="main-fortune-popup__btn" @tap="emit('close')">收下好运</button>
    </view>
  </view>
</template>

<script setup lang="ts">
withDefaults(defineProps<{
  visible?: boolean
  fortune?: { title: string; description: string } | null
}>(), {
  visible: false,
  fortune: null
})

const emit = defineEmits<{
  close: []
}>()
</script>

<style lang="scss">
@import '@/styles/variables.scss';

.main-fortune-popup {
  position: fixed;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  z-index: 1001;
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
    background: linear-gradient(135deg, #FFF8E7, #FFF3D6);
    border-radius: $radius-lg;
    padding: $spacing-lg;
    text-align: center;
    width: 80%;
    animation: popIn 0.3s ease;
    box-shadow: 0 8px 32px rgba($color-secondary, 0.3);
  }

  &__header {
    margin-bottom: $spacing-sm;
  }

  &__tag {
    font-size: $font-lg;
    color: $color-secondary;
    font-weight: 700;
  }

  &__title {
    display: block;
    font-size: $font-xxl;
    font-weight: 700;
    color: $text-primary;
    margin-bottom: $spacing-sm;
  }

  &__desc {
    display: block;
    font-size: $font-md;
    color: $text-secondary;
    line-height: 1.8;
    margin-bottom: $spacing-md;
  }

  &__btn {
    width: 50%;
    height: 80px;
    line-height: 80px;
    border-radius: 40px;
    background: linear-gradient(135deg, $color-secondary, #D4A84B);
    color: white;
    font-size: $font-md;
    font-weight: 600;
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
