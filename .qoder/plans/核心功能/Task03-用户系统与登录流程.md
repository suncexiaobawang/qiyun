# Task 3：用户系统与登录流程

## 任务内容

- 云函数 `login`：获取 openid，创建/更新用户记录
- 前端 `api/modules/user.ts`：登录调用、用户信息获取
- 前端 `store/user.ts`：Pinia 用户状态管理
- 前端 `pages/index/index.vue`：登录页（简单欢迎页 + 登录按钮）
- 本地缓存 token/openid 管理

## 核心逻辑

1. 用户点击"开启好运之旅"按钮
2. 调用云函数 `login`，通过微信 openid 识别用户
3. 新用户自动创建 `users` 记录
4. 老用户更新 `lastLoginAt`
5. 将 openid 缓存到本地
6. 跳转到首页

## 涉及文件

- `/cloudfunctions/login/index.js`
- `/cloudfunctions/login/package.json`
- `/cloudfunctions/login/config.json`
- `/src/api/modules/user.ts`
- `/src/store/user.ts`
- `/src/pages/index/index.vue`
- `/src/pages/index/index.config.ts`
- `/src/utils/storage.ts`
- `/src/types/user.ts`
