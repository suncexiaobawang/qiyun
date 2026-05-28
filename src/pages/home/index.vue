<template>
  <view class="home-page">
    <!-- ===== Canvas 全屏底层（loading 期间 display:none，避免原生组件遮挡 loading 遮罩） ===== -->
    <canvas
      v-show="!isPageLoading"
      type="2d"
      id="scene-canvas"
      class="scene-canvas"
    />

    <!-- ===== 悬浮按钮（cover-view 覆盖 Canvas 原生组件） ===== -->
    <cover-view
      v-if="userStore.isLoggedIn && !isPageLoading"
      class="tree-float-btn"
      @tap="handleWater"
    >
      <cover-image class="tree-float-btn__img" :src="ANNIU_CLOUD_PATH" />
    </cover-view>

    <view class="ui-layer" :style="{ paddingTop: statusBarHeight + 'px' }">
      <!-- 顶部信息栏 -->
      <view class="ui-layer__header" v-if="userStore.isLoggedIn">
        <view class="header-left">
          <text class="tree-name">{{ treeStore.treeName }}</text>
          <text class="tree-level">Lv.{{ treeStore.treeLevel }}</text>
          <text v-if="treeStore.treeStatus !== 'normal'" class="status-tag status-tag--wither">枯萎中</text>
        </view>
        <view class="header-right">
          <text class="fortune-label">气运值</text>
          <text class="fortune-num">{{ fortuneStore.fortuneValue }}</text>
        </view>
      </view>

      <view v-if="isTreeWithering" class="wither-banner">
        <text class="wither-banner__icon">🥀</text>
        <text class="wither-banner__text">你的树已经很渴了！赶快浇水吧</text>
      </view>

      <!-- 底部操作区 -->
      <view class="ui-layer__bottom">
        <!-- 今日主运卡片 -->
        <view class="fortune-wrap" v-if="dailyFortune && userStore.isLoggedIn">
          <view class="fortune-card" @tap="showFortuneDetail">
            <view class="fortune-card__header">
              <text class="fortune-card__tag">今日主运</text>
            </view>
            <text class="fortune-card__title">{{ dailyFortune.title }}</text>
            <text class="fortune-card__desc">{{ dailyFortune.description }}</text>
          </view>
        </view>

        <!-- 浇水操作区 -->
        <view class="water-panel" v-if="userStore.isLoggedIn">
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

          <button
            class="water-btn"
            :class="waterBtnClass"
            :disabled="!canWater"
            @tap="handleWater"
          >
            <text class="water-btn__icon">💧</text>
            <text class="water-btn__text">{{ waterBtnText }}</text>
          </button>

          <view class="water-hint" v-if="treeStore.freeRoundUsed && treeStore.canWaterMore">
            <text class="water-hint__text">免费轮次已用完，继续浇水需观看广告（预留）</text>
          </view>
          <view class="water-hint" v-if="treeStore.maxRoundsReached">
            <text class="water-hint__text water-hint__text--done">今日浇水已全部完成，明天再来吧～</text>
          </view>
        </view>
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

    <!-- ===== 加载遮罩（带进度条） ===== -->
    <view class="loading-overlay" v-if="isPageLoading" :class="{ 'loading-overlay--hide': isFadingOut }">
      <view class="loading-overlay__bg" />
      <view class="loading-overlay__content">
        <!-- 占位：后续替换为 logo 图片 -->
        <view class="loading-logo">
          <text class="loading-logo__icon">🌳</text>
        </view>
        <text class="loading-overlay__title">气运树</text>
        <text class="loading-overlay__step">{{ loadingTip }}</text>
        <text class="loading-overlay__percent">{{ loadingPercent }}%</text>
      </view>
      <!-- 底部进度条 -->
      <view class="loading-overlay__progress-bottom">
        <view class="loading-progress">
          <view class="loading-progress__bar" :style="{ width: loadingPercent + '%' }" />
        </view>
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
import { AssetLoader } from '@/utils/AssetLoader'
import { WATER_PER_ROUND } from '@/constants/tree'
const ANNIU_CLOUD_PATH = 'cloud://cloudbase-6gfkuetlc28fe82a.636c-cloudbase-6gfkuetlc28fe82a-1397474923/ui/anniu.png'

const treeStore = useTreeStore()
const userStore = useUserStore()
const fortuneStore = useFortuneStore()
const { period } = useDayNight()

// ---- 状态 ----
const isWatering = ref(false)
const isPageLoading = ref(true)
const isFadingOut = ref(false)
const loadingTip = ref('正在连接气运森林...')
const loadingPercent = ref(0)
const showGuide = ref(false)
const guideStep = ref(1)
const showFortunePopup = ref(false)
const showMainFortunePopup = ref(false)
const lastFortuneText = ref('')
const lastFortuneValueGain = ref(0)
const roundFortune = ref<{ title: string; description: string } | null>(null)
const dailyFortune = ref<{ title: string; description: string } | null>(null)

// Canvas 尺寸由 CSS 控制（全屏 100%），场景内部通过 Taro.getSystemInfoSync 自适应
const systemInfo = Taro.getSystemInfoSync()
const statusBarHeight = systemInfo.statusBarHeight || 20

// 场景管理器
let sceneManager: SceneManager | null = null

// ---- 计算属性 ----
const isTreeWithering = computed(() => treeStore.treeStatus === 'withering')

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

  // 记录浇水前是否处于枯萎状态
  const wasWithering = isTreeWithering.value

  try {
    const result = await treeStore.waterTree()
    if (result) {
      // 更新气运值（本地乐观更新）
      if (result.fortuneValue !== undefined) {
        fortuneStore.fortuneValue = result.fortuneValue
      }

      // 触发树弹性动画
      sceneManager?.bounceTree()

      // 如果从枯萎恢复，播放恢复动画
      if (wasWithering && treeStore.treeStatus === 'normal') {
        sceneManager?.playTreeRecoverAnimation()
      }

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
  } catch (err: any) {
    console.error('浇水失败:', err)
    // store 层已通过 Taro.showToast 提示用户，此处仅做日志记录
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

// 监听树状态变化，同步枯萎视觉
watch(() => treeStore.treeStatus, (status) => {
  sceneManager?.setTreeWithering(status === 'withering')
})

useReady(async () => {
  // 始终初始化场景（即使未登录也显示背景）
  await nextTick()

  // ---- 构建 AssetLoader ----
  const loader = new AssetLoader()
    .setProgressCallback(({ percent, label }) => {
      loadingTip.value = label
      loadingPercent.value = percent
    })

  // 步骤1：初始化 Canvas 场景
  loader.addStep({
    label: '正在加载场景...',
    weight: 15,
    execute: async () => {
      sceneManager = new SceneManager('scene-canvas')
      await sceneManager.init()
      sceneManager.setPeriod(period.value)
    }
  })

  // 步骤2：静默登录
  if (!userStore.isLoggedIn) {
    loader.addStep({
      label: '正在连接气运森林...',
      weight: 10,
      execute: async () => {
        await userStore.login()
      }
    })
  }

  // 步骤3：加载树信息
  loader.addStep({
    label: '正在培育你的气运树...',
    weight: 20,
    execute: async () => {
      await treeStore.loadCurrentTree()
    }
  })

  // 步骤4：加载今日状态
  loader.addStep({
    label: '正在查看今日运势...',
    weight: 15,
    execute: async () => {
      await treeStore.loadTodayState()
    }
  })

  // 步骤5：加载气运值
  loader.addStep({
    label: '正在加载气运值...',
    weight: 10,
    execute: async () => {
      await fortuneStore.loadFortuneValue()
    }
  })

  // 步骤6：加载树图片
  loader.addStep({
    label: '正在加载树图片...',
    weight: 30,
    execute: async () => {
      if (treeStore.currentTree) {
        await sceneManager?.loadTreeImage(treeStore.treeType, treeStore.treeLevel)
        sceneManager?.setTreeWithering(treeStore.treeStatus === 'withering')
      }
    }
  })

  // 执行加载
  await loader.run()

  // 加载完成后处理
  if (treeStore.todayState?.dailyFortune) {
    dailyFortune.value = treeStore.todayState.dailyFortune
  }

  // 检查是否需要显示引导
  const needGuide = Taro.getStorageSync('qiyun_need_guide')
  if (needGuide === 'true' || treeStore.isNewUser) {
    showGuide.value = true
  }

  // 加载完成，淡出遮罩
  finishLoading()
})

useUnload(() => {
  sceneManager?.destroy()
  sceneManager = null
})
</script>

<style lang="scss">
@import '@/styles/variables.scss';

.home-page {
  position: relative;
  width: 100vw;
  height: 100vh;
  overflow: hidden;
}

// ---- Canvas 全屏底层（loading 期间 v-show 隐藏，避免原生组件遮挡 loading 遮罩） ----
.scene-canvas {
  position: fixed;
  top: 0;
  left: 0;
  width: 100vw;
  height: 100vh;
  z-index: 1;
}

// ---- 悬浮按钮（ui-layer 内部 absolute 定位，树偏下位置） ----
.tree-float-btn {
  position: fixed;
  bottom: 300px;
  left: 50%;
  transform: translateX(-50%);
  width: 280px;
  height: 100px;

  &__img {
    width: 100%;
    height: 100%;
  }
}

// ---- UI 浮层（覆盖在 Canvas 上） ----
.ui-layer {
  position: fixed;
  top: 0;
  left: 0;
  width: 100vw;
  height: 100vh;
  z-index: 10;
  display: flex;
  flex-direction: column;
  justify-content: space-between;
  pointer-events: none;

  // 顶部信息栏
  &__header {
    display: flex;
    justify-content: space-between;
    align-items: center;
    padding: $spacing-sm $spacing-md;
    background: rgba(0, 0, 0, 0.25);
    pointer-events: auto;

    .header-left {
      display: flex;
      align-items: center;
      gap: $spacing-xs;
    }

    .tree-name {
      font-size: $font-lg;
      font-weight: 700;
      color: white;
    }

    .tree-level {
      font-size: $font-md;
      color: rgba(255, 255, 255, 0.85);
    }

    .status-tag {
      font-size: $font-xs;
      padding: 2px 10px;
      border-radius: $radius-sm;
      margin-left: $spacing-xs;
      &--wither {
        background: rgba(255, 152, 0, 0.85);
        color: white;
      }
    }

    .header-right {
      display: flex;
      align-items: center;
      background: rgba(255, 255, 255, 0.15);
      border-radius: $radius-lg;
      padding: $spacing-xs $spacing-sm;
    }

    .fortune-label {
      font-size: $font-sm;
      color: rgba(255, 255, 255, 0.7);
      margin-right: $spacing-xs;
    }

    .fortune-num {
      font-size: $font-lg;
      font-weight: 700;
      color: #FFD700;
    }
  }

  // 枯萎提示横幅
  .wither-banner {
    align-self: center;
    display: flex;
    align-items: center;
    justify-content: center;
    padding: 16rpx 32rpx;
    margin-top: $spacing-sm;
    background: rgba(0, 0, 0, 0.5);
    border-radius: 16rpx;
    border: 1px solid rgba(255, 152, 0, 0.5);
    animation: fadeInDown 0.4s ease;

    &__icon {
      font-size: 32rpx;
      margin-right: 12rpx;
    }
    &__text {
      font-size: 26rpx;
      color: #FFB74D;
      font-weight: 500;
    }
  }

  // 底部操作区
  &__bottom {
    pointer-events: auto;
    // 暂时去掉 env()，避免 scss 编译问题，后续用 js 设置 safe-area
    padding-bottom: $spacing-md;
    background: linear-gradient(to top, rgba(0, 0, 0, 0.5), rgba(0, 0, 0, 0.2) 60%, transparent);
    padding-top: $spacing-xl;
  }
}

// ---- 主运卡片 ----
.fortune-wrap {
  padding: $spacing-xs $spacing-md;
}

.fortune-card {
  background: rgba(255, 248, 231, 0.92);
  border-radius: $radius-lg;
  padding: $spacing-sm $spacing-md;
  box-shadow: $shadow-sm;

  &__header { margin-bottom: $spacing-xs; }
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

// ---- 浇水操作区 ----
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

@keyframes fadeInDown {
  from {
    opacity: 0;
    transform: translateY(-20px);
  }
  to {
    opacity: 1;
    transform: translateY(0);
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
    background: linear-gradient(180deg, #FFF9E6 0%, #FFF3CC 100%);
  }

  &__content {
    position: relative;
    z-index: 1;
    display: flex;
    flex-direction: column;
    align-items: center;
    flex: 1;
    justify-content: center;
  }

  &__title {
    font-size: 56px;
    font-weight: 700;
    color: #5B8C5A;
    letter-spacing: 4px;
    margin-top: $spacing-md;
    text-shadow: 0 2px 8px rgba(91, 140, 90, 0.15);
  }

  &__step {
    font-size: $font-sm;
    color: #8B8178;
    margin-top: $spacing-md;
  }

  &__percent {
    font-size: $font-xs;
    color: #B0A89E;
    margin-top: $spacing-xs;
  }

  &__progress-bottom {
    position: absolute;
    bottom: 0;
    left: 0;
    right: 0;
    padding: 0 60rpx 80rpx;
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

.loading-progress {
  width: 100%;
  height: 6px;
  background: rgba(91, 140, 90, 0.15);
  border-radius: 3px;
  overflow: hidden;

  &__bar {
    height: 100%;
    background: linear-gradient(90deg, #5B8C5A, #8FBC8F);
    border-radius: 3px;
    transition: width 0.3s ease;
  }
}
</style>
