---
description: 微信小程序文档查询助手，基于 context7 MCP 实现，快速查询 Taro、Vue 3 和微信小程序官方文档，提供 API 用法、版本兼容性和问题排查指南
---

# 微信小程序文档查询

基于 context7 MCP 的文档查询能力，专门为 Taro + Vue 3 + 微信小程序开发优化。

## 触发场景

- 查询 Taro API 使用方法和最佳实践
- 查找 Vue 3 在小程序中的特殊用法
- 查询微信小程序原生 API 文档
- 解决版本兼容性问题和迁移指南
- 查找组件库使用文档（NutUI、Vant Weapp 等）

## 工作流程

### Phase 1: 确定查询目标

1. **API 文档查询**
   - Taro 核心 API（路由、网络、存储等）
   - 微信原生 API（登录、支付、分享等）
   - Vue 3 Composition API 在小程序中的使用

2. **组件文档查询**
   - Taro 内置组件
   - 第三方 UI 组件库
   - 自定义组件规范

3. **配置文档查询**
   - Taro 编译配置
   - 小程序项目配置
   - 构建优化配置

### Phase 2: 执行查询

#### 使用 context7 MCP 查询

```bash
# 查询 Taro 文档
context7 query-docs --query "taro vue3 页面生命周期"

# 查询微信小程序 API
context7 query-docs --query "微信小程序 wx.request 使用方法"

# 查询特定组件
context7 query-docs --query "taro Image 组件属性"
```

#### 查询优先级

1. **官方文档优先**
   - Taro 官方文档 (taro-docs.jd.com)
   - 微信小程序官方文档 (developers.weixin.qq.com)
   - Vue 3 官方文档 (cn.vuejs.org)

2. **社区资源补充**
   - GitHub Issues 和 Discussions
   - 技术博客和教程
   - Stack Overflow 问答

### Phase 3: 整理和应用

#### 文档信息结构化

```markdown
## API 名称

**来源**: [文档标题](URL)
**版本**: Taro 3.x / 微信小程序基础库 2.x

### 语法
```typescript
// API 签名
```

### 参数说明
| 参数 | 类型 | 必填 | 说明 |
|------|------|------|------|
| url | string | 是 | 请求地址 |
| method | string | 否 | 请求方法 |

### 返回值
```typescript
interface Response {
  data: any
  statusCode: number
}
```

### 示例代码
```typescript
// 实际使用示例
```

### 注意事项
- 兼容性要求
- 性能建议
- 常见错误
```

## 常用查询场景

### 1. Taro 路由系统

```typescript
// 查询关键词: "taro 路由 navigateTo useRouter"

import Taro, { useRouter } from '@tarojs/taro'

// 页面跳转
Taro.navigateTo({
  url: '/pages/detail/index?id=123'
})

// 获取路由参数
const router = useRouter()
const { id } = router.params
```

### 2. 网络请求

```typescript
// 查询关键词: "taro request 拦截器 封装"

import Taro from '@tarojs/taro'

// 请求拦截
Taro.addInterceptor({
  request(requestParams) {
    const { url } = requestParams
    console.log('Request:', url)
    return requestParams
  },
  response(response) {
    console.log('Response:', response)
    return response
  }
})
```

### 3. 本地存储

```typescript
// 查询关键词: "taro setStorageSync getStorageSync"

import Taro from '@tarojs/taro'

// 同步存储
Taro.setStorageSync('key', 'value')

// 同步读取
const value = Taro.getStorageSync('key')

// 异步存储
await Taro.setStorage({
  key: 'userInfo',
  data: { name: 'test' }
})
```

### 4. 用户授权

```typescript
// 查询关键词: "微信小程序 授权 getUserProfile"

import Taro from '@tarojs/taro'

// 获取用户信息
async function getUserInfo() {
  try {
    const res = await Taro.getUserProfile({
      desc: '用于完善用户资料'
    })
    console.log(res.userInfo)
  } catch (error) {
    console.error('授权失败:', error)
  }
}
```

### 5. 支付功能

```typescript
// 查询关键词: "微信小程序支付 requestPayment"

import Taro from '@tarojs/taro'

async function requestPayment(orderInfo: PaymentInfo) {
  try {
    await Taro.requestPayment({
      timeStamp: orderInfo.timeStamp,
      nonceStr: orderInfo.nonceStr,
      package: orderInfo.package,
      signType: orderInfo.signType,
      paySign: orderInfo.paySign
    })
    
    Taro.showToast({
      title: '支付成功',
      icon: 'success'
    })
  } catch (error) {
    Taro.showToast({
      title: '支付取消',
      icon: 'none'
    })
  }
}
```

### 6. 分享功能

```typescript
// 查询关键词: "taro vue3 页面分享 onShareAppMessage"

import { useShareAppMessage, useShareTimeline } from '@tarojs/taro'

// 分享给朋友
useShareAppMessage(() => {
  return {
    title: '分享标题',
    path: '/pages/index/index',
    imageUrl: 'https://example.com/share.png'
  }
})

// 分享到朋友圈
useShareTimeline(() => {
  return {
    title: '分享标题',
    query: 'id=123',
    imageUrl: 'https://example.com/share.png'
  }
})
```

### 7. 位置服务

```typescript
// 查询关键词: "taro getLocation chooseLocation"

import Taro from '@tarojs/taro'

// 获取当前位置
async function getCurrentLocation() {
  const res = await Taro.getLocation({
    type: 'gcj02',
    success: (res) => {
      console.log('纬度:', res.latitude)
      console.log('经度:', res.longitude)
    }
  })
}

// 选择位置
async function selectLocation() {
  const res = await Taro.chooseLocation({
    success: (res) => {
      console.log('位置名称:', res.name)
      console.log('地址:', res.address)
    }
  })
}
```

### 8. 图片处理

```typescript
// 查询关键词: "taro chooseImage uploadFile 图片上传"

import Taro from '@tarojs/taro'

// 选择图片
async function selectImage() {
  const res = await Taro.chooseImage({
    count: 9,
    sizeType: ['compressed'],
    sourceType: ['album', 'camera']
  })
  
  return res.tempFilePaths
}

// 上传图片
async function uploadImage(filePath: string) {
  const res = await Taro.uploadFile({
    url: 'https://example.com/upload',
    filePath: filePath,
    name: 'file',
    success: (res) => {
      console.log('上传成功:', res.data)
    }
  })
}
```

## 版本兼容性查询

### Taro 版本差异

```bash
# 查询特定版本的 API 变化
context7 query-docs --query "taro 3.6 版本更新日志"

# 查询 API 兼容性
context7 query-docs --query "taro useLoad 何时引入"
```

### 微信基础库版本

```bash
# 查询 API 支持的基础库版本
context7 query-docs --query "wx.chooseMedia 最低基础库版本"

# 查询组件支持情况
context7 query-docs --query "Skyline 渲染引擎 支持组件"
```

## 问题排查指南

### 常见错误查询

1. **编译错误**
   ```bash
   context7 query-docs --query "taro 编译错误 Cannot find module"
   ```

2. **运行时错误**
   ```bash
   context7 query-docs --query "taro vue3 setData undefined"
   ```

3. **性能问题**
   ```bash
   context7 query-docs --query "taro 页面卡顿 性能优化"
   ```

4. **兼容性问题**
   ```bash
   context7 query-docs --query "taro iOS 兼容性问题"
   ```

## 最佳实践查询

### 性能优化

```bash
# 分包加载
context7 query-docs --query "taro 分包加载 配置方法"

# 预加载
context7 query-docs --query "taro preload 预加载策略"

# 虚拟列表
context7 query-docs --query "taro 虚拟列表 长列表优化"
```

### 开发规范

```bash
# 代码规范
context7 query-docs --query "taro vue3 typescript 最佳实践"

# 组件设计
context7 query-docs --query "taro 自定义组件 设计规范"

# 状态管理
context7 query-docs --query "taro pinia 状态管理"
```

## 输出要求

每次文档查询后，输出必须包含：

1. **准确的 API 签名和参数说明**
2. **完整的使用示例代码**
3. **版本兼容性信息**
4. **注意事项和常见陷阱**
5. **相关 API 推荐**

## 参考资源

### 官方文档
- Taro 文档: https://taro-docs.jd.com/
- 微信小程序文档: https://developers.weixin.qq.com/miniprogram/dev/framework/
- Vue 3 文档: https://cn.vuejs.org/

### 组件库文档
- NutUI: https://nutui.jd.com/
- Vant Weapp: https://youzan.github.io/vant-weapp/
- Taro UI: https://taro-ui.jd.com/

### 社区资源
- GitHub: https://github.com/NervJS/taro
- 掘金 Taro 专区: https://juejin.cn/tag/Taro
- 微信开放社区: https://developers.weixin.qq.com/community/
