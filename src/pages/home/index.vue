<template>
  <view class="home-page" :style="{ paddingTop: statusBarHeight + 'px' }">
    <!-- 顶部信息栏 -->
    <view class="home-page__header" v-if="userStore.isLoggedIn">
      <view class="home-page__tree-info">
        <text class="home-page__tree-name">{{ treeStore.treeName }}</text>
        <text class="home-page__tree-level">Lv.{{ treeStore.treeLevel }}</text>
      </view>
      <view class="home-page__fortune-value">
        <text class="home-page__fortune-label">气运值</text>
        <text class="home-page__fortune-num">{{ fortuneStore.fortuneValue }}</text>
      </view>
    </view>

    <!-- Canvas 场景区域 -->
    <view class="home-page__scene">
      <canvas
        type="2d"
        id="scene-canvas"
        class="scene-canvas"
        :style="{ width: canvasWidth + 'px', height: canvasHeight + 'px' }"
      />
      <!-- 场景上的树信息浮层 -->
      <view class="scene-overlay">
        <view class="scene-overlay__status" v-if="treeStore.treeStatus !== 'normal'">
          <text class="status-tag status-tag--wither">枯萎中</text>
        </view>
      </view>
    </view>

    <!-- 未登录提示 -->
    <view class="home-page__login-prompt" v-if="!userStore.isLoggedIn">
      <text class="login-prompt__emoji">🌱</text>
      <text class="login-prompt__text">登录后开始种下你的气运树</text>
      <button class="login-prompt__btn" @tap="goLogin">去登录</button>
    </view>

    <!-- 今日主运卡片 -->
    <view class="home-page__fortune" v-if="dailyFortune && userStore.isLoggedIn">
      <view class="fortune-card" @tap="showFortuneDetail">
        <view class="fortune-card__header">
          <text class="fortune-card__tag">今日主运</text>
        </view>
        <text class="fortune-card__title">{{ dailyFortune.title }}</text>
        <text class="fortune-card__desc">{{ dailyFortune.description }}</text>
      </view>
    </view>

    <!-- 浇水操作区 -->
    <view class="home-page__water-area" v-if="userStore.isLoggedIn">
      <!-- 轮次信息 -->
      <view class="round-info">
        <text class="round-info__text">
          今日第 {{ treeStore.roundsToday + 1 }} 轮 · 第 {{ treeStore.currentRoundWaterCount }}/{{ WATER_PER_ROUND }} 次浇水
        </text>
        <view class="round-info__dots">
          <view
            v-for="i in WATER_PER_ROUND"
            :key="i"
            class="round-dot"
            :class="{ 'round-dot--active': i <= treeStore.currentRoundWaterCount }"
          />
        </view>
      </view>

      <!-- 浇水按钮 -->
      <button
        class="water-btn"
        :class="waterBtnClass"
        :disabled="!canWater"
        @tap="handleWater"
      >
        <text class="water-btn__icon">💧</text>
        <text class="water-btn__text">{{ waterBtnText }}</text>
      </button>

      <!-- 轮次剩余提示 -->
      <view class="water-hint" v-if="treeStore.freeRoundUsed && treeStore.canWaterMore">
        <text class="water-hint__text">免费轮次已用完，继续浇水需观看广告（预留）</text>
      </view>
      <view class="water-hint" v-if="treeStore.maxRoundsReached">
        <text class="water-hint__text water-hint__text--done">今日浇水已全部完成，明天再来吧～</text>
      </view>
    </view>

    <!-- ===== 新用户引导蒙层 ===== -->
    <view class="guide-overlay" v-if="showGuide" @tap.stop>
      <view class="guide-overlay__mask" />
      <view class="guide-overlay__content">
        <!-- 步骤1：欢迎 -->
        <view v-if="guideStep === 1" class="guide-step">
          <text class="guide-step__emoji">🌱</text>
          <text class="guide-step__title">欢迎来到气运树</text>
          <view class="guide-step__desc">
            <text class="guide-step__desc-line">你获得了一棵{{ treeStore.treeName }}！</text>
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

    <!-- ===== 单次运势结果弹窗 ===== -->
    <view class="fortune-popup" v-if="showFortunePopup" @tap="showFortunePopup = false">
      <view class="fortune-popup__mask" />
      <view class="fortune-popup__card" @tap.stop>
        <text class="fortune-popup__icon">{{ fortuneIcon }}</text>
        <text class="fortune-popup__text">{{ lastFortuneText }}</text>
        <text class="fortune-popup__value">气运值 +{{ lastFortuneValueGain }}</text>
        <button class="fortune-popup__btn" @tap="showFortunePopup = false">继续</button>
      </view>
    </view>

    <!-- ===== 主运结果弹窗（一轮完成时） ===== -->
    <view class="main-fortune-popup" v-if="showMainFortunePopup" @tap="showMainFortunePopup = false">
      <view class="main-fortune-popup__mask" />
      <view class="main-fortune-popup__card" @tap.stop>
        <view class="main-fortune-popup__header">
          <text class="main-fortune-popup__tag">✨ 今日主运 ✨</text>
        </view>
        <text class="main-fortune-popup__title">{{ roundFortune?.title }}</text>
        <text class="main-fortune-popup__desc">{{ roundFortune?.description }}</text>
        <button class="main-fortune-popup__btn" @tap="showMainFortunePopup = false">收下好运</button>
      </view>
    </view>

    <!-- ===== 加载遮罩 ===== -->
    <view class="loading-overlay" v-if="isPageLoading" :class="{ 'loading-overlay--hide': isFadingOut }">
      <view class="loading-overlay__bg" />
      <view class="loading-overlay__content">
        <!-- 占位：后续替换为 logo 图片 -->
        <view class="loading-logo">
          <text class="loading-logo__icon">🌳</text>
        </view>
        <text class="loading-overlay__title">气运树</text>
        <view class="loading-overlay__dots">
          <view class="loading-dot loading-dot--1" />
          <view class="loading-dot loading-dot--2" />
          <view class="loading-dot loading-dot--3" />
        </view>
        <text class="loading-overlay__tip">{{ loadingTip }}</text>
      </view>
    </view>
  </view>
</template>

<script setup lang="ts">
import { ref, computed, onUnmounted, watch, nextTick } from 'vue'
import Taro, { useReady, useUnload } from '@tarojs/taro'
import { useTreeStore } from '@/store/tree'
import { useUserStore } from '@/store/user'
import { useFortuneStore } from '@/store/fortune'
import { useDayNight } from '@/hooks/useDayNight'
import { SceneManager } from '@/scene/core/SceneManager'
import { WATER_PER_ROUND } from '@/constants/tree'

const treeStore = useTreeStore()
const userStore = useUserStore()
const fortuneStore = useFortuneStore()
const { period } = useDayNight()

// ---- 状态 ----
const isWatering = ref(false)
const isPageLoading = ref(true)
const isFadingOut = ref(false)
const loadingTip = ref('正在连接气运森林...')
const showGuide = ref(false)
const guideStep = ref(1)
const showFortunePopup = ref(false)
const showMainFortunePopup = ref(false)
const lastFortuneText = ref('')
const lastFortuneValueGain = ref(0)
const roundFortune = ref<{ title: string; description: string } | null>(null)
const dailyFortune = ref<{ title: string; description: string } | null>(null)

// Canvas 尺寸
const systemInfo = Taro.getSystemInfoSync()
const canvasWidth = systemInfo.windowWidth
const canvasHeight = Math.floor(systemInfo.windowHeight * 0.45)
const statusBarHeight = systemInfo.statusBarHeight || 20

// 场景管理器
let sceneManager: SceneManager | null = null

// ---- 计算属性 ----
const canWater = computed(() => {
  if (isWatering.value) return false
  if (treeStore.maxRoundsReached) return false
  return true
})

const waterBtnText = computed(() => {
  if (isWatering.value) return '浇水中...'
  if (treeStore.maxRoundsReached) return '今日完成'
  if (treeStore.treeStatus !== 'normal') return '浇水恢复'
  return '浇水'
})

const waterBtnClass = computed(() => ({
  'water-btn--disabled': !canWater.value,
  'water-btn--wither': treeStore.treeStatus !== 'normal'
}))

const lastFortuneIcon = ref('🍀')

const fortuneIcon = computed(() => lastFortuneIcon.value)

// ---- 方法 ----

const handleWater = async () => {
  if (!canWater.value) return
  isWatering.value = true

  try {
    const result = await treeStore.waterTree()
    if (result) {
      // 更新气运值（本地乐观更新）
      if (result.fortuneValue !== undefined) {
        fortuneStore.fortuneValue = result.fortuneValue
      }

      // 触发树弹性动画
      sceneManager?.bounceTree()

      // 显示单次运势
      lastFortuneText.value = result.fortuneText || '好运 +1'
      lastFortuneIcon.value = result.fortuneIcon || '🍀'
      lastFortuneValueGain.value = result.fortuneValueGain || (Math.floor(Math.random() * 3) + 1)
      showFortunePopup.value = true

      // 升级时加载新图片
      if (result.treeLevelUp && result.newLevel) {
        setTimeout(async () => {
          await sceneManager?.loadTreeImage(treeStore.treeType, result.newLevel!)
        }, 1500)
      }

      // 一轮完成 → 弹出主运
      if (result.roundComplete && result.dailyFortune) {
        roundFortune.value = result.dailyFortune
        dailyFortune.value = result.dailyFortune
        // 延迟弹出主运（等用户关闭运势弹窗后）
        setTimeout(() => {
          showMainFortunePopup.value = true
        }, 2000)
      }
    }
  } catch (err) {
    console.error('浇水失败:', err)
    Taro.showToast({ title: '浇水失败，请重试', icon: 'none' })
  } finally {
    isWatering.value = false
  }
}

const showFortuneDetail = () => {
  if (dailyFortune.value) {
    Taro.showModal({
      title: dailyFortune.value.title,
      content: dailyFortune.value.description,
      showCancel: false,
      confirmText: '知道了'
    })
  }
}

const finishGuide = () => {
  showGuide.value = false
  Taro.removeStorageSync('qiyun_need_guide')
}

const goLogin = () => {
  Taro.redirectTo({ url: '/pages/index/index' })
}

// 完成加载（淡出遮罩）
const finishLoading = () => {
  isFadingOut.value = true
  setTimeout(() => {
    isPageLoading.value = false
  }, 500)
}

// 初始化场景
const initScene = async () => {
  sceneManager = new SceneManager('scene-canvas')
  await sceneManager.init()
  sceneManager.setPeriod(period.value)
}

// 监听时段变化
watch(period, (newPeriod) => {
  sceneManager?.setPeriod(newPeriod)
})

useReady(async () => {
  // 始终初始化场景（即使未登录也显示背景）
  // 等待一帧确保 Canvas 节点已渲染到 DOM
  await nextTick()

  loadingTip.value = '正在加载场景...'
  await initScene()

  // 检查登录状态
  if (!userStore.isLoggedIn) {
    finishLoading()
    return // 未登录时只显示场景，不加载数据
  }

  // 加载树信息
  loadingTip.value = '正在培育你的气运树...'
  await treeStore.loadCurrentTree()

  // 加载今日状态
  loadingTip.value = '正在查看今日运势...'
  await treeStore.loadTodayState()

  // 加载气运值
  await fortuneStore.loadFortuneValue()

  // 获取已有主运
  if (treeStore.todayState?.dailyFortune) {
    dailyFortune.value = treeStore.todayState.dailyFortune
  }

  // 加载树图片
  if (treeStore.currentTree) {
    loadingTip.value = '正在加载树图片...'
    await sceneManager?.loadTreeImage(treeStore.treeType, treeStore.treeLevel)
  }

  // 检查是否需要显示引导
  const needGuide = Taro.getStorageSync('qiyun_need_guide')
  if (needGuide === 'true' || treeStore.isNewUser) {
    showGuide.value = true
  }

  // 加载完成
  finishLoading()
})

useUnload(() => {
  sceneManager?.destroy()
  sceneManager = null
})
</script>

<style lang="scss" scoped>
@import '@/styles/variables.scss';

.home-page {
  display: flex;
  flex-direction: column;
  min-height: 100vh;
  background: $bg-page;

  // ---- 顶部栏 ----
  &__header {
    display: flex;
    justify-content: space-between;
    align-items: center;
    padding: $spacing-sm $spacing-md;
  }

  &__tree-info {
    display: flex;
    align-items: baseline;
    gap: $spacing-xs;
  }

  &__tree-name {
    font-size: $font-lg;
    font-weight: 700;
    color: $text-primary;
  }

  &__tree-level {
    font-size: $font-md;
    color: $text-secondary;
  }

  &__fortune-value {
    display: flex;
    align-items: center;
    background: $bg-card;
    border-radius: $radius-lg;
    padding: $spacing-xs $spacing-sm;
    box-shadow: $shadow-sm;
  }

  &__fortune-label {
    font-size: $font-sm;
    color: $text-secondary;
    margin-right: $spacing-xs;
  }

  &__fortune-num {
    font-size: $font-lg;
    font-weight: 700;
    color: $color-secondary;
  }

  // ---- 场景区域 ----
  &__scene {
    position: relative;
    width: 100%;
    overflow: hidden;
    border-radius: 0 0 $radius-lg $radius-lg;
  }

  // ---- 未登录提示 ----
  &__login-prompt {
    display: flex;
    flex-direction: column;
    align-items: center;
    padding: $spacing-xl $spacing-md;
  }

  .login-prompt {
    &__emoji {
      font-size: 80px;
      margin-bottom: $spacing-md;
    }

    &__text {
      font-size: $font-md;
      color: $text-secondary;
      margin-bottom: $spacing-md;
    }

    &__btn {
      width: 50%;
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
  }

  .scene-canvas {
    display: block;
    width: 100%;
  }

  .scene-overlay {
    position: absolute;
    top: $spacing-sm;
    right: $spacing-sm;

    &__status {
      .status-tag {
        font-size: $font-xs;
        padding: 4px 12px;
        border-radius: $radius-sm;
        &--wither {
          background: rgba(255, 165, 0, 0.8);
          color: white;
        }
      }
    }
  }

  // ---- 主运卡片 ----
  &__fortune {
    padding: $spacing-xs $spacing-md;
  }

  .fortune-card {
    background: linear-gradient(135deg, #FFF8E7, #FFF3D6);
    border-radius: $radius-lg;
    padding: $spacing-sm $spacing-md;
    box-shadow: $shadow-sm;
    position: relative;

    &__header {
      margin-bottom: $spacing-xs;
    }

    &__tag {
      font-size: $font-xs;
      color: $color-secondary;
      background: rgba($color-secondary, 0.15);
      padding: 2px 10px;
      border-radius: 10px;
    }

    &__title {
      display: block;
      font-size: $font-xl;
      font-weight: 700;
      color: $color-secondary;
      margin-bottom: 4px;
    }

    &__desc {
      display: block;
      font-size: $font-sm;
      color: $text-secondary;
      line-height: 1.6;
    }
  }

  // ---- 浇水区域 ----
  &__water-area {
    padding: $spacing-md;
    display: flex;
    flex-direction: column;
    align-items: center;
  }

  .round-info {
    text-align: center;
    margin-bottom: $spacing-md;
    width: 100%;

    &__text {
      display: block;
      font-size: $font-sm;
      color: $text-secondary;
      margin-bottom: $spacing-xs;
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
    background: rgba($color-primary, 0.15);
    border: 2px solid rgba($color-primary, 0.3);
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
    width: 160px;
    height: 160px;
    margin: $spacing-sm auto;
    border-radius: $radius-round;
    background: linear-gradient(135deg, #74B9FF, #0984E3);
    border: none;
    box-shadow: 0 8px 24px rgba(#0984E3, 0.35);
    transition: all $transition-normal;

    &::after {
      border: none;
    }

    &:active {
      transform: scale(0.92);
    }

    &--disabled {
      opacity: 0.5;
      box-shadow: none;
    }

    &--wither {
      background: linear-gradient(135deg, #FFEAA7, #FDCB6E);
      box-shadow: 0 8px 24px rgba(#FDCB6E, 0.35);
    }

    &__icon {
      font-size: 48px;
    }

    &__text {
      font-size: $font-md;
      color: $text-white;
      font-weight: 600;
      margin-top: 4px;
    }
  }

  .water-hint {
    margin-top: $spacing-xs;
    &__text {
      font-size: $font-xs;
      color: $text-light;
      &--done {
        color: $color-primary;
      }
    }
  }
}

// ---- 引导蒙层 ----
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

// ---- 运势弹窗 ----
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

// ---- 主运弹窗 ----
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

// ---- 加载遮罩 ----
.loading-overlay {
  position: fixed;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  z-index: 9999;
  display: flex;
  align-items: center;
  justify-content: center;
  opacity: 1;
  transition: opacity 0.5s ease;

  &--hide {
    opacity: 0;
    pointer-events: none;
  }

  &__bg {
    position: absolute;
    top: 0;
    left: 0;
    right: 0;
    bottom: 0;
    background: linear-gradient(180deg, #87CEEB 0%, #E0F0E8 50%, #F5F0E8 100%);
  }

  &__content {
    position: relative;
    z-index: 1;
    display: flex;
    flex-direction: column;
    align-items: center;
  }

  &__title {
    font-size: 56px;
    font-weight: 700;
    color: #3D6B3C;
    letter-spacing: 4px;
    margin-top: $spacing-md;
    text-shadow: 0 2px 8px rgba(91, 140, 90, 0.2);
  }

  &__dots {
    display: flex;
    gap: 12px;
    margin-top: $spacing-lg;
  }

  &__tip {
    font-size: $font-sm;
    color: $text-secondary;
    margin-top: $spacing-md;
  }
}

.loading-logo {
  width: 120px;
  height: 120px;
  border-radius: $radius-round;
  background: rgba(255, 255, 255, 0.8);
  display: flex;
  align-items: center;
  justify-content: center;
  box-shadow: 0 4px 20px rgba(91, 140, 90, 0.2);

  &__icon {
    font-size: 72px;
  }
}

.loading-dot {
  width: 12px;
  height: 12px;
  border-radius: $radius-round;
  background: $color-primary;
  animation: dotBounce 1.2s ease-in-out infinite;

  &--1 { animation-delay: 0s; }
  &--2 { animation-delay: 0.2s; }
  &--3 { animation-delay: 0.4s; }
}

@keyframes dotBounce {
  0%, 80%, 100% {
    transform: scale(0.6);
    opacity: 0.4;
  }
  40% {
    transform: scale(1);
    opacity: 1;
  }
}
</style>
