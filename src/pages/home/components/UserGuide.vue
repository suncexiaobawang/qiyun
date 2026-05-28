<template>
  <view class="guide-overlay" v-if="visible" @tap.stop>
    <view class="guide-overlay__mask" />
    <view class="guide-overlay__content">
      <!-- 步骤1：欢迎 -->
      <view v-if="guideStep === 1" class="guide-step">
        <text class="guide-step__emoji">🌱</text>
        <text class="guide-step__title">欢迎来到气运树</text>
        <view class="guide-step__desc">
          <text class="guide-step__desc-line">你获得了一棵{{ treeName }}！</text>
          <text class="guide-step__desc-line">每天给它浇水，它就会慢慢长大</text>
          <text class="guide-step__desc-line">每次浇水还会收获一份小运势哦～</text>
        </view>
        <button class="guide-step__btn" @tap="guideStep = 2">了解浇水</button>
      </view>

      <!-- 步骤2：浇水引导 -->
      <view v-if="guideStep === 2" class="guide-step">
        <text class="guide-step__emoji">💧</text>
        <text class="guide-step__title">每天浇 5 次 = 1 轮</text>
        <view class="guide-step__desc">
          <text class="guide-step__desc-line">完成 1 轮浇水后</text>
          <text class="guide-step__desc-line">会根据 5 次运势结果</text>
          <text class="guide-step__desc-line">生成今天的「主运」</text>
        </view>
        <button class="guide-step__btn" @tap="guideStep = 3">了解运势</button>
      </view>

      <!-- 步骤3：运势说明 -->
      <view v-if="guideStep === 3" class="guide-step">
        <text class="guide-step__emoji">🍀</text>
        <text class="guide-step__title">收获好运</text>
        <view class="guide-step__desc">
          <text class="guide-step__desc-line">五种运势：福运·财运·桃花·顺运·事业</text>
          <text class="guide-step__desc-line">浇水越多气运值越高</text>
          <text class="guide-step__desc-line">连续 3 天不浇水树会枯萎哦！</text>
        </view>
        <button class="guide-step__btn" @tap="finishGuide">开始浇水吧！</button>
      </view>

      <!-- 步骤指示器 -->
      <view class="guide-step__dots">
        <view
          v-for="s in 3"
          :key="s"
          class="guide-dot"
          :class="{ 'guide-dot--active': s === guideStep }"
        />
      </view>
    </view>
  </view>
</template>

<script setup lang="ts">
import { ref } from 'vue'
import Taro from '@tarojs/taro'

withDefaults(defineProps<{
  visible?: boolean
  treeName?: string
}>(), {
  visible: false,
  treeName: '气运树'
})

const emit = defineEmits<{
  close: []
}>()

const guideStep = ref(1)

const finishGuide = () => {
  Taro.removeStorageSync('qiyun_need_guide')
  emit('close')
}
</script>

<style lang="scss">
@import '@/styles/variables.scss';

.guide-overlay {
  position: fixed;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  z-index: 1000;
  display: flex;
  align-items: center;
  justify-content: center;

  &__mask {
    position: absolute;
    top: 0;
    left: 0;
    right: 0;
    bottom: 0;
    background: rgba(0, 0, 0, 0.6);
  }

  &__content {
    position: relative;
    z-index: 1;
    width: 80%;
  }
}

.guide-step {
  background: white;
  border-radius: $radius-lg;
  padding: $spacing-lg $spacing-md;
  text-align: center;

  &__emoji {
    display: block;
    font-size: 100px;
    margin-bottom: $spacing-sm;
  }

  &__title {
    display: block;
    font-size: $font-xl;
    font-weight: 700;
    color: $text-primary;
    margin-bottom: $spacing-sm;
  }

  &__desc {
    display: block;
    font-size: $font-md;
    color: $text-secondary;
    line-height: 2;
    margin-bottom: $spacing-md;
  }

  &__desc-line {
    display: block;
  }

  &__btn {
    width: 60%;
    height: 80px;
    line-height: 80px;
    border-radius: 40px;
    background: linear-gradient(135deg, $color-primary, $color-primary-light);
    color: white;
    font-size: $font-md;
    font-weight: 600;
    border: none;

    &::after {
      border: none;
    }
  }

  &__dots {
    display: flex;
    justify-content: center;
    gap: 8px;
    margin-top: $spacing-sm;
  }
}

.guide-dot {
  width: 12px;
  height: 12px;
  border-radius: $radius-round;
  background: rgba($color-primary, 0.2);
  transition: all $transition-fast;

  &--active {
    background: $color-primary;
    width: 24px;
    border-radius: 6px;
  }
}
</style>
