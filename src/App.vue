<template>
  <view id="app">
    <!-- 隐私协议弹窗 -->
    <PrivacyPopup
      :show="showPrivacy"
      @agree="onPrivacyAgree"
      @disagree="onPrivacyDisagree"
    />
    <slot />
  </view>
</template>

<script lang="ts">
import { defineComponent, ref } from 'vue'
import Taro from '@tarojs/taro'
import PrivacyPopup from '@/components/PrivacyPopup.vue'

export default defineComponent({
  components: { PrivacyPopup },

  setup() {
    const showPrivacy = ref(false)
    let privacyResolved = false

    /** 检查是否需要弹出隐私协议 */
    const checkPrivacy = () => {
      if (privacyResolved) return false

      // 基础库 2.32.3+ 支持 getPrivacySetting
      const res = wx.getPrivacySetting?.()
      if (!res) return false // 低版本基础库，跳过检查

      if (res.needAuthorization) {
        showPrivacy.value = true
        return true
      } else {
        privacyResolved = true
        return false
      }
    }

    /** 用户同意隐私协议 */
    const onPrivacyAgree = () => {
      privacyResolved = true
    }

    /** 用户拒绝隐私协议 */
    const onPrivacyDisagree = () => {
      // 用户拒绝后，在下次调用隐私接口时会再次触发
    }

    // 监听隐私接口需要授权事件（兜底机制）
    if (wx.onNeedPrivacyAuthorization) {
      wx.onNeedPrivacyAuthorization((resolve: () => void, event?: { referrer?: string }) => {
        showPrivacy.value = true
        // 将 resolve 存储起来，用户点击同意后调用
        ;(Taro as any).__privacyResolve = resolve
      })
    }

    return {
      showPrivacy,
      checkPrivacy,
      onPrivacyAgree,
      onPrivacyDisagree
    }
  },

  onLaunch() {
    console.log('App launched')
  },

  onShow() {
    console.log('App show')
  }
})
</script>

<style lang="scss">
@import './styles/global.scss';
</style>
