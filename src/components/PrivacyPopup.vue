<template>
  <view class="privacy-popup" v-if="visible">
    <view class="privacy-popup__mask" @tap="handleDisagree" />
    <view class="privacy-popup__dialog">
      <view class="privacy-popup__title">用户隐私保护提示</view>
      <view class="privacy-popup__content">
        <text class="privacy-popup__text">
          在你使用「气运树」之前，请仔细阅读
        </text>
        <text class="privacy-popup__link" @tap="openPrivacyContract">《隐私保护指引》</text>
        <text class="privacy-popup__text">
          。我们将通过微信云开发获取你的 OpenID 用于识别身份，并获取设备屏幕信息用于画面渲染适配。如你同意，请点击"同意"开始使用。
        </text>
      </view>
      <view class="privacy-popup__buttons">
        <button class="privacy-popup__btn privacy-popup__btn--disagree" @tap="handleDisagree">
          不同意
        </button>
        <button
          class="privacy-popup__btn privacy-popup__btn--agree"
          id="agree-btn"
          open-type="agreePrivacyAuthorization"
          @agreeprivacyauthorization="handleAgree"
        >
          同意
        </button>
      </view>
    </view>
  </view>
</template>

<script setup lang="ts">
import { ref, watch } from 'vue'
import Taro from '@tarojs/taro'

const props = defineProps<{
  /** 是否需要弹窗（由 App.vue 控制） */
  show: boolean
}>()

const emit = defineEmits<{
  (e: 'agree'): void
  (e: 'disagree'): void
}>()

const visible = ref(false)

// 监听 show 变化，同步到内部 visible
watch(
  () => props.show,
  (val) => {
    visible.value = val
  },
  { immediate: true }
)

/** 打开隐私协议文档 */
const openPrivacyContract = () => {
  // Taro 3.x / 微信基础库 2.32.3+
  wx.openPrivacyContract?.()
}

/** 用户同意隐私协议 */
const handleAgree = () => {
  visible.value = false
  emit('agree')
}

/** 用户拒绝隐私协议 */
const handleDisagree = () => {
  visible.value = false
  emit('disagree')
  Taro.showToast({
    title: '需要同意隐私协议才能使用',
    icon: 'none',
    duration: 2000
  })
}
</script>

<style lang="scss" scoped>
@import '@/styles/variables.scss';

.privacy-popup {
  position: fixed;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  z-index: 99999;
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

  &__dialog {
    position: relative;
    z-index: 1;
    width: 80%;
    max-width: 600px;
    background: #ffffff;
    border-radius: $radius-lg;
    padding: $spacing-lg $spacing-md;
    box-shadow: $shadow-lg;
  }

  &__title {
    display: block;
    font-size: $font-lg;
    font-weight: 700;
    color: $text-primary;
    text-align: center;
    margin-bottom: $spacing-sm;
  }

  &__content {
    margin-bottom: $spacing-md;
    padding: $spacing-sm;
    background: #F8F9FA;
    border-radius: $radius-md;
    line-height: 1.8;
  }

  &__text {
    display: inline;
    font-size: $font-sm;
    color: $text-secondary;
  }

  &__link {
    display: inline;
    font-size: $font-sm;
    color: #576B95;
    font-weight: 600;
    text-decoration: underline;
  }

  &__buttons {
    display: flex;
    gap: $spacing-sm;
  }

  &__btn {
    flex: 1;
    height: 80px;
    line-height: 80px;
    border-radius: 40px;
    font-size: $font-md;
    font-weight: 600;
    border: none;
    padding: 0;

    &::after {
      border: none;
    }

    &--disagree {
      background: #F0F0F0;
      color: $text-secondary;
    }

    &--agree {
      background: linear-gradient(135deg, $color-primary, $color-primary-light);
      color: $text-white;
    }
  }
}
</style>
