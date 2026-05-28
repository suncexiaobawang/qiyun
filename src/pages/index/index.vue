<template>
  <view class="login-page">
    <!-- 顶部装饰区 -->
    <view class="login-page__sky">
      <view class="login-page__clouds">
        <view class="cloud cloud--1" />
        <view class="cloud cloud--2" />
        <view class="cloud cloud--3" />
      </view>
    </view>

    <!-- Logo 区域 -->
    <view class="login-page__logo">
      <!-- 占位：后续替换为 logo 图片 -->
      <view class="logo-placeholder">
        <text class="logo-placeholder__icon">🌳</text>
        <text class="logo-placeholder__text">LOGO</text>
      </view>
    </view>

    <!-- 标题区 -->
    <view class="login-page__header">
      <text class="login-page__title">气运树</text>
      <text class="login-page__subtitle">种下一棵树，收获一份好运</text>
    </view>

    <!-- 功能介绍 -->
    <view class="login-page__features">
      <view class="feature-item">
        <text class="feature-item__icon">💧</text>
        <text class="feature-item__text">每天浇水，看树成长</text>
      </view>
      <view class="feature-item">
        <text class="feature-item__icon">🍀</text>
        <text class="feature-item__text">收获运势，记录小确幸</text>
      </view>
      <view class="feature-item">
        <text class="feature-item__icon">🌙</text>
        <text class="feature-item__text">昼夜更替，感受时光</text>
      </view>
    </view>

    <!-- 登录按钮 -->
    <view class="login-page__footer">
      <button
        class="login-page__btn"
        :loading="isLogging"
        :disabled="isLogging"
        @tap="handleLogin"
      >
        {{ btnText }}
      </button>
      <text class="login-page__tip">首次进入将为你随机种下一棵气运树</text>
    </view>
  </view>
</template>

<script setup lang="ts">
import { ref, computed, onMounted } from 'vue'
import Taro from '@tarojs/taro'
import { useUserStore } from '@/store/user'

const isLogging = ref(false)
const userStore = useUserStore()

const btnText = computed(() => {
  if (isLogging.value) return '正在种下你的气运树...'
  return '开启好运之旅'
})

const handleLogin = async () => {
  if (isLogging.value) return
  isLogging.value = true

  try {
    // 1. 登录
    await userStore.login()
    // 2. 标记新用户（用于首页显示引导）
    // loadCurrentTree 交给首页的 AssetLoader 统一加载，保持 Loading 体验一致
    Taro.setStorageSync('qiyun_login_fresh', 'true')
    // 3. 跳转首页（首页会展示带进度条的 Loading 遮罩）
    Taro.redirectTo({ url: '/pages/home/index' })
  } catch (err) {
    console.error('登录失败:', err)
    Taro.showToast({ title: '登录失败，请重试', icon: 'none' })
  } finally {
    isLogging.value = false
  }
}

onMounted(() => {
  // 已登录则直接跳首页
  if (userStore.isLoggedIn) {
    Taro.redirectTo({ url: '/pages/home/index' })
  }
})
</script>

<style lang="scss">
@import '@/styles/variables.scss';

.login-page {
  display: flex;
  flex-direction: column;
  align-items: center;
  min-height: 100vh;
  background: linear-gradient(180deg, $day-sky-top 0%, $day-sky-bottom 50%, $bg-page 100%);
  padding: 0 $spacing-lg;
  position: relative;
  overflow: hidden;

  // ---- 天空装饰 ----
  &__sky {
    position: absolute;
    top: 0;
    left: 0;
    right: 0;
    height: 40%;
    pointer-events: none;
  }

  &__clouds {
    width: 100%;
    height: 100%;
    position: relative;
  }

  .cloud {
    position: absolute;
    background: rgba(255, 255, 255, 0.6);
    border-radius: 100px;

    &--1 {
      width: 200px;
      height: 60px;
      top: 15%;
      left: 10%;
      animation: float 8s ease-in-out infinite;
    }

    &--2 {
      width: 150px;
      height: 45px;
      top: 25%;
      right: 5%;
      animation: float 10s ease-in-out infinite 2s;
    }

    &--3 {
      width: 120px;
      height: 36px;
      top: 10%;
      right: 30%;
      animation: float 12s ease-in-out infinite 4s;
    }
  }

  @keyframes float {
    0%, 100% { transform: translateX(0); }
    50% { transform: translateX(20px); }
  }

  // ---- Logo ----
  &__logo {
    margin-top: 180px;
    margin-bottom: $spacing-lg;
  }

  .logo-placeholder {
    width: 160px;
    height: 160px;
    border: 3px dashed $color-primary-light;
    border-radius: $radius-round;
    display: flex;
    flex-direction: column;
    align-items: center;
    justify-content: center;
    background: rgba(255, 255, 255, 0.7);

    &__icon {
      font-size: 80px;
    }

    &__text {
      font-size: $font-xs;
      color: $text-light;
      margin-top: 4px;
    }
  }

  // ---- 标题 ----
  &__header {
    text-align: center;
    margin-bottom: $spacing-lg;
  }

  &__title {
    display: block;
    font-size: 72px;
    font-weight: 700;
    color: $color-primary-dark;
    letter-spacing: 4px;
    text-shadow: 0 2px 8px rgba($color-primary, 0.2);
  }

  &__subtitle {
    display: block;
    font-size: $font-lg;
    color: $text-secondary;
    margin-top: $spacing-sm;
  }

  // ---- 功能介绍 ----
  &__features {
    display: flex;
    flex-direction: column;
    gap: $spacing-sm;
    margin-bottom: $spacing-xl;
  }

  .feature-item {
    display: flex;
    align-items: center;
    background: rgba(255, 255, 255, 0.8);
    border-radius: $radius-lg;
    padding: $spacing-sm $spacing-md;
    min-width: 400px;

    &__icon {
      font-size: 40px;
      margin-right: $spacing-sm;
    }

    &__text {
      font-size: $font-md;
      color: $text-primary;
    }
  }

  // ---- 底部 ----
  &__footer {
    width: 100%;
    padding: 0 $spacing-lg;
    margin-top: auto;
    padding-bottom: 120px;
  }

  &__btn {
    width: 100%;
    height: 96px;
    line-height: 96px;
    border-radius: 48px;
    background: linear-gradient(135deg, $color-primary, $color-primary-light);
    color: $text-white;
    font-size: $font-xl;
    font-weight: 600;
    letter-spacing: 2px;
    border: none;
    box-shadow: 0 8px 24px rgba($color-primary, 0.35);

    &::after {
      border: none;
    }

    &:active {
      transform: scale(0.97);
      opacity: 0.9;
    }
  }

  &__tip {
    display: block;
    text-align: center;
    font-size: $font-sm;
    color: $text-light;
    margin-top: $spacing-sm;
  }
}
</style>
