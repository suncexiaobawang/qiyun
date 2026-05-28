import { createApp } from 'vue'
import { createPinia } from 'pinia'
import Taro from '@tarojs/taro'
import App from './App.vue'
import { ENV_CONFIG } from './config/env'

// 初始化云开发
Taro.cloud.init({
  env: ENV_CONFIG.CLOUD_ENV_ID,
  traceUser: true
})

const app = createApp(App)
app.use(createPinia())

export default app
