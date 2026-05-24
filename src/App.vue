<template>
  <view id="app">
    <slot />
  </view>
</template>

<script lang="ts">
import { defineComponent } from 'vue'

export default defineComponent({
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
